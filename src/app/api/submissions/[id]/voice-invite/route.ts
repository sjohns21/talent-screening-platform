import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { createServiceClient } from '@/lib/supabase/service';
import { nanoid } from 'nanoid';
import { resend } from '@/lib/resend';
import { VoiceInterviewInviteEmail } from '@/lib/emails/voice-interview-invite';
import React from 'react';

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

    // Email sending disabled for prototype - link is displayed in UI instead
    // Uncomment when you have a verified domain in Resend
    // await sendVoiceInviteEmail(
    //   submission.candidate_email,
    //   submission.candidate_name || 'Candidate',
    //   job.title,
    //   voiceUrl
    // );

    console.log('Voice interview link created:', voiceUrl);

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
  try {
    const { data, error } = await resend.emails.send({
      from: 'onboarding@resend.dev',
      to: email,
      subject: `Voice Interview Invitation for ${jobTitle}`,
      react: VoiceInterviewInviteEmail({
        candidateName: name,
        jobTitle: jobTitle,
        voiceUrl: voiceUrl,
      }) as React.ReactElement,
    });

    if (error) {
      console.error('Error sending email:', error);
      throw new Error(`Failed to send email: ${error.message}`);
    }

    console.log('Voice interview invite email sent successfully:', data?.id);
    return data;
  } catch (error) {
    console.error('Error in sendVoiceInviteEmail:', error);
    throw error;
  }
}
