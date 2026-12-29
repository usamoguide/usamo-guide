import { useLocation } from '@gatsbyjs/reach-router';
import { Link, navigate } from 'gatsby';
import { ArrowRight, ArrowUpRight, Github, Instagram } from 'lucide-react';
import * as React from 'react';
import AetherFlowHero from '../components/Index/AetherFlowHero';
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
    role: 'CCO',
    imageSrc: '/images/landing/team/siddhant.webp',
  },
  {
    name: 'Abhyuday Santhosh',
    role: 'CFO & Vice-CCO',
    imageSrc: '/images/landing/team/abhyuday.webp',
  },
  {
    name: 'Aarav Ramesh',
    role: 'COO',
    imageSrc: '/images/landing/team/aarav.webp',
  },
];

const footerColumns: {
  title: string;
  links: { label: string; href: string; external?: boolean }[];
}[] = [
  {
    title: 'Menu',
    links: [
      { label: 'Home', href: '/' },
      { label: 'Learn Foundations', href: '/foundations' },
      { label: 'Problem Sets', href: '/problems' },
      { label: 'Progress Dashboard', href: '/dashboard' },
      { label: 'Resources', href: '/resources' },
    ],
  },
  {
    title: 'Community',
    links: [
      { label: 'Contact Us', href: '/contact-us' },
      { label: 'Ambassador Program', href: '/ambassadors' },
      { label: 'Discord Community', href: DISCORD_URL, external: true },
      { label: 'GitHub Repository', href: GITHUB_URL, external: true },
    ],
  },
  {
    title: 'Support',
    links: [
      { label: 'Contact Support', href: '/contact-us' },
      { label: 'Privacy Policy', href: '/privacy-policy' },
      { label: 'Terms of Service', href: '/terms-of-service' },
      { label: 'Dashboard', href: '/dashboard' },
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
    question: 'Can I contribute?',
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

      <div className="landing">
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

          {/* FAQ */}
          <section className="lx-section" aria-labelledby="faq-heading">
            <div className="landing-wrap lx-split">
              <div className="lg:sticky lg:top-12">
                <h2 id="faq-heading" className="lx-h2">
                  What does USAMO Guide do?
                </h2>
                <p className="lx-body mt-5">
                  We <em>Make, Collect, Publish</em> all the resources one needs
                  to prepare for Math Olympiads. And, yes! Everything is Free
                  &amp; Open-Source.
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

          {/* Contribute */}
          <section className="lx-section" aria-labelledby="contribute-heading">
            <div className="landing-wrap">
              <div className="lx-split">
                <h2 id="contribute-heading" className="lx-h2">
                  Join our Community.
                </h2>
                <div>
                  <p className="lx-body">
                    USAMO Guide is a fully student-run community. Join us to
                    learn all there is to Math Olympiads or Contribute by
                    writing lessons, curating problem sets, and growing as a
                    mentor alongside fellow contest enthusiasts.
                  </p>
                  <div className="mt-8 flex flex-wrap gap-3">
                    <a
                      href={DISCORD_URL}
                      target="_blank"
                      rel="noreferrer"
                      className="btn btn-primary btn-arrow"
                    >
                      Join the community
                      <ArrowUpRight aria-hidden="true" strokeWidth={2.25} />
                      <span className="sr-only"> (opens in a new tab)</span>
                    </a>
                    <a
                      href="https://docs.google.com/document/d/1AUNOq6OlVcSZN_gUPfvyhimlh9hA4GNvNaLdzyflX_8/edit?usp=sharing"
                      target="_blank"
                      rel="noreferrer"
                      className="btn btn-secondary btn-arrow"
                    >
                      Contribute to Us
                      <ArrowUpRight aria-hidden="true" strokeWidth={2.25} />
                      <span className="sr-only"> (opens in a new tab)</span>
                    </a>
                  </div>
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
                Also, Check out our{' '}
                <Link to="/ambassadors" className="lx-link">
                  International Ambassador Program
                </Link>
              </p>
            </div>
          </section>
        </main>

        <footer className="lx-footer">
          <div className="mx-auto max-w-7xl px-6 pt-16 pb-10 lg:px-10 lg:pt-20">
            <div className="grid gap-12 lg:grid-cols-[minmax(0,1.35fr)_repeat(3,minmax(0,0.75fr))] lg:gap-16">
              <div className="max-w-xl">
                <div className="flex items-center gap-3">
                  <img
                    src="/images/landing/logo-96.webp"
                    alt=""
                    aria-hidden="true"
                    width={44}
                    height={44}
                    className="h-11 w-11 shrink-0 object-contain"
                  />
                  <span className="text-xl font-semibold tracking-tight text-[#F4EDEA]">
                    USAMO Guide
                  </span>
                </div>

                <h2 className="mt-6 max-w-md text-4xl font-semibold tracking-tight text-[#F4EDEA] sm:text-5xl">
                  Your math contest second home
                </h2>

                <p className="mt-5 max-w-lg text-lg leading-8 text-[#B8B4C5]">
                  USAMO Guide brings lessons, resources, problem sets, and
                  community support into one place for AMC, AIME, and Olympiad
                  prep.
                </p>

                <Link to="/foundations" className="btn btn-primary btn-lg mt-8">
                  Browse topics
                </Link>
              </div>

              {footerColumns.map(column => (
                <div key={column.title}>
                  <h3 className="text-lg font-semibold text-[#F4EDEA]">
                    {column.title}
                  </h3>
                  <ul className="mt-5 space-y-4 text-base">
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

            <div className="mt-10 flex flex-wrap items-center justify-end gap-4 text-sm text-[#8E8AA1]">
              <span>
                &copy; {new Date().getFullYear()} USAMO Guide - All rights
                reserved
              </span>
              <div className="flex items-center gap-2">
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
          </div>

          {/* Full-bleed wordmark: the tree canopy behind it, grass in front. */}
          <div className="lx-scene" aria-hidden="true">
            <img
              src="/images/landing/footer-tree.webp"
              alt=""
              width={1200}
              height={951}
              loading="lazy"
              className="lx-scene-tree"
            />
            <svg
              viewBox="0 0 1200 140"
              preserveAspectRatio="xMidYMax meet"
              className="lx-scene-mark"
            >
              <text
                x="50%"
                y="132"
                textAnchor="middle"
                fontSize="140"
                fontWeight="600"
                letterSpacing="-8"
              >
                USAMO Guide
              </text>
            </svg>
            <img
              src="/images/landing/footer-grass-2560.webp"
              srcSet="/images/landing/footer-grass-1280.webp 1280w, /images/landing/footer-grass-2560.webp 2560w"
              sizes="100vw"
              alt=""
              width={2560}
              height={314}
              loading="lazy"
              className="lx-scene-grass"
            />
          </div>
        </footer>
      </div>
    </Layout>
  );
}
