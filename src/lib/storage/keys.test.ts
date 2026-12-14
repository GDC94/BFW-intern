import { describe, expect, it } from "vitest";

import { ownerKey } from "./keys";

describe("ownerKey", () => {
  it("keeps the base key for the participant-side app (no owner)", () => {
    expect(ownerKey("bfw:brand:v1")).toBe("bfw:brand:v1");
    expect(ownerKey("bfw:brand:v1", undefined)).toBe("bfw:brand:v1");
  });
  it("scopes the key by owner id", () => {
    expect(ownerKey("bfw:files:v1", "p-01")).toBe("bfw:files:v1:p-01");
  });
});
