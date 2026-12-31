import { expect, test } from "vitest";
import { rideLink, messageLinks } from "../src/model";
test("location and ride choices survive the handoff", () => {
  const url = new URL(rideLink("/", "dusk", "chase", "#at=asan"));
  expect(url.origin).toBe("https://yatrakathmandu.com");
  expect(url.searchParams.get("t")).toBe("dusk");
  expect(url.hash).toBe("#at=asan");
});
test("email drafts preserve punctuation and newlines", () => {
  const body = "Hello & नमस्ते\nWhere?";
  for (const href of Object.values(messageLinks("A question", body)))
    expect(new URL(href).searchParams.get("body")).toBe(body);
});
