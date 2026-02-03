import express from "express";
import { pool } from "../db.js";

const router = express.Router();

router.get("/", async (req, res) => {
  try {
    const filters = [];
    const values = [];
    let idx = 1;

    const q = typeof req.query.q === "string" ? req.query.q.trim() : "";
    const location = typeof req.query.location === "string" ? req.query.location.trim() : "";
    const category = typeof req.query.category === "string" ? req.query.category.trim() : "";

    if (q) {
      filters.push(`(name ILIKE $${idx} OR bio ILIKE $${idx})`);
      values.push(`%${q}%`);
      idx += 1;
    }

    if (location) {
      filters.push(`location = $${idx}`);
      values.push(location);
      idx += 1;
    }

    if (category) {
      filters.push(`category = $${idx}`);
      values.push(category);
      idx += 1;
    }

    const limit = Math.min(Number(req.query.limit) || 20, 100);
    const offset = Math.max(Number(req.query.offset) || 0, 0);

    const where = filters.length ? `WHERE ${filters.join(" AND ")}` : "";
    const sql = `
      SELECT
        id,
        name,
        category,
        location,
        rating,
        review_count,
        price_min,
        price_max,
        profile_photo_url,
        created_at
      FROM providers
      ${where}
      ORDER BY rating DESC NULLS LAST, id DESC
      LIMIT $${idx} OFFSET $${idx + 1}
    `;

    const result = await pool.query(sql, [...values, limit, offset]);
    return res.json({ data: result.rows });
  } catch (err) {
    console.error("[providers] list failed", err);
    return res.status(500).json({ error: "Failed to load providers" });
  }
});

router.post("/", async (req, res) => {
  try {
    const {
      name,
      category,
      location,
      phone,
      email,
      bio,
      price_min,
      price_max,
      profile_photo_url
    } = req.body || {};

    if (!name || !category || !location) {
      return res.status(400).json({
        error: "name, category, and location are required"
      });
    }

    const priceMin = price_min !== undefined && price_min !== null ? Number(price_min) : null;
    const priceMax = price_max !== undefined && price_max !== null ? Number(price_max) : null;

    const sql = `
      INSERT INTO providers (
        name,
        category,
        location,
        phone,
        email,
        bio,
        price_min,
        price_max,
        profile_photo_url
      ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)
      RETURNING id
    `;

    const result = await pool.query(sql, [
      name,
      category,
      location,
      phone || null,
      email || null,
      bio || null,
      priceMin,
      priceMax,
      profile_photo_url || null
    ]);

    return res.status(201).json({ id: result.rows[0]?.id });
  } catch (err) {
    console.error("[providers] create failed", err);
    return res.status(500).json({ error: "Failed to create provider" });
  }
});

export default router;
