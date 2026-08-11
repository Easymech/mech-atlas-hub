
CREATE OR REPLACE VIEW public.fault_code_stats
WITH (security_invoker = true) AS
SELECT
  count(*)::bigint AS total,
  count(DISTINCT code_type)::bigint AS code_types,
  count(DISTINCT system)::bigint AS systems
FROM public.fault_codes;

GRANT SELECT ON public.fault_code_stats TO anon, authenticated;
GRANT ALL ON public.fault_code_stats TO service_role;
