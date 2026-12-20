import { QueryClient } from "@tanstack/react-query";
import { matchRoutes } from "react-router-dom";
import { describe, expect, it } from "vitest";
import { createRoutes } from "@/routes";

// Match routes without rendering: loaders need the API, which the test run lacks.
describe("App routing", () => {
  const routes = createRoutes(new QueryClient());
  const leaf = (path) => matchRoutes(routes, path)?.at(-1)?.route;

  it("matches a page for / instead of the 404 route", () => {
    expect(leaf("/")?.index).toBe(true);
  });
  it.each(["/about", "/services", "/projects", "/contact", "/admin"])("matches %s", (p) => {
    expect(leaf(p)?.path).toBe(p.slice(1));
  });
  it("matches project detail pages", () => {
    expect(leaf("/projects/abc")?.path).toBe("projects/:id");
  });
  it("falls back to the 404 route for unknown paths", () => {
    expect(leaf("/nope")?.path).toBe("*");
  });
});
