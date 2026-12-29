import { Link, PageProps } from 'gatsby';
import { ArrowRight } from 'lucide-react';
import * as React from 'react';
import Layout from '../components/layout';
import SEO from '../components/seo';
import TopNavigationBar from '../components/TopNavigationBar/TopNavigationBar';
import { DISCORD_URL } from '../constants/links';

type Principle = {
  title: string;
  body: string;
};

const principles: Principle[] = [
  {
    title: 'The door should be open.',
    body: 'Olympiad mathematics should not depend on knowing the right person, finding the right paywall, or starting with the right vocabulary. We collect the map, explain the landmarks, and keep the route free.',
  },
  {
    title: 'A path beats a pile.',
    body: 'A thousand problems are not a plan. Our tracks connect foundations to deeper ideas so every topic has a reason to be there and every next step feels possible.',
  },
  {
    title: 'Struggle is part of the proof.',
    body: 'Hints, solutions, and worked examples are here to make effort productive, not to make every problem instant. The goal is a stronger solver, not a longer answer key.',
  },
  {
    title: 'Students know the route.',
    body: 'USAMO Guide is shaped by people who have recently lived this preparation: the dead ends, the breakthroughs, and the difference one clear explanation can make.',
  },
  {
    title: 'Competition can stay human.',
    body: 'Contests are useful when they create focus and community, not when they turn curiosity into a scoreboard. We make room for ambition and for learning at your own pace.',
  },
  {
    title: 'Progress compounds quietly.',
    body: 'A new lemma, a cleaner proof, or one more attempt is real progress. We build tools and resources for the long arc from first ideas to confident mathematical writing.',
  },
];

