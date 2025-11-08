-- Ensure video-uploads bucket exists and is public for thumbnail accessibility
INSERT INTO storage.buckets (id, name, public)
VALUES ('video-uploads', 'video-uploads', true)
ON CONFLICT (id) DO NOTHING;

-- Public read access for video-uploads objects
CREATE POLICY IF NOT EXISTS "Video uploads are publicly accessible"
ON storage.objects
FOR SELECT
USING (bucket_id = 'video-uploads');

-- Allow users to upload into a folder named by their auth uid
CREATE POLICY IF NOT EXISTS "Users can upload to video-uploads"
ON storage.objects
FOR INSERT
WITH CHECK (
  bucket_id = 'video-uploads'
  AND auth.uid()::text = (storage.foldername(name))[1]
);

-- Allow users to update their own uploaded files
CREATE POLICY IF NOT EXISTS "Users can update their own video-uploads"
ON storage.objects
FOR UPDATE
USING (
  bucket_id = 'video-uploads'
  AND auth.uid()::text = (storage.foldername(name))[1]
);

-- Allow users to delete their own uploaded files
CREATE POLICY IF NOT EXISTS "Users can delete their own video-uploads"
ON storage.objects
FOR DELETE
USING (
  bucket_id = 'video-uploads'
  AND auth.uid()::text = (storage.foldername(name))[1]
);