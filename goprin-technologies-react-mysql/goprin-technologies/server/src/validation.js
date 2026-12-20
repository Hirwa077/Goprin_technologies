import { z } from "zod";

// Only http(s) links are allowed for anything rendered as a link or image source.
export function safeUrl(url) {
  try {
    const u = new URL(url);
    return ["https:", "http:"].includes(u.protocol) ? url : "";
  } catch {
    return "";
  }
}

const optionalUrl = z
  .string()
  .trim()
  .max(2048)
  .refine((v) => v === "" || safeUrl(v) !== "", "Must be a valid http(s) URL");

export const inquirySchema = z.object({
  full_name: z.string().trim().min(2).max(120),
  email: z.email().max(254),
  phone: z.string().trim().max(40),
  subject: z.string().trim().min(2).max(200),
  service: z.string().max(120),
  message: z.string().trim().min(10).max(5000),
  trap: z.string().max(500),
});

export const loginSchema = z.object({
  email: z.string().trim().min(3).max(254),
  password: z.string().min(1).max(200),
});

export const projectSchema = z.object({
  name: z.string().trim().min(1).max(200),
  description: z.string().trim().min(1).max(5000),
  category: z.string().trim().min(1).max(100),
  image_urls: z
    .array(
      z
        .string()
        .trim()
        .max(2048)
        .refine((v) => safeUrl(v) !== ""),
    )
    .max(20),
  features: z.string().max(10000),
  technologies: z.string().trim().max(1000),
  demo_url: optionalUrl,
  website_url: optionalUrl,
  completion_date: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/)
    .nullable(),
  published: z.boolean(),
  featured: z.boolean(),
});

export const serviceSchema = z.object({
  name: z.string().trim().min(1).max(200),
  description: z.string().trim().min(1).max(5000),
  details: z.string().max(5000),
  visible: z.boolean(),
});

export const companySchema = z.object({
  headline: z.string().trim().min(1).max(300),
  description: z.string().trim().min(1).max(5000),
  about: z.string().trim().min(1).max(5000),
  phone: z.string().trim().min(1).max(50),
  email: z.email().max(254),
});

export const statusSchema = z.object({ status: z.enum(["pending", "contacted", "completed"]) });
