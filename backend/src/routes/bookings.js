import express from "express";
import { pool } from "../db.js";
import { ensureWhatsAppAddress, sendWhatsAppMessage } from "../services/notify.js";

const router = express.Router();

const timeZone = process.env.BOOKING_TIMEZONE || "Africa/Nairobi";
const appName = process.env.APP_NAME || "DianiConnect";

const formatDateTime = (value) => {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return String(value);

  try {
    return new Intl.DateTimeFormat("en-KE", {
      dateStyle: "medium",
      timeStyle: "short",
      timeZone
    }).format(date);
  } catch (err) {
    return date.toISOString();
  }
};

router.post("/", async (req, res) => {
  try {
    const {
      provider_id,
      customer_name,
      customer_phone,
      customer_email,
      start_time,
      end_time,
      notes
    } = req.body || {};

    if (!provider_id || !customer_name || !start_time || !end_time) {
      return res.status(400).json({
        error: "provider_id, customer_name, start_time, and end_time are required"
      });
    }

    const startDate = new Date(start_time);
    const endDate = new Date(end_time);

    if (Number.isNaN(startDate.getTime()) || Number.isNaN(endDate.getTime())) {
      return res.status(400).json({ error: "start_time and end_time must be valid dates" });
    }

    if (endDate <= startDate) {
      return res.status(400).json({ error: "end_time must be after start_time" });
    }

    const providerResult = await pool.query(
      "SELECT id, name, phone FROM providers WHERE id = $1",
      [provider_id]
    );

    const provider = providerResult.rows[0];
    if (!provider) {
      return res.status(404).json({ error: "Provider not found" });
    }

    const overlapResult = await pool.query(
      `
        SELECT 1
        FROM bookings
        WHERE provider_id = $1
          AND status <> 'cancelled'
          AND tstzrange(start_time, end_time, '[)') && tstzrange($2::timestamptz, $3::timestamptz, '[)')
        LIMIT 1
      `,
      [provider_id, startDate.toISOString(), endDate.toISOString()]
    );

    if (overlapResult.rowCount > 0) {
      return res.status(409).json({ error: "Time slot already booked" });
    }

    const insertResult = await pool.query(
      `
        INSERT INTO bookings (
          provider_id,
          customer_name,
          customer_phone,
          customer_email,
          start_time,
          end_time,
          notes,
          status
        ) VALUES ($1,$2,$3,$4,$5,$6,$7,'confirmed')
        RETURNING id
      `,
      [
        provider_id,
        customer_name,
        customer_phone || null,
        customer_email || null,
        startDate.toISOString(),
        endDate.toISOString(),
        notes || null
      ]
    );

    const bookingId = insertResult.rows[0]?.id;
    const formattedStart = formatDateTime(startDate);
    const formattedEnd = formatDateTime(endDate);

    const notifications = {
      provider: { sent: false, skipped: false, reason: null, sid: null },
      customer: { sent: false, skipped: false, reason: null, sid: null }
    };

    const providerTo = ensureWhatsAppAddress(provider.phone);
    const customerTo = ensureWhatsAppAddress(customer_phone);

    if (providerTo) {
      try {
        const result = await sendWhatsAppMessage({
          to: providerTo,
          body: `${appName}: New booking from ${customer_name} on ${formattedStart} - ${formattedEnd}. Booking #${bookingId}.`
        });
        notifications.provider = { ...notifications.provider, ...result };
      } catch (err) {
        notifications.provider = {
          sent: false,
          skipped: false,
          reason: "twilio_error",
          sid: null
        };
        console.error("[bookings] provider notification failed", err);
      }
    } else {
      notifications.provider = {
        sent: false,
        skipped: true,
        reason: "missing_provider_phone",
        sid: null
      };
    }

    if (customerTo) {
      try {
        const result = await sendWhatsAppMessage({
          to: customerTo,
          body: `${appName}: Your booking with ${provider.name} is confirmed for ${formattedStart} - ${formattedEnd}. Booking #${bookingId}.`
        });
        notifications.customer = { ...notifications.customer, ...result };
      } catch (err) {
        notifications.customer = {
          sent: false,
          skipped: false,
          reason: "twilio_error",
          sid: null
        };
        console.error("[bookings] customer notification failed", err);
      }
    } else {
      notifications.customer = {
        sent: false,
        skipped: true,
        reason: "missing_customer_phone",
        sid: null
      };
    }

    return res.status(201).json({
      id: bookingId,
      status: "confirmed",
      notifications
    });
  } catch (err) {
    console.error("[bookings] create failed", err);
    return res.status(500).json({ error: "Failed to create booking" });
  }
});

export default router;
