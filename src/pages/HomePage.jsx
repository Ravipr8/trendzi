import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import BlogCard from '../components/BlogCard';
import Sidebar from '../components/Sidebar';
import AdPlaceholder from '../components/AdPlaceholder';
import { postsAPI, categoriesAPI } from '../services/api';

/**
 * HomePage Component
 * Landing page of the blog platform
 * Displays featured posts, recent posts, categories, and sidebar
 */
const HomePage = () => {
  const [featuredPosts, setFeaturedPosts] = useState([]);
  const [recentPosts, setRecentPosts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [postsRes, categoriesRes] = await Promise.all([
          postsAPI.getAll({ limit: 10, status: 'published' }),
          categoriesAPI.getAll(),
        ]);
        
        setFeaturedPosts(postsRes.data.posts.slice(0, 3));
        setRecentPosts(postsRes.data.posts.slice(3, 9));
        setCategories(categoriesRes.data.categories || []);
      } catch (error) {
        console.error('Error fetching data:', error);
        // Demo data for initial display
        setFeaturedPosts(demoFeaturedPosts);
        setRecentPosts(demoRecentPosts);
        setCategories(demoCategories);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading) {
    return <HomePageSkeleton />;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hero Section */}
      <section className="relative bg-gradient-to-r from-primary-600 to-secondary-600 text-white py-20">
        <div className="absolute inset-0 bg-black/20" />
        <div className="container-custom relative z-10">
          <div className="max-w-3xl mx-auto text-center animate-fade-in">
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold mb-6">
              Share Your Story with the World
            </h1>
            <p className="text-xl text-primary-100 mb-8">
              Join our community of writers and readers. Create, discover, and inspire.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link to="/register" className="btn bg-white text-primary-600 hover:bg-primary-50 px-8 py-3 text-lg font-semibold rounded-xl">
                Start Writing
              </Link>
              <Link to="/blogs" className="btn border-2 border-white text-white hover:bg-white hover:text-primary-600 px-8 py-3 text-lg font-semibold rounded-xl">
                Read Blogs
              </Link>
            </div>
          </div>
        </div>
        
        {/* Wave Divider */}
        <div className="absolute bottom-0 left-0 right-0">
          <svg viewBox="0 0 1440 120" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M0 120L60 105C120 90 240 60 360 45C480 30 600 30 720 37.5C840 45 960 60 1080 67.5C1200 75 1320 75 1380 75L1440 75V120H1380C1320 120 1200 120 1080 120C960 120 840 120 720 120C600 120 480 120 360 120C240 120 120 120 60 120H0Z" fill="#F9FAFB"/>
          </svg>
        </div>
      </section>

      {/* Featured Posts */}
      <section className="py-12">
        <div className="container-custom">
          <h2 className="text-3xl font-bold text-gray-900 mb-8 flex items-center">
            <span className="w-2 h-8 bg-primary-600 rounded-full mr-3"></span>
            Featured Posts
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {featuredPosts.map((post, index) => (
              <div 
                key={post._id || index}
                className={`animate-slide-up animation-delay-${index * 100}`}
              >
                <BlogCard post={post} />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Ad Placeholder */}
      <section className="py-8">
        <div className="container-custom">
          <AdPlaceholder position="content" size="large" />
        </div>
      </section>

      {/* Recent Posts with Sidebar */}
      <section className="py-12">
        <div className="container-custom">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Main Content */}
            <div className="lg:col-span-2">
              <h2 className="text-3xl font-bold text-gray-900 mb-8 flex items-center">
                <span className="w-2 h-8 bg-secondary-600 rounded-full mr-3"></span>
                Recent Posts
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {recentPosts.map((post, index) => (
                  <div 
                    key={post._id || index}
                    className={`animate-slide-up animation-delay-${index * 100}`}
                  >
                    <BlogCard post={post} />
                  </div>
                ))}
              </div>
              
              {/* View All Button */}
              <div className="text-center mt-8">
                <Link to="/blogs" className="btn-gradient inline-flex items-center">
                  View All Posts
                  <svg className="w-5 h-5 ml-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
                  </svg>
                </Link>
              </div>
            </div>

            {/* Sidebar */}
            <div className="lg:col-span-1">
              <Sidebar 
                categories={categories}
                popularPosts={featuredPosts}
                tags={['technology', 'lifestyle', 'business', 'travel', 'food']}
              />
            </div>
          </div>
        </div>
      </section>

      {/* Newsletter Section */}
      <section className="py-16 bg-gray-100">
        <div className="container-custom">
          <div className="max-w-2xl mx-auto text-center">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">
              Stay Updated
            </h2>
            <p className="text-gray-600 mb-8">
              Subscribe to our newsletter and get the latest articles delivered to your inbox.
            </p>
            <form className="flex flex-col sm:flex-row gap-4 justify-center">
              <input
                type="email"
                placeholder="Enter your email"
                className="input max-w-md"
              />
              <button type="submit" className="btn-gradient">
                Subscribe
              </button>
            </form>
          </div>
        </div>
      </section>
    </div>
  );
};

// Loading skeleton component
const HomePageSkeleton = () => (
  <div className="min-h-screen bg-gray-50">
    <div className="bg-gradient-to-r from-primary-600 to-secondary-600 py-20">
      <div className="container-custom">
        <div className="max-w-3xl mx-auto text-center">
          <div className="h-16 bg-white/20 rounded-lg w-3/4 mx-auto mb-6 animate-pulse"></div>
          <div className="h-6 bg-white/20 rounded w-1/2 mx-auto animate-pulse"></div>
        </div>
      </div>
    </div>
    <div className="container-custom py-12">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {[...Array(3)].map((_, i) => (
          <div key={i} className="bg-white rounded-xl shadow-md overflow-hidden">
            <div className="h-48 bg-gray-200 animate-pulse"></div>
            <div className="p-5">
              <div className="h-6 bg-gray-200 rounded w-3/4 mb-4 animate-pulse"></div>
              <div className="h-4 bg-gray-200 rounded w-full mb-2 animate-pulse"></div>
              <div className="h-4 bg-gray-200 rounded w-2/3 animate-pulse"></div>
            </div>
          </div>
        ))}
      </div>
    </div>
  </div>
);

// Demo data for initial display
const demoFeaturedPosts = [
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
];

const demoRecentPosts = [
  ...demoFeaturedPosts,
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

export default HomePage;

