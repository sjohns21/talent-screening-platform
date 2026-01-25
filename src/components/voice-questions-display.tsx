'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { toast } from 'sonner';
import type { VoiceQuestion } from '@/lib/types/database';

interface VoiceQuestionsDisplayProps {
  jobId: string;
  questions: VoiceQuestion[] | null;
}

export function VoiceQuestionsDisplay({ jobId, questions }: VoiceQuestionsDisplayProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  async function generateQuestions() {
    setLoading(true);

    try {
      const response = await fetch(`/api/jobs/${jobId}/voice-questions`, {
        method: 'POST',
      });

      if (!response.ok) {
        throw new Error('Failed to generate questions');
      }

      toast.success('Voice interview questions generated!');
      router.refresh();
    } catch (error) {
      console.error('Error generating questions:', error);
      toast.error('Failed to generate questions');
    } finally {
      setLoading(false);
    }
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle>Voice Interview Questions</CardTitle>
          {!questions && (
            <Button onClick={generateQuestions} disabled={loading} size="sm">
              {loading ? 'Generating...' : 'Generate Questions'}
            </Button>
          )}
        </div>
      </CardHeader>
      <CardContent>
        {questions ? (
          <ol className="space-y-2 list-decimal list-inside">
            {questions.map((item, index) => (
              <li key={index} className="text-sm">
                {item.question}
              </li>
            ))}
          </ol>
        ) : (
          <p className="text-gray-500 text-sm">
            Generate AI-powered voice interview questions for candidates
          </p>
        )}
      </CardContent>
    </Card>
  );
}
