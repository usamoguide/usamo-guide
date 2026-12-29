import * as React from 'react';
import { TOCHeading } from '../../../models/module';
import { classifyHeading } from '../../../utils/sectionKinds';

export default function genLinksFromTOCHeadings(
  headings: TOCHeading[],
  getClasses: (heading: TOCHeading) => string
) {
  const indentationLevels = ['0', '1.375rem', '2.75rem', '4.125rem'];
  const links: React.ReactNode[] = [];
  let curDepth = -1;
  let indentIdx = 0;
  headings.forEach((heading, idx) => {
    if (curDepth === -1) curDepth = heading.depth;
    if (heading.depth > curDepth) {
      indentIdx++;
    } else if (heading.depth < curDepth) {
      indentIdx = Math.max(0, indentIdx - (curDepth - heading.depth));
    }
    curDepth = heading.depth;
    const kind = indentIdx === 0 ? classifyHeading(heading.value) : null;
    links.push(
      <a
        key={heading.slug}
        href={'#' + heading.slug}
        className={getClasses(heading)}
        style={{
          marginLeft: indentationLevels[indentIdx],
          marginTop:
            indentIdx === 0 &&
            ((idx !== 0 && headings[idx - 1].depth > heading.depth) ||
              (idx !== headings.length - 1 &&
                headings[idx + 1].depth > heading.depth))
              ? '0.625rem'
              : indentIdx === 0
                ? '0.25rem'
                : 0,
        }}
        data-kind={kind ?? undefined}
      >
        <span dangerouslySetInnerHTML={{ __html: heading.value }} />
      </a>
    );
  });
  return links;
}
