import mysql from "mysql2/promise";
import { env } from "./env.js";

export const pool = mysql.createPool({
  ...env.db,
  waitForConnections: true,
  connectionLimit: 10,
  charset: "utf8mb4",
  // Store and read every DATETIME as UTC; return DATE columns as plain 'YYYY-MM-DD' strings
  // so completion_date never shifts by a timezone.
  timezone: "Z",
  dateStrings: ["DATE"],
});

pool.pool.on("connection", (conn) => {
  conn.query("SET time_zone = '+00:00'");
});

// MySQL returns TINYINT(1) as 0/1 and (on MySQL 8) JSON columns already parsed. MariaDB returns
// JSON as text. These mappers give the frontend the same shapes the Supabase client returned.
const parseJson = (v) => (typeof v === "string" ? JSON.parse(v) : (v ?? []));

export const toProject = (r) => ({
  ...r,
  image_urls: parseJson(r.image_urls),
  published: !!r.published,
  featured: !!r.featured,
});
export const toService = (r) => ({ ...r, visible: !!r.visible });
