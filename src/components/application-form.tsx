'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card } from '@/components/ui/card';
import { toast } from 'sonner';

interface ApplicationFormProps {
  jobId: string;
}

export function ApplicationForm({ jobId }: ApplicationFormProps) {
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [uploadMethod, setUploadMethod] = useState<'text' | 'file'>('text');

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);

    try {
      const formData = new FormData(e.currentTarget);
      const name = formData.get('name') as string;
      const email = formData.get('email') as string;
      const resumeText = formData.get('resume_text') as string;
      const file = formData.get('file') as File;

      let finalResumeText = resumeText;
      let fileUrl = null;

      // Handle file upload if selected
      if (uploadMethod === 'file' && file && file.size > 0) {
        const extractedText = await extractTextFromPDF(file);
        finalResumeText = extractedText;

        // Upload file
        const uploadFormData = new FormData();
        uploadFormData.append('file', file);
        uploadFormData.append('fileName', `${Date.now()}-${file.name}`);

        const uploadResponse = await fetch('/api/upload-resume', {
          method: 'POST',
          body: uploadFormData,
        });

        if (!uploadResponse.ok) {
          throw new Error('Failed to upload resume');
        }

        const { url } = await uploadResponse.json();
        fileUrl = url;
      }

      // Submit application
      const response = await fetch('/api/submissions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          job_id: jobId,
          candidate_email: email,
          candidate_name: name,
          resume_text: finalResumeText,
          resume_file_url: fileUrl,
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to submit application');
      }

      setSubmitted(true);
      toast.success('Application submitted successfully!');
    } catch (error) {
      console.error('Error submitting application:', error);
      toast.error('Failed to submit application. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  if (submitted) {
    return (
      <Card className="p-8 text-center bg-green-50 border-green-200">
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
        <h3 className="text-2xl font-bold text-gray-900 mb-2">
          Application Submitted!
        </h3>
        <p className="text-gray-600">
          Thank you for your application. We will review your submission and be in touch soon.
        </p>
      </Card>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div>
        <Label htmlFor="name">Full Name</Label>
        <Input
          id="name"
          name="name"
          type="text"
          required
          placeholder="John Doe"
          className="mt-1"
        />
      </div>

      <div>
        <Label htmlFor="email">Email</Label>
        <Input
          id="email"
          name="email"
          type="email"
          required
          placeholder="you@example.com"
          className="mt-1"
        />
      </div>

      <div>
        <Label>Resume/CV</Label>
        <div className="flex gap-4 mt-2 mb-4">
          <Button
            type="button"
            variant={uploadMethod === 'text' ? 'default' : 'outline'}
            onClick={() => setUploadMethod('text')}
            className="flex-1"
          >
            Paste Text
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
            id="resume_text"
            name="resume_text"
            required
            rows={12}
            placeholder="Paste your resume or CV here..."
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

      <Button type="submit" disabled={loading} className="w-full" size="lg">
        {loading ? 'Submitting...' : 'Submit Application'}
      </Button>
    </form>
  );
}

async function extractTextFromPDF(file: File): Promise<string> {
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
