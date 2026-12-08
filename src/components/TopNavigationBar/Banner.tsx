import * as React from 'react';

const GLOW_SHAPE =
  'polygon(74.8% 41.9%, 97.2% 73.2%, 100% 34.9%, 92.5% 0.4%, 87.5% 0%, 75% 28.6%, 58.5% 54.6%, 50.1% 56.8%, 46.9% 44%, 48.3% 17.4%, 24.7% 53.9%, 0% 27.9%, 11.9% 74.2%, 24.9% 54.1%, 68.6% 100%, 74.8% 41.9%)';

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
    <div className="relative isolate overflow-hidden border-b border-[var(--border)] bg-[var(--banner-bg)] px-4 py-2">
      {/* The original soft mauve glows, one either side of the message. */}
      {[
        'left-[max(-7rem,calc(50%-52rem))]',
        'left-[max(45rem,calc(50%+8rem))]',
      ].map(pos => (
        <div
          key={pos}
          className={`absolute top-1/2 ${pos} -z-10 -translate-y-1/2 transform-gpu blur-2xl`}
          aria-hidden="true"
        >
          <div
            className="aspect-577/310 w-[36.0625rem] bg-[var(--banner-glow-from)] opacity-30"
            style={{ clipPath: GLOW_SHAPE }}
          />
        </div>
      ))}
      <p className="mx-auto flex max-w-6xl flex-wrap items-center justify-center gap-x-3 gap-y-1 text-center text-sm leading-6 text-[var(--text-secondary)]">
        <span>{text}</span>
        {action && link ? (
          <a
            href={link}
            target="_blank"
            rel="noreferrer"
            className="inline-flex min-h-[2rem] items-center font-semibold text-[var(--brand-cream)] underline decoration-[var(--brand-red)] decoration-2 underline-offset-4 transition-colors hover:text-[var(--brand-red)]"
          >
            {action}
          </a>
        ) : null}
      </p>
    </div>
  );
}
