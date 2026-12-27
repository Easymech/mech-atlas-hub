REVOKE EXECUTE ON FUNCTION public.search_by_symptoms(text[], integer) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.search_by_symptoms(text[], integer) TO service_role;
COMMENT ON FUNCTION public.search_by_symptoms(text[], integer) IS 'Deprecated symptom feature: not callable by application users; prevents probing protected technical fields.';