---
title: Turning a Figma or PSD Design into a Responsive Website
date: 2026-09-14T04:30:00Z
updated: 2026-09-14T04:30:00Z
excerpt: >-
  A step by step workflow for turning a design file into a website that works on
  phones, tablets and desktops.
image: /images/blog/15.jpg
category: UI/UX Design
---

A design file shows how a website should look at one or two fixed sizes. A real website has to work at every size, with longer text than the designer expected, on slow connections and for people using a keyboard. Converting a design well is mostly about handling those differences.

## 1. Review the design before writing code

Ask for desktop and mobile frames of the main pages. Check what happens in states the design often leaves out: hover and focus, form errors, empty lists, very long headings and open menus. Agreeing these early is far cheaper than discovering them during testing.

Confirm that you have the fonts, including a licence to use them on the web, and original photographs rather than small previews.

## 2. Collect the design values

Note the colours, font sizes, spacing steps, corner radius and shadows. Turn them into CSS custom properties or a Tailwind theme. If the design uses seventeen slightly different greys, settle on a few with the designer.

Figma's inspect panel is useful for these values. Treat generated CSS as a reference rather than something to paste in, because it often relies on fixed positions and widths.

## 3. Export assets properly

- Icons and logos: SVG.
- Photographs: WebP or AVIF, with JPEG where needed.
- Prepare more than one size for large images and use `srcset` so phones download less.

In older Photoshop files, name and group layers before exporting, and check that hidden layers are not part of the final look.

## 4. Build the structure first

Write meaningful HTML before styling: `header`, `nav`, `main`, headings in order, real buttons and links, and labels on form fields. This helps screen readers and search engines, and it makes the styling simpler.

## 5. Style from small screens upward

Start with the phone layout, then add columns as space allows. Use Flexbox for rows and Grid for card layouts. Prefer flexible units and `max-width` over fixed widths. Add breakpoints where the layout starts to look wrong, not only at popular device sizes.

For headings, `clamp()` lets text scale smoothly between a minimum and a maximum size.

## 6. Add behaviour

Add JavaScript for menus, sliders and forms only where needed. Make sure menus and dialogs can be used with a keyboard, and respect the reduced motion setting for people who find animation uncomfortable.

Choose a framework by what the site must do. A few informational pages need none. An application with changing data may suit React or Vue. A site whose owner edits content often may be better as a WordPress theme.

## 7. Test and launch

- Resize the browser slowly from narrow to wide and watch for anything that overlaps or scrolls sideways.
- Test on real Android and iPhone devices.
- Tab through every page with the keyboard.
- Check text contrast.
- Run PageSpeed Insights and compress anything oversized.
- Compare with the design side by side, remembering that matching the intent matters more than matching every pixel.

Have a design ready to build? [Send it to us](/contact) for a quote.
