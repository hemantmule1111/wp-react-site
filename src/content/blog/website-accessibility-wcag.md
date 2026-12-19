---
title: 'Website Accessibility in 2026: A Practical WCAG 2.2 Guide'
date: 2026-12-22T04:30:00Z
updated: 2026-12-22T04:30:00Z
excerpt: >-
  An accessible website works for everyone, including people with visual,
  hearing, motor or cognitive disabilities. What WCAG 2.2 asks for, a practical
  checklist and how to test your own site.
description: >-
  A practical guide to website accessibility and WCAG 2.2: why it matters,
  a checklist for contrast, keyboard use, forms and images, and how to test.
image: /images/blog/accessibility.jpg
category: Website Development
tags: [Accessibility, WCAG, UX]
---

According to the World Health Organization, around 1.3 billion people, about one in six worldwide, live with a significant disability. Add older users, people with a broken arm, and anyone squinting at a phone in bright sunlight, and a large share of your visitors benefit when a website is easy to see, hear, read and operate.

That is what **web accessibility** is about: making sure everyone can use your website, whatever their abilities or the device they use. It's also good business, good for SEO, and increasingly a legal requirement.

## Why it matters

- **More customers.** If someone can't read your prices or complete your form, they buy elsewhere.
- **Better usability for everyone.** Clear text, good contrast, big buttons and simple forms help all users, not only people with disabilities.
- **SEO overlap.** Descriptive headings, alt text for images, meaningful link text and video captions also help search engines understand your pages.
- **Legal requirements are growing.** The European Accessibility Act has applied since June 2025 to many products and services sold to consumers in the EU, including online shops. In the United States, website accessibility lawsuits are common. In India, the Rights of Persons with Disabilities Act, 2016 includes accessibility obligations, and government websites must follow the GIGW guidelines.

## WCAG in brief

The **Web Content Accessibility Guidelines (WCAG)**, published by the W3C, are the international standard. They are built on four principles: content must be **perceivable**, **operable**, **understandable** and **robust**. Each guideline has success criteria at three levels, A, AA and AAA. **Level AA** is the usual target for business websites and the level most laws refer to.

The current version, **WCAG 2.2** (October 2023), added several criteria that matter on modern websites, including:

- **Focus not obscured:** the element you are on with the keyboard must not be hidden behind sticky headers, cookie banners or chat widgets.
- **Target size (minimum):** buttons and links must be large enough (at least 24 × 24 CSS pixels, or with enough space around them) to tap without hitting the wrong one.
- **Dragging movements:** anything done by dragging, like a slider or a map, must also work with simple clicks or taps.
- **Accessible authentication:** logging in must not depend on memory or puzzle tests without an alternative; allowing password managers and copy-paste helps.
- **Consistent help** and **redundant entry:** help options stay in the same place, and users aren't asked to type the same information twice in one process.

## A practical checklist

**Images and media**

- Every meaningful image has **alt text** that describes it; decorative images have empty alt text so screen readers skip them.
- Videos have **captions**; audio content has a transcript.
- Nothing flashes more than three times a second, and animations respect the "reduce motion" setting.

**Text and colour**

- Text has enough **contrast** with its background: at least 4.5:1 for normal text and 3:1 for large text.
- Colour is never the only way information is shown: error fields have a message, not just a red border.
- The page still works when zoomed to 200%, and on narrow screens without sideways scrolling.

**Keyboard and navigation**

- Everything works with a **keyboard alone**: menus, pop-ups, sliders, forms, cookie banners.
- A **visible focus outline** shows where you are. Never remove it without replacing it with something clearer.
- Pages use a logical **heading structure** (one H1, then H2s and H3s in order), and a "skip to content" link helps keyboard users.
- Link text makes sense on its own: "Download the price list (PDF)" rather than "click here".

**Forms**

- Every field has a visible **label**, not just placeholder text.
- Errors are explained in words, next to the field, with how to fix them.
- Required fields are marked, and the form can be completed without a time limit.

**Code**

- Use real HTML elements (button, nav, main, label) wherever possible. Add ARIA attributes only when HTML can't express something; incorrect ARIA makes things worse.
- Set the page language (`<html lang="en">`) so screen readers pronounce text correctly.

## How to test your website

1. **Automated tools:** Lighthouse (built into Chrome), axe DevTools or WAVE quickly find many technical issues such as missing alt text, low contrast and missing labels. They can't judge everything, so they are a starting point.
2. **Keyboard test:** put the mouse away and use Tab, Shift+Tab, Enter, Space and the arrow keys. Can you reach and use everything? Can you always see where you are?
3. **Screen reader test:** try NVDA (free, Windows), VoiceOver (Mac and iPhone) or TalkBack (Android) on your key pages.
4. **Zoom and mobile:** zoom to 200% and test on a small phone.
5. **Real users:** feedback from people who use assistive technology every day is the most valuable test of all.

## A note on accessibility overlays

Some tools promise to make any website accessible with one line of code that adds a toolbar. These overlays don't fix the underlying problems in a site's design and code, and they are widely criticised by accessibility experts and disabled users. Lasting accessibility comes from fixing the site itself.

## Where to start

Begin with your most important pages and journeys: home, main service or product pages, contact and checkout. Fix shared parts first (header, menu, footer, forms), because those fixes apply everywhere. Then build accessibility into your design system and your release checks, so new pages stay accessible.

Want an accessibility review or an accessible redesign? Our [UI/UX design](/services/ui-ux-design-development) and [website development](/services/website-development) teams can help. [Contact WPArt](/contact).
