/*
  # Add Meeting Data Tables

  1. New Tables
    - `transcripts`
      - `id` (uuid, primary key)
      - `meeting_id` (uuid, references meetings)
      - `speaker_name` (text)
      - `speaker_id` (integer)
      - `content` (text)
      - `timestamp` (integer, seconds from meeting start)
      - `created_at` (timestamptz)
    
    - `action_items`
      - `id` (uuid, primary key)
      - `meeting_id` (uuid, references meetings)
      - `content` (text)
      - `assignee` (text, optional)
      - `completed` (boolean)
      - `timestamp` (integer, seconds from meeting start)
      - `created_at` (timestamptz)
    
    - `keywords`
      - `id` (uuid, primary key)
      - `meeting_id` (uuid, references meetings)
      - `word` (text)
      - `count` (integer)
      - `created_at` (timestamptz)
    
    - `sentiment_data`
      - `id` (uuid, primary key)
      - `meeting_id` (uuid, references meetings)
      - `timestamp` (integer, seconds from meeting start)
      - `sentiment` (text: 'positive', 'neutral', 'negative')
      - `score` (numeric, 0-100)
      - `created_at` (timestamptz)
    
    - `recordings`
      - `id` (uuid, primary key)
      - `meeting_id` (uuid, references meetings)
      - `url` (text)
      - `duration` (integer, seconds)
      - `file_size` (bigint, bytes)
      - `created_at` (timestamptz)
    
    - `speaker_stats`
      - `id` (uuid, primary key)
      - `meeting_id` (uuid, references meetings)
      - `speaker_name` (text)
      - `speaker_id` (integer)
      - `word_count` (integer)
      - `turn_count` (integer)
      - `avg_sentiment` (text)
      - `created_at` (timestamptz)

  2. Security
    - Enable RLS on all tables
    - Add policies for authenticated users to access data from their own meetings
*/

CREATE TABLE IF NOT EXISTS transcripts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  meeting_id uuid NOT NULL REFERENCES meetings(id) ON DELETE CASCADE,
  speaker_name text NOT NULL DEFAULT 'Unknown',
  speaker_id integer NOT NULL DEFAULT 0,
  content text NOT NULL,
  timestamp integer NOT NULL DEFAULT 0,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE transcripts ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view transcripts from own meetings"
  ON transcripts FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM meetings
      WHERE meetings.id = transcripts.meeting_id
      AND meetings.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can create transcripts for own meetings"
  ON transcripts FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM meetings
      WHERE meetings.id = transcripts.meeting_id
      AND meetings.user_id = auth.uid()
    )
  );

CREATE TABLE IF NOT EXISTS action_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  meeting_id uuid NOT NULL REFERENCES meetings(id) ON DELETE CASCADE,
  content text NOT NULL,
  assignee text,
  completed boolean DEFAULT false,
  timestamp integer NOT NULL DEFAULT 0,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE action_items ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view action items from own meetings"
  ON action_items FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM meetings
      WHERE meetings.id = action_items.meeting_id
      AND meetings.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can create action items for own meetings"
  ON action_items FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM meetings
      WHERE meetings.id = action_items.meeting_id
      AND meetings.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can update action items from own meetings"
  ON action_items FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM meetings
      WHERE meetings.id = action_items.meeting_id
      AND meetings.user_id = auth.uid()
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM meetings
      WHERE meetings.id = action_items.meeting_id
      AND meetings.user_id = auth.uid()
    )
  );

CREATE TABLE IF NOT EXISTS keywords (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  meeting_id uuid NOT NULL REFERENCES meetings(id) ON DELETE CASCADE,
  word text NOT NULL,
  count integer DEFAULT 1,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE keywords ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view keywords from own meetings"
  ON keywords FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM meetings
      WHERE meetings.id = keywords.meeting_id
      AND meetings.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can create keywords for own meetings"
  ON keywords FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM meetings
      WHERE meetings.id = keywords.meeting_id
      AND meetings.user_id = auth.uid()
    )
  );

CREATE TABLE IF NOT EXISTS sentiment_data (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  meeting_id uuid NOT NULL REFERENCES meetings(id) ON DELETE CASCADE,
  timestamp integer NOT NULL DEFAULT 0,
  sentiment text NOT NULL CHECK (sentiment IN ('positive', 'neutral', 'negative')),
  score numeric NOT NULL DEFAULT 50,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE sentiment_data ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view sentiment from own meetings"
  ON sentiment_data FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM meetings
      WHERE meetings.id = sentiment_data.meeting_id
      AND meetings.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can create sentiment for own meetings"
  ON sentiment_data FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM meetings
      WHERE meetings.id = sentiment_data.meeting_id
      AND meetings.user_id = auth.uid()
    )
  );

CREATE TABLE IF NOT EXISTS recordings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  meeting_id uuid NOT NULL REFERENCES meetings(id) ON DELETE CASCADE,
  url text NOT NULL,
  duration integer DEFAULT 0,
  file_size bigint DEFAULT 0,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE recordings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view recordings from own meetings"
  ON recordings FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM meetings
      WHERE meetings.id = recordings.meeting_id
      AND meetings.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can create recordings for own meetings"
  ON recordings FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM meetings
      WHERE meetings.id = recordings.meeting_id
      AND meetings.user_id = auth.uid()
    )
  );

CREATE TABLE IF NOT EXISTS speaker_stats (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  meeting_id uuid NOT NULL REFERENCES meetings(id) ON DELETE CASCADE,
  speaker_name text NOT NULL,
  speaker_id integer NOT NULL,
  word_count integer DEFAULT 0,
  turn_count integer DEFAULT 0,
  avg_sentiment text DEFAULT 'neutral',
  created_at timestamptz DEFAULT now()
);

ALTER TABLE speaker_stats ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view speaker stats from own meetings"
  ON speaker_stats FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM meetings
      WHERE meetings.id = speaker_stats.meeting_id
      AND meetings.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can create speaker stats for own meetings"
  ON speaker_stats FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM meetings
      WHERE meetings.id = speaker_stats.meeting_id
      AND meetings.user_id = auth.uid()
    )
  );

CREATE INDEX IF NOT EXISTS idx_transcripts_meeting ON transcripts(meeting_id);
CREATE INDEX IF NOT EXISTS idx_action_items_meeting ON action_items(meeting_id);
CREATE INDEX IF NOT EXISTS idx_keywords_meeting ON keywords(meeting_id);
CREATE INDEX IF NOT EXISTS idx_sentiment_meeting ON sentiment_data(meeting_id);
CREATE INDEX IF NOT EXISTS idx_recordings_meeting ON recordings(meeting_id);
CREATE INDEX IF NOT EXISTS idx_speaker_stats_meeting ON speaker_stats(meeting_id);