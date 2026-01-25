import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { VoiceInterviewForm } from '@/components/voice-interview-form';

interface VoiceInterviewPageProps {
  params: Promise<{ linkId: string }>;
}

export default async function VoiceInterviewPage({ params }: VoiceInterviewPageProps) {
  const { linkId } = await params;
  const supabase = await createClient();

  const { data: submission, error } = await supabase
    .from('submissions')
    .select('*, jobs!inner(title, voice_questions)')
    .eq('voice_interview_link_id', linkId)
    .single();

  if (error || !submission) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
        <Card className="max-w-md">
          <CardContent className="pt-6">
            <h1 className="text-2xl font-bold text-gray-900 mb-2">Interview Not Found</h1>
            <p className="text-gray-600">
              This voice interview link is not valid or has expired.
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  const job = submission.jobs as unknown as { title: string; voice_questions: any[] };

  if (submission.voice_interview_completed) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
        <Card className="max-w-md">
          <CardContent className="pt-6 text-center">
            <div className="text-green-600 mb-4">
              <svg
                className="w-16 h-16 mx-auto"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M5 13l4 4L19 7"
                />
              </svg>
            </div>
            <h1 className="text-2xl font-bold text-gray-900 mb-2">Interview Completed!</h1>
            <p className="text-gray-600">
              You have already completed this voice interview. Thank you for your time.
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 py-12 px-4">
      <div className="max-w-3xl mx-auto">
        <Card>
          <CardHeader>
            <CardTitle className="text-3xl">Voice Interview</CardTitle>
            <p className="text-gray-600 mt-2">{job.title}</p>
          </CardHeader>
          <CardContent>
            <div className="mb-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
              <h3 className="font-semibold text-blue-900 mb-2">Instructions</h3>
              <ul className="text-sm text-blue-800 space-y-1 list-disc list-inside">
                <li>Answer each question by recording your response</li>
                <li>You can re-record your answer before moving to the next question</li>
                <li>Please ensure you are in a quiet environment</li>
                <li>Allow microphone access when prompted</li>
              </ul>
            </div>

            <VoiceInterviewForm
              submissionId={submission.id}
              questions={job.voice_questions}
            />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
