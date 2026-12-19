// Blog posts come from Markdown files in src/content/blog/ (see scripts/blog-content.mjs for the format).
// usePosts() gives the published posts without bodies (newest first); getPost() loads one post's full HTML on demand.
import { useEffect, useMemo, useSyncExternalStore } from 'react';
import allPosts from 'virtual:blog-index';

const modules = import.meta.glob('/src/content/blog/*.md');

// ---- Scheduled posts ----------------------------------------------------------------------------------------------
// A post dated in the future is scheduled: it is built and uploaded with the site, but stays out of every list (blog
// page, homepage, related articles, sitemap) until its date and time, then appears by itself, with no new build or
// upload. (date: 2026-12-20T04:30:00Z = 20 Dec, 10:00 India time.) Its own page exists from the start but isn't linked
// anywhere before then. Re-uploading a fresh build later also adds it to the pre-built pages and the sitemap.
//
// `npm run dev` shows scheduled posts in the lists too, marked "Scheduled", so they can be checked before they go live.
export const PREVIEW = import.meta.env.DEV && !import.meta.env.SSR;
export const isScheduled = (post, now = Date.now()) => Date.parse(post.date) > now;

// Pre-built pages are rendered for the build time (set by src/entry-server.jsx), written on #root as data-now.
let buildTime = null;
export const setRenderTime = (t) => { buildTime = t; };
const pageTime = () =>
  buildTime ?? (Number(typeof document !== 'undefined' && document.getElementById('root')?.dataset.now) || Date.now());

// Index of the newest published post (the list is newest first, so scheduled posts come before it)
const firstPublished = (now) => {
  const i = allPosts.findIndex((p) => !isScheduled(p, now));
  return i < 0 ? allPosts.length : i;
};
const noSubscribe = () => () => {};

// True while React attaches to a pre-built page (and while pre-rendering), false otherwise. A pre-built page shows
// what the build saw, e.g. /blog without ?category=: render that first so it matches, then the real thing.
export const useHydrating = () => useSyncExternalStore(noSubscribe, () => false, () => true);

// Published posts, newest first. While attaching to a pre-built page React uses the list as it was at build time
// (so it matches the HTML), then re-renders straight away if a scheduled post has gone live since.
export function usePosts() {
  const start = useSyncExternalStore(
    noSubscribe,
    () => (PREVIEW ? 0 : firstPublished(Date.now())),
    () => firstPublished(pageTime())
  );
  // The pre-built /blog page hides its list when what it shows is out of date: a scheduled post has come out since the
  // build, or the address asks for a category or page (seo-build.mjs, "posts-pending"), so cards don't jump around
  // while it loads. By the time this runs the list is up to date: show it.
  useEffect(() => { document.documentElement.classList.remove('posts-pending'); }, []);
  return useMemo(() => allPosts.slice(start), [start]);
}

// Posts already loaded (null = no such post). Lets the pre-built page and the browser render the same article
// straight away: both load the post before rendering (src/entry-server.jsx, src/main.jsx), then peekPost() has it.
const loaded = new Map();

export async function getPost(slug) {
  if (loaded.has(slug)) return loaded.get(slug);
  const load = modules[`/src/content/blog/${slug}.md`];
  const post = load ? (await load()).default : null;
  const result = post && !post.draft ? post : null;
  loaded.set(slug, result);
  return result;
}

// The post if it has been loaded already (null if it doesn't exist), otherwise undefined
export const peekPost = (slug) => loaded.get(slug);

// Slug of the blog post at this path ('/blog/my-post' -> 'my-post'), or null
export const postSlugFromPath = (path) => {
  const m = /^\/blog\/([^/?#]+)\/?$/.exec(path);
  return m ? decodeURIComponent(m[1]) : null;
};

// Categories with post counts, most used first
export const categoriesOf = (posts) => Object.entries(
  posts.reduce((acc, p) => (p.category ? { ...acc, [p.category]: (acc[p.category] || 0) + 1 } : acc), {})
)
  .sort((a, b) => b[1] - a[1])
  .map(([name, count]) => ({ name, count }));

export const relatedPosts = (post, posts, n = 3) => {
  const others = posts.filter((p) => p.slug !== post.slug);
  const same = others.filter((p) => p.category && p.category === post.category);
  return [...same, ...others.filter((p) => !same.includes(p))].slice(0, n);
};

export const formatDate = (iso) =>
  new Date(iso).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric', timeZone: 'Asia/Kolkata' });
