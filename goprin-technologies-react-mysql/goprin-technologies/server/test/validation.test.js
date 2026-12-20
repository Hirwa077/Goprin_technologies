import test from "node:test";
import assert from "node:assert/strict";
import { safeUrl, inquirySchema, projectSchema } from "../src/validation.js";

test("safeUrl allows http(s) and rejects executable URLs", () => {
  assert.equal(safeUrl("https://example.com/demo"), "https://example.com/demo");
  assert.equal(safeUrl("javascript:alert(1)"), "");
  assert.equal(safeUrl("not a url"), "");
});

test("inquiry schema rejects short messages and bad emails", () => {
  const base = {
    full_name: "Jane Doe",
    email: "jane@example.com",
    phone: "",
    subject: "Hello",
    service: "",
    message: "A long enough message.",
    trap: "",
  };
  assert.ok(inquirySchema.safeParse(base).success);
  assert.ok(!inquirySchema.safeParse({ ...base, message: "short" }).success);
  assert.ok(!inquirySchema.safeParse({ ...base, email: "nope" }).success);
});

test("project schema only accepts http(s) image and link URLs", () => {
  const base = {
    name: "A",
    description: "B",
    category: "Web Development",
    image_urls: ["https://x.test/a.png"],
    features: "",
    technologies: "",
    demo_url: "",
    website_url: "",
    completion_date: null,
    published: true,
    featured: false,
  };
  assert.ok(projectSchema.safeParse(base).success);
  assert.ok(!projectSchema.safeParse({ ...base, image_urls: ["javascript:alert(1)"] }).success);
  assert.ok(!projectSchema.safeParse({ ...base, demo_url: "javascript:alert(1)" }).success);
});
