import { Link } from 'gatsby';
import { ArrowRight } from 'lucide-react';
import * as React from 'react';

const PREVIEW_PATH = '/intermediate/shoelace-theorem-p1';

/*
  Landing hero: the wordmark on the left, the promise and the two actions on
  the right, and the real product (a lesson page) on a lit stage below.
  Entrance (once, on load): the two wordmark lines rise out of their masks,
  then the lede and the actions fade up. The stage is never hidden; it is the
  page's scroll moment, a curved sheet that unfolds flat as it scrolls into
  view (landing.css; flat where unsupported and under reduced motion).
*/
const FOLD_SEGMENTS = 10;

/*
  The unfolding sheet: the same screenshot cut into ten horizontal strips,
  each nested in the one above and hinged on its top edge. Every strip bends
  a few degrees further than its parent, so together they curl back like a
  curved screen; as the stage scrolls into view the bend runs to zero and the
  sheet straightens into the flat page (landing.css, .lx-fold). Decorative:
  the real <picture> above carries the alt text and stays the still state.
*/
function FoldLayers(): JSX.Element {
  let node: React.ReactNode = null;
  for (let i = FOLD_SEGMENTS - 1; i >= 0; i--) {
    node = (
      <span className="lx-seg" style={{ '--i': i } as React.CSSProperties}>
        {node}
      </span>
    );
  }
  return (
    <span className="lx-fold" aria-hidden="true">
      {node}
    </span>
  );
}

/*
  The guided tour. Once the sheet has unfolded, the stage pins to the screen
  and the lesson inside it scrolls: the sidebar stays put, the table of
  contents sticks and marks the current section, and the reading pauses at
  four features, each named by a small label. Then the stage tips back and
  lets the page go on. The layers are real captures of the lesson
  (scripts/landing/capture-tour.py, which also writes the stops and sizes to
  src/styles/landing-tour.css); the labels below are matched to its stops by
  order. All of it is driven by the scroll position in CSS (landing.css,
  "guided tour"); without scroll-driven animations or with reduced motion the
  stage shows the still lesson page instead.
*/
const TOUR_STOPS = [
  'Every lesson mapped at a glance',
  'Sections marked by kind',
  'Typeset like a textbook',
  'Worked examples, step by step',
];

function TourScreen(): JSX.Element {
  return (
    <span className="lx-screen" aria-hidden="true">
      <span className="lx-scr-article">
        <picture>
          <source
            media="(max-width: 639px)"
            srcSet="/images/landing/tour/article-390.webp"
            type="image/webp"
          />
          <img
            src="/images/landing/tour/article-1440.webp"
            alt=""
            loading="lazy"
            decoding="async"
          />
        </picture>
        {TOUR_STOPS.map((label, k) => (
          <span key={label} className="lx-callout" data-k={k}>
            {label}
          </span>
        ))}
      </span>
      <img
        className="lx-scr-side"
        src="/images/landing/tour/side-1440.webp"
        alt=""
        loading="lazy"
        decoding="async"
      />
      <span className="lx-scr-toc">
        <img
          src="/images/landing/tour/toc-1440.webp"
          alt=""
          loading="lazy"
          decoding="async"
        />
        <span className="lx-scr-mark" />
      </span>
      <span className="lx-scr-progress" />
    </span>
  );
}

export default function LearnContestMathHero(): JSX.Element {
  return (
    <section className="lx-hero">
      <div className="landing-wrap lx-hero-grid">
        <h1 className="lx-wordmark">
          <span className="lx-line">
            <span className="lx-line-in">USAMO</span>
          </span>{' '}
          <span className="lx-line">
            <span className="lx-line-in lx-wordmark-accent [animation-delay:80ms]">
              Guide
              <img
                src="/images/landing/title-mascot.webp"
                alt=""
                aria-hidden="true"
                width={160}
                height={167}
                className="landing-wordmark-mascot"
              />
            </span>
          </span>
        </h1>

        <div className="lx-hero-side">
          <p className="lx-lede lx-enter [--d:360ms]">
            <span className="lx-lede-strong">
              The world&rsquo;s largest youth-led movement
            </span>{' '}
            making math olympiad preparation free and accessible to everyone.
          </p>
          <div className="lx-hero-actions lx-enter [--d:420ms]">
            <Link
              to="/foundations"
              className="btn btn-primary btn-lg btn-arrow"
            >
              Start learning
              <ArrowRight aria-hidden="true" strokeWidth={2.25} />
            </Link>
            <Link to="/problems" className="btn btn-secondary btn-lg">
              Browse problems
            </Link>
          </div>
        </div>
      </div>

      <div className="lx-tour">
        <div className="lx-tour-pin">
          <div className="landing-wrap">
            <div className="lx-stage">
              <Link
                to={PREVIEW_PATH}
                className="lx-shot"
                aria-label="Open the Shoelace Theorem I lesson"
              >
                <picture>
                  <source
                    media="(max-width: 639px)"
                    srcSet="/images/landing/lesson-preview-390.webp"
                    type="image/webp"
                    width={390}
                    height={844}
                  />
                  <source
                    media="(max-width: 639px)"
                    srcSet="/images/landing/lesson-preview-390.jpg"
                    width={390}
                    height={844}
                  />
                  <source
                    srcSet="/images/landing/lesson-preview-1440.webp"
                    type="image/webp"
                    width={1440}
                    height={900}
                  />
                  <img
                    src="/images/landing/lesson-preview-1440.jpg"
                    alt="A USAMO Guide lesson page: Shoelace Theorem I, with the module sidebar, prerequisites and table of contents."
                    width={1440}
                    height={900}
                    fetchPriority="high"
                    decoding="async"
                    className="block h-auto w-full"
                  />
                </picture>
                <FoldLayers />
                <TourScreen />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
