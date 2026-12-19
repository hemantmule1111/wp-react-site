import { Link } from 'react-router-dom';
import Section from './Section.jsx';
import PostCard from './PostCard.jsx';
import { usePosts } from '../lib/blog.js';

export default function LatestPosts() {
  const posts = usePosts();
  if (posts.length === 0) return null;
  return (
    <Section id="articles" eyebrow="news" title="Latest News">
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {posts.slice(0, 6).map((p) => <PostCard key={p.slug} post={p} />)}
      </div>
      <Link to="/blog" className="btn-ghost mt-10">All articles →</Link>
    </Section>
  );
}
