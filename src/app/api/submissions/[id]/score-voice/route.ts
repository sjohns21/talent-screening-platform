import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { createServiceClient } from '@/lib/supabase/service';
import { scoreVoiceInterview } from '@/lib/openai';

interface RouteParams {
  params: Promise<{ id: string }>;
}

export async function POST(request: NextRequest, { params }: RouteParams) {
  try {
    const { id } = await params;
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Get submission and verify ownership through job
    const { data: submission, error: submissionError } = await supabase
      .from('submissions')
      .select('*, jobs!inner(user_id, criteria, voice_questions)')
      .eq('id', id)
      .single();

    if (submissionError || !submission) {
      return NextResponse.json({ error: 'Submission not found' }, { status: 404 });
    }

    const job = submission.jobs as unknown as { user_id: string; criteria: any; voice_questions: any };
    if (job.user_id !== user.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    if (!job.criteria || !job.voice_questions) {
      return NextResponse.json({ error: 'Missing criteria or questions' }, { status: 400 });
    }

    if (!submission.voice_interview_answers || submission.voice_interview_answers.length === 0) {
      return NextResponse.json({ error: 'No interview answers found' }, { status: 400 });
    }

    // Extract transcriptions from answers
    const transcriptions = submission.voice_interview_answers.map(
      (answer: any) => answer.transcription || 'No transcription available'
    );

    const scores = await scoreVoiceInterview(
      job.voice_questions,
      transcriptions,
      job.criteria
    );

    // Use service client to bypass RLS for updating scores (admin operation)
    const serviceClient = createServiceClient();
    const { error } = await serviceClient
      .from('submissions')
      .update({ voice_interview_score: scores })
      .eq('id', id);

    if (error) {
      console.error('Error updating voice score:', error);
      return NextResponse.json({ error: 'Failed to save score' }, { status: 500 });
    }

    return NextResponse.json({ scores });
  } catch (error) {
    console.error('Error in POST /api/submissions/[id]/score-voice:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
