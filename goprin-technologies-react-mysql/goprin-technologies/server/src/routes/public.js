import { Router } from "express";
import { randomUUID } from "node:crypto";
import { rateLimit } from "express-rate-limit";
import { pool, toProject, toService } from "../db.js";
import { inquirySchema } from "../validation.js";
import { notifyOwner } from "../mailer.js";
import { ah } from "../http.js";

export const publicRouter = Router();

// Same data the original `readSite` server function returned: visible services, published
// projects (newest first, max 100) and the single company_content row.
publicRouter.get(
  "/site",
  ah(async (_req, res) => {
    const [[services], [projects], [company]] = await Promise.all([
      pool.query("SELECT * FROM services WHERE visible = 1 ORDER BY sort_order, id"),
      pool.query(
        "SELECT * FROM projects WHERE published = 1 ORDER BY created_at DESC, id LIMIT 100",
      ),
      pool.query("SELECT * FROM company_content WHERE id = 1"),
    ]);
    if (!company[0]) throw new Error("company_content row missing; run `npm run db:migrate`");
    res.json({
      services: services.map(toService),
      projects: projects.map(toProject),
      company: company[0],
    });
  }),
);

const inquiryLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: { error: "Too many messages. Please try again later or contact us directly." },
});

publicRouter.post(
  "/inquiries",
  inquiryLimiter,
  ah(async (req, res) => {
    const { trap, ...inquiry } = inquirySchema.parse(req.body);
    const id = randomUUID();
    await pool.query(
      `INSERT INTO contact_submissions (id, full_name, email, phone, subject, service, message)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        id,
        inquiry.full_name,
        inquiry.email,
        inquiry.phone,
        inquiry.subject,
        inquiry.service,
        inquiry.message,
      ],
    );
    // Honeypot: bots that fill the hidden field still get a success response and a stored row,
    // but the owner is not emailed (same behaviour as the original).
    if (!trap) {
      const result = await notifyOwner(inquiry);
      console.log("owner notification", JSON.stringify(result));
    }
    res.status(201).json({ ok: true });
  }),
);
