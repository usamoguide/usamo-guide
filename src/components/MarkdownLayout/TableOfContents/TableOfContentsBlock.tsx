import * as React from 'react';
import { TOCHeading } from '../../../models/module';
import genLinksFromTOCHeadings from './genLinksFromTOCHeadings';

const TableOfContentsBlock = ({
  tableOfContents,
}: {
  tableOfContents: TOCHeading[];
}) => {
  const links = genLinksFromTOCHeadings(
    tableOfContents,
    _ => 'lesson-toc-link'
  );

  if (tableOfContents.length <= 1) {
    return null;
  }

  return (
    <aside className="lesson-toc" aria-labelledby="lesson-toc-title">
      <h2 id="lesson-toc-title" className="lesson-toc-title">
        Table of Contents
      </h2>
      <nav>{links}</nav>
    </aside>
  );
};

export default TableOfContentsBlock;
