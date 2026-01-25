import { NextRequest, NextResponse } from 'next/server';
import { createServiceClient } from '@/lib/supabase/service';

interface RouteParams {
  params: Promise<{ id: string }>;
}

export async function POST(request: NextRequest, { params }: RouteParams) {
  try {
    const { id } = await params;
    // Use service role client to bypass RLS for unauthenticated candidates
    const supabase = createServiceClient();
    const body = await request.json();
    const { answers } = body;

    if (!answers || !Array.isArray(answers)) {
      return NextResponse.json({ error: 'Answers are required' }, { status: 400 });
    }

    const { error } = await supabase
      .from('submissions')
      .update({
        voice_interview_answers: answers,
        voice_interview_completed: true,
      })
      .eq('id', id);

    if (error) {
      console.error('Error completing voice interview:', error);
      return NextResponse.json({ error: 'Failed to complete interview' }, { status: 500 });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error in POST /api/submissions/[id]/complete-voice:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
