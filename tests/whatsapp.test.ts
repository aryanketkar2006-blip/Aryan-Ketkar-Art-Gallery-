import { describe, expect, it } from "vitest";
import { validWa, waLink } from "../src/lib/whatsapp";
describe("whatsapp", () => {
  it("accepts digits with country code", () => expect(validWa("919876543210")).toBe(true));
  it("rejects plus signs, spaces, letters, empty and too short", () => {
    for (const n of ["+919876543210", "91 98765 43210", "abc", "", "12345"]) expect(validWa(n)).toBe(false);
  });
  it("encodes the message", () => expect(waLink("919876543210", "Hi & hello")).toBe("https://wa.me/919876543210?text=Hi%20%26%20hello"));
});
