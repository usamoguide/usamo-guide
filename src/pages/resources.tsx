import { graphql, PageProps } from 'gatsby';
import { ArrowUpRight } from 'lucide-react';
import * as React from 'react';
import Layout from '../components/layout';
import Markdown from '../components/markdown/Markdown';
import { resolveResource } from '../components/markdown/ResourcesList';
import SEO from '../components/seo';
import TopNavigationBar from '../components/TopNavigationBar/TopNavigationBar';

/*
  Resources as their own section rather than a module: the same MDX
  (content/0_General/Other_Resources.mdx, so authors edit one file), drawn as
  a library: a header with what is in it, the categories as a sticky index on
  wide screens, and each resource as a card that opens in a new tab.
  Styles: .res-* in src/styles/components.css.
*/

type TocEntry = { depth: number; value: string; slug: string };
type ResourcesPageData = {
  xdm: {
    body: string;
    frontmatter: { title: string; author?: string; description?: string };
    toc: { cpp: TocEntry[] };
  } | null;
};

function ResourceGrid({ children }: { children?: React.ReactNode }) {
  return <div className="res-grid">{children}</div>;
}

function ResourceCard(props: Parameters<typeof resolveResource>[0]) {
  const r = resolveResource(props);
  return (
    <a
      className="res-card"
      href={r.url}
      target="_blank"
      rel="noopener noreferrer"
      data-starred={r.starred || undefined}
    >
      <span className="res-card-top">
        <span className="res-source">{r.sourceDescription || r.source}</span>
        {r.starred && <span className="res-pick">Recommended</span>}
      </span>
      <span className="res-title">
        {r.title}
        <ArrowUpRight aria-hidden="true" className="res-arrow" />
        <span className="sr-only"> (opens in a new tab)</span>
      </span>
      {r.children && <span className="res-desc">{r.children}</span>}
    </a>
  );
}

const overrides = { Resources: ResourceGrid, Resource: ResourceCard };

export default function ResourcesPage(
  props: PageProps<ResourcesPageData>
): JSX.Element {
  const page = props.data.xdm;
  const body = page?.body ?? '';
  const toc = page?.toc?.cpp ?? [];
  const count = (body.match(/Resource,\s*\{/g) ?? []).length;
  const sections = toc.filter(t => t.depth === 2);

  return (
    <Layout>
      <SEO
        title="Resources"
        description={page?.frontmatter?.description ?? undefined}
        image={null}
        pathname={props.path}
      />
      <div className="res-page">
        <TopNavigationBar />
        <header className="res-head">
          <p className="res-eyebrow">Resources</p>
          <h1 className="res-h1">{page?.frontmatter?.title}</h1>
          <p className="res-lede">{page?.frontmatter?.description}</p>
          <p className="res-stats">
            {count > 0 && (
              <span>
                <strong>{count}</strong> resources
              </span>
            )}
            <span>
              <strong>{sections.length}</strong> sections
            </span>
            {page?.frontmatter?.author && (
              <span>Curated by {page.frontmatter.author}</span>
            )}
          </p>
        </header>

        <div className="res-layout">
          <nav className="res-index" aria-label="Resource categories">
            <p className="res-index-title">On this page</p>
            <ol>
              {toc
                .filter(t => t.depth <= 3)
                .map(t => (
                  <li key={t.slug} data-depth={t.depth}>
                    <a href={`#${t.slug}`}>{t.value}</a>
                  </li>
                ))}
            </ol>
          </nav>
          <main className="res-body">
            <Markdown body={body} overrides={overrides} hideSignInWarning />
          </main>
        </div>
      </div>
    </Layout>
  );
}

export const pageQuery = graphql`
  query ResourcesPage {
    xdm(frontmatter: { id: { eq: "other-resources" } }) {
      body
      frontmatter {
        title
        author
        description
      }
      toc {
        cpp {
          depth
          value
          slug
        }
      }
    }
  }
`;
