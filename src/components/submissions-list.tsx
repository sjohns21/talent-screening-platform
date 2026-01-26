'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { toast } from 'sonner';
import type { CriteriaPoint, VoiceQuestion, ScorePoint } from '@/lib/types/database';

interface Submission {
  id: string;
  candidate_email: string;
  candidate_name: string | null;
  resume_text: string | null;
  resume_score: ScorePoint[] | null;
  voice_interview_completed: boolean;
  voice_interview_score: ScorePoint[] | null;
  voice_interview_invite_sent_at: string | null;
  voice_interview_link_id: string | null;
  created_at: string;
}

interface SubmissionsListProps {
  jobId: string;
  submissions: Submission[];
  criteria: CriteriaPoint[] | null;
  voiceQuestions: VoiceQuestion[] | null;
}

export function SubmissionsList({ jobId, submissions, criteria, voiceQuestions }: SubmissionsListProps) {
  const router = useRouter();
  const [loading, setLoading] = useState<string | null>(null);
  const [scoreDialog, setScoreDialog] = useState<{ type: 'resume' | 'voice'; scores: ScorePoint[] } | null>(null);
  const [sortColumn, setSortColumn] = useState<'name' | 'email' | 'resume_score' | 'voice_score'>('name');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('asc');

  // Extract voice questions array from different formats
  let voiceQuestionsArray: VoiceQuestion[] | null = null;
  if (Array.isArray(voiceQuestions)) {
    voiceQuestionsArray = voiceQuestions;
  } else if (voiceQuestions && typeof voiceQuestions === 'object') {
    const obj = voiceQuestions as any;
    if (Array.isArray(obj.questions)) {
      voiceQuestionsArray = obj.questions;
    } else if (Array.isArray(obj.voiceQuestions)) {
      voiceQuestionsArray = obj.voiceQuestions;
    } else {
      const values = Object.values(obj);
      const arrayValue = values.find((v): v is VoiceQuestion[] => Array.isArray(v));
      if (arrayValue) {
        voiceQuestionsArray = arrayValue;
      }
    }
  }

  async function scoreResume(submissionId: string) {
    if (!criteria) {
      toast.error('Please generate evaluation criteria first');
      return;
    }

    setLoading(submissionId);

    try {
      const response = await fetch(`/api/submissions/${submissionId}/score-resume`, {
        method: 'POST',
      });

      if (!response.ok) {
        throw new Error('Failed to score resume');
      }

      const { scores } = await response.json();
      setScoreDialog({ type: 'resume', scores });
      toast.success('Resume scored successfully!');
      router.refresh();
    } catch (error) {
      console.error('Error scoring resume:', error);
      toast.error('Failed to score resume');
    } finally {
      setLoading(null);
    }
  }

  async function sendVoiceInvite(submissionId: string) {
    if (!voiceQuestionsArray) {
      toast.error('Please generate voice interview questions first');
      return;
    }

    setLoading(submissionId);

    try {
      const response = await fetch(`/api/submissions/${submissionId}/voice-invite`, {
        method: 'POST',
      });

      if (!response.ok) {
        throw new Error('Failed to send invite');
      }

      const { voiceUrl } = await response.json();

      // Copy link to clipboard
      await navigator.clipboard.writeText(voiceUrl);

      toast.success('Voice interview link created and copied to clipboard!');
      router.refresh();
    } catch (error) {
      console.error('Error sending invite:', error);
      toast.error('Failed to send invite');
    } finally {
      setLoading(null);
    }
  }

  async function scoreVoiceInterview(submissionId: string) {
    setLoading(submissionId);

    try {
      const response = await fetch(`/api/submissions/${submissionId}/score-voice`, {
        method: 'POST',
      });

      if (!response.ok) {
        throw new Error('Failed to score voice interview');
      }

      const { scores } = await response.json();
      setScoreDialog({ type: 'voice', scores });
      toast.success('Voice interview scored successfully!');
      router.refresh();
    } catch (error) {
      console.error('Error scoring voice interview:', error);
      toast.error('Failed to score voice interview');
    } finally {
      setLoading(null);
    }
  }

  function calculateAverageScore(scores: ScorePoint[] | null): number {
    if (!scores) return 0;

    // Handle different score formats
    let scoresArray: ScorePoint[] = [];

    if (Array.isArray(scores)) {
      scoresArray = scores;
    } else if (typeof scores === 'object') {
      // Check for common property names
      const obj = scores as any;
      if (Array.isArray(obj.scores)) {
        scoresArray = obj.scores;
      } else if (Array.isArray(obj.resumeScores)) {
        scoresArray = obj.resumeScores;
      } else {
        // Find first array value
        const values = Object.values(obj);
        const arrayValue = values.find((v): v is ScorePoint[] => Array.isArray(v));
        if (arrayValue) {
          scoresArray = arrayValue;
        }
      }
    }

    if (scoresArray.length === 0) return 0;
    const sum = scoresArray.reduce((acc, s) => acc + s.score, 0);
    return sum / scoresArray.length;
  }

  function handleSort(column: typeof sortColumn) {
    if (sortColumn === column) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortColumn(column);
      setSortDirection('asc');
    }
  }

  const sortedSubmissions = [...submissions].sort((a, b) => {
    let aValue: string | number = '';
    let bValue: string | number = '';

    switch (sortColumn) {
      case 'name':
        aValue = a.candidate_name || a.candidate_email;
        bValue = b.candidate_name || b.candidate_email;
        break;
      case 'email':
        aValue = a.candidate_email;
        bValue = b.candidate_email;
        break;
      case 'resume_score':
        aValue = calculateAverageScore(a.resume_score);
        bValue = calculateAverageScore(b.resume_score);
        break;
      case 'voice_score':
        aValue = calculateAverageScore(a.voice_interview_score);
        bValue = calculateAverageScore(b.voice_interview_score);
        break;
    }

    if (typeof aValue === 'string' && typeof bValue === 'string') {
      return sortDirection === 'asc'
        ? aValue.localeCompare(bValue)
        : bValue.localeCompare(aValue);
    }

    return sortDirection === 'asc'
      ? (aValue as number) - (bValue as number)
      : (bValue as number) - (aValue as number);
  });

  if (submissions.length === 0) {
    return (
      <p className="text-gray-500 text-center py-8">
        No submissions yet. Share the public link to receive applications.
      </p>
    );
  }

  return (
    <>
      <div className="overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>
                <button
                  onClick={() => handleSort('name')}
                  className="font-semibold hover:text-gray-900"
                >
                  Name {sortColumn === 'name' && (sortDirection === 'asc' ? '↑' : '↓')}
                </button>
              </TableHead>
              <TableHead>
                <button
                  onClick={() => handleSort('email')}
                  className="font-semibold hover:text-gray-900"
                >
                  Email {sortColumn === 'email' && (sortDirection === 'asc' ? '↑' : '↓')}
                </button>
              </TableHead>
              <TableHead>
                <button
                  onClick={() => handleSort('resume_score')}
                  className="font-semibold hover:text-gray-900"
                >
                  Resume Score {sortColumn === 'resume_score' && (sortDirection === 'asc' ? '↑' : '↓')}
                </button>
              </TableHead>
              <TableHead>
                <button
                  onClick={() => handleSort('voice_score')}
                  className="font-semibold hover:text-gray-900"
                >
                  Voice Score {sortColumn === 'voice_score' && (sortDirection === 'asc' ? '↑' : '↓')}
                </button>
              </TableHead>
              <TableHead>Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {sortedSubmissions.map((submission) => {
              const resumeAvg = calculateAverageScore(submission.resume_score);
              const voiceAvg = calculateAverageScore(submission.voice_interview_score);

              return (
                <TableRow key={submission.id}>
                  <TableCell>
                    {submission.candidate_name || 'N/A'}
                  </TableCell>
                  <TableCell>{submission.candidate_email}</TableCell>
                  <TableCell>
                    {submission.resume_score ? (
                      <button
                        onClick={() => {
                          // Extract scores array from different formats
                          let scoresArray = submission.resume_score;
                          if (!Array.isArray(scoresArray) && typeof scoresArray === 'object') {
                            const obj = scoresArray as any;
                            if (Array.isArray(obj.scores)) scoresArray = obj.scores;
                            else if (Array.isArray(obj.resumeScores)) scoresArray = obj.resumeScores;
                            else {
                              const values = Object.values(obj);
                              const arrayValue = values.find((v): v is ScorePoint[] => Array.isArray(v));
                              if (arrayValue) scoresArray = arrayValue;
                            }
                          }
                          setScoreDialog({ type: 'resume', scores: scoresArray as ScorePoint[] });
                        }}
                        className="text-blue-600 hover:underline"
                      >
                        {resumeAvg.toFixed(1)}/10
                      </button>
                    ) : (
                      <span className="text-gray-400">Not scored</span>
                    )}
                  </TableCell>
                  <TableCell>
                    {submission.voice_interview_score ? (
                      <button
                        onClick={() => {
                          // Extract scores array from different formats
                          let scoresArray = submission.voice_interview_score;
                          if (!Array.isArray(scoresArray) && typeof scoresArray === 'object') {
                            const obj = scoresArray as any;
                            if (Array.isArray(obj.scores)) scoresArray = obj.scores;
                            else if (Array.isArray(obj.voiceScores)) scoresArray = obj.voiceScores;
                            else {
                              const values = Object.values(obj);
                              const arrayValue = values.find((v): v is ScorePoint[] => Array.isArray(v));
                              if (arrayValue) scoresArray = arrayValue;
                            }
                          }
                          setScoreDialog({ type: 'voice', scores: scoresArray as ScorePoint[] });
                        }}
                        className="text-blue-600 hover:underline"
                      >
                        {voiceAvg.toFixed(1)}/10
                      </button>
                    ) : (
                      <span className="text-gray-400">Not scored</span>
                    )}
                  </TableCell>
                  <TableCell>
                    <div className="flex gap-2 flex-wrap">
                      {!submission.resume_score && (
                        <Button
                          size="sm"
                          onClick={() => scoreResume(submission.id)}
                          disabled={loading === submission.id || !criteria}
                        >
                          Score Resume
                        </Button>
                      )}
                      {!submission.voice_interview_invite_sent_at && submission.resume_score && (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => sendVoiceInvite(submission.id)}
                          disabled={loading === submission.id || !voiceQuestionsArray}
                        >
                          Invite to Voice Interview
                        </Button>
                      )}
                      {submission.voice_interview_invite_sent_at && !submission.voice_interview_completed && (
                        <>
                          <Badge variant="secondary">Invited</Badge>
                          {submission.voice_interview_link_id && (
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={async () => {
                                const link = `${window.location.origin}/voice-interview/${submission.voice_interview_link_id}`;
                                await navigator.clipboard.writeText(link);
                                toast.success('Link copied to clipboard!');
                              }}
                            >
                              Copy Link
                            </Button>
                          )}
                        </>
                      )}
                      {submission.voice_interview_completed && !submission.voice_interview_score && (
                        <Button
                          size="sm"
                          onClick={() => scoreVoiceInterview(submission.id)}
                          disabled={loading === submission.id}
                        >
                          Score Voice Interview
                        </Button>
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </div>

      <Dialog open={!!scoreDialog} onOpenChange={() => setScoreDialog(null)}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>
              {scoreDialog?.type === 'resume' ? 'Resume' : 'Voice Interview'} Scorecard
            </DialogTitle>
          </DialogHeader>
          {scoreDialog && (
            <div className="space-y-4 mt-4">
              {scoreDialog.scores.map((score, index) => (
                <div key={index} className="border-l-4 border-blue-500 pl-4">
                  <div className="flex items-center justify-between mb-1">
                    <h4 className="font-semibold text-sm">{score.criterion}</h4>
                    <Badge>{score.score}/10</Badge>
                  </div>
                  <p className="text-sm text-gray-600">{score.feedback}</p>
                </div>
              ))}
              <div className="pt-4 border-t">
                <div className="flex items-center justify-between">
                  <span className="font-semibold">Average Score:</span>
                  <span className="text-2xl font-bold text-blue-600">
                    {calculateAverageScore(scoreDialog.scores).toFixed(1)}/10
                  </span>
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
