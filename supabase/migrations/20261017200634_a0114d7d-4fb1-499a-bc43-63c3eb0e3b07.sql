CREATE OR REPLACE FUNCTION public.search_by_symptoms(terms text[], max_results int DEFAULT 15)
RETURNS TABLE(id uuid, score int, matched text[])
LANGUAGE sql STABLE SECURITY INVOKER SET search_path = public
AS $$
  WITH t AS (
    SELECT DISTINCT lower(translate(x, 'áàâãéêíóôõúçÁÀÂÃÉÊÍÓÔÕÚÇ', 'aaaaeeiooouc aaaaeeiooouc')) AS term
    FROM unnest(terms) x WHERE length(x) >= 3
  ),
  f AS (
    SELECT fc.id, fc.severity,
      lower(translate(coalesce(array_to_string(fc.symptoms,' '),''), 'áàâãéêíóôõúçÁÀÂÃÉÊÍÓÔÕÚÇ', 'aaaaeeiooouc aaaaeeiooouc')) AS sym,
      lower(translate(fc.description || ' ' || coalesce(array_to_string(fc.probable_causes,' '),''), 'áàâãéêíóôõúçÁÀÂÃÉÊÍÓÔÕÚÇ', 'aaaaeeiooouc aaaaeeiooouc')) AS other
    FROM public.fault_codes fc
  )
  SELECT f.id,
    sum(CASE WHEN f.sym LIKE '%'||t.term||'%' THEN 3 ELSE 0 END + CASE WHEN f.other LIKE '%'||t.term||'%' THEN 1 ELSE 0 END)::int AS score,
    array_agg(t.term) AS matched
  FROM f JOIN t ON f.sym LIKE '%'||t.term||'%' OR f.other LIKE '%'||t.term||'%'
  GROUP BY f.id, f.severity
  ORDER BY score DESC, count(*) DESC,
    CASE f.severity WHEN 'critical' THEN 0 WHEN 'high' THEN 1 WHEN 'medium' THEN 2 ELSE 3 END
  LIMIT least(max_results, 30);
$$;
GRANT EXECUTE ON FUNCTION public.search_by_symptoms(text[], int) TO anon, authenticated;