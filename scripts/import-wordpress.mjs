// One-off import of a WordPress export (Tools > Export > Posts, a WXR .xml file) into src/content/blog/*.md.
// Featured and inline images are downloaded from the live WordPress site into public/images/blog/.
//
//   node scripts/import-wordpress.mjs path/to/export.xml [--force]
//
// Existing .md files are left alone unless --force is given. Comments are not imported.
import fs from 'node:fs';
import path from 'node:path';
import TurndownService from 'turndown';

const [, , xmlPath, ...flags] = process.argv;
if (!xmlPath) throw new Error('Usage: node scripts/import-wordpress.mjs export.xml [--force]');
const force = flags.includes('--force');
const root = process.cwd();
const outDir = path.join(root, 'src/content/blog');
const imgDir = path.join(root, 'public/images/blog');
fs.mkdirSync(outDir, { recursive: true });
fs.mkdirSync(imgDir, { recursive: true });

// Posts to import but keep hidden (draft: true). The Instagram post is theme demo text (lorem ipsum):
// publishing it would hurt AdSense approval. Remove the slug here and re-import to publish it anyway.
const HIDDEN = new Set(['how-to-write-better-instagram-content-to-get-engagement-2']);

const xml = fs.readFileSync(xmlPath, 'utf8');
const cdata = (block, tag) => {
  const m = block.match(new RegExp(`<${tag}>(?:<!\\[CDATA\\[([\\s\\S]*?)\\]\\]>|([^<]*))</${tag}>`));
  return m ? (m[1] ?? m[2] ?? '').trim() : '';
};
const items = [...xml.matchAll(/<item>([\s\S]*?)<\/item>/g)].map((m) => m[1]);

// attachment id -> URL (featured images)
const attachments = new Map();
for (const it of items) {
  if (cdata(it, 'wp:post_type') === 'attachment') attachments.set(cdata(it, 'wp:post_id'), cdata(it, 'wp:attachment_url'));
}
const meta = (it, key) => {
  const m = it.match(new RegExp(`<wp:meta_key><!\\[CDATA\\[${key}\\]\\]></wp:meta_key>\\s*<wp:meta_value><!\\[CDATA\\[([\\s\\S]*?)\\]\\]></wp:meta_value>`));
  return m ? m[1].trim() : '';
};

