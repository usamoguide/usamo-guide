// Common list table component used by resource list and problem list.
// Styles: .list-table in src/styles/components.css (hairline rows, no stripes).
import React from 'react';

export function ListTable({ header, children, ...props }) {
  return (
    <div className="list-table -mx-4 mb-8 sm:-mx-6 md:mx-0" {...props}>
      <div className="list-table-frame">
        <table className="no-markdown min-w-full">
          <thead>{header}</thead>
          <tbody>{children}</tbody>
        </table>
      </div>
    </div>
  );
}
