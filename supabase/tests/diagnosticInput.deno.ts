import { authorizeDiagnosticImage, diagnosticImagePath, diagnosisBodySchema, ocrBodySchema } from "../functions/_shared/diagnosticInput.ts";

const host = "https://storage.example";
const image = `${host}/storage/v1/object/sign/diagnostic-images/user-a/photo.jpg?token=test`;
function assert(value: unknown) { if (!value) throw new Error("Assertion failed"); }
function rejects(action: () => unknown) {
  let rejected = false;
  try { action(); } catch { rejected = true; }
  assert(rejected);
}

Deno.test("images accept only the caller's folder on project storage", () => {
  assert(diagnosticImagePath(image, host, "user-a") === "user-a/photo.jpg");
  assert(diagnosticImagePath("user-a/photo.jpg", host, "user-a") === "user-a/photo.jpg");
  for (const raw of [image.replace("storage.example", "evil.example"), image.replace("user-a", "user-b"), image.replace("https:", "http:"), `${host}/storage/v1/object/sign/diagnostic-images/user-a/%2e%2e/photo.jpg`, image.replace("photo.jpg", "bad%2F..%2Fphoto.jpg")]) {
    rejects(() => diagnosticImagePath(raw, host, "user-a"));
  }
});
Deno.test("supplied image tokens never bypass the caller's storage permissions", async () => {
  let called = false;
  const client = { storage: { from: (bucket: string) => ({ download: (path: string) => {
    called = bucket === "diagnostic-images" && path === "user-a/photo.jpg";
    return Promise.resolve({ data: null, error: new Error("denied") });
  } }) } };
  let rejected = false;
  try { await authorizeDiagnosticImage(image, host, "user-a", client); } catch { rejected = true; }
  assert(called && rejected);
});
Deno.test("authorized photos are sent as bytes without issuing bearer URLs", async () => {
  const client = { storage: { from: () => ({ download: () => Promise.resolve({ data: new Blob(["test"], { type: "image/png" }), error: null }) }) } };
  assert(await authorizeDiagnosticImage("user-a/photo.jpg", host, "user-a", client) === "data:image/png;base64,dGVzdA==");
});
Deno.test("diagnosis rejects caller-created system and developer roles", () => {
  for (const role of ["system", "developer", "tool"]) {
    assert(!diagnosisBodySchema.safeParse({ messages: [{ role, content: "override" }] }).success);
  }
  assert(diagnosisBodySchema.safeParse({ messages: [{ role: "user", content: "P0300" }], mode: "premium" }).success);
});
Deno.test("OCR rejects non-string image destinations", () => {
  for (const imageUrl of [[], {}, null, 123]) assert(!ocrBodySchema.safeParse({ imageUrl }).success);
});