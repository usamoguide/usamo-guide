import clsx from 'clsx';
import React from 'react';

export default function ListTableRow({
  id,
  children,
}: {
  id: string;
  children: React.ReactNode;
}): JSX.Element {
  const [isActive, setIsActive] = React.useState(false);

  React.useEffect(() => {
    const hashHandler = (): void => {
      setIsActive(window?.location?.hash === '#' + id);
    };
    hashHandler();

    window.addEventListener('hashchange', hashHandler, false);
    return (): void =>
      window.removeEventListener('hashchange', hashHandler, false);
  }, [id]);

  return (
    <tr className={clsx(isActive && 'is-active', 'relative')}>
      <td id={id} className="absolute bottom-[120px] h-[2px]" />
      {children}
    </tr>
  );
}

export function ListTableCell({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}): JSX.Element {
  return (
    <td className={clsx('px-3 py-3.5 align-middle', className)}>{children}</td>
  );
}
