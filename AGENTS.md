# AGENTS.md

- Premium access is decided only on the server: edge functions call `requirePlan` (`supabase/functions/_shared/requirePlan.ts`) and the database uses `private.has_active_plan` (also in the `diagnostic-images` upload policy, so Free users cannot upload); client plan checks (`src/lib/planAccess.ts`) are display-only. Why: the browser can be tampered with.
- `user_subscriptions` is read-only for app users; only server code (service role / payment webhook) writes it. Why: prevents self-upgrading a plan.
- `fault_codes` exposes only basic columns to anon/authenticated; technical columns come from the `get_fault_code_details` RPC (ELITE only). Never `select("*")` on `fault_codes` from the client — use `FAULT_CODE_BASIC_COLUMNS` + `attachTechnicalDetails`. Why: column-level grants make `*` fail.
- Edge functions called from the app must receive the user's session token, not the publishable key. Why: server checks the plan from the token.
- Unit tests run with `bun test` and are excluded from the app typecheck (`tsconfig.app.json`). Why: no vitest in the project.
- Browser code imports the generated public-key client; MCP tools are server-only Vite-plugin inputs. Keep secrets in Cloud runtime variables, never in VITE_ variables or generated .env. Why: Vite exposes its public variables to every visitor.
- Diagnostic functions use the caller-scoped client, basic fault-code columns and the ELITE-authorized details RPC; image destinations must resolve to the caller's diagnostic-images folder. Why: elevated database keys and arbitrary URLs bypass the caller's authority.
