// Blog posts live in src/content/blog/<slug>.md: a front-matter header followed by Markdown.
// This module reads and renders them at build time (Node). It is used by the Vite plugin
// (scripts/vite-plugin-blog.mjs, for the React app) and by scripts/seo-build.mjs (pre-rendered pages, sitemap).
//
// Front matter fields:
//   title        required
//   date         required, YYYY-MM-DD (or full ISO date, e.g. 2026-12-20T04:30:00Z = 10:00 India time).
//                A future date schedules the post: it appears on the site by itself at that time (src/lib/blog.js)
//   updated      optional, last modified date
//   excerpt      short summary shown on cards (1-2 sentences)
//   description  optional meta description for Google (defaults to excerpt), keep under ~155 characters
//   image        optional featured image, e.g. /images/blog/java.jpg (file in public/images/blog/)
//   category     optional, e.g. Website Development
//   tags         optional list, e.g. [WordPress, SEO]
//   draft        optional, true hides the post everywhere
import fs from 'node:fs';
import path from 'node:path';
import matter from 'gray-matter';
import { Marked } from 'marked';

export const CONTENT_DIR = 'src/content/blog';

const marked = new Marked({
  gfm: true,
  renderer: {
    // Open links to other websites in a new tab
    link({ href, title, tokens }) {
      const text = this.parser.parseInline(tokens);
      const external = /^https?:\/\//i.test(href) && !/^https?:\/\/(www\.)?wpart\.co\.in/i.test(href);
      const t = title ? ` title="${title}"` : '';
      return external
        ? `<a href="${href}"${t} target="_blank" rel="noopener noreferrer">${text}</a>`
        : `<a href="${href}"${t}>${text}</a>`;
    },
    image({ href, title, text }) {
      const t = title ? ` title="${title}"` : '';
      return `<img src="${href}" alt="${text || ''}"${t} loading="lazy" decoding="async" />`;
    },
  },
});

const iso = (v) => {
  if (!v) return '';
  const d = v instanceof Date ? v : new Date(v);
  return Number.isNaN(d.getTime()) ? '' : d.toISOString();
};

const plain = (s = '') => String(s).replace(/<[^>]+>/g, ' ').replace(/[#*_`>[\]()!]/g, ' ').replace(/\s+/g, ' ').trim();
export const clip = (t = '', n) => (t.length > n ? t.slice(0, n).replace(/\s\S*$/, '') + '…' : t);

// Site-relative URLs in posts (/images/..., /blog/...) are written without the deploy base;
// prefix them so they work under any deploy base.
const withBase = (html, base) =>
  base === '/' ? html : html.replace(/(\s(?:src|href)=")\/(?!\/)/g, `$1${base}`);
export const assetUrl = (p, base) => (!p || /^https?:\/\//.test(p) ? p || '' : base.replace(/\/$/, '') + (p.startsWith('/') ? p : `/${p}`));

export function parsePost(file, base = '/') {
  const slug = path.basename(file, '.md');
  const { data, content } = matter(fs.readFileSync(file, 'utf8'));
  const html = withBase(marked.parse(content), base);
  const words = plain(content).split(' ').filter(Boolean).length;
  const excerpt = data.excerpt ? String(data.excerpt).trim() : clip(plain(html), 200);
  return {
    slug,
    title: String(data.title || slug),
    date: iso(data.date),
    updated: iso(data.updated || data.date),
    excerpt,
    description: clip(String(data.description || excerpt), 160),
    image: data.image ? assetUrl(String(data.image), base) : '',
    category: data.category ? String(data.category) : '',
    tags: Array.isArray(data.tags) ? data.tags.map(String) : [],
    draft: data.draft === true,
    readingMinutes: Math.max(1, Math.round(words / 200)),
    html,
  };
}

// All posts except drafts, newest first, scheduled (future-dated) ones included: the app and seo-build decide what
// to list. Posts with a bad slug (anything but a-z, 0-9 and dashes) are skipped.
export function loadPosts(root, base = '/', { withHtml = true } = {}) {
  const dir = path.join(root, CONTENT_DIR);
  if (!fs.existsSync(dir)) return [];
  return fs
    .readdirSync(dir)
    .filter((f) => f.endsWith('.md') && /^[a-z0-9-]+\.md$/.test(f))
    .map((f) => parsePost(path.join(dir, f), base))
    .filter((p) => !p.draft && p.date)
    .sort((a, b) => b.date.localeCompare(a.date))
    .map((p) => (withHtml ? p : { ...p, html: undefined }));
}
