# Talent Screening Platform

AI-powered candidate evaluation platform with text and voice screening capabilities.

## Features

- User authentication (email/password)
- Job posting management
- Job description upload (text or PDF)
- Public job application links
- Candidate submission system
- AI-powered evaluation criteria generation (8 points)
- Automated resume scoring
- AI-powered voice interview question generation (8 questions)
- Voice interview recording and transcription
- Automated voice interview scoring
- Sortable candidate dashboard
- Email notifications for voice interview invites

## Tech Stack

- **Frontend**: Next.js 16, React 19, TypeScript (strict mode)
- **UI**: shadcn/ui, Tailwind CSS
- **Backend**: Supabase (PostgreSQL, Authentication, Storage)
- **AI**: OpenAI (GPT-4o-mini for evaluation, Whisper for transcription)
- **Email**: Resend for transactional emails
- **Testing**: Playwright for E2E tests
- **Deployment**: Vercel

## Prerequisites

- Node.js 20+ and npm
- Supabase account
- OpenAI API key
- Resend account (for email notifications)

## Setup Instructions

### 1. Clone and Install Dependencies

\`\`\`bash
cd recruiting
npm install
\`\`\`

### 2. Set Up Supabase

1. Create a new Supabase project at [supabase.com](https://supabase.com)
2. Go to Project Settings > API to get your project URL and anon key
3. Go to Project Settings > Database and copy the service role key (for admin operations)
4. Run the database schema:
   - Go to the SQL Editor in your Supabase dashboard
   - Copy and paste the contents of \`supabase/schema.sql\`
   - Execute the SQL

### 3. Configure Environment Variables

Copy \`.env.local.example\` to \`.env.local\`:

\`\`\`bash
cp .env.local.example .env.local
\`\`\`

Edit \`.env.local\` and add your credentials:

\`\`\`env
# Supabase
NEXT_PUBLIC_SUPABASE_URL=your-project-url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key

# OpenAI
OPENAI_API_KEY=your-openai-api-key

# App URL (for email links)
NEXT_PUBLIC_APP_URL=http://localhost:3000

# Resend (Email Service)
RESEND_API_KEY=your-resend-api-key
\`\`\`

**Getting a Resend API Key:**
1. Sign up at [resend.com](https://resend.com)
2. Create an API key in the dashboard
3. Emails are sent from \`onboarding@resend.dev\` (hardcoded for prototype)
4. For production, update the code to use your verified domain

### 4. Run the Development Server

\`\`\`bash
npm run dev
\`\`\`

Open [http://localhost:3000](http://localhost:3000) in your browser.

## User Flow

### For Head of Talent (Hiring Manager)

1. **Sign Up/Sign In**
   - Visit the root page (/)
   - Create an account or sign in

2. **Create a Job**
   - Click "Create New Job" from the dashboard
   - Enter job title
   - Add job description (paste text or upload PDF)
   - Job is created as a draft

3. **Generate Evaluation Criteria**
   - On the job detail page, click "Generate Criteria"
   - AI generates 8 evaluation criteria based on the job description

4. **Generate Voice Interview Questions**
   - Click "Generate Questions" on the job detail page
   - AI generates 8 voice interview questions

5. **Publish the Job**
   - Click "Publish Job" to make it accessible via public link
   - Copy the public link to share with candidates

6. **Review Submissions**
   - View all candidate submissions in the submissions table
   - Sort by name, email, resume score, or voice score

7. **Score Resumes**
   - Click "Score Resume" next to a submission
   - AI evaluates the resume against the 8 criteria
   - View the detailed scorecard

8. **Invite to Voice Interview**
   - Click "Invite to Voice Interview" for qualified candidates
   - Candidate receives an email with a unique link

9. **Score Voice Interviews**
   - After candidate completes the voice interview
   - Click "Score Voice Interview"
   - AI evaluates responses against the criteria

### For Candidates

1. **Submit Application**
   - Visit the public job link
   - Enter name and email
   - Submit resume (paste text or upload PDF)
   - Receive confirmation

2. **Complete Voice Interview**
   - Receive email with voice interview link
   - Record answers to each question
   - Submit completed interview
   - Receive confirmation

## Testing

### Automated Tests

Run the full test suite:

\`\`\`bash
npm test
\`\`\`

Run tests with UI:

\`\`\`bash
npm run test:ui
\`\`\`

Run tests in headed mode (see browser):

\`\`\`bash
npm run test:headed
\`\`\`

### Test Page

Visit [http://localhost:3000/test](http://localhost:3000/test) to see the interactive test dashboard and run tests with a single button click.

## Project Structure

\`\`\`
recruiting/
├── src/
│   ├── app/                    # Next.js app directory
│   │   ├── api/               # API routes
│   │   ├── apply/             # Public job application pages
│   │   ├── auth/              # Authentication actions
│   │   ├── dashboard/         # Protected dashboard pages
│   │   ├── test/              # Test UI page
│   │   └── voice-interview/   # Voice interview pages
│   ├── components/            # React components
│   │   └── ui/               # shadcn/ui components
│   ├── lib/                   # Utility libraries
│   │   ├── emails/           # Email templates
│   │   ├── supabase/         # Supabase clients
│   │   ├── types/            # TypeScript types
│   │   ├── openai.ts         # OpenAI utilities
│   │   ├── resend.ts         # Resend email client
│   │   └── utils.ts          # Helper functions
│   └── middleware.ts          # Next.js middleware
├── supabase/
│   └── schema.sql            # Database schema
├── tests/                     # Playwright tests
├── .env.local                 # Environment variables (gitignored)
└── .env.local.example        # Environment variables template
\`\`\`

## Database Schema

### profiles
- User profiles (extends Supabase auth.users)
- Fields: id, email, full_name, role

### jobs
- Job postings
- Fields: title, description, criteria, voice_questions, published, public_link_id

### submissions
- Candidate applications
- Fields: candidate_email, resume_text, resume_score, voice_interview_answers, voice_interview_score

## API Routes

- \`POST /api/jobs\` - Create job
- \`POST /api/jobs/[id]/publish\` - Publish/unpublish job
- \`POST /api/jobs/[id]/criteria\` - Generate criteria
- \`POST /api/jobs/[id]/voice-questions\` - Generate questions
- \`POST /api/submissions\` - Submit application
- \`POST /api/submissions/[id]/score-resume\` - Score resume
- \`POST /api/submissions/[id]/voice-invite\` - Send voice invite
- \`POST /api/submissions/[id]/score-voice\` - Score voice interview
- \`POST /api/submissions/[id]/complete-voice\` - Complete voice interview
- \`POST /api/upload-resume\` - Upload resume file
- \`POST /api/upload-voice\` - Upload voice recording
- \`POST /api/extract-pdf\` - Extract text from PDF
- \`POST /api/transcribe\` - Transcribe audio

## Deployment

### Deploy to Vercel

1. Push your code to GitHub
2. Import the project in Vercel
3. Add environment variables in Vercel project settings
4. Deploy

### Important Notes

- Make sure to update \`NEXT_PUBLIC_APP_URL\` to your production URL
- Configure Resend with a verified domain for production email sending
- Supabase storage buckets must be created (done via schema.sql)
- Add all environment variables to Vercel project settings

## Development Notes

- All TypeScript is in strict mode
- The system is designed to be tightly scoped with minimal degrees of freedom
- UI is clean and focused on the core user flow
- Email notifications are sent via Resend with React email templates

## License

MIT

---

Built by [Steve Johnson](https://steve-johnson.dev) — technical partner for AI-native products.
