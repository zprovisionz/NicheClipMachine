/*
  # Create clips table

  1. New Tables
    - `clips`
      - `id` (uuid, primary key)
      - `episode_id` (uuid, references episodes)
      - `user_id` (uuid, references profiles)
      - `clip_type` (text: short_video, x_thread, linkedin_carousel, quote_graphic)
      - `title` (text)
      - `content` (jsonb, structured clip content)
      - `virality_score` (integer, 0-100)
      - `compliance_flags` (jsonb, array of flag objects)
      - `status` (text: draft, approved, exported)
      - `created_at` (timestamptz)
  2. Security
    - Enable RLS
    - Users can CRUD their own clips
  3. Indexes
    - episode_id, user_id
*/

CREATE TABLE IF NOT EXISTS clips (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  episode_id uuid NOT NULL REFERENCES episodes(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  clip_type text NOT NULL CHECK (clip_type IN ('short_video', 'x_thread', 'linkedin_carousel', 'quote_graphic')),
  title text NOT NULL DEFAULT '',
  content jsonb NOT NULL DEFAULT '{}'::jsonb,
  virality_score integer NOT NULL DEFAULT 0 CHECK (virality_score >= 0 AND virality_score <= 100),
  compliance_flags jsonb NOT NULL DEFAULT '[]'::jsonb,
  status text NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'approved', 'exported')),
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE clips ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can read own clips"
  ON clips FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own clips"
  ON clips FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own clips"
  ON clips FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own clips"
  ON clips FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

CREATE INDEX IF NOT EXISTS idx_clips_episode_id ON clips(episode_id);
CREATE INDEX IF NOT EXISTS idx_clips_user_id ON clips(user_id);
