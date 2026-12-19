---
title: 'Redesigning or Moving Your Website Without Losing Google Rankings'
date: 2026-12-26T04:30:00Z
updated: 2026-12-26T04:30:00Z
excerpt: >-
  A new design, a new platform or a new domain can wipe out years of search
  traffic if it's done carelessly. A step-by-step plan to keep your rankings
  through a redesign or migration.
description: >-
  How to redesign or migrate a website without losing SEO: URL mapping, 301
  redirects, content, technical checks, launch steps and monitoring.
image: /images/blog/website-migration.jpg
category: SEO
tags: [SEO, Website Migration, Redesign]
---

A new website is exciting: a fresh design, a faster platform, maybe a new domain. But redesigns and migrations are also among the most common causes of sudden drops in Google traffic. Pages disappear, addresses change without redirects, well-ranking content is "simplified" away, and a forgotten setting tells Google not to index the new site.

The good news is that these problems are avoidable. With a careful plan, a new website can keep its rankings and often improve them.

## Before you start: record what you have

You can only protect what you know about. Before any design work:

- **List every URL** on the current site. Use a crawler such as Screaming Frog, your XML sitemap, and the **Pages** report in Google Search Console.
- **Find your most valuable pages:** top landing pages and conversions in Google Analytics, top queries and pages in Search Console's **Performance** report.
- **Note pages with backlinks** from other websites (Search Console's **Links** report). Links pointing to a page that disappears are wasted.
- **Benchmark:** record traffic, rankings for important keywords, enquiries and sales, so you can compare after launch.

## Plan URLs and redirects

- **Keep URLs the same wherever you can.** It's the simplest way to protect rankings.
- Where addresses must change, build a **redirect map**: every old URL matched to the most relevant new URL.
- Use **301 (permanent) redirects**, set up on the server.
- **Don't redirect everything to the homepage.** Google treats that like a missing page, and visitors land somewhere useless.
- **Avoid redirect chains** (A → B → C): point old URLs straight to their final address.
- Pages that genuinely have no replacement can return a 404 or 410, as long as they weren't bringing traffic or links.

## Protect your content

Rankings belong to content as much as to addresses. During a redesign:

- **Keep the text of pages that rank.** Shorter, "cleaner" pages often lose the detail that made them rank. Improve content; don't strip it.
- **Keep or improve titles, meta descriptions and headings** for important pages.
- **Keep internal links,** so important pages are still linked from menus and related pages.
- **Carry over structured data** (organisation, products, articles, FAQs), image alt text and canonical tags.

## Technical checks before launch

- **Block the staging site from search engines,** preferably with a password, so a half-finished copy isn't indexed.
- **Make sure that block is removed at launch.** A leftover "noindex" tag or a robots.txt "Disallow: /" is the classic migration disaster.
- **Test speed and Core Web Vitals** on the new site: it should be at least as fast as the old one.
- **Check mobile layouts** on real phones.
- **If the new site is built with JavaScript** (React, Vue, Angular), make sure each page's content is in the HTML through pre-rendering or server-side rendering (see our guide to [pre-rendering and SSR](/blog/pre-rendering-ssr-javascript-seo)).
- **Prepare a new XML sitemap** and check robots.txt.
- **Set up analytics and conversion tracking** (Google Analytics, Tag Manager, ad conversions) on the new site.

## Launch day

1. Go live at a quiet time, not right before a big campaign or festival season.
2. Switch on the redirects and **test them**: run the old URL list through a crawler and confirm each returns a 301 to the right page.
3. Confirm the new site can be indexed: no noindex tags, robots.txt correct, HTTPS working everywhere.
4. **Submit the new sitemap** in Google Search Console and Bing Webmaster Tools.
5. **Moving to a new domain?** Verify both domains in Search Console and use the **Change of Address** tool.
6. Test forms, checkout, phone links and tracking by actually using them.

## After launch: monitor closely

- Check Search Console daily for the first weeks: indexing, **404 errors** and crawl problems.
- Fix missing redirects as they show up.
- Compare traffic, rankings and conversions with your benchmark. Some fluctuation in the first few weeks is normal while Google processes the changes; a steady decline needs investigating.
- **Keep redirects in place for a long time.** Google recommends at least a year, and keeping them indefinitely does no harm.
- Update links you control, such as your Google Business Profile, social media profiles and directory listings, to the new addresses.

## Common mistakes to avoid

- Launching without a redirect map
- Redirecting all old pages to the homepage
- Leaving noindex or robots.txt blocks from staging on the live site
- Cutting the content of high-ranking pages
- Changing domain, platform, URLs and design all at once with no testing
- Forgetting analytics and conversion tracking on the new site

## The bottom line

A redesign is a chance to make your site faster, clearer and better at converting visitors. Treat search visibility as a requirement from day one, not something to fix after launch, and the new site can build on everything the old one earned.

Planning a new website or a platform change? Our [website development](/services/website-development) and [UI/UX design](/services/ui-ux-design-development) teams handle redesigns and migrations with SEO protected throughout. [Contact WPArt](/contact).
