---
title: 'Pre-rendering and SSR: Keeping JavaScript Websites Visible to Google and AI'
date: 2026-12-17T04:30:00Z
updated: 2026-12-17T04:30:00Z
excerpt: >-
  Many React and Vue websites send search engines an almost empty page. Here is
  how pre-rendering and server-side rendering fix that, and how to check your
  own site in two minutes.
description: >-
  Why JavaScript websites can be invisible to search engines and AI crawlers,
  and how pre-rendering, SSR and static generation fix it.
image: /images/blog/pre-rendering-ssr.jpg
category: Website Development
tags: [React, SEO, JavaScript]
---

Modern websites are often built with JavaScript frameworks such as React, Vue or Angular. They feel fast and app-like once loaded. But many of them have a hidden problem: when a search engine, a social network or an AI assistant requests a page, the HTML it receives is almost empty. All the text, headings and links only appear after the browser runs the JavaScript.

Google can usually cope with that. Many other visitors to your site cannot.

## Who reads your website without running JavaScript?

When a page is built entirely in the browser (called **client-side rendering**), the first HTML looks something like this:

```html
<body>
  <div id="root"></div>
  <script src="/assets/app.js"></script>
</body>
```

That is fine for a person with a modern browser. It is a problem for:

- **AI crawlers.** Most crawlers that collect pages for AI assistants and AI search download the HTML and do not run JavaScript. An empty page means your services and prices are invisible to them.
- **Social previews.** When someone shares your link on WhatsApp, LinkedIn or Facebook, the preview is built from the raw HTML. Without the right tags in it, every page shows the same generic title or none at all.
- **Other search engines.** Bing and others render JavaScript less thoroughly than Google.
- **Google itself, sometimes.** Google renders JavaScript, but rendering is an extra step that can be delayed, and errors in your scripts can stop content being seen at all.

## The four ways to render a page

| Approach | When the HTML is built | Good for |
|---|---|---|
| **Client-side rendering (CSR)** | In the visitor's browser | Dashboards and apps behind a login |
| **Static site generation (SSG)** / pre-rendering | Once, when the site is built | Marketing sites, blogs, service pages |
| **Server-side rendering (SSR)** | On the server, for each request | Pages that change constantly, such as stock or prices |
| **Incremental / hybrid** | Built once, then refreshed in the background | Large catalogues and news sites |

In the last three, the page arrives with its full text, links and headings already in the HTML. JavaScript then "hydrates" it: it attaches to the existing HTML and makes buttons, forms and sliders interactive, without drawing the page again.

Frameworks such as **Next.js**, **Nuxt**, **Astro** and **React Router** support these modes out of the box. React Server Components, used in the Next.js App Router, go further by keeping some components on the server so less JavaScript reaches the browser at all.

## You don't always need to rebuild the site

If you already have a React single-page app, you don't need to start again. A build step can render each route to HTML and save it as a file, so the server sends a complete page while the app works exactly as before.

We did exactly this for the WPArt website. Before, our template page sent crawlers about 30 words of fallback text. After adding build-time pre-rendering, the same page delivers its full 1,500+ words, every heading and 80+ links in the HTML, and blog posts include the complete article. Visitors see exactly the same site as before.

## Common pitfalls

Pre-rendering is powerful, but a few details catch people out:

- **Hydration mismatches.** If the page renders differently in the browser than it did at build time, React throws the built HTML away and redraws it. Typical causes are dates formatted in the visitor's time zone, random values, reading `window` or `localStorage` during rendering, and pages that depend on the URL's query string.
- **Soft 404s.** A single-page app often answers every unknown URL with "200 OK" and the homepage. Search engines report these as "soft 404s". Unknown addresses should return a real 404 status.
- **One title for every page.** Each page needs its own `<title>`, meta description, canonical URL and social tags in the HTML, not only added later by JavaScript.
- **Content loaded after the first render.** If an article is fetched separately, make sure it is part of the pre-rendered HTML too, or the page will show "loading…" to crawlers and jump when it arrives.

## Check your own site in two minutes

1. Open a page of your site, right-click and choose **View page source** (not "Inspect").
2. Press Ctrl+F and search for a sentence from the middle of the page.
3. If you can't find it, the text is being added by JavaScript, and crawlers that don't run scripts can't see it.

For a deeper check, use the **URL Inspection** tool in Google Search Console and look at the rendered HTML and screenshot.

## Which approach is right for you?

- **Brochure site, blog or service pages:** static generation or build-time pre-rendering. Fast, cheap to host and fully visible.
- **E-commerce with changing stock and prices:** server-side or incremental rendering for product pages.
- **Logged-in dashboards and internal tools:** client-side rendering is fine. These pages don't need to rank.

If your React, Vue or Angular website isn't showing up the way it should, our [web application development](/services/web-application-development) team can add pre-rendering or SSR without a full rebuild. [Contact WPArt](/contact) to talk it through.
