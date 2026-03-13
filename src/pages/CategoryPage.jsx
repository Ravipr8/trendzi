import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import BlogCard from '../components/BlogCard';
import Sidebar from '../components/Sidebar';
import { postsAPI, categoriesAPI } from '../services/api';

/**
 * CategoryPage Component
 * Displays blog posts filtered by category
 */
const CategoryPage = () => {
  const { slug } = useParams();
  const [posts, setPosts] = useState([]);
  const [category, setCategory] = useState(null);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState({
    page: 1,
    total: 0,
    totalPages: 0,
  });

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const [categoryRes, postsRes, allCategoriesRes] = await Promise.all([
          categoriesAPI.getBySlug(slug),
          postsAPI.getAll({ category: slug, status: 'published', limit: 9 }),
          categoriesAPI.getAll(),
        ]);
        
        setCategory(categoryRes.data.category);
        setPosts(postsRes.data.posts || []);
        setCategories(allCategoriesRes.data.categories || []);
        setPagination({
          page: postsRes.data.page || 1,
          total: postsRes.data.total || 0,
          totalPages: postsRes.data.totalPages || 0,
        });
      } catch (error) {
        console.error('Error fetching category:', error);
        // Demo data
        setCategory({ name: slug.charAt(0).toUpperCase() + slug.slice(1), slug });
        setPosts(demoPosts);
        setCategories(demoCategories);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [slug]);

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="container-custom">
        {/* Category Header */}
        <div className="bg-gradient-to-r from-primary-600 to-secondary-600 rounded-2xl p-8 mb-8 text-white">
          <nav className="flex items-center space-x-2 text-sm opacity-80 mb-4">
            <Link to="/" className="hover:text-white">Home</Link>
            <span>/</span>
            <Link to="/blogs" className="hover:text-white">Blogs</Link>
            <span>/</span>
            <span>{category?.name || slug}</span>
          </nav>
          <h1 className="text-4xl font-bold mb-2">
            {category?.name || slug.charAt(0).toUpperCase() + slug.slice(1)} Blogs
          </h1>
          <p className="text-primary-100">
            {loading ? 'Loading...' : `${pagination.total} articles in this category`}
          </p>
        </div>

        {/* Main Content */}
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
                      {[...Array(pagination.totalPages)].map((_, i) => (
                        <Link
                          key={i + 1}
                          to={`/category/${slug}?page=${i + 1}`}
                          className={`w-10 h-10 rounded-lg font-medium transition-all ${
                            pagination.page === i + 1
                              ? 'bg-primary-600 text-white'
                              : 'bg-white text-gray-600 hover:bg-primary-50'
                          }`}
                        >
                          {i + 1}
                        </Link>
                      ))}
                    </div>
                  </div>
                )}
              </>
            ) : (
              <div className="text-center py-16 bg-white rounded-xl">
                <div className="text-6xl mb-4">📝</div>
                <h3 className="text-xl font-semibold text-gray-900 mb-2">No posts yet</h3>
                <p className="text-gray-600">Be the first to write in this category!</p>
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
    category: { name: 'Technology', slug: 'technology' },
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
];

const demoCategories = [
  { _id: '1', name: 'Technology', slug: 'technology', postCount: 15 },
  { _id: '2', name: 'Business', slug: 'business', postCount: 12 },
  { _id: '3', name: 'Lifestyle', slug: 'lifestyle', postCount: 10 },
  { _id: '4', name: 'Travel', slug: 'travel', postCount: 8 },
];

export default CategoryPage;

