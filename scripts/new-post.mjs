// Writes new blog posts with Claude (Anthropic API) into src/content/blog/<slug>.md.
//
//   npm run new-post                                  -> Claude picks a fresh topic that fits WPArt's services
//   npm run new-post -- "WordPress vs Shopify for small shops"
//   npm run new-post -- --count 3                     -> three posts on three different topics
//   npm run new-post -- "topic" --draft               -> saved with draft: true (hidden until you remove it)
//   npm run new-post -- "topic" --image path/to.jpg   -> copies the image to public/images/blog/ as the featured image
//
// Credentials: run `ant auth login` once (Claude Console sign-in), or set ANTHROPIC_API_KEY.
// A claude.ai chat subscription does not include API access; the API is billed separately per use.
// After generating: read the post, run `npm run dev` to preview it, then `npm run build` and upload dist/.
import fs from 'node:fs';
import path from 'node:path';
import Anthropic from '@anthropic-ai/sdk';
import matter from 'gray-matter';
import { CONTENT_DIR, loadPosts } from './blog-content.mjs';

const root = process.cwd();
const args = process.argv.slice(2);
const flag = (name) => {
  const i = args.indexOf(name);
  if (i === -1) return undefined;
  const v = args[i + 1];
  args.splice(i, v && !v.startsWith('--') ? 2 : 1);
  return v && !v.startsWith('--') ? v : true;
};
const count = Math.max(1, Math.min(10, Number(flag('--count')) || 1));
const draft = flag('--draft') === true;
const imageArg = flag('--image');
const topicArg = args.join(' ').trim();

const services = [...fs.readFileSync(path.join(root, 'src/data/services.js'), 'utf8').matchAll(/slug: '([a-z0-9-]+)'[\s\S]*?title: '([^']+)'/g)]
  .map(([, slug, title]) => ({ slug, title }));

const SYSTEM = `You write blog articles for WPArt (https://wpart.co.in), a software development company in Navi Mumbai, India,
with 20+ years of experience and 550+ websites delivered. WPArt builds websites (WordPress, Shopify, WooCommerce, React),
web and mobile apps, e-commerce stores, ERP/CRM and custom software for small and medium businesses in India and worldwide.

Readers are business owners and marketing managers deciding on a website or software project, plus some junior developers.
Write so a reader finishes the article knowing what to do next: concrete steps, real tools, honest trade-offs, rough costs
or timelines in INR where helpful (give ranges and say they vary).

Rules:
- Original, accurate and useful. Do not invent statistics, studies, quotes, clients or case studies. If you mention a number,
  it must be widely known and stable; otherwise describe the trend without a number.
- 1,000 to 1,600 words. Plain, direct English. Short paragraphs. Use ## and ### headings, lists and, where they help,
  a Markdown table or a short code block. No H1 (the page shows the title).
- Do not open with "In today's digital world" or similar filler. Do not end with a question to the reader or an offer
  of more help. End with a short "## Next steps" or summary section that may link to [contact WPArt](/contact).
- Internal links: link 1 to 3 relevant pages using ONLY the URLs given in the request. Never invent other URLs on wpart.co.in.
  External links only to official documentation (e.g. wordpress.org, developer.mozilla.org, shopify.dev).
- Output ONLY the Markdown file, starting with front matter exactly in this form, and nothing before or after it:
---
title: "<compelling title, max 65 characters>"
slug: <lowercase-words-joined-by-dashes, max 60 characters>
excerpt: "<1-2 sentence summary shown on the blog card, max 200 characters>"
description: "<meta description for Google, 120-155 characters, includes the main keyword>"
category: "<one of the existing categories if it fits, otherwise a short new one>"
tags: [<3 to 5 short tags>]
---

<article body in Markdown>`;

const client = new Anthropic();

