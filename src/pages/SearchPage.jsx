import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import BlogCard from '../components/BlogCard';
import { postsAPI } from '../services/api';

/**
 * SearchPage Component
 * Displays search results for blog posts
 */
const SearchPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [query, setQuery] = useState(searchParams.get('q') || '');

  useEffect(() => {
    const searchQuery = searchParams.get('q');
    if (searchQuery) {
      searchPosts(searchQuery);
    }
  }, [searchParams]);

  const searchPosts = async (searchQuery) => {
    setLoading(true);
    try {
      const res = await postsAPI.getAll({ search: searchQuery, status: 'published' });
      setPosts(res.data.posts || []);
    } catch (error) {
      console.error('Search error:', error);
      setPosts(demoPosts);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    if (query.trim()) {
      setSearchParams({ q: query });
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="container-custom">
        {/* Search Header */}
        <div className="max-w-2xl mx-auto mb-12">
          <h1 className="text-4xl font-bold text-gray-900 mb-6 text-center">
            Search Blogs
          </h1>
          <form onSubmit={handleSearch} className="relative">
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search for articles, topics, or keywords..."
              className="input pl-12 pr-20 py-4 text-lg"
            />
            <button
              type="submit"
              className="absolute right-2 top-1/2 -translate-y-1/2 btn-primary"
            >
              Search
            </button>
            <div className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </div>
          </form>
        </div>

        {/* Search Results */}
        {searchParams.get('q') && (
          <div>
            <h2 className="text-xl font-semibold text-gray-900 mb-6">
              {loading ? 'Searching...' : `Results for "${searchParams.get('q')}"`}
              {!loading && ` (${posts.length} found)`}
            </h2>

            {loading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {[...Array(6)].map((_, i) => (
                  <div key={i} className="bg-white rounded-xl shadow-md overflow-hidden">
                    <div className="h-48 bg-gray-200 animate-pulse"></div>
                    <div className="p-5">
                      <div className="h-6 bg-gray-200 rounded w-3/4 mb-4 animate-pulse"></div>
                      <div className="h-4 bg-gray-200 rounded w-full mb-2 animate-pulse"></div>
                    </div>
                  </div>
                ))}
              </div>
            ) : posts.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {posts.map((post, index) => (
                  <div
                    key={post._id || index}
                    className="animate-slide-up"
                    style={{ animationDelay: `${index * 50}ms` }}
                  >
                    <BlogCard post={post} />
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-16">
                <div className="text-6xl mb-4">🔍</div>
                <h3 className="text-xl font-semibold text-gray-900 mb-2">No results found</h3>
                <p className="text-gray-600">Try different keywords or browse our categories</p>
              </div>
            )}
          </div>
        )}

        {/* Recent Searches / Suggestions */}
        {!searchParams.get('q') && (
          <div className="text-center py-16">
            <div className="text-6xl mb-4">🔍</div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">Start your search</h3>
            <p className="text-gray-600">Enter keywords to find articles</p>
            
            <div className="mt-8">
              <h4 className="font-medium text-gray-900 mb-4">Popular searches:</h4>
              <div className="flex flex-wrap justify-center gap-2">
                {['React', 'JavaScript', 'Web Development', 'Technology', 'Business'].map((term) => (
                  <button
                    key={term}
                    onClick={() => {
                      setQuery(term);
                      setSearchParams({ q: term });
                    }}
                    className="px-4 py-2 bg-white text-gray-700 rounded-full shadow-sm hover:shadow-md hover:bg-primary-50 hover:text-primary-600 transition-all"
                  >
                    {term}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

// Demo data
const demoPosts = [
  {
    _id: '1',
    title: 'Getting Started with React 18',
    slug: 'getting-started-react-18',
    excerpt: 'Learn about the new features in React 18 and how to upgrade your applications.',
    thumbnail: 'https://images.unsplash.com/photo-1633356122544-f134324a6cee?w=400',
    category: { name: 'Technology', slug: 'technology' },
    author: { name: 'John Doe' },
    views: 1250,
    createdAt: '2024-01-15',
  },
  {
    _id: '2',
    title: 'The Future of Web Development',
    slug: 'future-web-development',
    excerpt: 'Exploring the trends that will shape web development in 2024 and beyond.',
    thumbnail: 'https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=400',
    category: { name: 'Business', slug: 'business' },
    author: { name: 'Jane Smith' },
    views: 980,
    createdAt: '2024-01-12',
  },
];

export default SearchPage;

