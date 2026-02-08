/*
  # Storage policies for episodes bucket

  1. Security
    - Authenticated users can upload to their own folder
    - Authenticated users can read their own files
    - Authenticated users can delete their own files
*/

CREATE POLICY "Users can upload own episode files"
  ON storage.objects FOR INSERT
  TO authenticated
  WITH CHECK (bucket_id = 'episodes' AND (storage.foldername(name))[1] = auth.uid()::text);

CREATE POLICY "Users can read own episode files"
  ON storage.objects FOR SELECT
  TO authenticated
  USING (bucket_id = 'episodes' AND (storage.foldername(name))[1] = auth.uid()::text);

CREATE POLICY "Users can delete own episode files"
  ON storage.objects FOR DELETE
  TO authenticated
  USING (bucket_id = 'episodes' AND (storage.foldername(name))[1] = auth.uid()::text);
