-- 1) Subscriptions: only the server may write
DROP POLICY IF EXISTS "Users can insert their own subscription" ON public.user_subscriptions;
REVOKE INSERT, UPDATE, DELETE, TRUNCATE ON public.user_subscriptions FROM anon, authenticated;
REVOKE ALL ON public.user_subscriptions FROM anon;
GRANT SELECT ON public.user_subscriptions TO authenticated;
GRANT ALL ON public.user_subscriptions TO service_role;

ALTER TABLE public.user_subscriptions
  ADD COLUMN IF NOT EXISTS status text NOT NULL DEFAULT 'active',
  ADD COLUMN IF NOT EXISTS current_period_end timestamptz,
  ADD COLUMN IF NOT EXISTS cancel_at_period_end boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS stripe_customer_id text,
  ADD COLUMN IF NOT EXISTS stripe_subscription_id text,
  ADD COLUMN IF NOT EXISTS price_id text,
  ADD COLUMN IF NOT EXISTS environment text;

UPDATE public.user_subscriptions
  SET current_period_end = expires_at
  WHERE current_period_end IS NULL AND expires_at IS NOT NULL;

CREATE INDEX IF NOT EXISTS idx_user_subscriptions_stripe_sub ON public.user_subscriptions (stripe_subscription_id);
CREATE INDEX IF NOT EXISTS idx_user_subscriptions_stripe_cus ON public.user_subscriptions (stripe_customer_id);

-- 2) Server-side plan check (helper lives in a schema not exposed by the API)
CREATE SCHEMA IF NOT EXISTS private;
GRANT USAGE ON SCHEMA private TO authenticated, service_role;

CREATE OR REPLACE FUNCTION private.has_active_plan(_user_id uuid, _required public.subscription_plan)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT CASE
    WHEN _required = 'free' THEN true
    WHEN _user_id IS NULL THEN false
    ELSE EXISTS (
      SELECT 1 FROM public.user_subscriptions s
      WHERE s.user_id = _user_id
        AND s.status IN ('active', 'trialing')
        AND (s.current_period_end IS NULL OR s.current_period_end > now())
        AND (CASE s.plan WHEN 'elite' THEN 2 WHEN 'pro' THEN 1 ELSE 0 END)
            >= (CASE _required WHEN 'elite' THEN 2 WHEN 'pro' THEN 1 ELSE 0 END)
    )
  END
$$;
REVOKE EXECUTE ON FUNCTION private.has_active_plan(uuid, public.subscription_plan) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION private.has_active_plan(uuid, public.subscription_plan) TO authenticated, service_role;

CREATE OR REPLACE FUNCTION public.current_user_has_plan(_required public.subscription_plan)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT private.has_active_plan(auth.uid(), _required)
$$;
REVOKE EXECUTE ON FUNCTION public.current_user_has_plan(public.subscription_plan) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.current_user_has_plan(public.subscription_plan) TO authenticated, service_role;

-- 3) Fault codes: basic columns public, technical columns only for active ELITE
REVOKE SELECT ON public.fault_codes FROM anon, authenticated;
GRANT SELECT (id, code, brand, model, machine_type, system, description, severity, risk_level, module, code_type, data_source, created_at, updated_at)
  ON public.fault_codes TO anon, authenticated;
GRANT ALL ON public.fault_codes TO service_role;

CREATE OR REPLACE FUNCTION public.get_fault_code_details(_ids uuid[])
RETURNS TABLE (
  id uuid,
  probable_causes text[],
  recommended_tests text[],
  solutions text[],
  symptoms text[],
  step_by_step_diagnosis text[],
  tools_needed text[],
  impact text,
  repair_time varchar
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT f.id, f.probable_causes, f.recommended_tests, f.solutions, f.symptoms,
         f.step_by_step_diagnosis, f.tools_needed, f.impact, f.repair_time
  FROM public.fault_codes f
  WHERE private.has_active_plan(auth.uid(), 'elite')
    AND f.id = ANY (_ids[1:500])
$$;
REVOKE EXECUTE ON FUNCTION public.get_fault_code_details(uuid[]) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.get_fault_code_details(uuid[]) TO authenticated, service_role;

-- symptom search only returns ids/scores; run with owner rights so it keeps working
ALTER FUNCTION public.search_by_symptoms(text[], integer) SECURITY DEFINER;