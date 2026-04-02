import { useState } from 'react';

function useCopyToClipboard(timeout = 1600) {
  const [copiedText, setCopiedText] = useState('');

  const copy = async (text) => {
    if (!text) {
      return false;
    }

    try {
      await navigator.clipboard.writeText(text);
      setCopiedText(text);
      window.setTimeout(() => setCopiedText(''), timeout);
      return true;
    } catch (_error) {
      setCopiedText('');
      return false;
    }
  };

  return { copiedText, copy };
}

export default useCopyToClipboard;
