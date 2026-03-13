import { Link } from 'react-router-dom';

/**
 * BlogCard Component
 * Reusable card for displaying blog post previews
 * Used in listing pages, home page, etc.
 * 
 * Props:
 * - post: Object containing post data
 * - showAuthor: boolean to show author info
 * - showStats: boolean to show views/earnings stats
 */
const BlogCard = ({ post, showAuthor = true, showStats = true }) => {
  // Default placeholder image
  const defaultImage = 'https://placehold.co/600x400/6366f1/ffffff?text=Blog+Post';
  
  // Format date
  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  // Calculate estimated earnings (₹150 per 1000 views)
  const estimatedEarnings = post.views ? (post.views / 1000) * 150 : 0;

  return (
    <article className="card group hover:-translate-y-1">
      {/* Image */}
      <Link to={`/blog/${post.slug}`} className="block overflow-hidden">
        <img
          src={post.thumbnail || defaultImage}
          alt={post.title}
          className="w-full h-48 object-cover transform group-hover:scale-105 transition-transform duration-300"
          onError={(e) => {
            e.target.src = defaultImage;
          }}
        />
      </Link>

      {/* Content */}
      <div className="p-5">
        {/* Category Badge */}
        {post.category && (
          <Link
            to={`/category/${post.category.slug}`}
            className="inline-block px-3 py-1 text-xs font-medium text-primary-600 bg-primary-100 rounded-full mb-3 hover:bg-primary-200 transition-colors"
          >
            {post.category.name}
          </Link>
        )}

        {/* Title */}
        <Link to={`/blog/${post.slug}`}>
          <h2 className="text-xl font-bold text-gray-900 mb-2 line-clamp-2 group-hover:text-primary-600 transition-colors">
            {post.title}
          </h2>
        </Link>

        {/* Excerpt */}
        <p className="text-gray-600 mb-4 line-clamp-2">
          {post.excerpt || post.content?.substring(0, 150)}...
        </p>

        {/* Author & Date */}
        {showAuthor && (
          <div className="flex items-center justify-between border-t border-gray-100 pt-4">
            <div className="flex items-center space-x-2">
              <div className="w-8 h-8 bg-primary-100 rounded-full flex items-center justify-center">
                <span className="text-primary-600 text-sm font-medium">
                  {post.author?.name?.charAt(0).toUpperCase() || 'A'}
                </span>
              </div>
              <span className="text-sm text-gray-600">
                {post.author?.name || 'Anonymous'}
              </span>
            </div>
            <span className="text-sm text-gray-500">
              {formatDate(post.createdAt)}
            </span>
          </div>
        )}

        {/* Stats (Views & Earnings) */}
        {showStats && post.status === 'published' && (
          <div className="flex items-center space-x-4 mt-3 pt-3 border-t border-gray-100">
            <div className="flex items-center space-x-1 text-gray-500 text-sm">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
              </svg>
              <span>{post.views?.toLocaleString() || 0}</span>
            </div>
            <div className="flex items-center space-x-1 text-green-600 text-sm">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <span>₹{estimatedEarnings.toFixed(2)}</span>
            </div>
          </div>
        )}
      </div>
    </article>
  );
};

export default BlogCard;

