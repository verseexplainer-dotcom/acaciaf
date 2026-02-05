import twilio from "twilio";

let cachedClient = null;

const getTwilioConfig = () => {
  const accountSid = process.env.TWILIO_ACCOUNT_SID || "";
  const authToken = process.env.TWILIO_AUTH_TOKEN || "";
  const whatsappFrom = process.env.TWILIO_WHATSAPP_FROM || "";
  const messagingServiceSid = process.env.TWILIO_MESSAGING_SERVICE_SID || "";

  return {
    accountSid,
    authToken,
    whatsappFrom,
    messagingServiceSid
  };
};

const getClient = () => {
  const { accountSid, authToken } = getTwilioConfig();
  if (!accountSid || !authToken) {
    return null;
  }

  if (!cachedClient) {
    cachedClient = twilio(accountSid, authToken);
  }

  return cachedClient;
};

const ensureWhatsAppAddress = (value) => {
  if (!value) return null;
  const trimmed = String(value).trim().replace(/\s+/g, "");
  if (!trimmed) return null;
  if (trimmed.startsWith("whatsapp:")) return trimmed;
  if (trimmed.startsWith("+") || /^\d+$/.test(trimmed)) {
    return `whatsapp:${trimmed}`;
  }
  return trimmed;
};

const sendWhatsAppMessage = async ({ to, body }) => {
  const client = getClient();
  const { whatsappFrom, messagingServiceSid } = getTwilioConfig();
  const normalizedTo = ensureWhatsAppAddress(to);

  if (!client) {
    return { sent: false, skipped: true, reason: "missing_twilio_credentials" };
  }

  if (!normalizedTo) {
    return { sent: false, skipped: true, reason: "missing_recipient" };
  }

  if (!whatsappFrom && !messagingServiceSid) {
    return { sent: false, skipped: true, reason: "missing_whatsapp_sender" };
  }

  const payload = {
    to: normalizedTo,
    body
  };

  if (messagingServiceSid) {
    payload.messagingServiceSid = messagingServiceSid;
  } else {
    payload.from = ensureWhatsAppAddress(whatsappFrom);
  }

  const message = await client.messages.create(payload);
  return { sent: true, sid: message.sid };
};

export { ensureWhatsAppAddress, sendWhatsAppMessage };
