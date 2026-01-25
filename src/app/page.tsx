import { Suspense } from 'react';
import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { LoadingAnimation } from '@/components/loading-animation';
import { AuthForm } from '@/components/auth-form';

export default async function Home() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (user) {
    redirect('/dashboard');
  }

  return (
    <Suspense fallback={<LoadingAnimation />}>
      <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100">
        <div className="w-full max-w-md">
          <div className="bg-white rounded-lg shadow-xl p-8">
            <div className="mb-8 text-center">
              <h1 className="text-3xl font-bold text-gray-900 mb-2">
                Talent Screening
              </h1>
              <p className="text-gray-600">
                AI-powered candidate evaluation platform
              </p>
            </div>
            <AuthForm />
          </div>
        </div>
      </div>
    </Suspense>
  );
}
