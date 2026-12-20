import jwt from "jsonwebtoken";
import { pool } from "./db.js";
import { env } from "./env.js";

export const COOKIE = "goprin_session";
const MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000;

export function setSession(res, userId) {
  const token = jwt.sign({}, env.jwtSecret, {
    subject: userId,
    expiresIn: "7d",
    algorithm: "HS256",
  });
  res.cookie(COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: env.isProd,
    maxAge: MAX_AGE_MS,
    path: "/",
  });
}

export function clearSession(res) {
  res.clearCookie(COOKIE, { httpOnly: true, sameSite: "lax", secure: env.isProd, path: "/" });
}

// Returns { id, email } for a valid session, otherwise null. The user is re-read from MySQL on
// every request, so deleting an admin_users row revokes access immediately.
export async function getSessionUser(req) {
  const token = req.cookies?.[COOKIE];
  if (!token) return null;
  try {
    const payload = jwt.verify(token, env.jwtSecret, { algorithms: ["HS256"] });
    const [rows] = await pool.query("SELECT id, email FROM admin_users WHERE id = ? LIMIT 1", [
      payload.sub,
    ]);
    return rows[0] ?? null;
  } catch {
    return null;
  }
}

export async function requireAdmin(req, res, next) {
  try {
    const user = await getSessionUser(req);
    if (!user) return res.status(401).json({ error: "Please sign in." });
    req.user = user;
    next();
  } catch (err) {
    next(err);
  }
}
