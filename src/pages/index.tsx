import { useLocation } from '@gatsbyjs/reach-router';
import { Link, navigate } from 'gatsby';
import { ArrowRight, ArrowUpRight, Github, Instagram } from 'lucide-react';
import * as React from 'react';
import AetherFlowHero from '../components/Index/AetherFlowHero';
import FooterGradient from '../components/Index/FooterGradient';
import {
  ProblemsPanel,
  ProgressPanel,
  TrackLadder,
} from '../components/Index/LandingPanels';
import Layout from '../components/layout';
import SEO from '../components/seo';
import { DISCORD_URL, GITHUB_URL, INSTAGRAM_URL } from '../constants/links';
import {
  useCurrentUser,
  useIsUserDataLoaded,
} from '../context/UserDataContext/UserDataContext';

/*
  Landing page. Styles live in src/styles/landing.css; colours and type come
  from the tokens in src/styles/theme.css (ink, cream, one red accent).
*/

const socialLinks = [
  {
    label: 'Instagram',
    href: INSTAGRAM_URL,
    icon: Instagram,
  },
  { label: 'GitHub', href: GITHUB_URL, icon: Github },
] as const;

const builderProfiles = [
  {
    name: 'Pranav Ramesh',
    role: 'Founder & CEO',
    imageSrc: '/images/landing/team/pranav.webp',
  },
  {
    name: 'Spursh Deshpande',
    role: 'CTO',
    imageSrc: '/images/landing/team/spursh.webp',
  },
  {
    name: 'Siddhant Arora',
    role: 'COO',
    imageSrc: '/images/landing/team/siddhant.webp',
  },
  {
    name: 'Daniel Liao',
    role: 'CMO',
    imageSrc: '/images/landing/team/daniel.webp',
  },
];

const footerColumns: {
  title: string;
  links: { label: string; href: string; external?: boolean }[];
}[] = [
  {
    title: 'Learn',
    links: [
      { label: 'Foundations', href: '/foundations' },
      { label: 'Problem sets', href: '/problems' },
      { label: 'Progress dashboard', href: '/dashboard' },
      { label: 'Other resources', href: '/resources' },
    ],
  },
  {
    title: 'Community',
    links: [
      { label: 'Discord', href: DISCORD_URL, external: true },
      { label: 'Ambassador Program', href: '/ambassadors' },
      { label: 'GitHub', href: GITHUB_URL, external: true },
      { label: 'Contact us', href: '/contact-us' },
    ],
  },
  {
    title: 'Legal',
    links: [
      { label: 'Privacy policy', href: '/privacy-policy' },
      { label: 'Terms of service', href: '/terms-of-service' },
    ],
  },
];

/*
  The statement under "Learn Contest Math" lights up word by word as it
  scrolls through the viewport (landing.css: .lx-word, scroll-driven). Without
  support, or with reduced motion, it renders as plain two-tone text.
*/
function RevealText({ text }: { text: string }): JSX.Element {
  const words = text.split(' ');
  return (
    <>
      {words.map((word, index) => (
        <span
          key={index}
          className="lx-word"
          style={{ '--i': index } as React.CSSProperties}
        >
          {word}
          {index < words.length - 1 ? ' ' : ''}
        </span>
      ))}
    </>
  );
}

function MoreLink({
  to,
  children,
}: {
  to: string;
  children: React.ReactNode;
}): JSX.Element {
  return (
    <Link to={to} className="lx-more">
      {children}
      <ArrowRight aria-hidden="true" strokeWidth={2.25} />
    </Link>
  );
}

/*
  Three layouts so the rows don't repeat one structure: "wide" puts the panel
  full width under a split heading; "side" and "side-reversed" set the copy
  beside the panel on large screens.
*/
function FeatureRow({
  title,
  children,
  panel,
  layout = 'wide',
}: {
  title: React.ReactNode;
  children: React.ReactNode;
  panel: React.ReactNode;
  layout?: 'wide' | 'side' | 'side-reversed';
}): JSX.Element {
  if (layout === 'wide') {
    return (
      <div className="lx-feature">
        <div className="lx-split">
          <h3 className="lx-h3">{title}</h3>
          <div>{children}</div>
        </div>
        <div className="mt-10 md:mt-12">{panel}</div>
      </div>
    );
  }
  return (
    <div
      className={`lx-feature lx-feature-side ${
        layout === 'side-reversed' ? 'is-reversed' : ''
      }`}
    >
      <div>
        <h3 className="lx-h3">{title}</h3>
        <div className="mt-5">{children}</div>
      </div>
      <div>{panel}</div>
    </div>
  );
}

