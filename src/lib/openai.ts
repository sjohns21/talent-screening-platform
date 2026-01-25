import OpenAI from 'openai';
import type { CriteriaPoint, VoiceQuestion, ScorePoint } from './types/database';

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export async function generateCriteria(jobDescription: string): Promise<CriteriaPoint[]> {
  const completion = await openai.chat.completions.create({
    model: 'gpt-4o-mini',
    messages: [
      {
        role: 'system',
        content: 'You are an expert HR professional. Generate exactly 8 evaluation criteria for assessing candidates against a job description. Return ONLY valid JSON array with no additional text.',
      },
      {
        role: 'user',
        content: `Generate 8 specific, measurable criteria for evaluating candidates for this position:\n\n${jobDescription}\n\nReturn as JSON array with format: [{"criterion": "name", "description": "detailed description"}]`,
      },
    ],
    temperature: 0.7,
    response_format: { type: 'json_object' },
  });

  const content = completion.choices[0].message.content;
  if (!content) throw new Error('No response from OpenAI');

  const parsed = JSON.parse(content);

  // Handle different response formats
  if (Array.isArray(parsed)) {
    return parsed;
  }

  // Check common property names
  if (parsed.criteria && Array.isArray(parsed.criteria)) {
    return parsed.criteria;
  }

  if (parsed.evaluationCriteria && Array.isArray(parsed.evaluationCriteria)) {
    return parsed.evaluationCriteria;
  }

  // If it's an object with array values, find the first array
  const values = Object.values(parsed);
  const arrayValue = values.find((v): v is CriteriaPoint[] => Array.isArray(v));

  if (arrayValue) {
    return arrayValue;
  }

  console.error('Unexpected OpenAI response format:', parsed);
  throw new Error('Invalid response format from OpenAI');
}

export async function scoreResume(
  resume: string,
  criteria: CriteriaPoint[]
): Promise<ScorePoint[]> {
  const completion = await openai.chat.completions.create({
    model: 'gpt-4o-mini',
    messages: [
      {
        role: 'system',
        content: 'You are an expert HR professional. Score a resume against provided criteria. Return ONLY valid JSON array with no additional text.',
      },
      {
        role: 'user',
        content: `Score this resume against the following criteria (0-10 scale):\n\nCriteria:\n${JSON.stringify(criteria, null, 2)}\n\nResume:\n${resume}\n\nReturn as JSON array: [{"criterion": "name", "score": number, "feedback": "detailed feedback"}]`,
      },
    ],
    temperature: 0.5,
    response_format: { type: 'json_object' },
  });

  const content = completion.choices[0].message.content;
  if (!content) throw new Error('No response from OpenAI');

  const parsed = JSON.parse(content);

  // Handle different response formats
  if (Array.isArray(parsed)) {
    return parsed;
  }

  if (parsed.scores && Array.isArray(parsed.scores)) {
    return parsed.scores;
  }

  // If it's an object with array values, find the first array
  const values = Object.values(parsed);
  const arrayValue = values.find((v): v is ScorePoint[] => Array.isArray(v));

  if (arrayValue) {
    return arrayValue;
  }

  console.error('Unexpected OpenAI response format:', parsed);
  throw new Error('Invalid response format from OpenAI');
}

export async function generateVoiceQuestions(
  jobDescription: string
): Promise<VoiceQuestion[]> {
  const completion = await openai.chat.completions.create({
    model: 'gpt-4o-mini',
    messages: [
      {
        role: 'system',
        content: 'You are an expert HR professional. Generate exactly 8 interview questions for a voice screening. Return ONLY valid JSON array with no additional text.',
      },
      {
        role: 'user',
        content: `Generate 8 behavioral and technical interview questions for this position:\n\n${jobDescription}\n\nReturn as JSON array: [{"question": "question text"}]`,
      },
    ],
    temperature: 0.7,
    response_format: { type: 'json_object' },
  });

  const content = completion.choices[0].message.content;
  if (!content) throw new Error('No response from OpenAI');

  const parsed = JSON.parse(content);

  // Handle different response formats
  if (Array.isArray(parsed)) {
    return parsed;
  }

  if (parsed.questions && Array.isArray(parsed.questions)) {
    return parsed.questions;
  }

  // If it's an object with array values, find the first array
  const values = Object.values(parsed);
  const arrayValue = values.find((v): v is VoiceQuestion[] => Array.isArray(v));

  if (arrayValue) {
    return arrayValue;
  }

  console.error('Unexpected OpenAI response format:', parsed);
  throw new Error('Invalid response format from OpenAI');
}

export async function scoreVoiceInterview(
  questions: VoiceQuestion[],
  transcriptions: string[],
  criteria: CriteriaPoint[]
): Promise<ScorePoint[]> {
  const qaPairs = questions.map((q, i) => ({
    question: q.question,
    answer: transcriptions[i] || 'No answer provided',
  }));

  const completion = await openai.chat.completions.create({
    model: 'gpt-4o-mini',
    messages: [
      {
        role: 'system',
        content: 'You are an expert HR professional. Score voice interview responses against provided criteria. Return ONLY valid JSON array with no additional text.',
      },
      {
        role: 'user',
        content: `Score these interview responses against the criteria (0-10 scale):\n\nCriteria:\n${JSON.stringify(criteria, null, 2)}\n\nInterview Q&A:\n${JSON.stringify(qaPairs, null, 2)}\n\nReturn as JSON array: [{"criterion": "name", "score": number, "feedback": "detailed feedback"}]`,
      },
    ],
    temperature: 0.5,
    response_format: { type: 'json_object' },
  });

  const content = completion.choices[0].message.content;
  if (!content) throw new Error('No response from OpenAI');

  const parsed = JSON.parse(content);

  // Handle different response formats
  if (Array.isArray(parsed)) {
    return parsed;
  }

  if (parsed.scores && Array.isArray(parsed.scores)) {
    return parsed.scores;
  }

  // If it's an object with array values, find the first array
  const values = Object.values(parsed);
  const arrayValue = values.find((v): v is ScorePoint[] => Array.isArray(v));

  if (arrayValue) {
    return arrayValue;
  }

  console.error('Unexpected OpenAI response format:', parsed);
  throw new Error('Invalid response format from OpenAI');
}

export async function transcribeAudio(audioFile: File): Promise<string> {
  const transcription = await openai.audio.transcriptions.create({
    file: audioFile,
    model: 'whisper-1',
  });

  return transcription.text;
}
