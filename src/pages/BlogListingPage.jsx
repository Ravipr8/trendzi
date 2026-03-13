import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import BlogCard from '../components/BlogCard';
import Sidebar from '../components/Sidebar';
import AdPlaceholder from '../components/AdPlaceholder';
import { postsAPI, categoriesAPI } from '../services/api';

/**
 * BlogListingPage Component
 * Displays all blog posts with filtering and pagination
 */
const BlogListingPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [posts, setPosts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 9,
    total: 0,
    totalPages: 0,
  });

  // Get filter params from URL
  const category = searchParams.get('category');
  const page = parseInt(searchParams.get('page')) || 1;

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const [postsRes, categoriesRes] = await Promise.all([
          postsAPI.getAll({ 
            page, 
            limit: pagination.limit,
            category,
            status: 'published',
          }),
          categoriesAPI.getAll(),
        ]);
        
        setPosts(postsRes.data.posts || []);
        setPagination(prev => ({
          ...prev,
          page: postsRes.data.page || page,
          total: postsRes.data.total || 0,
          totalPages: postsRes.data.totalPages || 0,
        }));
        setCategories(categoriesRes.data.categories || []);
      } catch (error) {
        console.error('Error fetching posts:', error);
        // Demo data
        setPosts(demoPosts);
        setCategories(demoCategories);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [page, category, pagination.limit]);

  const handlePageChange = (newPage) => {
    const params = new URLSearchParams(searchParams);
    params.set('page', newPage.toString());
    setSearchParams(params);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCategoryClick = (categorySlug) => {
    if (categorySlug) {
      setSearchParams({ category: categorySlug });
    } else {
      setSearchParams({});
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="container-custom">
        {/* Page Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">
            {category ? `${category.charAt(0).toUpperCase() + category.slice(1)} Blogs` : 'All Blogs'}
          </h1>
          <p className="text-gray-600">
            Discover the latest articles and stories from our community
          </p>
        </div>

        {/* Category Filter */}
        <div className="flex flex-wrap gap-2 mb-8">
          <button
            onClick={() => handleCategoryClick('')}
            className={`px-4 py-2 rounded-full font-medium transition-all ${
              !category 
                ? 'bg-primary-600 text-white' 
                : 'bg-white text-gray-600 hover:bg-primary-50'
            }`}
          >
            All
          </button>
          {categories.map((cat) => (
            <button
              key={cat._id}
              onClick={() => handleCategoryClick(cat.slug)}
              className={`px-4 py-2 rounded-full font-medium transition-all ${
                category === cat.slug
                  ? 'bg-primary-600 text-white'
                  : 'bg-white text-gray-600 hover:bg-primary-50'
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>

        {/* Main Content with Sidebar */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Posts Grid */}
          <div className="lg:col-span-2">
            {loading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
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
              <>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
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

                {/* Pagination */}
                {pagination.totalPages > 1 && (
                  <div className="flex justify-center mt-8">
                    <div className="flex items-center space-x-2">
                      <button
                        onClick={() => handlePageChange(page - 1)}
                        disabled={page === 1}
                        className="px-4 py-2 rounded-lg bg-white text-gray-600 hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                      >
                        Previous
                      </button>
                      
                      {[...Array(pagination.totalPages)].map((_, i) => (
                        <button
                          key={i + 1}
                          onClick={() => handlePageChange(i + 1)}
                          className={`w-10 h-10 rounded-lg font-medium transition-all ${
                            page === i + 1
                              ? 'bg-primary-600 text-white'
                              : 'bg-white text-gray-600 hover:bg-primary-50'
                          }`}
                        >
                          {i + 1}
                        </button>
                      ))}
                      
                      <button
                        onClick={() => handlePageChange(page + 1)}
                        disabled={page === pagination.totalPages}
                        className="px-4 py-2 rounded-lg bg-white text-gray-600 hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                      >
                        Next
                      </button>
                    </div>
                  </div>
                )}
              </>
            ) : (
              <div className="text-center py-16">
                <div className="text-6xl mb-4">📝</div>
                <h3 className="text-xl font-semibold text-gray-900 mb-2">No posts found</h3>
                <p className="text-gray-600">Check back later for new content!</p>
              </div>
            )}
          </div>

          {/* Sidebar */}
          <div className="lg:col-span-1">
            <Sidebar 
              categories={categories}
              popularPosts={posts.slice(0, 5)}
              tags={['technology', 'lifestyle', 'business', 'travel']}
            />
          </div>
        </div>

        {/* Ad Placeholder */}
        <div className="mt-12">
          <AdPlaceholder position="footer" size="large" />
        </div>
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
  {
    _id: '3',
    title: 'Building Scalable MERN Applications',
    slug: 'building-scalable-mern',
    excerpt: 'Best practices for building large-scale applications with MERN stack.',
    thumbnail: 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=400',
    category: { name: 'Technology', slug: 'technology' },
    author: { name: 'Mike Johnson' },
    views: 2100,
    createdAt: '2024-01-10',
  },
  {
    _id: '4',
    title: 'Mastering CSS Grid Layout',
    slug: 'mastering-css-grid',
    excerpt: 'A comprehensive guide to CSS Grid for modern web layouts.',
    thumbnail: 'https://images.unsplash.com/photo-1507721999472-8ed4421c4af2?w=400',
    category: { name: 'Technology', slug: 'technology' },
    author: { name: 'Sarah Wilson' },
    views: 750,
    createdAt: '2024-01-08',
  },
  {
    _id: '5',
    title: 'Digital Marketing Strategies for 2024',
    slug: 'digital-marketing-2024',
    excerpt: 'Top digital marketing strategies to grow your business this year.',
    thumbnail: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=400',
    category: { name: 'Business', slug: 'business' },
    author: { name: 'Alex Brown' },
    views: 620,
    createdAt: '2024-01-05',
  },
  {
    _id: '6',
    title: 'Travel Guide: Best Places to Visit in 2024',
    slug: 'travel-guide-2024',
    excerpt: 'Discover the most beautiful destinations for your next adventure.',
    thumbnail: 'https://images.unsplash.com/photo-1488646953014-85cb44e25828?w=400',
    category: { name: 'Travel', slug: 'travel' },
    author: { name: 'Emily Davis' },
    views: 890,
    createdAt: '2024-01-03',
  },
];

const demoCategories = [
  { _id: '1', name: 'Technology', slug: 'technology', postCount: 15 },
  { _id: '2', name: 'Business', slug: 'business', postCount: 12 },
  { _id: '3', name: 'Lifestyle', slug: 'lifestyle', postCount: 10 },
  { _id: '4', name: 'Travel', slug: 'travel', postCount: 8 },
  { _id: '5', name: 'Food', slug: 'food', postCount: 6 },
];

export default BlogListingPage;

