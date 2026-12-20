// Creates the database (if missing), the tables and the default content.
// Safe to run repeatedly. Usage: npm run db:migrate
import fs from "node:fs";
import path from "node:path";
import { randomUUID } from "node:crypto";
import { fileURLToPath } from "node:url";
import mysql from "mysql2/promise";
import { env } from "../src/env.js";

const here = path.dirname(fileURLToPath(import.meta.url));
const schema = fs.readFileSync(path.resolve(here, "../../db/schema.sql"), "utf8");

if (!/^[A-Za-z0-9_]+$/.test(env.db.database)) {
  throw new Error("DB_NAME may only contain letters, numbers and underscores.");
}

const { database, ...conn } = env.db;
const admin = await mysql.createConnection({
  ...conn,
  multipleStatements: true,
  charset: "utf8mb4",
});

await admin.query(
  `CREATE DATABASE IF NOT EXISTS \`${database}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`,
);
await admin.query(`USE \`${database}\``);
await admin.query(schema);

// Default services, only inserted when the table is empty (so edits are never overwritten).
const [[{ n }]] = await admin.query("SELECT COUNT(*) AS n FROM services");
if (n === 0) {
  const services = [
    [
      "Web Development",
      "Beautiful websites. Powerful experiences. Built for your business.",
      "Business websites, e-commerce, portfolios, institutional websites, custom web applications and maintenance.",
      "Code2",
    ],
    [
      "AI Engineering",
      "Intelligent solutions that turn complex challenges into possibilities.",
      "AI applications, chatbots, virtual assistants, AI integrations and intelligent workflows.",
      "BrainCircuit",
    ],
    [
      "Automation Systems",
      "Less repetitive work. More time to move your business forward.",
      "Business process automation, management systems, automated reporting and data management.",
      "Workflow",
    ],
    [
      "Hosting Services",
      "A reliable home for your website, backed by expert support.",
      "Website hosting, domain registration assistance, business email and deployment.",
      "Cloud",
    ],
    [
      "Mobile Applications",
      "Your ideas, in the palm of your customers’ hands.",
      "Android and iOS applications, mobile commerce, custom apps and maintenance.",
      "Smartphone",
    ],
    [
      "Wi-Fi & CCTV Installation",
      "Stay connected. Stay protected. Technology you can rely on.",
      "Wi-Fi installation, network configuration, CCTV cameras and maintenance.",
      "Wifi",
    ],
    [
      "Social Media Optimization",
      "Build a stronger presence. Connect with the people who matter.",
      "Profile optimization, business page management, branding and content strategy.",
      "TrendingUp",
    ],
  ];
  for (const [i, [name, description, details, icon]] of services.entries()) {
    await admin.query(
      "INSERT INTO services (id, name, description, details, icon, sort_order) VALUES (?, ?, ?, ?, ?, ?)",
      [randomUUID(), name, description, details, icon, i + 1],
    );
  }
  console.log(`Inserted ${services.length} default services.`);
}

await admin.end();
console.log(`Database "${database}" is ready.`);
