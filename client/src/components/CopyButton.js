import React from 'react';
import useCopyToClipboard from '../hooks/useCopyToClipboard';

function CopyButton({ text, className = 'btn btn-outline-secondary btn-sm', label = 'Copy Link' }) {
  const { copiedText, copy } = useCopyToClipboard();
  const isCopied = copiedText === text;

  return (
    <button type="button" className={className} onClick={() => copy(text)}>
      {isCopied ? 'Copied' : label}
    </button>
  );
}

export default CopyButton;
