// Runs after `vite build` (see package.json "build"). For each route it writes a copy of dist/index.html with that
// page's own <title>, description, canonical URL, Open Graph/Twitter tags, JSON-LD and crawlable links, so Google,
// Bing and social-media bots see correct data without running JavaScript. The page body is rendered too (src/entry-server.jsx),
// so the full text and links are in the HTML for crawlers that don't run JavaScript (Bing, ChatGPT, Perplexity...).
// Blog posts (src/content/blog/*.md) get their own page too (dist/blog/<slug>.html). It also writes 404.html,
// sitemap.xml and robots.txt.
import fs from 'node:fs';
import path from 'node:path';
import { createServer } from 'vite';
import { loadPosts, clip } from './blog-content.mjs';

const root = process.cwd();
// Pages are rendered as of now: blog posts dated later are scheduled (see src/lib/blog.js). They get their page,
// but stay out of the lists and the sitemap; the browser adds them to the lists when their time comes.
const buildTime = Date.now();
const dist = path.join(root, 'dist');
if (!fs.existsSync(path.join(dist, 'index.html'))) throw new Error('dist/index.html not found. Run vite build first.');

const vite = await createServer({ root, appType: 'custom', logLevel: 'error', server: { middlewareMode: true } });
const seo = await vite.ssrLoadModule('/src/data/seo.js');
const { services } = await vite.ssrLoadModule('/src/data/services.js');
const { studioSites, TEMPLATE_PRICE } = await vite.ssrLoadModule('/src/data/studio.js');
const { render: renderApp } = await vite.ssrLoadModule('/src/entry-server.jsx');

const template = fs.readFileSync(path.join(dist, 'index.html'), 'utf8');
const esc = (s = '') => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const ld = (o) => JSON.stringify(o).replace(/</g, '\u003c');
const { SITE } = seo;

// ---- pages ----------------------------------------------------------------
const pages = Object.entries(seo.pageSeo).map(([p, m]) => ({ path: p, ...m, file: p === '/' ? 'index.html' : `${p.slice(1)}.html` }));
pages.find((p) => p.path === '/').jsonLd = undefined;
pages.find((p) => p.path === '/contact').jsonLd = {
  '@context': 'https://schema.org', '@type': 'ContactPage', name: 'Contact WPArt', url: seo.canonical('/contact'),
};
pages.find((p) => p.path === '/studio').jsonLd = seo.studioJsonLd(studioSites, TEMPLATE_PRICE);
for (const s of services) {
  pages.push({ path: `/services/${s.slug}`, ...seo.serviceMeta(s), jsonLd: seo.serviceJsonLd(s), file: `services/${s.slug}.html`, priority: '0.8' });
}

// blog.html holds the full list as of the build. It is out of date when a scheduled post's time has come since (the
// browser adds it at the top) or when the address asks for a category or page (?category=SEO, ?page=2): the cards
// would jump while the page loads, a layout shift that is bad for Core Web Vitals. In those cases the list stays
// invisible from the first paint until React has drawn the right one (src/lib/blog.js usePosts), or for 5 s at most.
function blogListScript() {
  const due = scheduled.map((x) => Date.parse(x.date));
  const stale = ['/[?&](category|page)=/.test(location.search)', due.length ? `Date.now()>=${Math.min(...due)}` : '']
    .filter(Boolean).join('||');
  return `<style>.posts-pending [data-post-list]{visibility:hidden}</style>
    <script>if(${stale}){var h=document.documentElement;h.classList.add('posts-pending');setTimeout(function(){h.classList.remove('posts-pending')},5000)}</script>`;
}

async function render(p) {
  const app = await renderApp(p.path, buildTime);
  const url = seo.canonical(p.path);
  const type = p.type || 'website';
  const image = p.image || SITE.image;
  // noindex pages (the 404 page) get no canonical: the same file is served for every unknown address
  const tags = [
    p.noindex ? '' : `<link rel="canonical" href="${url}" />`,
    `<meta name="robots" content="${p.noindex ? 'noindex, follow' : 'index, follow, max-image-preview:large, max-snippet:-1'}" />`,
    `<meta property="og:title" content="${esc(p.title)}" />`,
    `<meta property="og:description" content="${esc(p.description)}" />`,
    p.noindex ? '' : `<meta property="og:url" content="${url}" />`,
    `<meta property="og:image" content="${image}" />`,
    `<meta property="og:type" content="${type}" />`,
    `<meta property="og:site_name" content="${SITE.name}" />`,
    `<meta property="og:locale" content="${SITE.locale}" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${esc(p.title)}" />`,
    `<meta name="twitter:description" content="${esc(p.description)}" />`,
    `<meta name="twitter:image" content="${image}" />`,
    `<script type="application/ld+json">${ld(seo.orgJsonLd())}</script>`,
    p.jsonLd ? `<script type="application/ld+json" id="page-jsonld">${ld(p.jsonLd)}</script>` : '',
    p.path === '/blog' ? blogListScript() : '',
  ].filter(Boolean).join('\n    ');
  return template
    .replace(/<title>[\s\S]*?<\/title>/, () => `<title>${esc(p.title)}</title>`)
    .replace(/<meta name="description"[^>]*>/, () => `<meta name="description" content="${esc(p.description)}" />`)
    .replace('</head>', () => `    ${tags}\n  </head>`)
    // The page itself, rendered by React (src/entry-server.jsx), goes inside #root. A function as the replacement,
    // so "$" in the page text (prices like $100) isn't read as a replace pattern. data-now = the time it was rendered
    // for, so the browser's first render matches it (src/lib/blog.js usePosts).
    .replace('<div id="root"></div>', () => `<div id="root" data-now="${buildTime}">${app}</div>`);
}

