import { NextRequest, NextResponse } from 'next/server';
import { createServiceClient } from '@/lib/supabase/service';

export async function POST(request: NextRequest) {
  try {
    // Use service role client to bypass RLS for unauthenticated candidates
    const supabase = createServiceClient();
    const body = await request.json();
    const { job_id, candidate_email, candidate_name, resume_text, resume_file_url } = body;

    if (!job_id || !candidate_email || !resume_text) {
      return NextResponse.json(
        { error: 'Job ID, email, and resume are required' },
        { status: 400 }
      );
    }

    // Verify job exists and is published
    const { data: job, error: jobError } = await supabase
      .from('jobs')
      .select('id')
      .eq('id', job_id)
      .eq('published', true)
      .single();

    if (jobError || !job) {
      return NextResponse.json({ error: 'Job not found or not published' }, { status: 404 });
    }

    const { data: submission, error } = await supabase
      .from('submissions')
      .insert({
        job_id,
        candidate_email,
        candidate_name,
        resume_text,
        resume_file_url,
      })
      .select()
      .single();

    if (error) {
      console.error('Error creating submission:', error);
      return NextResponse.json({ error: 'Failed to create submission' }, { status: 500 });
    }

    return NextResponse.json({ submission }, { status: 201 });
  } catch (error) {
    console.error('Error in POST /api/submissions:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
