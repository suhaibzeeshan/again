-- Create storage bucket for video generation uploads
INSERT INTO storage.buckets (id, name, public)
VALUES ('video-uploads', 'video-uploads', true);

-- Create RLS policies for video-uploads bucket
CREATE POLICY "Allow authenticated users to upload images"
ON storage.objects
FOR INSERT
TO authenticated
WITH CHECK (
  bucket_id = 'video-uploads' 
  AND auth.uid()::text = (storage.foldername(name))[1]
);

CREATE POLICY "Allow public read access to uploaded images"
ON storage.objects
FOR SELECT
TO public
USING (bucket_id = 'video-uploads');

CREATE POLICY "Allow users to delete their own images"
ON storage.objects
FOR DELETE
TO authenticated
USING (
  bucket_id = 'video-uploads' 
  AND auth.uid()::text = (storage.foldername(name))[1]
);