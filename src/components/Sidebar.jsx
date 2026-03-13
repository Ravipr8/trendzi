import { Link } from 'react-router-dom';

/**
 * Sidebar Component
 * Reusable sidebar for blog listing pages
 * Displays categories, popular posts, tags, etc.
 * 
 * Props:
 * - categories: array of category objects
 * - popularPosts: array of popular post objects
 * - tags: array of tag strings
 */
const Sidebar = ({ categories = [], popularPosts = [], tags = [] }) => {
  return (
    <aside className="space-y-8">
      {/* Categories Widget */}
      {categories.length > 0 && (
        <div className="bg-white rounded-xl shadow-md p-6">
          <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center">
            <svg className="w-5 h-5 mr-2 text-primary-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
            </svg>
            Categories
          </h3>
          <ul className="space-y-2">
            {categories.map((category) => (
              <li key={category._id || category.slug}>
                <Link
                  to={`/category/${category.slug}`}
                  className="flex items-center justify-between text-gray-600 hover:text-primary-600 transition-colors py-2"
                >
                  <span>{category.name}</span>
                  <span className="text-xs bg-gray-100 px-2 py-1 rounded-full">
                    {category.postCount || 0}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Popular Posts Widget */}
      {popularPosts.length > 0 && (
        <div className="bg-white rounded-xl shadow-md p-6">
          <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center">
            <svg className="w-5 h-5 mr-2 text-primary-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 18.657A8 8 0 016.343 7.343S7 9 9 10c0-2 .5-5 2.986-7C14 5 16.09 5.777 17.656 7.343A7.975 7.975 0 0120 13a7.975 7.975 0 01-2.343 5.657z" />
            </svg>
            Popular Posts
          </h3>
          <div className="space-y-4">
            {popularPosts.map((post, index) => (
              <Link
                key={post._id || post.slug}
                to={`/blog/${post.slug}`}
                className="flex items-start space-x-3 group"
              >
                <span className="text-2xl font-bold text-gray-300 group-hover:text-primary-500">
                  {String(index + 1).padStart(2, '0')}
                </span>
                <div>
                  <h4 className="font-medium text-gray-900 group-hover:text-primary-600 transition-colors line-clamp-2">
                    {post.title}
                  </h4>
                  <p className="text-sm text-gray-500 mt-1">
                    {post.views?.toLocaleString() || 0} views
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* Tags Widget */}
      {tags.length > 0 && (
        <div className="bg-white rounded-xl shadow-md p-6">
          <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center">
            <svg className="w-5 h-5 mr-2 text-primary-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
            </svg>
            Popular Tags
          </h3>
          <div className="flex flex-wrap gap-2">
            {tags.map((tag) => (
              <span
                key={tag}
                className="px-3 py-1 text-sm bg-gray-100 text-gray-600 rounded-full hover:bg-primary-100 hover:text-primary-600 transition-colors cursor-pointer"
              >
                #{tag}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Newsletter Widget */}
      <div className="bg-gradient-to-br from-primary-600 to-secondary-600 rounded-xl shadow-md p-6 text-white">
        <h3 className="text-lg font-bold mb-2">Subscribe to Newsletter</h3>
        <p className="text-primary-100 text-sm mb-4">
          Get the latest posts delivered to your inbox.
        </p>
        <form className="space-y-3">
          <input
            type="email"
            placeholder="Your email address"
            className="w-full px-4 py-2 rounded-lg bg-white/20 placeholder-white/70 text-white border border-white/30 focus:outline-none focus:border-white"
          />
          <button
            type="submit"
            className="w-full py-2 bg-white text-primary-600 font-medium rounded-lg hover:bg-primary-50 transition-colors"
          >
            Subscribe
          </button>
        </form>
      </div>
    </aside>
  );
};

export default Sidebar;

