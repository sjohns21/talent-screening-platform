const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');
const path = require('path');

// Manually load .env.local
const envPath = path.join(__dirname, '..', '.env.local');
const envContent = fs.readFileSync(envPath, 'utf8');
const envVars = {};
envContent.split('\n').forEach(line => {
  const match = line.match(/^([^=:#]+)=(.*)$/);
  if (match) {
    const key = match[1].trim();
    const value = match[2].trim();
    envVars[key] = value;
  }
});

const supabase = createClient(
  envVars.NEXT_PUBLIC_SUPABASE_URL,
  envVars.SUPABASE_SERVICE_ROLE_KEY
);

async function resetMostRecentVoiceInvite() {
  // Find the most recent submission with a voice interview invite
  const { data: submissions, error: fetchError } = await supabase
    .from('submissions')
    .select('id, candidate_email, candidate_name, voice_interview_invite_sent_at')
    .not('voice_interview_invite_sent_at', 'is', null)
    .order('voice_interview_invite_sent_at', { ascending: false })
    .limit(1);

  if (fetchError) {
    console.error('Error fetching submissions:', fetchError);
    return;
  }

  if (!submissions || submissions.length === 0) {
    console.log('No submissions found with voice interview invites.');
    return;
  }

  const submission = submissions[0];
  console.log('\nFound most recent voice interview invite:');
  console.log('- ID:', submission.id);
  console.log('- Candidate:', submission.candidate_name || 'N/A');
  console.log('- Email:', submission.candidate_email);
  console.log('- Invite sent at:', submission.voice_interview_invite_sent_at);

  // Reset the voice interview fields
  const { error: updateError } = await supabase
    .from('submissions')
    .update({
      voice_interview_link_id: null,
      voice_interview_invite_sent_at: null,
    })
    .eq('id', submission.id);

  if (updateError) {
    console.error('Error resetting voice invite:', updateError);
    return;
  }

  console.log('\n✅ Successfully reset voice interview invite!');
  console.log('You can now send a new invite to this candidate.');
}

resetMostRecentVoiceInvite();
