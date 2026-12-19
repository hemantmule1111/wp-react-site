# WPArt React site

Live at https://wpart.co.in/

Setup:

1. Install Node.js LTS (https://nodejs.org).
2. `cd react-site`
3. `npm install`
4. `npm run dev` (http://localhost:5173)

Edit homepage copy in `src/data/content.js`.

Build for production: `npm run build` (output in `dist/`, uploaded to `public_html/`). The build also pre-renders
every page and blog post for Google and writes `sitemap.xml`, `robots.txt` and
`ads.txt`. `public/en/.htaccess` redirects old `/en/` page links to the root.

## Blog

Posts are Markdown files in `src/content/blog/<slug>.md` (the file name is the URL: `/blog/<slug>`), with images in
`public/images/blog/`. Each file starts with a front-matter header:

```markdown
---
title: "WordPress vs Shopify for a small shop"
date: 2026-12-09
excerpt: "One or two sentences for the blog card."
description: "Meta description for Google, under 155 characters."
image: /images/blog/wordpress-vs-shopify.jpg   # optional; posts without one get an illustration
category: "Website Development"
tags: [WordPress, Shopify]
draft: true                                   # optional; hides the post
---

## First section

Text in Markdown...
```

Link to other pages from the site root (`/blog/php`, `/contact`, `/images/blog/x.jpg`).

Write a post with Claude: `npm run new-post -- "topic"` (or just `npm run new-post` to let Claude pick a topic,
`--count 3` for several, `--draft` to keep it hidden, `--image path/to.jpg` for a featured image).
It needs Anthropic API access: run `ant auth login` once, or set `ANTHROPIC_API_KEY` (console.anthropic.com).
Read every generated post before publishing.

The old WordPress posts were imported once with `npm run import-wordpress -- export.xml`. Redirects (301) from the old
WordPress URLs are in `public/.htaccess`.

## AdSense

The AdSense script is in `index.html`, ad units are `<AdSlot slot="..." />` (`src/components/AdSlot.jsx`), and the unit
IDs for each placement are in `src/data/ads.js`. `public/ads.txt` must also be served at `https://wpart.co.in/ads.txt`.
