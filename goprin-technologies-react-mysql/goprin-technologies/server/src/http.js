import { z } from "zod";

// Express 4 does not catch rejected promises from async handlers; this wrapper forwards them.
export const ah = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

// Cross-site pages cannot add a custom header without a CORS preflight (which we never allow),
// so requiring it on every state-changing request blocks CSRF on top of SameSite cookies.
export function requireCustomHeader(req, res, next) {
  if (["GET", "HEAD", "OPTIONS"].includes(req.method)) return next();
  if (req.get("x-requested-with") !== "goprin") {
    return res.status(403).json({ error: "Forbidden." });
  }
  next();
}

export function errorHandler(err, _req, res, _next) {
  if (err instanceof z.ZodError) {
    return res.status(400).json({ error: "Please check the details and try again." });
  }
  if (err?.type === "entity.parse.failed") {
    return res.status(400).json({ error: "Invalid request." });
  }
  console.error(err);
  res.status(500).json({ error: "Something went wrong. Please try again." });
}