const faqs: { id: string; question: string; answer: React.ReactNode }[] = [
  {
    id: 'amc',
    question: 'What are AMC, AIME, and USAMO?',
    answer: (
      <>
        These are the three big rungs of the US math competition ladder. AMC 8
        is for middle schoolers, AMC 10/12 for high schoolers. While both are
        25-question multiple choice contests, score well enough on them and you
        would qualify for AIME, a much harder 15-question numerical exam. Do
        well on the AIME as well and you&rsquo;re at the USAMO (or USAJMO)
        territory. This would probably be the toughest math test most high
        schoolers will ever take. For official dates and registration, check the{' '}
        <a
          href="https://www.maa.org/math-competitions"
          target="_blank"
          rel="noreferrer"
          className="lx-link"
        >
          MAA competitions page
          <span className="sr-only"> (opens in a new tab)</span>
        </a>
        .
      </>
    ),
  },
  {
    id: 'qualify',
    question:
      'Do I need to already be good at math / qualified for USAMO to use this?',
    answer: (
      <>
        Not even close. Start on day one of AMC 8 prep or show up already
        grinding toward USAMO, either way, there&rsquo;s a place for you here.
        The material ramps from the basics up to olympiad-level, so you can jump
        in wherever you actually are.
      </>
    ),
  },
  {
    id: 'syllabus',
    question: 'Is this an official syllabus?',
    answer: (
      <>
        Nope. USAMO Guide is built by the community, for the community.
        It&rsquo;s our best attempt at organizing what actually works for
        AMC/AIME/USAMO prep, not something blessed by the MAA :/ Think of it as
        notes that are passed down and refined by people who&rsquo;ve been
        through the process, constantly getting better as more people chip in.
      </>
    ),
  },
  {
    id: 'help',
    question: 'Where can I get help when I’m stuck?',
    answer: (
      <>
        Our{' '}
        <a
          href={DISCORD_URL}
          target="_blank"
          rel="noreferrer"
          className="lx-link"
        >
          Discord
          <span className="sr-only"> (opens in a new tab)</span>
        </a>{' '}
        is the best place. People are usually around to help with a specific
        problem or concept. Beyond that, you can join a study group, get paired
        with a mentor, or just email us if it&rsquo;s a question about the guide
        itself.
      </>
    ),
  },
  {
    id: 'bug',
    question: 'I found a bug / typo / confusing explanation, what do I do?',
    answer: (
      <>
        Tell us! Hit &ldquo;Contact Us&rdquo; at the top of the page, or email{' '}
        <a href="mailto:contact@usamoguide.com" className="lx-link">
          contact@usamoguide.com
        </a>
        . If you&rsquo;re comfortable with GitHub, you can also open an issue
        directly on our{' '}
        <a
          href={GITHUB_URL}
          target="_blank"
          rel="noreferrer"
          className="lx-link"
        >
          GitHub repository
          <span className="sr-only"> (opens in a new tab)</span>
        </a>
        . It&rsquo;s often the fastest way to get something fixed.
      </>
    ),
  },
  {
    id: 'contribute',
    question: 'How can I contribute?',
    answer: (
      <>
        Please do. Fix a typo, rewrite a confusing explanation, add a problem,
        improve a diagram, clean up some code &ndash; it all helps. Head to our{' '}
        <a
          href={GITHUB_URL}
          target="_blank"
          rel="noreferrer"
          className="lx-link"
        >
          GitHub
          <span className="sr-only"> (opens in a new tab)</span>
        </a>{' '}
        for contribution guidelines and open issues.
      </>
    ),
  },
  {
    id: 'tutoring',
    question: 'I want live classes or one-on-one tutoring...',
    answer: (
      <>
        That&rsquo;s not really what we do. We&rsquo;re a self-paced resource.
        For live instruction, AoPS runs solid online classes. If you still want
        structure and other people around, join one of our study groups or hop
        into a weekly mock contest for practice under real conditions.
      </>
    ),
  },
  {
    id: 'source',
    question: 'Is this open source?',
    answer: (
      <>
        Yes, all of it! Fork it, build on it, poke around and see how it works.
        Nothing&rsquo;s hidden. (Attribution required + Commercial use not
        allowed.)
      </>
    ),
  },
];

