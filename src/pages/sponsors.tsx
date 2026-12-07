import { PageProps } from 'gatsby';
import { StaticImage } from 'gatsby-plugin-image';
import * as React from 'react';
import Layout from '../components/layout';
import SEO from '../components/seo';
import TopNavigationBar from '../components/TopNavigationBar/TopNavigationBar';

type Organization = {
  name: string;
  href: string;
  logo: React.ReactNode;
};

const sponsorLogoClass = 'h-10 w-full max-w-52 object-contain';

const groups: { title: string; organizations: Organization[] }[] = [
  {
    title: 'Partners',
    organizations: [
      {
        name: 'Non-Trivial',
        href: 'https://www.non-trivial.org/',
        logo: (
          <StaticImage src="../assets/nontrivialdark.png" alt="" width={176} />
        ),
      },
      {
        name: 'YIMO',
        href: 'https://www.yimo-official.org/',
        logo: (
          <img
            src="/images/yimo-logo.png"
            alt=""
            className="h-24 w-24 object-contain"
          />
        ),
      },
      {
        name: 'Mustang Math',
        href: 'https://www.mustangmath.com/',
        logo: (
          <img
            src="/images/mustang-math-logo.png"
            alt=""
            className="h-24 w-24 object-contain"
          />
        ),
      },
    ],
  },
  {
    title: 'Sponsors',
    organizations: [
      {
        name: 'AoPS',
        href: 'https://artofproblemsolving.com/',
        logo: (
          <img
            src="/images/aops-logo.png"
            alt=""
            className={sponsorLogoClass}
          />
        ),
      },
      {
        name: 'Optiver',
        href: 'https://www.optiver.com/',
        logo: (
          <img
            src="/images/optiver-logo.png"
            alt=""
            className={sponsorLogoClass}
          />
        ),
      },
    ],
  },
];

export default function SponsorsPage({ path }: PageProps): JSX.Element {
  return (
    <Layout>
      <SEO title="Sponsors & Partners" pathname={path} />
      <div data-page-tone="dark" className="min-h-screen bg-[var(--bg-page)]">
        <TopNavigationBar />
        <main className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
          <h1 className="text-3xl leading-tight font-bold text-[#F4EDEA]">
            Sponsors &amp; Partners
          </h1>
          {groups.map(({ title, organizations }) => (
            <section key={title} className="mt-8 text-[#F4EDEA]">
              <h2 className="text-2xl font-bold">{title}</h2>
              <ul className="mt-4 grid grid-cols-[repeat(auto-fit,minmax(min(100%,13rem),1fr))] gap-4">
                {organizations.map(({ name, href, logo }) => (
                  <li key={name}>
                    <a
                      href={href}
                      target="_blank"
                      rel="noreferrer"
                      className="flex flex-col items-center gap-3 rounded-2xl border border-[#F0C2FF]/20 bg-[var(--card-bg)] p-6 font-semibold no-underline transition-colors hover:border-[#F0C2FF]/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F0C2FF]"
                    >
                      <div className="grid h-24 w-full place-items-center">
                        {logo}
                      </div>
                      {name}
                    </a>
                  </li>
                ))}
              </ul>
            </section>
          ))}

          <section className="mt-10 border-t border-[#F0C2FF]/20 pt-6 text-[#F4EDEA]">
            <h2 className="text-xl font-bold">Become a partner or sponsor</h2>
            <p className="mt-2 leading-relaxed text-[#F4EDEA]/80">
              If anyone wishes to sponsor or partner with us, email us at{' '}
              <a
                href="mailto:team@usamoguide.com"
                className="font-semibold text-[#F0C2FF] underline"
              >
                team@usamoguide.com
              </a>{' '}
              to get involved. This allows us to help more students and bring
              olympiad math preparation to everyone.
            </p>
          </section>
        </main>
      </div>
    </Layout>
  );
}