const posts = items
  .filter((it) => cdata(it, 'wp:post_type') === 'post' && cdata(it, 'wp:status') === 'publish')
  .map((it) => ({
    title: cdata(it, 'title'),
    slug: cdata(it, 'wp:post_name'),
    date: cdata(it, 'wp:post_date_gmt').replace(' ', 'T') + 'Z',
    updated: cdata(it, 'wp:post_modified_gmt').replace(' ', 'T') + 'Z',
    excerpt: cdata(it, 'excerpt:encoded'),
    description: meta(it, '_yoast_wpseo_metadesc'),
    html: cdata(it, 'content:encoded'),
    thumb: attachments.get(meta(it, '_thumbnail_id')) || '',
    categories: [...it.matchAll(/<category domain="category" nicename="[^"]*"><!\[CDATA\[([^\]]*)\]\]><\/category>/g)].map((m) => m[1].replace(/&amp;/g, '&')),
  }));
const slugs = new Set(posts.map((p) => p.slug));

// Primary category = the post's category used by the most posts (so "Website Development" wins over one-offs)
const catCount = {};
posts.flatMap((p) => p.categories).forEach((c) => (catCount[c] = (catCount[c] || 0) + 1));
const primaryCategory = (cats) => [...cats].sort((a, b) => catCount[b] - catCount[a])[0] || '';

// ---- images -------------------------------------------------------------------------------
const saved = new Map(); // remote URL -> /images/blog/<file>
async function download(url) {
  if (!/^https?:\/\/(www\.)?wpart\.co\.in\/wp-content\/uploads\//.test(url)) return null; // only our own uploads
  if (saved.has(url)) return saved.get(url);
  // Use the original upload, not a WordPress thumbnail size (name-300x225.png -> name.png)
  const candidates = [url.replace(/-\d+x\d+(\.\w+)$/, '$1'), url];
  for (const u of [...new Set(candidates)]) {
    const name = decodeURIComponent(u.split('/').pop()).toLowerCase().replace(/[^a-z0-9.-]+/g, '-');
    const file = path.join(imgDir, name);
    const local = `/images/blog/${name}`;
    if (fs.existsSync(file)) { saved.set(url, local); return local; }
    try {
      const res = await fetch(u, { signal: AbortSignal.timeout(30000) });
      if (!res.ok) continue;
      fs.writeFileSync(file, Buffer.from(await res.arrayBuffer()));
      console.log(`  image ${name}`);
      saved.set(url, local);
      return local;
    } catch { /* try the next candidate */ }
  }
  console.warn(`  ! could not download ${url}`);
  return null;
}

// ---- HTML clean-up --------------------------------------------------------------------------
// WordPress adds <p>/<br> to classic-editor content on display (wpautop); the export has raw line breaks.
const BLOCK = '(?:div|section|h[1-6]|ul|ol|li|p|hr|table|thead|tbody|tr|td|th|blockquote|pre|figure|header|footer)';
function autop(html) {
  return html
    .replace(/\r\n/g, '\n')
    .split(/\n\s*\n/)
    .map((chunk) => {
      let c = chunk.trim();
      if (!c) return '';
      // A line break after text (not after a tag, not before a block tag) becomes <br>
      c = c.replace(new RegExp(`([^>\\s])[ \\t]*\\n(?!\\s*</?${BLOCK}\\b)`, 'g'), '$1<br>\n');
      return new RegExp(`^</?${BLOCK}\\b`).test(c) ? c : `<p>${c}</p>`;
    })
    .join('\n');
}

function cleanHtml(html) {
  return autop(html.replace(/<!--[\s\S]*?-->/g, '')) // Gutenberg block comments
    .replace(/<span role="heading" aria-level="(\d)">([\s\S]*?)<\/span>/g, '<h$1>$2</h$1>') // pasted Google snippets
    .replace(/<a [^>]*href="https?:\/\/wpart\.co\.in\/elementor_page_builder\/?"[^>]*>\s*(<img[^>]*>)\s*<\/a>/g, '$1') // dead links around images
    .replace(/(<a [^>]*>)\s*<br\s*\/?>/g, '$1')
    .replace(/<br\s*\/?>\s*(<\/a>)/g, '$1');
}

// Old WordPress post links -> new blog URLs
const fixLink = (href) => {
  const m = href.match(/^(?:https?:\/\/(?:www\.)?wpart\.co\.in)?\/([a-z0-9-]+)\/?$/i);
  return m && slugs.has(m[1]) ? `/blog/${m[1]}` : href;
};

const td = new TurndownService({ headingStyle: 'atx', bulletListMarker: '-', codeBlockStyle: 'fenced', hr: '---', br: '\\' });
td.remove(['script', 'style']);
td.addRule('emptyGoogleWidgets', { filter: (n) => n.nodeName === 'DIV' && /\bNPrrbc\b/.test(n.getAttribute('class') || ''), replacement: () => '' });
td.addRule('internalLinks', {
  filter: (n) => n.nodeName === 'A' && n.getAttribute('href'),
  replacement: (content, n) => {
    const text = content.trim();
    if (!text) return '';
    return `[${text}](${fixLink(n.getAttribute('href'))})`;
  },
});

// ChatGPT leftovers at the end of some posts ("Would you like more detailed tutorials...?")
const CHATBOT_LINE = /^\s*(Would you like|Do you need help|Do you want \*\*custom Shopify)[^\n]*$/gim;

async function toMarkdown(html) {
  let h = cleanHtml(html);
  for (const m of [...h.matchAll(/<img[^>]*\ssrc="([^"]+)"[^>]*>/g)]) {
    const local = await download(m[1]);
    const alt = (m[0].match(/\salt="([^"]*)"/) || [])[1] || '';
    h = h.replace(m[0], local ? `<img src="${local}" alt="${alt}">` : '');
  }
  let md = td
    .turndown(h)
    .replace(/[ \t ]+$/gm, '') // trailing spaces / &nbsp;
    .replace(/^\s*\\$/gm, '') // a line break with nothing before it
    .replace(/^(#{1,6} .*)$/gm, (l) => l.replace(/\*\*/g, '')) // bold inside headings
    .replace(/^-\s{2,}/gm, '- ');
  // Tight lists: no blank lines between list items
  for (let i = 0; i < 3; i++) md = md.replace(/^(- .+)\n\n+(?=- )/gm, '$1\n');
  return md
    .replace(CHATBOT_LINE, '')
    .replace(/^#{1,6}\s*🚀\s*Need Help\?\s*$/gm, '')
    .replace(/(\n\s*---\s*)+$/g, '')
    .replace(/^(\s*---\s*\n)+/, '')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

// ---- write -----------------------------------------------------------------------------------
const q = (s) => JSON.stringify(String(s).replace(/\s+/g, ' ').trim());
let written = 0;
for (const p of posts) {
  const file = path.join(outDir, `${p.slug}.md`);
  if (fs.existsSync(file) && !force) { console.log(`skip ${p.slug} (exists)`); continue; }
  console.log(`post ${p.slug}`);
  const image = p.thumb ? await download(p.thumb) : null;
  const body = await toMarkdown(p.html);
  const fm = [
    '---',
    `title: ${q(p.title)}`,
    `date: ${p.date}`,
    `updated: ${p.updated}`,
    `excerpt: ${q(p.excerpt)}`,
    p.description && p.description !== p.excerpt ? `description: ${q(p.description)}` : '',
    image ? `image: ${image}` : '',
    primaryCategory(p.categories) ? `category: ${q(primaryCategory(p.categories))}` : '',
    HIDDEN.has(p.slug) ? 'draft: true # theme demo text (lorem ipsum); rewrite before publishing' : '',
    '---',
  ].filter(Boolean).join('\n');
  fs.writeFileSync(file, `${fm}\n\n${body}\n`);
  written++;
}
// Redirects from the old WordPress URLs live in public/.htaccess; add new rules there.

console.log(`\nImported ${written} of ${posts.length} posts into src/content/blog/, ${saved.size} images into public/images/blog/.`);