export default function IndexPage({ path }): JSX.Element {
  const currentUser = useCurrentUser();
  const loading = useIsUserDataLoaded();
  const location = useLocation();
  const [motionPaused, setMotionPaused] = React.useState(false);

  React.useEffect(() => {
    try {
      if (currentUser && location.state.redirect) navigate('/dashboard');
    } catch (e) {
      if (currentUser) navigate('/dashboard');
    }
  }, [currentUser, loading, location]);

  return (
    <Layout>
      <SEO title={null} image={null} pathname={path} />

      <div
        className="landing"
        data-motion={motionPaused ? 'paused' : undefined}
      >
        <AetherFlowHero />

        <main id="main">
          {/* Learn */}
          <section className="lx-section" aria-labelledby="learn-heading">
            <div className="landing-wrap">
              <div className="lx-statement-row">
                <div className="lx-statement">
                  <h2 id="learn-heading">Learn Contest Math</h2>
                  <p>
                    <RevealText
                      text={
                        'Carefully designed for math contest students \u2013 available to everyone, for free.'
                      }
                    />
                  </p>
                </div>
                <img
                  src="/images/landing/love-mascot.webp"
                  alt=""
                  aria-hidden="true"
                  width={240}
                  height={228}
                  loading="lazy"
                  className="lx-statement-mascot"
                />
              </div>

              <div className="lx-features">
                <FeatureRow title="Curated Resources" panel={<TrackLadder />}>
                  <p className="lx-body">
                    Learn new topics from a vetted list of high-quality
                    resources. If one resource doesn&rsquo;t click, look at
                    another!
                  </p>
                  <div className="mt-5">
                    <MoreLink to="/foundations">
                      Explore Foundations Resources
                    </MoreLink>
                  </div>
                </FeatureRow>

                <FeatureRow
                  title="Extensive Problemsets"
                  panel={<ProblemsPanel />}
                  layout="side"
                >
                  <p className="lx-body">
                    Practice each topic with extensive problemsets and solutions
                    covering a wide range of difficulties.
                  </p>
                  <div className="mt-5">
                    <MoreLink to="/problems">Go to Problems Page</MoreLink>
                  </div>
                </FeatureRow>

                <FeatureRow
                  title="Progress Tracking"
                  panel={<ProgressPanel />}
                  layout="side-reversed"
                >
                  <p className="lx-body">
                    Use our progress-tracking tools to track your progress in
                    the Guide and stay motivated.
                  </p>
                  <div className="mt-5">
                    <MoreLink to="/dashboard">Open Dashboard</MoreLink>
                  </div>
                </FeatureRow>
              </div>
            </div>

            <div className="lx-band">
              <div className="landing-wrap lx-band-inner">
                <img
                  src="/images/discord.svg"
                  alt=""
                  aria-hidden="true"
                  width={44}
                  height={44}
                  className="lx-band-icon"
                />
                <div className="min-w-0 flex-1">
                  <h3 className="lx-band-title">Help when you need it</h3>
                  <p className="lx-body mt-1.5">
                    Ask questions, share solutions, and learn from other contest
                    students in our Discord community.
                  </p>
                </div>
                <a
                  href={DISCORD_URL}
                  target="_blank"
                  rel="noreferrer"
                  className="btn btn-secondary btn-arrow"
                >
                  Visit Discord Community
                  <ArrowUpRight aria-hidden="true" strokeWidth={2.25} />
                  <span className="sr-only"> (opens in a new tab)</span>
                </a>
              </div>
            </div>
          </section>

          {/* Contribute */}
          <section className="lx-section" aria-labelledby="contribute-heading">
            <div className="landing-wrap">
              <div className="lx-split">
                <h2 id="contribute-heading" className="lx-h2">
                  Contribute to the Community.
                </h2>
                <div>
                  <p className="lx-body">
                    USAMO Guide is a student-run community dedicated to olympiad
                    mathematics. Join us to write lessons, curate problem sets,
                    and grow as a mentor alongside fellow contest enthusiasts.
                  </p>
                  <a
                    href="https://docs.google.com/document/d/1AUNOq6OlVcSZN_gUPfvyhimlh9hA4GNvNaLdzyflX_8/edit?usp=sharing"
                    target="_blank"
                    rel="noreferrer"
                    className="btn btn-primary btn-arrow mt-8"
                  >
                    Get Involved
                    <ArrowUpRight aria-hidden="true" strokeWidth={2.25} />
                    <span className="sr-only"> (opens in a new tab)</span>
                  </a>
                </div>
              </div>

              <ul className="lx-team">
                {builderProfiles.map((builder, index) => (
                  <li
                    key={builder.name}
                    style={{ '--i': index } as React.CSSProperties}
                  >
                    <div className="lx-portrait">
                      <img
                        src={builder.imageSrc}
                        alt=""
                        width={240}
                        height={240}
                        loading="lazy"
                        decoding="async"
                      />
                    </div>
                    <p className="lx-team-name">{builder.name}</p>
                    <p className="lx-team-role">{builder.role}</p>
                  </li>
                ))}
              </ul>

              <p className="lx-body lx-ambassadors">
                We also run an{' '}
                <Link to="/ambassadors" className="lx-link">
                  International Ambassador Program
                </Link>{' '}
                &ndash; olympiad students representing USAMO Guide in nine
                countries so far.
              </p>
            </div>
          </section>

          {/* FAQ */}
          <section className="lx-section" aria-labelledby="faq-heading">
            <div className="landing-wrap lx-split">
              <div className="lg:sticky lg:top-12">
                <h2 id="faq-heading" className="lx-h2">
                  Frequently asked questions
                </h2>
                <p className="lx-body mt-5">
                  The essentials about the competition path, how the Guide
                  works, and how to get involved.
                </p>
              </div>
              <div className="lx-faq">
                {faqs.map(faq => (
                  <div key={faq.id} id={`faq-${faq.id}`}>
                    <h3>{faq.question}</h3>
                    <p className="lx-faq-answer">{faq.answer}</p>
                  </div>
                ))}
              </div>
            </div>
          </section>
        </main>

        <footer className="lx-footer">
          <div className="lx-slab">
            <FooterGradient paused={motionPaused} />
            <div className="lx-slab-inner">
              <div className="lx-close">
                <div className="lx-close-copy">
                  <h2 className="lx-close-strong">
                    Your math contest second home
                  </h2>
                  <p className="lx-close-title">
                    USAMO Guide brings lessons, resources, problem sets, and
                    community support into one place for AMC, AIME, and Olympiad
                    prep.
                  </p>
                </div>
                <Link
                  to="/foundations"
                  className="btn btn-primary btn-lg btn-arrow"
                >
                  Browse topics
                  <ArrowRight aria-hidden="true" strokeWidth={2.25} />
                </Link>
              </div>

              <div className="lx-footer-grid">
                <div>
                  <Link to="/" className="lx-footer-brand">
                    <img
                      src="/images/landing/logo-96.webp"
                      alt=""
                      aria-hidden="true"
                      width={36}
                      height={36}
                    />
                    USAMO Guide
                  </Link>
                  <div className="mt-5 flex items-center gap-1">
                    {socialLinks.map(({ label, href, icon: Icon }) => (
                      <a
                        key={label}
                        href={href}
                        target="_blank"
                        rel="noreferrer"
                        aria-label={`${label} (opens in a new tab)`}
                        className="lx-social"
                      >
                        <Icon strokeWidth={1.75} />
                      </a>
                    ))}
                  </div>
                </div>

                {footerColumns.map(column => (
                  <div key={column.title}>
                    <h3 className="lx-footer-title">{column.title}</h3>
                    <ul className="mt-4 space-y-0.5">
                      {column.links.map(link => (
                        <li key={link.label}>
                          {link.external ? (
                            <a
                              href={link.href}
                              target="_blank"
                              rel="noreferrer"
                              className="lx-footer-link"
                            >
                              {link.label}
                              <span className="sr-only">
                                {' '}
                                (opens in a new tab)
                              </span>
                            </a>
                          ) : (
                            <Link to={link.href} className="lx-footer-link">
                              {link.label}
                            </Link>
                          )}
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>

              <div className="lx-footer-base">
                <span>
                  &copy; {new Date().getFullYear()} USAMO Guide. All rights
                  reserved.
                </span>
                <button
                  type="button"
                  className="lx-motion-toggle"
                  aria-pressed={motionPaused}
                  onClick={() => setMotionPaused(p => !p)}
                >
                  <span className="lx-motion-dot" aria-hidden="true" />
                  {motionPaused ? 'Play background' : 'Pause background'}
                </button>
              </div>
            </div>

            <div className="lx-footer-mark" aria-hidden="true">
              <svg viewBox="0 0 1200 190" preserveAspectRatio="xMidYMin meet">
                <text
                  x="600"
                  y="168"
                  textAnchor="middle"
                  textLength="1170"
                  lengthAdjust="spacing"
                >
                  USAMO Guide
                </text>
              </svg>
              <img
                src="/images/landing/title-mascot.webp"
                alt=""
                width={160}
                height={167}
                loading="lazy"
                className="lx-footer-mascot"
              />
            </div>
          </div>
        </footer>
      </div>
    </Layout>
  );
}
