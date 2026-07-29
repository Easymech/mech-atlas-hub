-- Drop old public read policies
DROP POLICY IF EXISTS "Public read access for diagnostic images" ON storage.objects;
DROP POLICY IF EXISTS "Public read access for content images" ON storage.objects;
DROP POLICY IF EXISTS "Anyone can view content images" ON storage.objects;

-- Owner-only read on diagnostic-images (folder prefix = auth.uid())
CREATE POLICY "Owners can read their diagnostic images"
ON storage.objects FOR SELECT
TO authenticated
USING (
  bucket_id = 'diagnostic-images'
  AND (storage.foldername(name))[1] = auth.uid()::text
);

-- Authenticated read for content-images
CREATE POLICY "Authenticated can read content images"
ON storage.objects FOR SELECT
TO authenticated
USING (bucket_id = 'content-images');