import { Link } from 'react-router-dom';
import { formatDate, isScheduled, PREVIEW } from '../lib/blog.js';
import ServiceArt from './ServiceArt.jsx';

// Software-themed illustrations used when a post has no featured image
const artSlugs = ['website-development', 'web-application-development', 'api-development-integration', 'cloud-application-development', 'ai-machine-learning', 'devops-ci-cd'];
const hash = (s) => [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 0);

export default function PostCard({ post }) {
  const n = hash(post.slug);
  return (
    <Link to={`/blog/${post.slug}`} className="card group block overflow-hidden !p-0">
      {post.image ? (
        <div className="aspect-[727/380] overflow-hidden">
          <img src={post.image} alt="" className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" loading="lazy" />
        </div>
      ) : (
        <ServiceArt slug={artSlugs[n % artSlugs.length]} index={n} className="aspect-[727/380] w-full" />
      )}
      <div className="p-6">
        <p className="font-mono text-xs text-accent">
          {formatDate(post.date)}
          {post.category && <> · {post.category}</>}
          {/* Only in the local preview (npm run dev): the live site never lists a post before its date */}
          {PREVIEW && isScheduled(post) && (
            <span className="ml-2 rounded-full bg-amber-100 px-2 py-0.5 font-sans font-semibold text-amber-800">Scheduled</span>
          )}
        </p>
        <h3 className="mt-2 font-semibold text-slate-900">{post.title}</h3>
        <p className="mt-2 line-clamp-3 text-sm">{post.excerpt}</p>
      </div>
    </Link>
  );
}
