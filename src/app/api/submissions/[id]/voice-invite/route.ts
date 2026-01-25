import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { createServiceClient } from '@/lib/supabase/service';
import { nanoid } from 'nanoid';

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
      .select('*, jobs!inner(user_id, title, voice_questions)')
      .eq('id', id)
      .single();

    if (submissionError || !submission) {
      return NextResponse.json({ error: 'Submission not found' }, { status: 404 });
    }

    const job = submission.jobs as unknown as { user_id: string; title: string; voice_questions: any };
    if (job.user_id !== user.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    if (!job.voice_questions) {
      return NextResponse.json({ error: 'No voice questions generated for this job' }, { status: 400 });
    }

    const voiceLinkId = nanoid(16);
    const voiceUrl = `${process.env.NEXT_PUBLIC_APP_URL}/voice-interview/${voiceLinkId}`;

    // Use service client to bypass RLS for updating submission (admin operation)
    const serviceClient = createServiceClient();
    const { error } = await serviceClient
      .from('submissions')
      .update({
        voice_interview_link_id: voiceLinkId,
        voice_interview_invite_sent_at: new Date().toISOString(),
      })
      .eq('id', id);

    if (error) {
      console.error('Error updating submission:', error);
      return NextResponse.json({ error: 'Failed to create invite' }, { status: 500 });
    }

    // Send email (simplified - in production use a service like Resend or SendGrid)
    await sendVoiceInviteEmail(
      submission.candidate_email,
      submission.candidate_name || 'Candidate',
      job.title,
      voiceUrl
    );

    return NextResponse.json({ success: true, voiceUrl });
  } catch (error) {
    console.error('Error in POST /api/submissions/[id]/voice-invite:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

async function sendVoiceInviteEmail(
  email: string,
  name: string,
  jobTitle: string,
  voiceUrl: string
) {
  // In a real app, use an email service
  // For now, just log the email
  console.log('='.repeat(60));
  console.log('VOICE INTERVIEW INVITE EMAIL');
  console.log('='.repeat(60));
  console.log(`To: ${email}`);
  console.log(`Subject: Voice Interview Invitation for ${jobTitle}`);
  console.log(`\nDear ${name},\n`);
  console.log(`You have been invited to complete a voice interview for the ${jobTitle} position.`);
  console.log(`\nPlease click the link below to start your interview:`);
  console.log(voiceUrl);
  console.log('\n' + '='.repeat(60));
}
