import * as React from 'react';

/*
  Advice set beside the idea it belongs to, rather than collected at the end
  of a lesson. <ProTip> takes the strategy hue, <Pitfall> the pitfall hue
  (src/utils/sectionKinds.tsx). Styles: .md-callout in generalStyles.css.

    <ProTip>Write the general term before expanding everything.</ProTip>
    <Pitfall>Mixing up $k$ and $n-k$ in the general term.</Pitfall>
*/

function Callout({
  tone,
  label,
  children,
}: {
  tone: 'tip' | 'pitfall';
  label: string;
  children: React.ReactNode;
}) {
  return (
    <aside className="md-callout" data-tone={tone}>
      <p className="md-callout-label">{label}</p>
      <div className="md-callout-body">{children}</div>
    </aside>
  );
}

export function ProTip({ children }: { children: React.ReactNode }) {
  return (
    <Callout tone="tip" label="Pro Tip">
      {children}
    </Callout>
  );
}

export function Pitfall({ children }: { children: React.ReactNode }) {
  return (
    <Callout tone="pitfall" label="Pitfall to Avoid">
      {children}
    </Callout>
  );
}
