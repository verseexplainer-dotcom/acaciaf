import express from "express";
import { pool } from "../db.js";

const router = express.Router();

router.get("/", async (req, res) => {
  const checkDb = req.query.db === "1";

  if (!checkDb) {
    return res.json({
      status: "ok",
      uptimeSeconds: Math.round(process.uptime()),
      timestamp: new Date().toISOString()
    });
  }

  try {
    await pool.query("select 1");
    return res.json({
      status: "ok",
      db: "ok",
      uptimeSeconds: Math.round(process.uptime()),
      timestamp: new Date().toISOString()
    });
  } catch (err) {
    console.error("[health] db check failed", err);
    return res.status(500).json({
      status: "error",
      db: "error",
      timestamp: new Date().toISOString()
    });
  }
});

export default router;
