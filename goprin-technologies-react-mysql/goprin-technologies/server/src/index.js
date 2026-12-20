import { env, assertProductionConfig } from "./env.js";
import { pool } from "./db.js";
import { createApp } from "./app.js";

if (env.isProd) assertProductionConfig();
else if (!env.jwtSecret) {
  console.warn("JWT_SECRET is not set. Copy .env.example to .env and fill it in.");
  process.exit(1);
}

try {
  await pool.query("SELECT 1");
} catch (err) {
  console.error(`Cannot connect to MySQL at ${env.db.host}:${env.db.port}:`, err.message);
  process.exit(1);
}

createApp().listen(env.port, () => {
  console.log(`Goprin API listening on http://localhost:${env.port}`);
});
