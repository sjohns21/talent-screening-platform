import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import Link from 'next/link';
import { JobActions } from '@/components/job-actions';
import { SubmissionsList } from '@/components/submissions-list';
import { CriteriaDisplay } from '@/components/criteria-display';
import { VoiceQuestionsDisplay } from '@/components/voice-questions-display';

interface JobPageProps {
  params: Promise<{ id: string }>;
}

export default async function JobPage({ params }: JobPageProps) {
  const { id } = await params;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    redirect('/');
  }

  const { data: job, error } = await supabase
    .from('jobs')
    .select('*')
    .eq('id', id)
    .eq('user_id', user.id)
    .single();

  if (error || !job) {
    redirect('/dashboard');
  }

  const { data: submissions } = await supabase
    .from('submissions')
    .select('*')
    .eq('job_id', id)
    .order('created_at', { ascending: false });

  const publicUrl = job.public_link_id
    ? `${process.env.NEXT_PUBLIC_APP_URL}/apply/${job.public_link_id}`
    : null;

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center h-16">
            <Link href="/dashboard">
              <Button variant="ghost">
                ← Back to Dashboard
              </Button>
            </Link>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <div className="flex items-start justify-between">
            <div>
              <div className="flex items-center gap-3 mb-2">
                <h1 className="text-3xl font-bold text-gray-900">{job.title}</h1>
                <Badge variant={job.published ? 'default' : 'secondary'}>
                  {job.published ? 'Published' : 'Draft'}
                </Badge>
              </div>
              <p className="text-gray-600">
                Created {new Date(job.created_at).toLocaleDateString()}
              </p>
            </div>
            <JobActions job={job} />
          </div>
        </div>

        {publicUrl && job.published && (
          <Card className="mb-6 bg-blue-50 border-blue-200">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-semibold text-blue-900 mb-1">
                    Public Application Link
                  </h3>
                  <p className="text-sm text-blue-700">{publicUrl}</p>
                </div>
                <Button
                  onClick={() => {
                    navigator.clipboard.writeText(publicUrl);
                  }}
                  variant="outline"
                >
                  Copy Link
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        <div className="grid gap-6 lg:grid-cols-2 mb-6">
          <Card>
            <CardHeader>
              <CardTitle>Job Description</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="prose max-w-none">
                <p className="whitespace-pre-wrap">{job.description}</p>
              </div>
            </CardContent>
          </Card>

          <div className="space-y-6">
            <CriteriaDisplay jobId={id} criteria={job.criteria} />
            <VoiceQuestionsDisplay jobId={id} questions={job.voice_questions} />
          </div>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>
              Candidate Submissions ({submissions?.length || 0})
            </CardTitle>
          </CardHeader>
          <CardContent>
            <SubmissionsList jobId={id} submissions={submissions || []} criteria={job.criteria} voiceQuestions={job.voice_questions} />
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
