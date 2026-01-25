import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { ApplicationForm } from '@/components/application-form';

interface ApplyPageProps {
  params: Promise<{ linkId: string }>;
}

export default async function ApplyPage({ params }: ApplyPageProps) {
  const { linkId } = await params;
  const supabase = await createClient();

  const { data: job, error } = await supabase
    .from('jobs')
    .select('*')
    .eq('public_link_id', linkId)
    .eq('published', true)
    .single();

  if (error || !job) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
        <Card className="max-w-md">
          <CardContent className="pt-6">
            <h1 className="text-2xl font-bold text-gray-900 mb-2">Job Not Found</h1>
            <p className="text-gray-600">
              This job posting is not available or has been removed.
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
            <CardTitle className="text-3xl">{job.title}</CardTitle>
            <CardDescription className="text-base mt-2">
              Submit your application below
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="mb-8 p-4 bg-gray-50 rounded-lg">
              <h3 className="font-semibold mb-2">Job Description</h3>
              <p className="whitespace-pre-wrap text-sm text-gray-700">
                {job.description}
              </p>
            </div>

            <ApplicationForm jobId={job.id} />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
