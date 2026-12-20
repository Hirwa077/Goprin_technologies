import { describe, expect, it } from "vitest";
import { safeUrl, contactPath } from "@/lib/site";

describe("Project website links", () => {
  it("allows normal HTTPS project links", () => {
    expect(safeUrl("https://example.com/demo")).toBe("https://example.com/demo");
  });
  it("does not allow executable URLs", () => {
    expect(safeUrl("javascript:alert(1)")).toBe("");
  });
});

describe("contactPath", () => {
  it("pre-selects the service through an encoded query string", () => {
    expect(contactPath("Wi-Fi & CCTV Installation")).toBe(
      "/contact?service=Wi-Fi%20%26%20CCTV%20Installation",
    );
  });
});
