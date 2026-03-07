
-- Create storage bucket for diagnostic images
INSERT INTO storage.buckets (id, name, public)
VALUES ('diagnostic-images', 'diagnostic-images', true)
ON CONFLICT (id) DO NOTHING;

-- Allow authenticated users to upload diagnostic images
CREATE POLICY "Authenticated users can upload diagnostic images"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (bucket_id = 'diagnostic-images');

-- Allow public read access to diagnostic images
CREATE POLICY "Public read access for diagnostic images"
ON storage.objects FOR SELECT
TO public
USING (bucket_id = 'diagnostic-images');

-- Allow users to delete their own diagnostic images
CREATE POLICY "Users can delete their own diagnostic images"
ON storage.objects FOR DELETE
TO authenticated
USING (bucket_id = 'diagnostic-images' AND (storage.foldername(name))[1] = auth.uid()::text);
