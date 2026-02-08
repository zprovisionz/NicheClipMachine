/*
  # Create episodes table

  1. New Tables
    - `episodes`
      - `id` (uuid, primary key)
      - `user_id` (uuid, references profiles)
      - `title` (text, not null)
      - `source_type` (text, 'file' or 'url')
      - `source_url` (text, nullable)
      - `file_path` (text, nullable)
      - `duration_seconds` (integer, nullable)
      - `status` (text, default 'uploading')
      - `transcript_text` (text, nullable)
      - `transcript_segments` (jsonb, nullable)
      - `created_at` (timestamptz, default now())
  2. Security
    - Enable RLS
    - Users can CRUD their own episodes
  3. Indexes
    - user_id for fast lookups
    - created_at for ordering
*/

CREATE TABLE IF NOT EXISTS episodes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  title text NOT NULL DEFAULT '',
  source_type text NOT NULL DEFAULT 'file' CHECK (source_type IN ('file', 'url')),
  source_url text,
  file_path text,
  duration_seconds integer,
  status text NOT NULL DEFAULT 'uploading' CHECK (status IN ('uploading', 'transcribing', 'generating', 'ready', 'failed')),
  transcript_text text,
  transcript_segments jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE episodes ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can read own episodes"
  ON episodes FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own episodes"
  ON episodes FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own episodes"
  ON episodes FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own episodes"
  ON episodes FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

CREATE INDEX IF NOT EXISTS idx_episodes_user_id ON episodes(user_id);
CREATE INDEX IF NOT EXISTS idx_episodes_created_at ON episodes(created_at DESC);
