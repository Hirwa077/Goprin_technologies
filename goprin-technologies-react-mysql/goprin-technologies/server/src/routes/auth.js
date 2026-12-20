import { Router } from "express";
import bcrypt from "bcryptjs";
import { rateLimit } from "express-rate-limit";
import { pool } from "../db.js";
import { loginSchema } from "../validation.js";
import { setSession, clearSession, getSessionUser } from "../auth.js";
import { ah } from "../http.js";

export const authRouter = Router();

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: { error: "Too many sign-in attempts. Please wait a few minutes." },
});

// A real bcrypt hash of a random value, compared when the email is unknown so response time
// does not reveal which emails exist.
const DUMMY_HASH = bcrypt.hashSync("not-a-real-password", 12);

authRouter.post(
  "/login",
  loginLimiter,
  ah(async (req, res) => {
    const { email, password } = loginSchema.parse(req.body);
    const [rows] = await pool.query(
      "SELECT id, email, password_hash FROM admin_users WHERE email = ? LIMIT 1",
      [email],
    );
    const user = rows[0];
    const ok = await bcrypt.compare(password, user?.password_hash ?? DUMMY_HASH);
    if (!user || !ok) return res.status(401).json({ error: "Invalid email or password." });
    setSession(res, user.id);
    res.json({ user: { id: user.id, email: user.email } });
  }),
);

authRouter.post("/logout", (_req, res) => {
  clearSession(res);
  res.json({ ok: true });
});

// 200 with { user: null } when signed out, so the admin page can check the session without
// triggering a failed request on every visit.
authRouter.get(
  "/me",
  ah(async (req, res) => {
    const user = await getSessionUser(req);
    res.json({ user: user ? { id: user.id, email: user.email } : null });
  }),
);
