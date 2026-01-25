'use client';

import { Button } from '@/components/ui/button';

interface CopyLinkButtonProps {
  url: string;
}

export function CopyLinkButton({ url }: CopyLinkButtonProps) {
  function handleCopy() {
    navigator.clipboard.writeText(url);
  }

  return (
    <Button onClick={handleCopy} variant="outline">
      Copy Link
    </Button>
  );
}
