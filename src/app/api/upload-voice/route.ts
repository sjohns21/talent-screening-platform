import { NextRequest, NextResponse } from 'next/server';
import { createServiceClient } from '@/lib/supabase/service';

export async function POST(request: NextRequest) {
  try {
    // Use service role client to bypass RLS for unauthenticated candidates
    const supabase = createServiceClient();

    const formData = await request.formData();
    const file = formData.get('file') as File;
    const fileName = formData.get('fileName') as string;

    if (!file || !fileName) {
      return NextResponse.json(
        { error: 'File and fileName are required' },
        { status: 400 }
      );
    }

    const { data, error } = await supabase.storage
      .from('voice-recordings')
      .upload(fileName, file, {
        cacheControl: '3600',
        upsert: false,
      });

    if (error) {
      console.error('Error uploading voice recording:', error);
      return NextResponse.json({ error: 'Failed to upload recording' }, { status: 500 });
    }

    const { data: { publicUrl } } = supabase.storage
      .from('voice-recordings')
      .getPublicUrl(data.path);

    return NextResponse.json({ url: publicUrl });
  } catch (error) {
    console.error('Error in POST /api/upload-voice:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
