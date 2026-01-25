'use client';

import { useState, useRef, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { toast } from 'sonner';

interface VoiceInterviewFormProps {
  submissionId: string;
  questions: Array<{ question: string }>;
}

export function VoiceInterviewForm({ submissionId, questions }: VoiceInterviewFormProps) {
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [isRecording, setIsRecording] = useState(false);
  const [recordedBlob, setRecordedBlob] = useState<Blob | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [completed, setCompleted] = useState(false);
  const [answers, setAnswers] = useState<Array<{ question: string; audioUrl: string; transcription: string }>>([]);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);

  async function startRecording() {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);

      mediaRecorderRef.current = mediaRecorder;
      chunksRef.current = [];

      mediaRecorder.ondataavailable = (e) => {
        if (e.data.size > 0) {
          chunksRef.current.push(e.data);
        }
      };

      mediaRecorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: 'audio/webm' });
        setRecordedBlob(blob);
        stream.getTracks().forEach((track) => track.stop());
      };

      mediaRecorder.start();
      setIsRecording(true);
    } catch (error) {
      console.error('Error starting recording:', error);
      toast.error('Failed to access microphone. Please check permissions.');
    }
  }

  function stopRecording() {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
    }
  }

  function resetRecording() {
    setRecordedBlob(null);
    chunksRef.current = [];
  }

  async function submitAnswer() {
    if (!recordedBlob) return;

    setIsUploading(true);

    try {
      // Upload audio file
      const fileName = `${submissionId}/${Date.now()}-question-${currentQuestion}.webm`;
      const audioFormData = new FormData();
      audioFormData.append('file', recordedBlob);
      audioFormData.append('fileName', fileName);

      const uploadResponse = await fetch('/api/upload-voice', {
        method: 'POST',
        body: audioFormData,
      });

      if (!uploadResponse.ok) {
        throw new Error('Failed to upload audio');
      }

      const { url } = await uploadResponse.json();

      // Transcribe audio
      const transcribeFormData = new FormData();
      transcribeFormData.append('file', recordedBlob, 'audio.webm');

      const transcribeResponse = await fetch('/api/transcribe', {
        method: 'POST',
        body: transcribeFormData,
      });

      if (!transcribeResponse.ok) {
        throw new Error('Failed to transcribe audio');
      }

      const { transcription } = await transcribeResponse.json();

      // Save answer
      const newAnswer = {
        question: questions[currentQuestion].question,
        audio_url: url,
        transcription,
      };

      const updatedAnswers = [...answers, newAnswer];
      setAnswers(updatedAnswers);

      // Move to next question or complete
      if (currentQuestion < questions.length - 1) {
        setCurrentQuestion(currentQuestion + 1);
        resetRecording();
        toast.success('Answer recorded! Moving to next question.');
      } else {
        // Complete interview
        await completeInterview(updatedAnswers);
      }
    } catch (error) {
      console.error('Error submitting answer:', error);
      toast.error('Failed to submit answer. Please try again.');
    } finally {
      setIsUploading(false);
    }
  }

  async function completeInterview(finalAnswers: typeof answers) {
    try {
      const response = await fetch(`/api/submissions/${submissionId}/complete-voice`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ answers: finalAnswers }),
      });

      if (!response.ok) {
        throw new Error('Failed to complete interview');
      }

      setCompleted(true);
      toast.success('Interview completed successfully!');
    } catch (error) {
      console.error('Error completing interview:', error);
      toast.error('Failed to complete interview');
    }
  }

  if (completed) {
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
          Interview Completed!
        </h3>
        <p className="text-gray-600">
          Thank you for completing the voice interview. We will review your responses and be in touch soon.
        </p>
      </Card>
    );
  }

  const progress = ((currentQuestion + 1) / questions.length) * 100;

  return (
    <div className="space-y-6">
      <div>
        <div className="flex justify-between text-sm text-gray-600 mb-2">
          <span>Question {currentQuestion + 1} of {questions.length}</span>
          <span>{Math.round(progress)}% Complete</span>
        </div>
        <Progress value={progress} />
      </div>

      <Card className="p-6 bg-blue-50 border-blue-200">
        <h3 className="text-lg font-semibold text-gray-900 mb-2">
          Question {currentQuestion + 1}
        </h3>
        <p className="text-gray-700">{questions[currentQuestion].question}</p>
      </Card>

      <div className="flex flex-col items-center space-y-4 py-8">
        {!isRecording && !recordedBlob && (
          <Button
            onClick={startRecording}
            size="lg"
            className="w-full max-w-xs h-16"
          >
            <svg
              className="w-6 h-6 mr-2"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z"
              />
            </svg>
            Start Recording
          </Button>
        )}

        {isRecording && (
          <>
            <div className="flex items-center justify-center w-24 h-24 rounded-full bg-red-500 animate-pulse">
              <svg
                className="w-12 h-12 text-white"
                fill="currentColor"
                viewBox="0 0 24 24"
              >
                <circle cx="12" cy="12" r="8" />
              </svg>
            </div>
            <p className="text-gray-600 font-medium">Recording...</p>
            <Button
              onClick={stopRecording}
              variant="outline"
              size="lg"
              className="w-full max-w-xs"
            >
              Stop Recording
            </Button>
          </>
        )}

        {!isRecording && recordedBlob && (
          <>
            <div className="text-center">
              <div className="flex items-center justify-center w-24 h-24 rounded-full bg-green-500 mb-4">
                <svg
                  className="w-12 h-12 text-white"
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
              <p className="text-gray-600 font-medium mb-4">Recording complete!</p>
              <audio
                controls
                src={URL.createObjectURL(recordedBlob)}
                className="mb-4 w-full max-w-md"
              />
            </div>
            <div className="flex gap-4 w-full max-w-xs">
              <Button
                onClick={resetRecording}
                variant="outline"
                className="flex-1"
                disabled={isUploading}
              >
                Re-record
              </Button>
              <Button
                onClick={submitAnswer}
                className="flex-1"
                disabled={isUploading}
              >
                {isUploading
                  ? 'Submitting...'
                  : currentQuestion < questions.length - 1
                  ? 'Next Question'
                  : 'Complete Interview'}
              </Button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