export default function PhilosophyPage(props: PageProps): JSX.Element {
  return (
    <Layout>
      <SEO
        title="Our Philosophy"
        description="Why USAMO Guide exists: to make olympiad mathematics structured, free, and open to every student."
        pathname={props.path}
      />

      <main className="philosophy-page">
        <section className="philosophy-hero">
          <div className="philosophy-navigation">
            <TopNavigationBar />
          </div>

          <div className="philosophy-shell philosophy-hero__inner">
            <h1 className="philosophy-title">
              <span className="ultraline">MAKE</span>{' '}
              <span className="ultraline ultraline--indent">THE HARD</span>{' '}
              <span className="ultraline ultraline--center">THING</span>{' '}
              <span className="ultraline ultraline--highlight">
                <span className="ultraline__mark">FINDABLE</span>.
              </span>
            </h1>
          </div>

          <div className="philosophy-seal">
            <span>USAMO GUIDE</span>
            <strong>AMC 8 → USAMO</strong>
          </div>
        </section>

        <section className="philosophy-shell philosophy-content">
          <div className="philosophy-section__header">
            <p className="philosophy-kicker">A FEW THINGS WE KEEP IN MIND</p>
            <h2>Preparation is more than getting answers right.</h2>
          </div>

          <ol className="philosophy-list">
            {principles.map(principle => (
              <li className="philosophy-item" key={principle.title}>
                <h3>
                  {principle.title.slice(0, -1)}
                  <span className="philosophy-stop">.</span>
                </h3>
                <p>{principle.body}</p>
              </li>
            ))}
          </ol>

          <div className="philosophy-cta">
            <div className="philosophy-cta__copy">
              <p className="philosophy-kicker philosophy-kicker--dark">
                YOUR NEXT STEP
              </p>
              <h3>Start where you are.</h3>
              <p>
                Pick a track, try a problem, or join the people building a more
                open math community.
              </p>
            </div>
            <div className="philosophy-cta__actions">
              <Link
                to="/foundations"
                className="btn btn-primary btn-lg btn-arrow philosophy-btn"
              >
                Explore the tracks
                <ArrowRight aria-hidden="true" strokeWidth={2.25} />
              </Link>
              <a
                href={DISCORD_URL}
                target="_blank"
                rel="noreferrer"
                className="btn btn-secondary btn-lg philosophy-btn"
              >
                Join the Discord
              </a>
            </div>
          </div>
        </section>
      </main>

      <style
        // Injected raw: React would escape the quotes in `content: ""` on the
        // server, which broke the CSS and caused a hydration mismatch.
        dangerouslySetInnerHTML={{
          __html: `
        .philosophy-page {
          background:
            var(--bg-page);
          color: var(--text-primary);
        }

        .philosophy-shell {
          width: min(1120px, calc(100vw - 48px));
          margin: 0 auto;
        }

        .philosophy-hero {
          position: relative;
          overflow: hidden;
          color: #f4edea;
          background:
            radial-gradient(120% 90% at 100% 100%, rgba(255, 55, 100, 0.55), transparent 60%),
            #0b0a10;
          clip-path: polygon(0% 0%, 100% 0%, 100% 100%, 0% 92%);
          padding: 176px 0 118px;
        }

        .philosophy-navigation {
          position: absolute;
          top: 0;
          right: 0;
          left: 0;
          z-index: 4;
        }

        .philosophy-hero__inner {
          position: relative;
          z-index: 2;
        }

        .philosophy-title {
          margin: 0;
        }

        .ultraline {
          display: block;
          margin: 0;
          font-family: var(--font-display);
          font-size: clamp(3.15rem, 7vw, 5rem);
          font-weight: 600;
          line-height: 0.9;
          letter-spacing: 0.015em;
          text-transform: uppercase;
        }

        .ultraline + .ultraline {
          margin-top: 0.08em;
        }

        .ultraline--indent {
          padding-left: clamp(1.4rem, 6vw, 6.2rem);
        }

        .ultraline--center {
          text-align: center;
        }

        .ultraline--highlight {
          padding-right: 0.2rem;
          text-align: right;
        }

        /* The red bar is drawn on the word itself, so it always spans it. */
        .ultraline__mark {
          position: relative;
          z-index: 1;
          display: inline-block;
        }

        .ultraline__mark::before {
          content: "";
          position: absolute;
          top: 52%;
          right: -0.22em;
          left: -0.32em;
          z-index: -1;
          height: 0.95em;
          background: var(--brand-red);
          clip-path: polygon(0.32em 0%, 100% 0%, calc(100% - 0.32em) 100%, 0% 100%);
          transform: translateY(-50%);
        }

        /* Sits on the page's left content edge; its centre lies on the
           hero's slanted bottom, so it rises out of the cut as a half disc. */
        .philosophy-seal {
          position: absolute;
          bottom: calc(7.1% - 110px);
          left: max(24px, calc((100vw - 1120px) / 2));
          z-index: 3;
          display: flex;
          width: 220px;
          height: 220px;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          padding-top: 10px;
          padding-bottom: 100px;
          border-radius: 50%;
          background: #f4edea;
          color: #be1e3a;
          text-align: center;
          transform: rotate(2.3deg);
          transform-origin: left bottom;
        }

        .philosophy-seal span {
          margin: 0;
          font-size: 0.9rem;
          font-weight: 500;
          line-height: 1;
        }

        .philosophy-seal strong {
          margin-top: 0.38rem;
          font-size: 1.3rem;
          font-weight: 600;
          line-height: 0.9;
        }

        .philosophy-content {
          width: min(1120px, calc(100vw - 48px));
          padding: 80px 0 96px;
        }

        .philosophy-kicker {
          margin: 0 0 12px;
          color: var(--text-muted);
          font-size: 0.8rem;
          font-weight: 700;
          letter-spacing: 0.12em;
          text-transform: uppercase;
        }

        .philosophy-section__header {
          margin-bottom: 36px;
        }

        .philosophy-section__header h2,
        .philosophy-cta__copy h3 {
          margin: 0;
          color: var(--brand-cream);
          font-family: var(--font-display);
          font-size: clamp(2rem, 4vw, 3.2rem);
          font-weight: 600;
          letter-spacing: -0.02em;
          line-height: 1;
        }

        /* The principles: a ruled list, title beside its reasoning. */
        .philosophy-list {
          margin: 0;
          padding: 0;
          list-style: none;
          border-bottom: 1px solid var(--border);
        }

        .philosophy-item {
          display: grid;
          grid-template-columns: minmax(0, 5fr) minmax(0, 6fr);
          gap: 40px;
          padding: 32px 0;
          border-top: 1px solid var(--border);
        }

        .philosophy-item h3 {
          margin: 0;
          color: var(--brand-cream);
          font-family: var(--font-display);
          font-size: clamp(1.5rem, 2.2vw, 1.9rem);
          font-weight: 700;
          letter-spacing: -0.015em;
          line-height: 1.1;
        }

        .philosophy-stop {
          color: var(--brand-red);
        }

        .philosophy-item p,
        .philosophy-cta__copy p {
          margin: 0;
          color: var(--text-muted);
          font-size: 1.05rem;
          line-height: 1.65;
        }

        .philosophy-cta {
          display: grid;
          grid-template-columns: minmax(0, 1.1fr) minmax(0, 0.9fr);
          gap: 32px;
          align-items: center;
          margin-top: 56px;
          padding: 32px;
          border: 1px solid var(--border);
          border-radius: 24px;
          background: rgba(244, 237, 234, 0.035);
        }

        .philosophy-cta__copy h3 {
          margin-bottom: 12px;
        }

        .philosophy-cta__actions {
          display: flex;
          flex-wrap: wrap;
          gap: 12px;
        }

        @media (max-width: 899px) {
          .philosophy-seal {
            display: none;
          }

          .philosophy-hero {
            padding: 196px 0 104px;
          }

          .philosophy-shell {
            width: calc(100vw - 36px);
          }

          .philosophy-seal {
            bottom: calc(8% - 93px);
            width: 170px;
            height: 170px;
            padding-top: 8px;
            padding-bottom: 77px;
            transform: rotate(2deg);
          }

          .philosophy-seal span {
            font-size: 0.72rem;
          }

          .philosophy-seal strong {
            font-size: 1.2rem;
          }

          .philosophy-content {
            padding: 58px 0 72px;
          }

          .philosophy-item {
            grid-template-columns: 1fr;
            gap: 10px;
            padding: 24px 0;
          }

          .philosophy-cta {
            grid-template-columns: 1fr;
            gap: 20px;
            padding: 24px;
            border-radius: 24px;
          }

        }

        @media (max-width: 640px) {
          .ultraline {
            line-height: 1;
          }

          .ultraline--indent {
            padding-left: 1rem;
          }

          .philosophy-btn {
            width: 100%;
          }
        }
      `,
        }}
      />
    </Layout>
  );
}
