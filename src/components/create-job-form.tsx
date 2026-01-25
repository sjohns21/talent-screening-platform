'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent } from '@/components/ui/card';
import { toast } from 'sonner';

interface CreateJobFormProps {
  userId: string;
}

export function CreateJobForm({ userId }: CreateJobFormProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [uploadMethod, setUploadMethod] = useState<'text' | 'file'>('text');

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);

    try {
      const formData = new FormData(e.currentTarget);
      const title = formData.get('title') as string;
      const description = formData.get('description') as string;
      const file = formData.get('file') as File;

      let descriptionText = description;
      let fileUrl = null;

      // Handle file upload if selected
      if (uploadMethod === 'file' && file && file.size > 0) {
        // Extract text from PDF
        const extractedText = await extractTextFromPDF(file);
        descriptionText = extractedText;

        // Upload file to storage
        const fileName = `${userId}/${Date.now()}-${file.name}`;
        const uploadFormData = new FormData();
        uploadFormData.append('file', file);
        uploadFormData.append('fileName', fileName);

        const uploadResponse = await fetch('/api/upload-job-description', {
          method: 'POST',
          body: uploadFormData,
        });

        if (!uploadResponse.ok) {
          throw new Error('Failed to upload file');
        }

        const { url } = await uploadResponse.json();
        fileUrl = url;
      }

      // Create job
      const response = await fetch('/api/jobs', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          title,
          description: descriptionText,
          description_file_url: fileUrl,
          user_id: userId,
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to create job');
      }

      const { job } = await response.json();

      toast.success('Job created successfully!');
      router.push(`/dashboard/jobs/${job.id}`);
    } catch (error) {
      console.error('Error creating job:', error);
      toast.error('Failed to create job. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <Card>
      <CardContent className="pt-6">
        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <Label htmlFor="title">Job Title</Label>
            <Input
              id="title"
              name="title"
              type="text"
              required
              placeholder="e.g., Senior Software Engineer"
              className="mt-1"
            />
          </div>

          <div>
            <Label>Job Description</Label>
            <div className="flex gap-4 mt-2 mb-4">
              <Button
                type="button"
                variant={uploadMethod === 'text' ? 'default' : 'outline'}
                onClick={() => setUploadMethod('text')}
                className="flex-1"
              >
                Enter Text
              </Button>
              <Button
                type="button"
                variant={uploadMethod === 'file' ? 'default' : 'outline'}
                onClick={() => setUploadMethod('file')}
                className="flex-1"
              >
                Upload PDF
              </Button>
            </div>

            {uploadMethod === 'text' ? (
              <Textarea
                id="description"
                name="description"
                required
                rows={12}
                placeholder="Enter the full job description including requirements, responsibilities, and qualifications..."
                className="mt-1"
              />
            ) : (
              <div className="mt-1">
                <Label
                  htmlFor="file"
                  className="flex flex-col items-center justify-center w-full h-64 border-2 border-dashed rounded-lg cursor-pointer bg-gray-50 hover:bg-gray-100"
                >
                  <div className="flex flex-col items-center justify-center pt-5 pb-6">
                    <svg
                      className="w-10 h-10 mb-3 text-gray-400"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"
                      />
                    </svg>
                    <p className="mb-2 text-sm text-gray-500">
                      <span className="font-semibold">Click to upload</span> or drag and drop
                    </p>
                    <p className="text-xs text-gray-500">PDF file only</p>
                  </div>
                  <Input
                    id="file"
                    name="file"
                    type="file"
                    accept=".pdf"
                    className="hidden"
                  />
                </Label>
              </div>
            )}
          </div>

          <div className="flex gap-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => router.back()}
              disabled={loading}
              className="flex-1"
            >
              Cancel
            </Button>
            <Button type="submit" disabled={loading} className="flex-1">
              {loading ? 'Creating...' : 'Create Job'}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}

async function extractTextFromPDF(file: File): Promise<string> {
  // For simplicity, we'll use a basic text extraction
  // In production, you might want to use a library like pdf-parse
  const formData = new FormData();
  formData.append('file', file);

  const response = await fetch('/api/extract-pdf', {
    method: 'POST',
    body: formData,
  });

  if (!response.ok) {
    throw new Error('Failed to extract PDF text');
  }

  const { text } = await response.json();
  return text;
}
