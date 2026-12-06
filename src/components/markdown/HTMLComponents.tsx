import * as React from 'react';
import { useDarkMode } from '../../context/DarkModeContext';
import {
  classifyHeading,
  classifyLabel,
  KindIcon,
  kindStyle,
  SECTION_KINDS,
  textOf,
} from '../../utils/sectionKinds';
import CodeBlock from './CodeBlock/CodeBlock';
import { FigureImage } from './FigureBox';

// Note: try to avoid adding inline styles here; rather, use css selectors to target them.
// Otherwise it's really hard to override some of these styles

// Headings link to themselves without an icon: remark-autolink-headings'
// ".anchor" is dropped, and the heading text is the link. Hovering draws an
// underline in the section's hue; clicking copies the section's URL and a
// small "Link copied" tag answers. Styles: .heading-link in generalStyles.css.
function withoutAnchor(children: React.ReactNode): React.ReactNode {
  return React.Children.toArray(children).filter(
    child =>
      !(
        React.isValidElement(child) &&
        String(
          (child.props as { className?: string }).className ?? ''
        ).includes('anchor')
      )
  );
}

function HeadingLink({
  id,
  children,
}: {
  id?: string;
  children: React.ReactNode;
}): JSX.Element {
  const [copied, setCopied] = React.useState(false);
  const timer = React.useRef<number>();
  React.useEffect(() => () => window.clearTimeout(timer.current), []);
  const content = withoutAnchor(children);
  if (!id) return <span>{content}</span>;
  const copy = (event: React.MouseEvent<HTMLAnchorElement>) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey) return;
    event.preventDefault();
    const url = `${window.location.origin}${window.location.pathname}#${id}`;
    window.history.replaceState(null, '', `#${id}`);
    navigator.clipboard?.writeText(url).catch(() => undefined);
    setCopied(true);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setCopied(false), 1600);
  };
  return (
    <>
      <a href={`#${id}`} className="heading-link" onClick={copy}>
        {content}
      </a>
      <span className="heading-copied" data-on={copied} aria-live="polite">
        {copied ? 'Link copied' : ''}
      </span>
    </>
  );
}

export const OffsetAnchor = ({ id, ...props }): JSX.Element => (
  <span
    id={id}
    {...props}
    className="absolute"
    style={{ bottom: '60px', height: '2px' }}
  />
);

const h1 = ({ id, children, ...props }): JSX.Element => (
  <h1
    {...props}
    className="dark:text-dark-high-emphasis mt-14 mb-5 text-4xl leading-tight font-semibold tracking-[-0.025em] text-gray-700"
  >
    <OffsetAnchor id={id} />
    {children}
  </h1>
);
// Section headings carry their kind (src/utils/sectionKinds.tsx): an icon
// tile in the kind's hue, and a data-kind for the hairline beneath.
const h2 = ({ id, children, ...props }): JSX.Element => {
  const kind = classifyHeading(textOf(children));
  return (
    <h2
      className="md-h2 mt-16 mb-5 text-3xl leading-tight font-semibold tracking-[-0.022em] text-[var(--text-primary)]"
      data-kind={kind ?? undefined}
      style={kind ? kindStyle(kind) : undefined}
      {...props}
    >
      <OffsetAnchor id={id} />
      {kind && (
        <span className="kind-tile" title={SECTION_KINDS[kind].label}>
          <KindIcon kind={kind} />
        </span>
      )}
      <span className="min-w-0">
        <HeadingLink id={id}>{children}</HeadingLink>
      </span>
    </h2>
  );
};
const h3 = ({ id, children, ...props }): JSX.Element => {
  const kind = classifyHeading(textOf(children));
  return (
    <h3
      {...props}
      className="md-h3 mt-10 mb-3 text-2xl leading-snug font-semibold tracking-[-0.018em]"
      data-kind={kind ?? undefined}
      style={kind ? kindStyle(kind) : undefined}
    >
      <OffsetAnchor id={id} />
      {kind && <span className="kind-dot" aria-hidden="true" />}
      <HeadingLink id={id}>{children}</HeadingLink>
    </h3>
  );
};
const h4 = ({ id, children, ...props }): JSX.Element => (
  <h4
    {...props}
    className="mt-8 mb-2 text-xl leading-snug font-semibold tracking-[-0.012em]"
  >
    <OffsetAnchor id={id} />
    <HeadingLink id={id}>{children}</HeadingLink>
  </h4>
);
// A paragraph that opens with a bold label ("**Solution:**", "**Example
// 2.**") becomes a labelled block: the label turns into a tag in its kind's
// hue and the block takes a rule on its left. Other paragraphs are untouched.
const p = ({ children, ...props }): JSX.Element => {
  const first = React.Children.toArray(children)[0];
  const kind =
    React.isValidElement(first) && first.type === 'strong'
      ? classifyLabel(textOf(first).replace(/[:.]\s*$/, ''))
      : null;
  if (!kind) return <p {...props}>{children}</p>;
  return (
    <p
      {...props}
      className="kind-block"
      data-kind={kind}
      style={kindStyle(kind)}
    >
      {children}
    </p>
  );
};
// Note: for the following li component, this is only really necessary for ol.li. It's not needed for anything else.
// But XDM removed support for ol.li so this sort of works :P
const li = ({ children, ...props }): JSX.Element => (
  <li {...props}>
    <div className="flex-1">{children}</div>
  </li>
);
const inlineCode = (props): JSX.Element => (
  <code {...props} className="inline-code" />
);
const a = ({ children, ...props }) => (
  <a
    target={!props.href || props.href.startsWith('#') ? undefined : '_blank'}
    {...props}
  >
    {children}
  </a>
);
const pre = ({ children, copyButton = true, ...props }) => {
  // eslint-disable-next-line react-hooks/rules-of-hooks
  const isDarkMode = useDarkMode();

  return (
    <pre {...props}>
      <CodeBlock
        copyButton={copyButton}
        isDarkMode={isDarkMode}
        {...children.props}
      />
    </pre>
  );
};

const HeaderLink: React.FC = props => {
  return (
    <svg
      fill="none"
      height="24"
      width="24"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth="2"
      className="inline-block align-middle"
      {...props}
    >
      <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
      <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
    </svg>
  );
};

// Markdown images (![alt](src)) sit on the figure ground in a frame, like
// FigureBox; the frame is outside the image so figure-tones.css can invert
// a light diagram without inverting its frame.
const img = ({ src, alt, className }): JSX.Element => (
  <span className="figure-inline">
    <FigureImage src={src} alt={alt ?? ''} className={className ?? ''} />
  </span>
);

const HTMLComponents = {
  img,
  h1,
  h2,
  h3,
  h4,
  p,
  li,
  code: inlineCode,
  pre,
  a,
  HeaderLink,
};

export default HTMLComponents;