async function writePost(topic, existing) {
  const categories = [...new Set(existing.map((p) => p.category).filter(Boolean))];
  const request = [
    topic
      ? `Write an article on this topic: ${topic}`
      : 'Choose a topic yourself: something WPArt\'s customers search for (websites, e-commerce, WordPress, Shopify, SEO, apps, custom software, AI for business) that is NOT already covered by the existing articles below. Then write the article.',
    `\nExisting categories: ${categories.join(', ')}`,
    `\nExisting articles (do not repeat these; you may link to them):\n${existing.map((p) => `- ${p.title}: /blog/${p.slug}`).join('\n')}`,
    `\nWPArt service pages you may link to:\n${services.map((s) => `- ${s.title}: /services/${s.slug}`).join('\n')}`,
    '\nOther pages: /contact (free quote), /studio (website design portfolio), /workpilot (HR software), /projects.',
  ].join('\n');

  const stream = client.beta.messages.stream({
    model: 'claude-opus-5-5',
    max_tokens: 32000,
    output_config: { effort: 'high' },
    // If the model declines, the API retries on a fallback model in the same call
    betas: ['server-side-fallback-2026-07-01'],
    fallbacks: 'default',
    system: SYSTEM,
    messages: [{ role: 'user', content: request }],
  });
  process.stdout.write('  writing');
  const timer = setInterval(() => process.stdout.write('.'), 3000);
  let message;
  try {
    message = await stream.finalMessage();
  } finally {
    clearInterval(timer);
    process.stdout.write('\n');
  }

  if (message.stop_reason === 'refusal') throw new Error(`Claude declined this topic: ${message.stop_details?.explanation || 'no reason given'}`);
  if (message.stop_reason === 'max_tokens') throw new Error('The article was cut off (max_tokens). Try again.');
  const text = message.content.filter((b) => b.type === 'text').map((b) => b.text).join('').trim();
  return text.replace(/^```(?:markdown|md)?\s*\n/, '').replace(/\n```\s*$/, '');
}

function save(markdown, existing) {
  const { data, content } = matter(markdown);
  if (!data.title || content.trim().length < 500) throw new Error('Claude did not return a complete article. Try again.');
  let slug = String(data.slug || data.title).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60).replace(/-$/, '');
  const taken = new Set(fs.readdirSync(path.join(root, CONTENT_DIR)).map((f) => f.replace(/\.md$/, '')));
  if (taken.has(slug)) slug = `${slug}-${new Date().toISOString().slice(0, 10)}`;

  let image;
  if (imageArg && imageArg !== true) {
    if (!fs.existsSync(imageArg)) throw new Error(`Image not found: ${imageArg}`);
    const name = `${slug}${path.extname(imageArg).toLowerCase()}`;
    fs.copyFileSync(imageArg, path.join(root, 'public/images/blog', name));
    image = `/images/blog/${name}`;
  }

  const fm = {
    title: String(data.title),
    date: new Date().toISOString().slice(0, 10),
    excerpt: String(data.excerpt || ''),
    description: String(data.description || data.excerpt || ''),
    ...(image ? { image } : {}),
    ...(data.category ? { category: String(data.category) } : {}),
    ...(Array.isArray(data.tags) && data.tags.length ? { tags: data.tags.map(String) } : {}),
    ...(draft ? { draft: true } : {}),
  };
  const file = path.join(root, CONTENT_DIR, `${slug}.md`);
  fs.writeFileSync(file, matter.stringify(`\n${content.trim()}\n`, fm));
  existing.unshift({ slug, title: fm.title, category: fm.category });
  return { file: path.relative(root, file), title: fm.title, slug };
}

const existing = loadPosts(root, '/', { withHtml: false }).map(({ slug, title, category }) => ({ slug, title, category }));
let savedCount = 0;
for (let i = 0; i < count; i++) {
  const topic = i === 0 ? topicArg : '';
  console.log(`Post ${i + 1} of ${count}: ${topic || 'Claude picks the topic'}`);
  try {
    const saved = save(await writePost(topic, existing), existing);
    savedCount++;
    console.log(`  saved ${saved.file}\n  "${saved.title}" -> /blog/${saved.slug}${draft ? ' (draft)' : ''}`);
  } catch (err) {
    if (err instanceof Anthropic.AuthenticationError || /authentication method/i.test(err.message)) {
      console.error('  No valid Anthropic credentials. Run `ant auth login`, or set ANTHROPIC_API_KEY (console.anthropic.com > API keys).');
      process.exit(1);
    } else if (err instanceof Anthropic.RateLimitError) {
      console.error('  Rate limited by the API. Wait a minute and try again.');
      process.exit(1);
    } else if (err instanceof Anthropic.APIError) {
      console.error(`  API error ${err.status}: ${err.message}`);
      process.exit(1);
    }
    console.error(`  ${err.message}`);
    process.exitCode = 1;
  }
}
if (savedCount) console.log('\nReview the post(s), preview with `npm run dev`, then `npm run build` and upload dist/.');
