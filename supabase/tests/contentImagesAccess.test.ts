// Testes de acesso às imagens de conteúdo, contra o backend real e com login real.
// Cada usuário só pode ver e enviar arquivos na própria pasta (<id do usuário>/...).
// Requer duas sessões: TEST_TOKEN_A e TEST_TOKEN_B (tokens de dois usuários diferentes).
// Sem elas, os testes são pulados.
import { describe, it, expect, beforeAll } from "bun:test";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";

const URL = process.env.VITE_SUPABASE_URL!;
const KEY = process.env.VITE_SUPABASE_PUBLISHABLE_KEY!;
const TA = process.env.TEST_TOKEN_A;
const TB = process.env.TEST_TOKEN_B;
const BUCKET = "content-images";

const client = (t: string) =>
  createClient(URL, KEY, { global: { headers: { Authorization: `Bearer ${t}` } }, auth: { persistSession: false } });

const png = new Blob([new Uint8Array([137, 80, 78, 71])], { type: "image/png" });

describe.skipIf(!TA || !TB || !URL)("imagens de conteúdo: só a própria pasta", () => {
  let a: SupabaseClient, b: SupabaseClient, idA = "", idB = "";
  const file = `teste-${Date.now()}.png`;

  beforeAll(async () => {
    a = client(TA!); b = client(TB!);
    idA = (await a.auth.getUser(TA)).data.user!.id;
    idB = (await b.auth.getUser(TB)).data.user!.id;
  });

  it("usuário envia imagem na própria pasta", async () => {
    const { error } = await a.storage.from(BUCKET).upload(`${idA}/${file}`, png);
    expect(error).toBeNull();
  });

  it("usuário não envia imagem na pasta de outro", async () => {
    const { error } = await a.storage.from(BUCKET).upload(`${idB}/${file}`, png);
    expect(error).not.toBeNull();
  });

  it("dono consegue abrir a própria imagem", async () => {
    const { data, error } = await a.storage.from(BUCKET).createSignedUrl(`${idA}/${file}`, 60);
    expect(error).toBeNull();
    expect(data?.signedUrl).toBeTruthy();
  });

  it("outro usuário não consegue abrir a imagem", async () => {
    const { data } = await b.storage.from(BUCKET).createSignedUrl(`${idA}/${file}`, 60);
    expect(data?.signedUrl ?? null).toBeNull();
  });

  it("outro usuário não vê a lista da pasta", async () => {
    const { data } = await b.storage.from(BUCKET).list(idA);
    expect((data ?? []).length).toBe(0);
  });
});
