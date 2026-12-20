// Creates (or resets the password of) the admin account.
//   npm run admin:create                      -> prompts for the password
//   ADMIN_PASSWORD='...' npm run admin:create -> non-interactive
// The email comes from ADMIN_EMAIL in .env.
import readline from "node:readline";
import { randomUUID } from "node:crypto";
import bcrypt from "bcryptjs";
import { pool } from "../src/db.js";
import { env } from "../src/env.js";

function promptHidden(question) {
  return new Promise((resolve) => {
    const rl = readline.createInterface({
      input: process.stdin,
      output: process.stdout,
      terminal: true,
    });
    rl._writeToOutput = (s) => {
      // Echo the question but never the typed characters.
      if (s.includes(question)) process.stdout.write(s);
    };
    rl.question(question, (answer) => {
      rl.close();
      process.stdout.write("\n");
      resolve(answer);
    });
  });
}

const email = env.adminEmail.trim().toLowerCase();
const password = process.env.ADMIN_PASSWORD ?? (await promptHidden(`Password for ${email}: `));

if (password.length < 10) {
  console.error("Password must be at least 10 characters.");
  process.exit(1);
}

const hash = await bcrypt.hash(password, 12);
const [r] = await pool.query("UPDATE admin_users SET password_hash = ? WHERE email = ?", [
  hash,
  email,
]);
if (r.affectedRows) {
  console.log(`Updated the password for ${email}.`);
} else {
  await pool.query("INSERT INTO admin_users (id, email, password_hash) VALUES (?, ?, ?)", [
    randomUUID(),
    email,
    hash,
  ]);
  console.log(`Created admin account ${email}.`);
}
await pool.end();
