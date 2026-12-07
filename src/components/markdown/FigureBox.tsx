import * as React from 'react';

export interface FigureBoxProps {
  image?: React.ReactNode | string;
  alt?: string;
  title?: React.ReactNode;
  children?: React.ReactNode;
  className?: string;
  imageClassName?: string;
}

/*
  A figure in a lesson: the picture on the ink figure ground inside a
  hairline frame, its title and notes beneath. Light diagrams (drawn on
  white) are turned to cream-on-ink by src/styles/figure-tones.css, which
  scripts/content-checks/figure-tones.mjs writes. An image that fails to load
  shows its description in the frame instead of an empty box.
  Styles: .figure-* in src/styles/generalStyles.css.
*/
export function FigureImage({
  src,
  alt,
  className,
}: {
  src: string;
  alt: string;
  className: string;
}): JSX.Element {
  const [failed, setFailed] = React.useState(false);
  const ref = React.useRef<HTMLImageElement>(null);
  // An image can fail before hydration, when onError is not yet attached.
  React.useEffect(() => {
    const el = ref.current;
    if (el && el.complete && el.naturalWidth === 0) setFailed(true);
  }, []);
  if (failed) {
    return (
      <span className="figure-missing" role="img" aria-label={alt}>
        <span>{alt || 'Figure unavailable'}</span>
        <a href={src} target="_blank" rel="noreferrer">
          Open the original image
        </a>
      </span>
    );
  }
  return (
    <img
      ref={ref}
      src={src}
      alt={alt}
      loading="lazy"
      decoding="async"
      onError={() => setFailed(true)}
      className={`figure-img ${className}`.trim()}
    />
  );
}

const FigureBox: React.FC<FigureBoxProps> = ({
  image,
  alt,
  title,
  children,
  className = '',
  imageClassName = '',
}) => {
  const hasNotes = Boolean(title || children);
  return (
    <figure className={`figure-box ${className}`.trim()}>
      {image && (
        <div className="figure-ground">
          {typeof image === 'string' ? (
            <FigureImage
              src={image}
              alt={alt ?? ''}
              className={imageClassName}
            />
          ) : (
            image
          )}
        </div>
      )}
      {hasNotes && (
        <figcaption className="figure-notes">
          {title && <div className="figure-title">{title}</div>}
          {children && <div className="no-y-margin">{children}</div>}
        </figcaption>
      )}
    </figure>
  );
};

export default FigureBox;
