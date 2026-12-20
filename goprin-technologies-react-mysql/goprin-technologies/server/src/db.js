import mysql from "mysql2/promise";
import { env } from "./env.js";

export const pool = mysql.createPool({
  ...env.db,

  // Enable encrypted connection to TiDB Cloud
  ssl: {
    minVersion: "TLSv1.2",
    rejectUnauthorized: true
  },

  waitForConnections: true,
  connectionLimit: 10,
  charset: "utf8mb4",

  // Keep date handling consistent
  timezone: "Z",
  dateStrings: ["DATE"],
});

pool.pool.on("connection", (conn) => {
  conn.query("SET time_zone = '+00:00'");
});

// JSON mapper
const parseJson = (v) =>
  typeof v === "string" ? JSON.parse(v) : (v ?? []);

export const toProject = (r) => ({
  ...r,
  image_urls: parseJson(r.image_urls),
  published: !!r.published,
  featured: !!r.featured,
});

export const toService = (r) => ({
  ...r,
  visible: !!r.visible,
});
