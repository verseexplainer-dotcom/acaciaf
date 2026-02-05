import express from "express";
import helmet from "helmet";
import cors from "cors";
import path from "path";
import { fileURLToPath } from "url";
import healthRouter from "./routes/health.js";
import providersRouter from "./routes/providers.js";
import bookingsRouter from "./routes/bookings.js";
import configRouter from "./routes/config.js";

const app = express();

const serveStatic = process.env.SERVE_STATIC === "true";
const corsOrigins = (process.env.CORS_ORIGIN || "")
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

if (corsOrigins.length > 0) {
  app.use(cors({ origin: corsOrigins, credentials: true }));
} else if (!serveStatic) {
  app.use(cors({ origin: "*" }));
}

app.use(helmet({ contentSecurityPolicy: false }));
app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: false }));

app.use("/api/health", healthRouter);
app.use("/api/providers", providersRouter);
app.use("/api/bookings", bookingsRouter);
app.use("/api/config", configRouter);

if (serveStatic) {
  const __filename = fileURLToPath(import.meta.url);
  const __dirname = path.dirname(__filename);
  const backendRoot = path.resolve(__dirname, "..");
  const staticDir = process.env.STATIC_DIR
    ? path.resolve(backendRoot, process.env.STATIC_DIR)
    : path.resolve(backendRoot, "../frontend");

  app.get("/", (req, res) => {
    res.sendFile(path.join(staticDir, "index.html"));
  });
  app.use(express.static(staticDir, { index: false }));
} else {
  app.get("/", (req, res) => {
    res.json({
      name: "dianiconnect-api",
      status: "ok",
      timestamp: new Date().toISOString()
    });
  });
}

app.use((req, res) => {
  res.status(404).json({ error: "Not found" });
});

export default app;
