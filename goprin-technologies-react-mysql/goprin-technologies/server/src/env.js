import path from "node:path";
import { fileURLToPath } from "node:url";
import dotenv from "dotenv";

// Load the .env that lives in the project root (one level above /server).
const here = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(here, "../../.env") });

const e = process.env;

export const env = {
  nodeEnv: e.NODE_ENV ?? "development",
  isProd: e.NODE_ENV === "production",
  port: Number(e.PORT ?? 3001),
  trustProxy: Number(e.TRUST_PROXY ?? 0),
  jwtSecret: e.JWT_SECRET ?? "",
  db: {
    host: e.DB_HOST ?? "127.0.0.1",
    port: Number(e.DB_PORT ?? 3306),
    user: e.DB_USER ?? "root",
    password: e.DB_PASSWORD ?? "",
    database: e.DB_NAME ?? "goprin",
  },
  smtp: {
    host: e.SMTP_HOST ?? "",
    port: Number(e.SMTP_PORT ?? 587),
    secure: e.SMTP_SECURE === "true",
    user: e.SMTP_USER ?? "",
    pass: e.SMTP_PASS ?? "",
    from: e.MAIL_FROM ?? "",
    notifyTo: e.NOTIFY_TO ?? "",
  },
  adminEmail: e.ADMIN_EMAIL ?? "goprintechnolgies@gmail.com",
};

export function assertProductionConfig() {
  if (!env.jwtSecret || env.jwtSecret.length < 32 || env.jwtSecret.startsWith("replace-with")) {
    throw new Error("JWT_SECRET must be set to a random string of at least 32 characters.");
  }
}
