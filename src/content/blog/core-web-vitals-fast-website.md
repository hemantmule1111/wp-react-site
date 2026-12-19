---
title: 'Core Web Vitals in 2026: How to Make Your Website Feel Fast'
date: 2026-12-18T04:30:00Z
updated: 2026-12-18T04:30:00Z
excerpt: >-
  LCP, INP and CLS explained in plain language, with the targets Google uses
  and the practical fixes that make a slow or jumpy website feel fast.
description: >-
  Core Web Vitals explained: what LCP, INP and CLS measure, Google's targets,
  how to test your site and the fixes that make it feel fast.
image: /images/blog/core-web-vitals.jpg
category: Website Development
tags: [Performance, SEO, Core Web Vitals]
---

Visitors decide very quickly whether a website feels fast. If the main image takes ages to appear, buttons react late or the page jumps just as someone goes to tap a link, many of them leave. Google measures these same experiences with three numbers called **Core Web Vitals**, and uses them as one of its page experience signals in search.

Here is what each one means, the targets to aim for, and what actually fixes them.

## The three Core Web Vitals

| Metric | What it measures | Good | Poor |
|---|---|---|---|
| **LCP** (Largest Contentful Paint) | How long until the biggest thing on screen (usually the hero image or headline) appears | 2.5 s or less | over 4 s |
| **INP** (Interaction to Next Paint) | How quickly the page responds when someone taps, clicks or types | 200 ms or less | over 500 ms |
| **CLS** (Cumulative Layout Shift) | How much the content jumps around while loading | 0.1 or less | over 0.25 |

Google looks at the 75th percentile of real visits: at least three out of four visitors should get a "good" experience. INP replaced the older First Input Delay (FID) metric in March 2024, and it is stricter, because it looks at every interaction during the visit, not just the first one.

## How to check your website

- **PageSpeed Insights** (pagespeed.web.dev): enter a URL to see real-visitor data (if your site has enough traffic) and a lab test with suggestions.
- **Google Search Console → Core Web Vitals report:** shows which groups of pages pass or fail on mobile and desktop.
- **Chrome DevTools → Performance panel:** for developers, to see exactly what is slow.

Test on mobile first. A mid-range Android phone on a 4G connection is a much harsher test than a laptop on office Wi-Fi, and it is what many of your visitors use.

## Fixing a slow LCP

LCP is usually about the hero image and how quickly the server responds.

- **Make the hero image small.** Use modern formats (WebP or AVIF) and serve a size that matches the screen. A 3 MB photo shrunk down by the browser is one of the most common causes of a slow LCP.
- **Load it first.** Add `fetchpriority="high"` to the hero image and never lazy-load it. Lazy loading is for images further down the page.
- **Speed up the server.** Good hosting, page caching and a CDN (content delivery network) cut the wait before anything starts to arrive.
- **Remove render-blocking files.** Large CSS files, web fonts and scripts in the page head can all delay the first paint.

## Fixing a slow INP

A poor INP means the browser is too busy running JavaScript to respond to the visitor.

- **Ship less JavaScript.** Remove plugins and libraries you no longer need, and split large bundles so each page only loads what it uses.
- **Watch third-party scripts.** Chat widgets, heat-mapping tools, ad scripts and multiple analytics tags all compete for the same processor. Keep the ones that earn their place.
- **Break up long tasks.** Developers can split heavy work into smaller pieces so the browser can respond to taps in between.
- **Give instant feedback.** Show a pressed state or a spinner immediately, then do the heavy work.

## Fixing a jumpy page (CLS)

Layout shifts happen when something appears or changes size after the page has started showing.

- **Give every image and video a size.** Set `width` and `height` (or a CSS aspect ratio) so the browser reserves the space before the file arrives.
- **Reserve space for ads and embeds.** Ad slots, cookie banners and YouTube embeds should have space set aside, or appear in an overlay that doesn't push content.
- **Tame web fonts.** When a custom font loads, text can re-wrap and push everything down. A fallback font adjusted to the same measurements (the CSS `size-adjust` property) prevents this.
- **Animate with transform.** Animations that change `top`, `left`, `width` or `height` count as layout shifts. Animations using `transform` and `opacity` do not.

The last two points come from our own work on this website: the WPArt Studio page scored a poor 0.22 for CLS, caused by a "shine" animation that moved with `left` and a heading that re-wrapped when the Inter font loaded. Switching the animation to `transform` and adding a size-matched fallback font brought it down to 0.001.

## How much does speed matter for SEO?

Core Web Vitals are a real ranking signal, but relevance comes first: a fast page with thin content will not beat a slower page that answers the question better. Think of speed as a tie-breaker in search and a major factor in conversions. Visitors who don't wait never see your offer, however good it is.

## A quick checklist

- Hero image in WebP/AVIF, correctly sized, loaded with high priority
- No lazy loading above the fold
- Width and height on every image
- Space reserved for ads, banners and embeds
- Fallback font matched to your web font
- Only the scripts and plugins you really need
- Caching and a CDN in front of the site
- Checked on a real phone, not only a laptop

If your website is slow or failing Core Web Vitals, our [website development](/services/website-development) and [maintenance & support](/services/maintenance-support) teams can find and fix the causes. [Get in touch](/contact) for a free review.
