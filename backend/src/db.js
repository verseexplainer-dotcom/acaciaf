import pg from "pg";
import dotenv from "dotenv";

dotenv.config();

const hasDatabaseUrl = Boolean(process.env.DATABASE_URL);
const requiredEnv = hasDatabaseUrl ? [] : ["DB_HOST", "DB_USER", "DB_PASSWORD", "DB_NAME"];
const missingEnv = requiredEnv.filter((key) => !process.env[key]);

if (missingEnv.length > 0) {
  console.warn(`[db] Missing env vars: ${missingEnv.join(", ")}`);
}

const pool = new pg.Pool(
  hasDatabaseUrl
    ? {
        connectionString: process.env.DATABASE_URL,
        ssl: process.env.DB_SSL === "true" ? { rejectUnauthorized: false } : false,
        max: 10,
        idleTimeoutMillis: 30000,
        connectionTimeoutMillis: 2000
      }
    : {
        host: process.env.DB_HOST,
        port: Number(process.env.DB_PORT || 5432),
        user: process.env.DB_USER,
        password: process.env.DB_PASSWORD,
        database: process.env.DB_NAME,
        ssl: process.env.DB_SSL === "true" ? { rejectUnauthorized: false } : false,
        max: 10,
        idleTimeoutMillis: 30000,
        connectionTimeoutMillis: 2000
      }
);

pool.on("error", (err) => {
  console.error("[db] Unexpected error on idle client", err);
});

export { pool };
