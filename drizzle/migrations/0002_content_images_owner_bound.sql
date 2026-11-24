DROP POLICY IF EXISTS "Authenticated can read content images" ON storage.objects;
DROP POLICY IF EXISTS "Authenticated users can upload content images" ON storage.objects;
CREATE POLICY "Owners can read their content images" ON storage.objects FOR SELECT TO authenticated
USING (bucket_id = 'content-images' AND (storage.foldername(name))[1] = (select auth.uid()::text));
CREATE POLICY "Owners can upload their content images" ON storage.objects FOR INSERT TO authenticated
WITH CHECK (bucket_id = 'content-images' AND (storage.foldername(name))[1] = (select auth.uid()::text));