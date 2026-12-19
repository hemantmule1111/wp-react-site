// Build-time rendering (used by scripts/seo-build.mjs, never shipped to the browser): turns one route into HTML,
// so each pre-built page contains its full text and links for search engines and AI crawlers that don't run
// JavaScript. In the browser, main.jsx then "hydrates" that HTML instead of drawing the page from scratch.
import React from 'react';
import { renderToString } from 'react-dom/server';
import { StaticRouter } from 'react-router-dom/server';
import App from './App.jsx';
import { getPost, postSlugFromPath, setRenderTime } from './lib/blog.js';

// now = the build time: lists of posts leave out scheduled posts dated after it
export async function render(url, now) {
  setRenderTime(now);
  // Blog posts load their article on demand: load it first so the article is part of the HTML
  const slug = postSlugFromPath(url);
  if (slug) await getPost(slug);
  return renderToString(
    <React.StrictMode>
      <StaticRouter location={url}>
        <App />
      </StaticRouter>
    </React.StrictMode>
  );
}
