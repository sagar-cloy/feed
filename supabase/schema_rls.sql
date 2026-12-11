-- Supabase PostgreSQL Schema & Row Level Security (RLS) Policies
-- Portable schema for external Supabase deployment

CREATE TABLE IF NOT EXISTS public.users (
  id SERIAL PRIMARY KEY,
  uid TEXT NOT NULL UNIQUE,
  email TEXT NOT NULL,
  display_name TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

CREATE TABLE IF NOT EXISTS public.analysis_sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id INTEGER NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  source_type TEXT NOT NULL CHECK (source_type IN ('text', 'csv', 'sample')),
  total_responses INTEGER NOT NULL,
  positive_count INTEGER NOT NULL,
  negative_count INTEGER NOT NULL,
  neutral_count INTEGER NOT NULL,
  overall_sentiment TEXT NOT NULL,
  raw_responses JSONB NOT NULL,
  analysis_result JSONB NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

CREATE TABLE IF NOT EXISTS public.feedback_items (
  id SERIAL PRIMARY KEY,
  session_id UUID NOT NULL REFERENCES public.analysis_sessions(id) ON DELETE CASCADE,
  response_index INTEGER NOT NULL,
  content TEXT NOT NULL,
  sentiment TEXT NOT NULL CHECK (sentiment IN ('positive', 'negative', 'neutral')),
  topics JSONB NOT NULL
);

ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.analysis_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.feedback_items ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can read own profile"
  ON public.users FOR SELECT
  USING (auth.uid()::text = uid);

CREATE POLICY "Users can read own analysis sessions"
  ON public.analysis_sessions FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.users
      WHERE users.id = analysis_sessions.user_id
      AND users.uid = auth.uid()::text
    )
  );

CREATE POLICY "Users can insert own analysis sessions"
  ON public.analysis_sessions FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.users
      WHERE users.id = analysis_sessions.user_id
      AND users.uid = auth.uid()::text
    )
  );

CREATE POLICY "Users can delete own analysis sessions"
  ON public.analysis_sessions FOR DELETE
  USING (
    EXISTS (
      SELECT 1 FROM public.users
      WHERE users.id = analysis_sessions.user_id
      AND users.uid = auth.uid()::text
    )
  );

CREATE POLICY "Users can read own feedback items"
  ON public.feedback_items FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.analysis_sessions s
      JOIN public.users u ON u.id = s.user_id
      WHERE s.id = feedback_items.session_id
      AND u.uid = auth.uid()::text
    )
  );
