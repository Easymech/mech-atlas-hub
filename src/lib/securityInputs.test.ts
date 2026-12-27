import { expect, test } from "bun:test";
import { literalSearchPattern, safeNextPath } from "./securityInputs";

test("login accepts a local destination", () => {
  expect(safeNextPath("/minha-conta?tab=security", "https://app.example")).toBe("/minha-conta?tab=security");
});
test("login rejects slash-backslash and protocol-relative external destinations", () => {
  for (const path of ["/\\evil.example", "//evil.example", "/\n/evil.example", "https://evil.example"]) {
    expect(safeNextPath(path, "https://app.example")).toBeNull();
  }
});
test("search filter syntax stays within a quoted literal", () => {
  expect(JSON.parse(literalSearchPattern('P0300,code.not.is.null)"'))).toBe('%P0300,code.not.is.null)"%');
});
test("search escapes user-supplied wildcards", () => {
  expect(JSON.parse(literalSearchPattern("%_*"))).toBe("%\\%\\_\\*%");
});