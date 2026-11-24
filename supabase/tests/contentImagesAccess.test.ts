// Testes de acesso às imagens de conteúdo: cada usuário só vê e envia na própria pasta.
// Roda no banco real dentro de uma transação que sempre é desfeita (ROLLBACK).
import { describe, it, expect } from "bun:test";
import { spawnSync } from "node:child_process";

const A = "00000000-0000-4000-8000-00000000000a";
const B = "00000000-0000-4000-8000-00000000000b";
const hasDb = !!process.env.PGHOST || !!process.env.SUPABASE_DB_URL;

function asUser(uid: string, sql: string): { ok: boolean; out: string } {
  const script = `
BEGIN;
INSERT INTO storage.objects (bucket_id, name) VALUES ('content-images', '${B}/b.png');
SET LOCAL ROLE authenticated;
SELECT set_config('request.jwt.claims', '{"sub":"${uid}","role":"authenticated"}', true);
${sql};
ROLLBACK;`;
  const r = spawnSync("psql", ["-X", "-q", "-t", "-A", "-v", "ON_ERROR_STOP=1", "-c", script], { encoding: "utf8" });
  return { ok: r.status === 0, out: (r.stdout + r.stderr).trim() };
}

describe.skipIf(!hasDb)("imagens de conteúdo: só a própria pasta", () => {
  it("usuário envia imagem na própria pasta", () => {
    const r = asUser(A, `INSERT INTO storage.objects (bucket_id, name) VALUES ('content-images', '${A}/a.png')`);
    expect(r.ok).toBe(true);
  });

  it("usuário não envia imagem na pasta de outro", () => {
    const r = asUser(A, `INSERT INTO storage.objects (bucket_id, name) VALUES ('content-images', '${B}/x.png')`);
    expect(r.ok).toBe(false);
    expect(r.out).toContain("row-level security");
  });

  it("usuário não vê imagens da pasta de outro", () => {
    const r = asUser(A, `SELECT count(*) FROM storage.objects WHERE bucket_id='content-images' AND name='${B}/b.png'`);
    expect(r.out.split("\n").pop()).toBe("0");
  });

  it("dono vê a própria imagem", () => {
    const r = asUser(B, `SELECT count(*) FROM storage.objects WHERE bucket_id='content-images' AND name='${B}/b.png'`);
    expect(r.out.split("\n").pop()).toBe("1");
  });
});
