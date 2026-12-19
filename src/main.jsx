import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App.jsx';
import { getPost, postSlugFromPath } from './lib/blog.js';
import './index.css';

const root = document.getElementById('root');
const app = (
  <React.StrictMode>
    <BrowserRouter basename={import.meta.env.BASE_URL}>
      <App />
    </BrowserRouter>
  </React.StrictMode>
);

// Pages built by scripts/seo-build.mjs already contain the rendered HTML: attach to it (hydrate).
// The dev server and the GitHub Pages build serve an empty #root: draw the page from scratch.
if (root.firstElementChild) {
  // A blog post's HTML includes the article: load the same post first so the first render matches it
  const slug = postSlugFromPath('/' + window.location.pathname.slice(import.meta.env.BASE_URL.length));
  (slug ? getPost(slug).catch(() => null) : Promise.resolve()).then(() => ReactDOM.hydrateRoot(root, app));
} else {
  ReactDOM.createRoot(root).render(app);
}
