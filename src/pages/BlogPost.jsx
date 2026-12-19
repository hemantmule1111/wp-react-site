import { Link, useNavigate, useParams } from 'react-router-dom';
import useAsync from '../lib/useAsync.js';
import { getPost, peekPost, usePosts, relatedPosts, isScheduled, PREVIEW, formatDate } from '../lib/blog.js';
import { useSeo } from '../lib/seo.js';
import { SITE, canonical, breadcrumbJsonLd } from '../data/seo.js';
import PostCard from '../components/PostCard.jsx';
import CtaBand from '../components/CtaBand.jsx';
import NotFound from './NotFound.jsx';

const BASE = import.meta.env.BASE_URL; // '/' unless deployed in a subfolder
// Full image URL for social/structured data (works at build time too, where there is no window)
const absolute = (src) => (src ? new URL(src, SITE.url).href : undefined);

export default function BlogPost() {
  const { slug } = useParams();
  const navigate = useNavigate();
  // On a pre-built page the post is already loaded (see lib/blog.js), so it renders at once without 'loading…'
  const { data: post, error, loading } = useAsync(() => getPost(slug), [slug], peekPost(slug));
  const posts = usePosts();
  const path = `/blog/${slug}`;

  useSeo({
    title: post ? `${post.title} | WPArt` : 'Latest News | WPArt',
    description: post?.description,
    path,
    image: post?.image ? absolute(post.image) : undefined,
    type: 'article',
    noindex: (!loading && !post) || (post ? isScheduled(post) : false),
    jsonLd: post
      ? [
          {
            '@context': 'https://schema.org',
            '@type': 'BlogPosting',
            headline: post.title.slice(0, 110),
            description: post.description,
            url: canonical(path),
            mainEntityOfPage: canonical(path),
            datePublished: post.date,
            dateModified: post.updated,
            ...(post.image ? { image: absolute(post.image) } : {}),
            author: { '@id': 'https://wpart.co.in/#organization' },
            publisher: { '@id': 'https://wpart.co.in/#organization' },
          },
          breadcrumbJsonLd([['Home', '/'], ['Latest News', '/blog'], [post.title, path]]),
        ]
      : undefined,
  });

  if (loading) return <p className="container-x pt-32 pb-24 font-mono text-sm">loading…</p>;
  if (error) return <p className="container-x pt-32 pb-24 text-red-500">Couldn't load this post. Please refresh the page.</p>;
  if (!post) return <NotFound />;

  // Links to other pages of this site inside the article: navigate without a full page reload
  const onContentClick = (e) => {
    const a = e.target.closest('a');
    if (!a || a.target || e.metaKey || e.ctrlKey || e.shiftKey) return;
    const href = a.getAttribute('href') || '';
    if (href.startsWith(BASE) && !/\.\w+$/.test(href)) {
      e.preventDefault();
      navigate('/' + href.slice(BASE.length));
    }
  };

  return (
    <>
      <article className="container-x max-w-3xl pt-28 pb-12">
        <p className="font-mono text-xs text-accent">
          <Link to="/" className="hover:underline">Home</Link> / <Link to="/blog" className="hover:underline">Latest News</Link>
          {post.category && <> / <Link to={`/blog?category=${encodeURIComponent(post.category)}`} className="hover:underline">{post.category}</Link></>}
        </p>
        <h1 className="mt-3 text-3xl font-extrabold leading-tight text-slate-900 sm:text-4xl">{post.title}</h1>
        {PREVIEW && isScheduled(post) && (
          <p className="mt-4 rounded-lg border border-amber-300 bg-amber-50 px-4 py-2 text-sm text-amber-800">
            Scheduled: this post goes live on {formatDate(post.date)}. Until then it is only shown here, in the local preview.
          </p>
        )}
        <p className="mt-3 font-mono text-xs text-slate-500">
          <time dateTime={post.date}>{formatDate(post.date)}</time> · {post.readingMinutes} min read · WPArt
        </p>
        {post.image && (
          <img src={post.image} alt={post.title} className="mt-8 aspect-[727/380] w-full rounded-2xl object-cover" fetchpriority="high" />
        )}


        {/* Post HTML is rendered at build time from our own Markdown files (src/content/blog): trusted content */}
        <div className="wp-content mt-8" onClick={onContentClick} dangerouslySetInnerHTML={{ __html: post.html }} />

        {post.tags.length > 0 && (
          <ul className="mt-10 flex flex-wrap gap-2">
            {post.tags.map((t) => (
              <li key={t} className="rounded-full bg-violet-50 px-3 py-1 font-mono text-xs text-violet-700">#{t}</li>
            ))}
          </ul>
        )}

      </article>

      <CtaBand />

      <section className="container-x pt-6 pb-24">
        <h2 className="text-2xl font-bold">Related articles</h2>
        <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {relatedPosts(post, posts).map((p) => <PostCard key={p.slug} post={p} />)}
        </div>
        <Link to="/blog" className="btn-ghost mt-10">All articles →</Link>
      </section>
    </>
  );
}
