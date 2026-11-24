import React from 'react';

interface InlineCodeTextProps {
  text: string;
  codeClassName?: string;
}

export function InlineCodeText({ text, codeClassName }: InlineCodeTextProps) {
  const parts = text.split(/(`[^`]+`)/g);
  return (
    <>
      {parts.map((part, idx) => {
        if (part.startsWith('`') && part.endsWith('`') && part.length >= 2) {
          return (
            <code
              key={idx}
              className={
                codeClassName ??
                'px-1.5 py-0.5 rounded bg-zinc-200/75 dark:bg-white/10 font-mono text-[0.88em] text-zinc-950 dark:text-zinc-100'
              }
            >
              {part.slice(1, -1)}
            </code>
          );
        }
        return <React.Fragment key={idx}>{part}</React.Fragment>;
      })}
    </>
  );
}
