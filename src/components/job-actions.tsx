'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';

interface JobActionsProps {
  job: {
    id: string;
    published: boolean;
  };
}

export function JobActions({ job }: JobActionsProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  async function togglePublish() {
    setLoading(true);

    try {
      const response = await fetch(`/api/jobs/${job.id}/publish`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ published: !job.published }),
      });

      if (!response.ok) {
        throw new Error('Failed to update job');
      }

      toast.success(job.published ? 'Job unpublished' : 'Job published!');
      router.refresh();
    } catch (error) {
      console.error('Error toggling publish:', error);
      toast.error('Failed to update job');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex gap-2">
      <Button
        onClick={togglePublish}
        disabled={loading}
        variant={job.published ? 'outline' : 'default'}
      >
        {loading
          ? 'Updating...'
          : job.published
          ? 'Unpublish'
          : 'Publish Job'}
      </Button>
    </div>
  );
}
