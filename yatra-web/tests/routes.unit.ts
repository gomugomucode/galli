import { expect, test } from "vitest";
import routes from "../src/routes.json";
test("site routes and metadata describe the Butwal project", () => {
  expect(Object.keys(routes)).toEqual(["/", "/routes/", "/about/"]);
  for (const page of Object.values(routes)) {
    expect(page.title).toContain("GALLI");
    expect(page.description).toMatch(/Butwal/i);
  }
});
