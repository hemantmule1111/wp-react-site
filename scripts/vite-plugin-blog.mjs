// Vite plugin for the Markdown blog (src/content/blog/*.md).
//   import posts from 'virtual:blog-index'   -> list of all published posts WITHOUT their body (small, for lists)
//   import.meta.glob('/src/content/blog/*.md') -> one lazily loaded chunk per post, default export = post incl. html
// Markdown is rendered here at build time, so no Markdown library is shipped to the browser.
import path from 'node:path';
import { CONTENT_DIR, loadPosts, parsePost } from './blog-content.mjs';

const VIRTUAL = 'virtual:blog-index';
const RESOLVED = '\0' + VIRTUAL;

export default function blogPlugin() {
  let root = process.cwd();
  let base = '/';
  const contentDir = () => path.join(root, CONTENT_DIR).replace(/\\/g, '/');
  const isPost = (id) => id.replace(/\\/g, '/').split('?')[0].startsWith(contentDir() + '/') && id.split('?')[0].endsWith('.md');

  return {
    name: 'wpart-blog',
    enforce: 'pre',
    configResolved(config) {
      root = config.root;
      base = config.base;
    },
    resolveId(id) {
      if (id === VIRTUAL) return RESOLVED;
    },
    load(id) {
      if (id === RESOLVED) {
        return `export default ${JSON.stringify(loadPosts(root, base, { withHtml: false }))};`;
      }
      if (isPost(id)) {
        const post = parsePost(id.split('?')[0], base);
        // Drafts are never shown: don't ship their text
        return `export default ${JSON.stringify(post.draft ? { slug: post.slug, draft: true } : post)};`;
      }
    },
    configureServer(server) {
      // Adding, editing or deleting a post in dev refreshes the list and reloads the page
      const refresh = (file) => {
        if (!isPost(file)) return;
        const mod = server.moduleGraph.getModuleById(RESOLVED);
        if (mod) server.moduleGraph.invalidateModule(mod);
        server.ws.send({ type: 'full-reload' });
      };
      server.watcher.on('add', refresh);
      server.watcher.on('unlink', refresh);
      server.watcher.on('change', refresh);
    },
  };
}
