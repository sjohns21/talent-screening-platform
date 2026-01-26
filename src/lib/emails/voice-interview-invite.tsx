import * as React from 'react';

interface VoiceInterviewInviteEmailProps {
  candidateName: string;
  jobTitle: string;
  voiceUrl: string;
  companyName?: string;
}

export const VoiceInterviewInviteEmail: React.FC<VoiceInterviewInviteEmailProps> = ({
  candidateName,
  jobTitle,
  voiceUrl,
  companyName = 'Our Company',
}) => {
  return (
    <div style={{ fontFamily: 'Arial, sans-serif', maxWidth: '600px', margin: '0 auto' }}>
      <div style={{ backgroundColor: '#f4f4f4', padding: '20px', textAlign: 'center' }}>
        <h1 style={{ color: '#333', margin: '0' }}>Voice Interview Invitation</h1>
      </div>

      <div style={{ padding: '30px', backgroundColor: '#ffffff' }}>
        <p style={{ fontSize: '16px', lineHeight: '1.5', color: '#333' }}>
          Dear {candidateName},
        </p>

        <p style={{ fontSize: '16px', lineHeight: '1.5', color: '#333' }}>
          Thank you for your application to the <strong>{jobTitle}</strong> position at {companyName}.
        </p>

        <p style={{ fontSize: '16px', lineHeight: '1.5', color: '#333' }}>
          We're excited to move forward with your application! As the next step in our hiring process,
          we'd like to invite you to complete a voice interview.
        </p>

        <p style={{ fontSize: '16px', lineHeight: '1.5', color: '#333' }}>
          The voice interview consists of a few questions about your experience and qualifications.
          You'll record your responses using your device's microphone. Please find a quiet space
          and allow approximately 15-20 minutes to complete the interview.
        </p>

        <div style={{ textAlign: 'center', margin: '30px 0' }}>
          <a
            href={voiceUrl}
            style={{
              display: 'inline-block',
              padding: '15px 30px',
              backgroundColor: '#0070f3',
              color: '#ffffff',
              textDecoration: 'none',
              borderRadius: '5px',
              fontSize: '16px',
              fontWeight: 'bold',
            }}
          >
            Start Voice Interview
          </a>
        </div>

        <p style={{ fontSize: '14px', lineHeight: '1.5', color: '#666' }}>
          Or copy and paste this link into your browser:
        </p>
        <p style={{ fontSize: '14px', lineHeight: '1.5', color: '#0070f3', wordBreak: 'break-all' }}>
          {voiceUrl}
        </p>

        <p style={{ fontSize: '16px', lineHeight: '1.5', color: '#333', marginTop: '30px' }}>
          We look forward to hearing from you!
        </p>

        <p style={{ fontSize: '16px', lineHeight: '1.5', color: '#333' }}>
          Best regards,<br />
          The {companyName} Hiring Team
        </p>
      </div>

      <div style={{ backgroundColor: '#f4f4f4', padding: '20px', textAlign: 'center' }}>
        <p style={{ fontSize: '12px', color: '#999', margin: '0' }}>
          This is an automated email. Please do not reply to this message.
        </p>
      </div>
    </div>
  );
};

export default VoiceInterviewInviteEmail;