// ---- blog posts (Markdown files in src/content/blog) ------------------------------
// Each post gets dist/blog/<slug>.html with its own title, description, image, BlogPosting data and the full
// article (rendered by React), so Google and link previews (WhatsApp, LinkedIn) don't all show the homepage title.
const origin = new URL(SITE.url).origin; // https://wpart.co.in
const posts = loadPosts(root, '/');
const scheduled = posts.filter((x) => Date.parse(x.date) > buildTime);
for (const x of posts) {
  const img = x.image ? origin + x.image : undefined;
  const postPath = `/blog/${x.slug}`;
  pages.push({
    path: postPath, file: `blog/${x.slug}.html`, priority: '0.6', lastmod: x.updated.slice(0, 10), scheduled: scheduled.includes(x),
    title: clip(`${x.title} | WPArt`, 70), description: x.description, image: img, type: 'article',
    jsonLd: [
      {
        '@context': 'https://schema.org', '@type': 'BlogPosting', headline: clip(x.title, 110), description: x.description,
        url: seo.canonical(postPath), mainEntityOfPage: seo.canonical(postPath), datePublished: x.date, dateModified: x.updated,
        ...(img ? { image: img } : {}), author: { '@id': 'https://wpart.co.in/#organization' }, publisher: { '@id': 'https://wpart.co.in/#organization' },
      },
      seo.breadcrumbJsonLd([['Home', '/'], ['Latest News', '/blog'], [x.title, postPath]]),
    ],
  });
}

for (const p of pages) {
  const out = path.join(dist, p.file);
  fs.mkdirSync(path.dirname(out), { recursive: true });
  fs.writeFileSync(out, await render(p));
}

// ---- 404 page --------------------------------------------------------------------
// .htaccess serves this (ErrorDocument 404) for unknown addresses, with a real 404 status, so Google doesn't index
// them as copies of the homepage ("soft 404"). React Router shows its NotFound page in it. Not in the sitemap.
fs.writeFileSync(path.join(dist, '404.html'), await render({
  path: '/404', title: 'Page not found | WPArt', description: 'This page could not be found.', noindex: true,
}));

// ---- sitemap.xml + robots.txt --------------------------------------------------
const today = new Date().toISOString().slice(0, 10);
const urls = [
  ...pages.filter((p) => !p.scheduled).map((p) => ({ loc: seo.canonical(p.path), lastmod: p.lastmod || today, priority: p.priority || '0.7' })),
];
fs.writeFileSync(
  path.join(dist, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls
    .map((u) => `  <url><loc>${u.loc}</loc><lastmod>${u.lastmod}</lastmod><priority>${u.priority}</priority></url>`)
    .join('\n')}\n</urlset>\n`
);
// robots.txt and ads.txt (from public/) sit at the domain root, where Google and AdSense look for them.
const robots = `User-agent: *
Allow: /
Disallow: /wp-admin/
Allow: /wp-admin/admin-ajax.php
Disallow: /send-enquiry.php
Disallow: /plan-enquiry.php
Disallow: /website-enquiry.php
Disallow: /visitors.php

Sitemap: ${SITE.url}/sitemap.xml
`;
fs.writeFileSync(path.join(dist, 'robots.txt'), robots);
await vite.close();

console.log(`SEO build: ${pages.length - posts.length} pages + ${posts.length} blog post pages, 404.html, sitemap.xml and robots.txt written.`);
if (scheduled.length) {
  console.log(`Scheduled posts (shown from their date, 10:00 IST for T04:30:00Z):`);
  for (const x of [...scheduled].reverse()) console.log(`  ${new Date(x.date).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata', dateStyle: 'medium', timeStyle: 'short' })}  ${x.slug}`);
}
