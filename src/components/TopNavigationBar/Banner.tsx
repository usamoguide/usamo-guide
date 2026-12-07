import * as React from 'react';

export default function Banner({
  text,
  action,
  link,
}: {
  text: string;
  action: string | null;
  link: string | null;
}) {
  return (
    <div className="border-b border-[var(--border)] bg-[var(--banner-bg)] px-4 py-2">
      <p className="mx-auto flex max-w-6xl flex-wrap items-center justify-center gap-x-3 gap-y-1 text-center text-sm leading-6 text-[var(--text-secondary)]">
        <span>{text}</span>
        {action && link ? (
          <a
            href={link}
            target="_blank"
            rel="noreferrer"
            className="inline-flex min-h-[2rem] items-center font-semibold text-[var(--brand-cream)] underline decoration-[rgba(244,237,234,0.4)] decoration-1 underline-offset-4 transition-colors hover:decoration-[var(--brand-cream)]"
          >
            {action}
          </a>
        ) : null}
      </p>
    </div>
  );
}
