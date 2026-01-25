-- Create users table (extends Supabase auth.users)
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID REFERENCES auth.users(id) PRIMARY KEY,
  email TEXT NOT NULL,
  full_name TEXT,
  role TEXT DEFAULT 'talent_head',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create jobs table
CREATE TABLE IF NOT EXISTS public.jobs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  title TEXT NOT NULL,
  description TEXT,
  description_file_url TEXT,
  criteria JSONB, -- Array of 8 criteria points
  voice_questions JSONB, -- Array of 8 voice interview questions
  published BOOLEAN DEFAULT FALSE,
  public_link_id TEXT UNIQUE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create submissions table
CREATE TABLE IF NOT EXISTS public.submissions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  job_id UUID REFERENCES public.jobs(id) ON DELETE CASCADE NOT NULL,
  candidate_email TEXT NOT NULL,
  candidate_name TEXT,
  resume_text TEXT,
  resume_file_url TEXT,
  resume_score JSONB, -- 8 point scorecard
  voice_interview_completed BOOLEAN DEFAULT FALSE,
  voice_interview_answers JSONB, -- Array of answers with audio URLs
  voice_interview_score JSONB, -- 8 point scorecard
  voice_interview_invite_sent_at TIMESTAMP WITH TIME ZONE,
  voice_interview_link_id TEXT UNIQUE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable Row Level Security
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.jobs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.submissions ENABLE ROW LEVEL SECURITY;

-- Profiles policies
CREATE POLICY "Users can view own profile"
  ON public.profiles FOR SELECT
  USING (auth.uid() = id);

CREATE POLICY "Users can update own profile"
  ON public.profiles FOR UPDATE
  USING (auth.uid() = id);

CREATE POLICY "Users can insert own profile"
  ON public.profiles FOR INSERT
  WITH CHECK (auth.uid() = id);

-- Jobs policies
CREATE POLICY "Users can view own jobs"
  ON public.jobs FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can create jobs"
  ON public.jobs FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own jobs"
  ON public.jobs FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own jobs"
  ON public.jobs FOR DELETE
  USING (auth.uid() = user_id);

-- Public can view published jobs by public link
CREATE POLICY "Anyone can view published jobs by public_link_id"
  ON public.jobs FOR SELECT
  USING (published = TRUE AND public_link_id IS NOT NULL);

-- Submissions policies
CREATE POLICY "Users can view submissions for own jobs"
  ON public.submissions FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.jobs
      WHERE jobs.id = submissions.job_id
      AND jobs.user_id = auth.uid()
    )
  );

CREATE POLICY "Anyone can create submissions for published jobs"
  ON public.submissions FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.jobs
      WHERE jobs.id = job_id
      AND jobs.published = TRUE
    )
  );

CREATE POLICY "Candidates can view own submission by link"
  ON public.submissions FOR SELECT
  USING (voice_interview_link_id IS NOT NULL);

CREATE POLICY "Candidates can update own submission by link"
  ON public.submissions FOR UPDATE
  USING (voice_interview_link_id IS NOT NULL);

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_jobs_user_id ON public.jobs(user_id);
CREATE INDEX IF NOT EXISTS idx_jobs_public_link_id ON public.jobs(public_link_id);
CREATE INDEX IF NOT EXISTS idx_submissions_job_id ON public.submissions(job_id);
CREATE INDEX IF NOT EXISTS idx_submissions_voice_link_id ON public.submissions(voice_interview_link_id);

-- Create updated_at trigger function
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Add triggers for updated_at
CREATE TRIGGER update_profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_jobs_updated_at
  BEFORE UPDATE ON public.jobs
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_submissions_updated_at
  BEFORE UPDATE ON public.submissions
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Create function to handle new user creation
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, email, full_name)
  VALUES (
    NEW.id,
    NEW.email,
    NEW.raw_user_meta_data->>'full_name'
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger to create profile on signup
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user();

-- Create storage buckets
INSERT INTO storage.buckets (id, name, public)
VALUES
  ('resumes', 'resumes', false),
  ('job-descriptions', 'job-descriptions', false),
  ('voice-recordings', 'voice-recordings', false)
ON CONFLICT (id) DO NOTHING;

-- Storage policies for resumes
CREATE POLICY "Users can upload resumes"
  ON storage.objects FOR INSERT
  WITH CHECK (bucket_id = 'resumes');

CREATE POLICY "Users can view own resumes"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'resumes');

-- Storage policies for job descriptions
CREATE POLICY "Users can upload job descriptions"
  ON storage.objects FOR INSERT
  WITH CHECK (
    bucket_id = 'job-descriptions'
    AND auth.uid()::text = (storage.foldername(name))[1]
  );

CREATE POLICY "Users can view own job descriptions"
  ON storage.objects FOR SELECT
  USING (
    bucket_id = 'job-descriptions'
    AND auth.uid()::text = (storage.foldername(name))[1]
  );

-- Storage policies for voice recordings
CREATE POLICY "Anyone can upload voice recordings"
  ON storage.objects FOR INSERT
  WITH CHECK (bucket_id = 'voice-recordings');

CREATE POLICY "Users can view voice recordings for own jobs"
  ON storage.objects FOR SELECT
  USING (
    bucket_id = 'voice-recordings'
  );
