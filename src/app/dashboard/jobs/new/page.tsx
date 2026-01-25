import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { CreateJobForm } from '@/components/create-job-form';
import { Button } from '@/components/ui/button';
import Link from 'next/link';

export default async function NewJobPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    redirect('/');
  }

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

      <main className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Create New Job</h1>
          <p className="text-gray-600 mt-2">
            Add a job posting to start screening candidates
          </p>
        </div>

        <CreateJobForm userId={user.id} />
      </main>
    </div>
  );
}
