import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { generateCriteria } from '@/lib/openai';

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

    const { data: job, error: jobError } = await supabase
      .from('jobs')
      .select('description')
      .eq('id', id)
      .eq('user_id', user.id)
      .single();

    if (jobError || !job) {
      return NextResponse.json({ error: 'Job not found' }, { status: 404 });
    }

    const criteria = await generateCriteria(job.description || '');

    // Debug logging
    console.log('Generated criteria:', JSON.stringify(criteria, null, 2));
    console.log('Is array?', Array.isArray(criteria));

    const { error } = await supabase
      .from('jobs')
      .update({ criteria })
      .eq('id', id)
      .eq('user_id', user.id);

    if (error) {
      console.error('Error updating criteria:', error);
      return NextResponse.json({ error: 'Failed to save criteria' }, { status: 500 });
    }

    return NextResponse.json({ criteria });
  } catch (error) {
    console.error('Error in POST /api/jobs/[id]/criteria:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
