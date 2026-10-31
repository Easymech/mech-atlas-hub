DROP POLICY IF EXISTS "Authenticated users can upload diagnostic images" ON storage.objects;

CREATE POLICY "PRO users can upload own diagnostic images"
ON storage.objects
FOR INSERT
TO authenticated
WITH CHECK (
  bucket_id = 'diagnostic-images'
  AND (storage.foldername(name))[1] = (auth.uid())::text
  AND public.current_user_has_plan('pro'::public.subscription_plan)
);