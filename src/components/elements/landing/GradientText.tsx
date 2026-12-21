import classNames from 'classnames';
import React from 'react';

export const GradientText = ({
  className,
  children,
}: {
  className?: string;
  children: string;
}): JSX.Element => (
  <span
    className={classNames(
      className,
      'box-decoration-clone text-rose-700 dark:text-[var(--accent)]'
    )}
  >
    {children}
  </span>
);
