import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Modal from '../components/Modal';
import AdPlaceholder from '../components/AdPlaceholder';
import { postsAPI, commentsAPI } from '../services/api';

/**
 * SingleBlogPage Component
 * Displays a single blog post with full content, comments, and related posts
 */
const SingleBlogPage = () => {
  const { slug } = useParams();
  const { user, isAuthenticated } = useAuth();
  const [post, setPost] = useState(null);
  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showEarningsModal, setShowEarningsModal] = useState(false);
  const [newComment, setNewComment] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const fetchPost = async () => {
      setLoading(true);
      try {
        // First get the post by slug
        const postRes = await postsAPI.getBySlug(slug);
        const postData = postRes.data;
        setPost(postData);
        
        // Then get comments using the post ID (not slug)
        if (postData._id) {
          const commentsRes = await commentsAPI.getByPost(postData._id);
          setComments(commentsRes.data.comments || []);
        } else {
          setComments([]);
        }
      } catch (error) {
        console.error('Error fetching post:', error);
        // Demo data
        setPost(demoPost);
        setComments(demoComments);
      } finally {
        setLoading(false);
      }
    };
    fetchPost();
  }, [slug]);

  const handleCommentSubmit = async (e) => {
    e.preventDefault();
    if (!newComment.trim()) return;

    setSubmitting(true);
    try {
      const res = await commentsAPI.create({
        post_id: post._id,
        content: newComment,
      });
      setComments([...comments, res.data.comment]);
      setNewComment('');
    } catch (error) {
      console.error('Error submitting comment:', error);
    } finally {
      setSubmitting(false);
    }
  };

  // Default placeholder image
  const defaultImage = 'https://placehold.co/800x400/6366f1/ffffff?text=Blog+Post';

  // Format date
  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  // Calculate earnings
  const estimatedEarnings = post?.views ? (post.views / 1000) * 150 : 0;
  const referralViews = Math.floor(post?.views * 0.3); // Simulated referral views

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="container-custom">
          <div className="max-w-4xl mx-auto">
            <div className="h-8 bg-gray-200 rounded w-1/4 mb-4 animate-pulse"></div>
            <div className="h-12 bg-gray-200 rounded w-3/4 mb-4 animate-pulse"></div>
            <div className="h-96 bg-gray-200 rounded-xl mb-8 animate-pulse"></div>
            <div className="space-y-4">
              {[...Array(5)].map((_, i) => (
                <div key={i} className="h-4 bg-gray-200 rounded animate-pulse"></div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!post) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Post not found</h2>
          <Link to="/blogs" className="btn-primary">Back to Blogs</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="container-custom">
        <div className="max-w-4xl mx-auto">
          {/* Breadcrumb */}
          <nav className="flex items-center space-x-2 text-sm text-gray-500 mb-6">
            <Link to="/" className="hover:text-primary-600">Home</Link>
            <span>/</span>
            <Link to="/blogs" className="hover:text-primary-600">Blogs</Link>
            <span>/</span>
            <Link to={`/category/${post.category?.slug}`} className="hover:text-primary-600">
              {post.category?.name}
            </Link>
          </nav>

          {/* Article */}
          <article className="bg-white rounded-2xl shadow-md overflow-hidden">
            {/* Featured Image */}
            <img
              src={post.thumbnail || defaultImage}
              alt={post.title}
              className="w-full h-64 md:h-96 object-cover"
              onError={(e) => {
                e.target.src = defaultImage;
              }}
            />

            <div className="p-6 md:p-8">
              {/* Category & Tags */}
              <div className="flex flex-wrap gap-2 mb-4">
                {post.category && (
                  <Link
                    to={`/category/${post.category.slug}`}
                    className="px-3 py-1 text-sm font-medium text-primary-600 bg-primary-100 rounded-full hover:bg-primary-200 transition-colors"
                  >
                    {post.category.name}
                  </Link>
                )}
                {post.tags?.map((tag) => (
                  <span
                    key={tag}
                    className="px-3 py-1 text-sm bg-gray-100 text-gray-600 rounded-full"
                  >
                    #{tag}
                  </span>
                ))}
              </div>

              {/* Title */}
              <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
                {post.title}
              </h1>

              {/* Author & Meta */}
              <div className="flex flex-wrap items-center justify-between border-b border-gray-100 pb-6 mb-6">
                <div className="flex items-center space-x-4">
                  <div className="w-12 h-12 bg-primary-100 rounded-full flex items-center justify-center">
                    <span className="text-primary-600 font-bold text-lg">
                      {post.author?.name?.charAt(0).toUpperCase() || 'A'}
                    </span>
                  </div>
                  <div>
                    <p className="font-medium text-gray-900">{post.author?.name || 'Anonymous'}</p>
                    <p className="text-sm text-gray-500">{formatDate(post.createdAt)}</p>
                  </div>
                </div>

                {/* Stats */}
                <div className="flex items-center space-x-4 mt-4 md:mt-0">
                  <div className="flex items-center space-x-1 text-gray-500">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                    </svg>
                    <span>{post.views?.toLocaleString() || 0}</span>
                  </div>
                  <button
                    onClick={() => setShowEarningsModal(true)}
                    className="flex items-center space-x-1 text-green-600 hover:text-green-700 transition-colors"
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    <span>₹{estimatedEarnings.toFixed(2)}</span>
                  </button>
                </div>
              </div>

              {/* Content */}
              <div 
                className="prose prose-lg max-w-none"
                dangerouslySetInnerHTML={{ __html: post.content }}
              />

              {/* Ad Placeholder in Content */}
              <div className="my-8">
                <AdPlaceholder position="content" size="medium" />
              </div>

              {/* Share Section */}
              <div className="border-t border-gray-100 pt-6 mt-8">
                <h3 className="font-semibold text-gray-900 mb-4">Share this post</h3>
                <div className="flex space-x-4">
                  <button className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors">
                    Share on Twitter
                  </button>
                  <button className="px-4 py-2 bg-blue-700 text-white rounded-lg hover:bg-blue-800 transition-colors">
                    Share on Facebook
                  </button>
                  <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
                    Share on LinkedIn
                  </button>
                </div>
              </div>
            </div>
          </article>

          {/* Comments Section */}
          <section className="mt-8">
            <div className="bg-white rounded-2xl shadow-md p-6 md:p-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-6">
                Comments ({comments.length})
              </h2>

              {/* Comment Form */}
              {isAuthenticated ? (
                <form onSubmit={handleCommentSubmit} className="mb-8">
                  <textarea
                    value={newComment}
                    onChange={(e) => setNewComment(e.target.value)}
                    placeholder="Write a comment..."
                    className="input mb-4 min-h-[100px]"
                  />
                  <button
                    type="submit"
                    disabled={submitting || !newComment.trim()}
                    className="btn-primary disabled:opacity-50"
                  >
                    {submitting ? 'Posting...' : 'Post Comment'}
                  </button>
                </form>
              ) : (
                <div className="bg-gray-50 rounded-lg p-4 mb-8 text-center">
                  <p className="text-gray-600">
                    <Link to="/login" className="text-primary-600 hover:underline">Login</Link> to leave a comment
                  </p>
                </div>
              )}

              {/* Comments List */}
              <div className="space-y-6">
                {comments.map((comment) => (
                  <div key={comment._id} className="border-b border-gray-100 pb-6">
                    <div className="flex items-start space-x-4">
                      <div className="w-10 h-10 bg-primary-100 rounded-full flex items-center justify-center flex-shrink-0">
                        <span className="text-primary-600 font-medium">
                          {comment.user?.name?.charAt(0).toUpperCase() || 'A'}
                        </span>
                      </div>
                      <div className="flex-grow">
                        <div className="flex items-center justify-between mb-2">
                          <h4 className="font-medium text-gray-900">
                            {comment.user?.name || 'Anonymous'}
                          </h4>
                          <span className="text-sm text-gray-500">
                            {formatDate(comment.createdAt)}
                          </span>
                        </div>
                        <p className="text-gray-700">{comment.content}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>
        </div>
      </div>

      {/* Earnings Modal */}
      <Modal
        isOpen={showEarningsModal}
        onClose={() => setShowEarningsModal(false)}
        title="Earnings Details"
        size="md"
      >
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-gray-50 rounded-lg p-4">
              <p className="text-sm text-gray-500 mb-1">Total Views</p>
              <p className="text-2xl font-bold text-gray-900">
                {post.views?.toLocaleString() || 0}
              </p>
            </div>
            <div className="bg-gray-50 rounded-lg p-4">
              <p className="text-sm text-gray-500 mb-1">Referral Views</p>
              <p className="text-2xl font-bold text-gray-900">
                {referralViews.toLocaleString()}
              </p>
            </div>
          </div>
          <div className="bg-green-50 rounded-lg p-4">
            <p className="text-sm text-green-600 mb-1">Earnings Rate</p>
            <p className="text-lg font-semibold text-green-700">₹150 per 1000 valid views</p>
          </div>
          <div className="bg-gradient-to-r from-primary-600 to-secondary-600 rounded-lg p-4 text-white">
            <p className="text-sm opacity-90 mb-1">Total Earnings</p>
            <p className="text-3xl font-bold">₹{estimatedEarnings.toFixed(2)}</p>
          </div>
        </div>
      </Modal>
    </div>
  );
};

// Demo data
const demoPost = {
  _id: '1',
  title: 'Getting Started with React 18: A Complete Guide',
  slug: 'getting-started-react-18',
  content: `
    <p>React 18 brings exciting new features and improvements that make building user interfaces more powerful than ever. In this comprehensive guide, we'll explore everything you need to know about upgrading to React 18.</p>
    
    <h2>What's New in React 18?</h2>
    <p>React 18 introduces several groundbreaking features including automatic batching, new APIs like useId, and the experimental concurrent rendering capabilities.</p>
    
    <h2>Automatic Batching</h2>
    <p>React 18 now batches state updates automatically, even inside promises, setTimeout, and native event handlers. This means fewer re-renders and better performance out of the box.</p>
    
    <h2>Transitions</h2>
    <p>The new transition feature lets you mark updates as non-urgent, allowing React to prioritize more urgent updates like typing or clicking.</p>
    
    <h2>Getting Started</h2>
    <p>To upgrade to React 18, simply update your dependencies:</p>
    <pre><code>npm install react@18 react-dom@18</code></pre>
    
    <p>Then update your root.render call:</p>
    <pre><code>import { createRoot } from 'react-dom/client';
const root = createRoot(document.getElementById('root'));
root.render(<App />);</code></pre>
  `,
  thumbnail: 'https://images.unsplash.com/photo-1633356122544-f134324a6cee?w=800',
  category: { name: 'Technology', slug: 'technology' },
  author: { name: 'John Doe' },
  tags: ['react', 'javascript', 'web development'],
  views: 1250,
  createdAt: '2024-01-15',
};

const demoComments = [
  {
    _id: '1',
    content: 'Great article! Very helpful for understanding React 18 features.',
    user: { name: 'Jane Smith' },
    createdAt: '2024-01-16',
  },
  {
    _id: '2',
    content: 'Thanks for the comprehensive guide. The code examples are very clear.',
    user: { name: 'Mike Johnson' },
    createdAt: '2024-01-17',
  },
];

export default SingleBlogPage;

