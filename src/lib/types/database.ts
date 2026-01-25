export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          email: string;
          full_name: string | null;
          role: string;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          email: string;
          full_name?: string | null;
          role?: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          email?: string;
          full_name?: string | null;
          role?: string;
          created_at?: string;
          updated_at?: string;
        };
      };
      jobs: {
        Row: {
          id: string;
          user_id: string;
          title: string;
          description: string | null;
          description_file_url: string | null;
          criteria: CriteriaPoint[] | null;
          voice_questions: VoiceQuestion[] | null;
          published: boolean;
          public_link_id: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          title: string;
          description?: string | null;
          description_file_url?: string | null;
          criteria?: CriteriaPoint[] | null;
          voice_questions?: VoiceQuestion[] | null;
          published?: boolean;
          public_link_id?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          title?: string;
          description?: string | null;
          description_file_url?: string | null;
          criteria?: CriteriaPoint[] | null;
          voice_questions?: VoiceQuestion[] | null;
          published?: boolean;
          public_link_id?: string | null;
          created_at?: string;
          updated_at?: string;
        };
      };
      submissions: {
        Row: {
          id: string;
          job_id: string;
          candidate_email: string;
          candidate_name: string | null;
          resume_text: string | null;
          resume_file_url: string | null;
          resume_score: ScorePoint[] | null;
          voice_interview_completed: boolean;
          voice_interview_answers: VoiceAnswer[] | null;
          voice_interview_score: ScorePoint[] | null;
          voice_interview_invite_sent_at: string | null;
          voice_interview_link_id: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          job_id: string;
          candidate_email: string;
          candidate_name?: string | null;
          resume_text?: string | null;
          resume_file_url?: string | null;
          resume_score?: ScorePoint[] | null;
          voice_interview_completed?: boolean;
          voice_interview_answers?: VoiceAnswer[] | null;
          voice_interview_score?: ScorePoint[] | null;
          voice_interview_invite_sent_at?: string | null;
          voice_interview_link_id?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          job_id?: string;
          candidate_email?: string;
          candidate_name?: string | null;
          resume_text?: string | null;
          resume_file_url?: string | null;
          resume_score?: ScorePoint[] | null;
          voice_interview_completed?: boolean;
          voice_interview_answers?: VoiceAnswer[] | null;
          voice_interview_score?: ScorePoint[] | null;
          voice_interview_invite_sent_at?: string | null;
          voice_interview_link_id?: string | null;
          created_at?: string;
          updated_at?: string;
        };
      };
    };
  };
}

export interface CriteriaPoint {
  criterion: string;
  description: string;
}

export interface VoiceQuestion {
  question: string;
}

export interface ScorePoint {
  criterion: string;
  score: number; // 0-10
  feedback: string;
}

export interface VoiceAnswer {
  question: string;
  audio_url: string;
  transcription?: string;
}
