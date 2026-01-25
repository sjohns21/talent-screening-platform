'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { toast } from 'sonner';
import type { CriteriaPoint } from '@/lib/types/database';

interface CriteriaDisplayProps {
  jobId: string;
  criteria: CriteriaPoint[] | null;
}

export function CriteriaDisplay({ jobId, criteria }: CriteriaDisplayProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  async function generateCriteria() {
    setLoading(true);

    try {
      const response = await fetch(`/api/jobs/${jobId}/criteria`, {
        method: 'POST',
      });

      if (!response.ok) {
        throw new Error('Failed to generate criteria');
      }

      toast.success('Criteria generated successfully!');
      router.refresh();
    } catch (error) {
      console.error('Error generating criteria:', error);
      toast.error('Failed to generate criteria');
    } finally {
      setLoading(false);
    }
  }

  // Handle non-array criteria and extract from different formats
  let criteriaArray: CriteriaPoint[] | null = null;

  if (Array.isArray(criteria)) {
    criteriaArray = criteria;
  } else if (criteria && typeof criteria === 'object') {
    // Check for common property names
    const obj = criteria as any;
    if (Array.isArray(obj.criteria)) {
      criteriaArray = obj.criteria;
    } else if (Array.isArray(obj.evaluationCriteria)) {
      criteriaArray = obj.evaluationCriteria;
    } else {
      // Find first array value
      const values = Object.values(obj);
      const arrayValue = values.find((v): v is CriteriaPoint[] => Array.isArray(v));
      if (arrayValue) {
        criteriaArray = arrayValue;
      }
    }
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle>Evaluation Criteria</CardTitle>
          {!criteriaArray && (
            <Button onClick={generateCriteria} disabled={loading} size="sm">
              {loading ? 'Generating...' : 'Generate Criteria'}
            </Button>
          )}
        </div>
      </CardHeader>
      <CardContent>
        {criteriaArray && criteriaArray.length > 0 ? (
          <div className="space-y-3">
            {criteriaArray.map((item, index) => (
              <div key={index} className="border-l-4 border-blue-500 pl-4">
                <h4 className="font-semibold text-sm">{item.criterion}</h4>
                <p className="text-sm text-gray-600 mt-1">{item.description}</p>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-gray-500 text-sm">
            Generate AI-powered evaluation criteria to assess candidates
          </p>
        )}
      </CardContent>
    </Card>
  );
}
