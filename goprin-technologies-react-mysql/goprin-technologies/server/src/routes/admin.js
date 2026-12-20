import { Router } from "express";
import { randomUUID } from "node:crypto";
import { pool, toProject, toService } from "../db.js";
import { requireAdmin } from "../auth.js";
import { ah } from "../http.js";
import { projectSchema, serviceSchema, companySchema, statusSchema } from "../validation.js";

export const adminRouter = Router();
adminRouter.use(requireAdmin);

const notFound = (res) => res.status(404).json({ error: "Not found." });

// Everything the dashboard needs in one call (mirrors the original 4 parallel queries).
adminRouter.get(
  "/content",
  ah(async (_req, res) => {
    const [[projects], [services], [inquiries], [company]] = await Promise.all([
      pool.query("SELECT * FROM projects ORDER BY created_at DESC, id LIMIT 100"),
      pool.query("SELECT * FROM services ORDER BY sort_order, id"),
      pool.query("SELECT * FROM contact_submissions ORDER BY created_at DESC, id LIMIT 100"),
      pool.query("SELECT * FROM company_content WHERE id = 1"),
    ]);
    res.json({
      projects: projects.map(toProject),
      services: services.map(toService),
      inquiries,
      company: company[0],
    });
  }),
);

/* ---------- projects ---------- */
const projectCols = [
  "name",
  "description",
  "category",
  "image_urls",
  "features",
  "technologies",
  "demo_url",
  "website_url",
  "completion_date",
  "published",
  "featured",
];
const projectValues = (p) => [
  p.name,
  p.description,
  p.category,
  JSON.stringify(p.image_urls),
  p.features,
  p.technologies,
  p.demo_url,
  p.website_url,
  p.completion_date,
  p.published ? 1 : 0,
  p.featured ? 1 : 0,
];

adminRouter.post(
  "/projects",
  ah(async (req, res) => {
    const p = projectSchema.parse(req.body);
    const id = randomUUID();
    await pool.query(
      `INSERT INTO projects (id, ${projectCols.join(", ")}) VALUES (?${", ?".repeat(projectCols.length)})`,
      [id, ...projectValues(p)],
    );
    res.status(201).json({ id });
  }),
);

adminRouter.put(
  "/projects/:id",
  ah(async (req, res) => {
    const p = projectSchema.parse(req.body);
    const [r] = await pool.query(
      `UPDATE projects SET ${projectCols.map((c) => `${c} = ?`).join(", ")} WHERE id = ?`,
      [...projectValues(p), req.params.id],
    );
    if (!r.affectedRows) return notFound(res);
    res.json({ ok: true });
  }),
);

adminRouter.patch(
  "/projects/:id/published",
  ah(async (req, res) => {
    const published = projectSchema.shape.published.parse(req.body?.published);
    const [r] = await pool.query("UPDATE projects SET published = ? WHERE id = ?", [
      published ? 1 : 0,
      req.params.id,
    ]);
    if (!r.affectedRows) return notFound(res);
    res.json({ ok: true });
  }),
);

adminRouter.delete(
  "/projects/:id",
  ah(async (req, res) => {
    const [r] = await pool.query("DELETE FROM projects WHERE id = ?", [req.params.id]);
    if (!r.affectedRows) return notFound(res);
    res.json({ ok: true });
  }),
);

/* ---------- services ---------- */
adminRouter.post(
  "/services",
  ah(async (req, res) => {
    const s = serviceSchema.parse(req.body);
    const id = randomUUID();
    // New services go to the end of the list.
    const [[{ next }]] = await pool.query(
      "SELECT COALESCE(MAX(sort_order), 0) + 1 AS next FROM services",
    );
    await pool.query(
      `INSERT INTO services (id, name, description, details, visible, sort_order)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [id, s.name, s.description, s.details, s.visible ? 1 : 0, next],
    );
    res.status(201).json({ id });
  }),
);

adminRouter.put(
  "/services/:id",
  ah(async (req, res) => {
    const s = serviceSchema.parse(req.body);
    const [r] = await pool.query(
      "UPDATE services SET name = ?, description = ?, details = ?, visible = ? WHERE id = ?",
      [s.name, s.description, s.details, s.visible ? 1 : 0, req.params.id],
    );
    if (!r.affectedRows) return notFound(res);
    res.json({ ok: true });
  }),
);

/* ---------- inquiries ---------- */
adminRouter.patch(
  "/inquiries/:id",
  ah(async (req, res) => {
    const { status } = statusSchema.parse(req.body);
    const [r] = await pool.query("UPDATE contact_submissions SET status = ? WHERE id = ?", [
      status,
      req.params.id,
    ]);
    if (!r.affectedRows) return notFound(res);
    res.json({ ok: true });
  }),
);

/* ---------- company settings ---------- */
adminRouter.put(
  "/company",
  ah(async (req, res) => {
    const c = companySchema.parse(req.body);
    await pool.query(
      "UPDATE company_content SET headline = ?, description = ?, about = ?, phone = ?, email = ? WHERE id = 1",
      [c.headline, c.description, c.about, c.phone, c.email],
    );
    res.json({ ok: true });
  }),
);
