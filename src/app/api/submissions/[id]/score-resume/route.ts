import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { scoreResume } from '@/lib/openai';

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
      .select('*, jobs!inner(user_id, criteria)')
      .eq('id', id)
      .single();

    if (submissionError || !submission) {
      return NextResponse.json({ error: 'Submission not found' }, { status: 404 });
    }

    const job = submission.jobs as unknown as { user_id: string; criteria: any };
    if (job.user_id !== user.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    if (!job.criteria) {
      return NextResponse.json({ error: 'No criteria generated for this job' }, { status: 400 });
    }

    const scores = await scoreResume(
      submission.resume_text || '',
      job.criteria
    );

    const { error } = await supabase
      .from('submissions')
      .update({ resume_score: scores })
      .eq('id', id);

    if (error) {
      console.error('Error updating resume score:', error);
      return NextResponse.json({ error: 'Failed to save score' }, { status: 500 });
    }

    return NextResponse.json({ scores });
  } catch (error) {
    console.error('Error in POST /api/submissions/[id]/score-resume:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
