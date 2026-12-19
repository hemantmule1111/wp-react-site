import { useMemo } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useSeo } from '../lib/seo.js';
import { pageSeo } from '../data/seo.js';
import { usePosts, categoriesOf, useHydrating } from '../lib/blog.js';
import PageHeader from '../components/PageHeader.jsx';
import PostCard from '../components/PostCard.jsx';

const PER_PAGE = 12;

export default function BlogList() {
  const [params, setParams] = useSearchParams();
  const posts = usePosts();
  const categories = useMemo(() => categoriesOf(posts), [posts]);
  // blog.html is pre-built without ?category= / ?page=: while attaching to it, draw that (all posts, page 1) so it
  // matches, then React re-draws the requested view straight away (see useHydrating)
  const hydrating = useHydrating();
  const category = hydrating ? '' : params.get('category') || '';
  const list = category ? posts.filter((p) => p.category === category) : posts;
  const pages = Math.max(1, Math.ceil(list.length / PER_PAGE));
  const page = hydrating ? 1 : Math.min(Math.max(1, Number(params.get('page')) || 1), pages);
  const shown = list.slice((page - 1) * PER_PAGE, page * PER_PAGE);

  // Filtered and paged views are the same content as /blog: keep them out of Google's index
  useSeo({ ...pageSeo['/blog'], path: '/blog', noindex: Boolean(params.get('category') || Number(params.get('page')) > 1) });

  const go = (next) => {
    const p = new URLSearchParams();
    if (next.category) p.set('category', next.category);
    if (next.page > 1) p.set('page', String(next.page));
    setParams(p);
    window.scrollTo(0, 0);
  };

  return (
    <>
      <PageHeader title="Latest News" subtitle="Articles and tips on web development, WordPress, e-commerce, AI and software from the WPArt team." />
      <div className="container-x pt-10 pb-24" data-post-list>
        {categories.length > 1 && (
          <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by category">
            <Chip active={!category} onClick={() => go({})}>All ({posts.length})</Chip>
            {categories.map((c) => (
              <Chip key={c.name} active={category === c.name} onClick={() => go({ category: c.name })}>
                {c.name} ({c.count})
              </Chip>
            ))}
          </div>
        )}

        {shown.length === 0 ? (
          <p className="mt-10">
            No posts here yet. <Link to="/blog" className="text-accent underline">See all posts</Link>
          </p>
        ) : (
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {shown.map((p) => (
              <PostCard key={p.slug} post={p} />
            ))}
          </div>
        )}

        {pages > 1 && (
          <nav className="mt-12 flex items-center justify-center gap-3" aria-label="Pagination">
            <button className="btn-ghost disabled:opacity-40" disabled={page <= 1} onClick={() => go({ category, page: page - 1 })}>← Newer</button>
            <span className="font-mono text-sm text-slate-500">Page {page} of {pages}</span>
            <button className="btn-ghost disabled:opacity-40" disabled={page >= pages} onClick={() => go({ category, page: page + 1 })}>Older →</button>
          </nav>
        )}
      </div>
    </>
  );
}

function Chip({ active, onClick, children }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`rounded-full border px-4 py-1.5 text-sm font-medium transition-colors ${
        active ? 'border-accent bg-accent text-white' : 'border-line bg-white text-slate-700 hover:border-accent hover:text-accent'
      }`}
    >
      {children}
    </button>
  );
}
