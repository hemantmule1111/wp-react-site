import { useSeo } from '../lib/seo.js';
import { pageSeo } from '../data/seo.js';
import { legalPages } from '../data/legal.js';
import PageHeader from '../components/PageHeader.jsx';

export default function LegalPage({ path }) {
  const page = legalPages[path];
  useSeo({ ...pageSeo[path], path });
  return (
    <>
      <PageHeader title={page.title} subtitle={`Last updated ${page.updated}`} />
      <div className="container-x max-w-3xl py-10">
        <div className="wp-content" dangerouslySetInnerHTML={{ __html: page.html }} />
      </div>
    </>
  );
}
