import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { postsAPI, usersAPI } from '../services/api';
import Header from '../components/Header';

/**
 * UserDashboard Component
 * User's personal dashboard for managing posts and viewing earnings
 */
const UserDashboard = () => {
  const { user, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [posts, setPosts] = useState([]);
  const [earnings, setEarnings] = useState({ total: 0, pending: 0, paid: 0 });
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('posts');

  // Redirect if not authenticated
  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login');
    }
  }, [isAuthenticated, navigate]);

  useEffect(() => {
    if (user) {
      fetchUserData();
    }
  }, [user]);

  const fetchUserData = async () => {
    try {
      const [postsRes, earningsRes] = await Promise.all([
        postsAPI.getMyPosts(),
        usersAPI.getEarnings(),
      ]);
      setPosts(postsRes.data || []);
      // Handle earnings response - backend returns { total, pending, paid, breakdown }
      const earningsData = earningsRes.data || {};
      setEarnings({
        total: earningsData.total || 0,
        pending: earningsData.pending || 0,
        paid: earningsData.paid || 0
      });
    } catch (error) {
      console.error('Error fetching user data:', error);
      // Demo data
      setPosts(demoPosts);
      setEarnings({ total: 1500, pending: 350, paid: 1150 });
    } finally {
      setLoading(false);
    }
  };

  const handleDeletePost = async (postId) => {
    if (!confirm('Are you sure you want to delete this post?')) return;
    
    try {
      await postsAPI.delete(postId);
      setPosts(posts.filter(p => p._id !== postId));
    } catch (error) {
      console.error('Error deleting post:', error);
    }
  };

  if (!user) return null;

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      {/* Welcome Header */}
      <div className="bg-gradient-to-r from-primary-600 to-secondary-600 text-white py-12">
        <div className="container-custom">
          <div className="flex items-center space-x-4">
            <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center">
              <span className="text-2xl font-bold">{user.name?.charAt(0).toUpperCase()}</span>
            </div>
            <div>
              <h1 className="text-3xl font-bold">Welcome, {user.name}</h1>
              <p className="text-primary-100">Manage your posts and track your earnings</p>
            </div>
          </div>
        </div>
      </div>

      <div className="container-custom py-8">
        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-xl shadow-md p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500 mb-1">Total Posts</p>
                <p className="text-2xl font-bold text-gray-900">{posts.length}</p>
              </div>
              <div className="w-12 h-12 bg-primary-100 rounded-lg flex items-center justify-center">
                <svg className="w-6 h-6 text-primary-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-md p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500 mb-1">Total Views</p>
                <p className="text-2xl font-bold text-gray-900">
                  {posts.reduce((sum, p) => sum + (p.views || 0), 0).toLocaleString()}
                </p>
              </div>
<div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                </svg>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-md p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500 mb-1">Total Earnings</p>
                <p className="text-2xl font-bold text-green-600">₹{earnings.total.toFixed(2)}</p>
              </div>
              <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-md p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500 mb-1">Pending Payout</p>
                <p className="text-2xl font-bold text-orange-600">₹{earnings.pending.toFixed(2)}</p>
              </div>
              <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center">
                <svg className="w-6 h-6 text-orange-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex space-x-4 mb-6 border-b">
          <button
            onClick={() => setActiveTab('posts')}
            className={`pb-3 px-2 font-medium transition-colors ${
              activeTab === 'posts'
                ? 'text-primary-600 border-b-2 border-primary-600'
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            My Posts
          </button>
          <button
            onClick={() => setActiveTab('earnings')}
            className={`pb-3 px-2 font-medium transition-colors ${
              activeTab === 'earnings'
                ? 'text-primary-600 border-b-2 border-primary-600'
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            Earnings
          </button>
          <button
            onClick={() => setActiveTab('settings')}
            className={`pb-3 px-2 font-medium transition-colors ${
              activeTab === 'settings'
                ? 'text-primary-600 border-b-2 border-primary-600'
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            Settings
          </button>
        </div>

        {/* Tab Content */}
        {activeTab === 'posts' && (
          <div>
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-bold text-gray-900">My Posts</h2>
              <Link to="/create-post" className="btn-gradient">
                Create New Post
              </Link>
            </div>

            {loading ? (
              <div className="space-y-4">
                {[...Array(3)].map((_, i) => (
                  <div key={i} className="bg-white rounded-xl p-6 shadow-md">
                    <div className="h-6 bg-gray-200 rounded w-1/2 animate-pulse"></div>
                  </div>
                ))}
              </div>
            ) : posts.length > 0 ? (
              <div className="space-y-4">
                {posts.map((post) => (
                  <div key={post._id} className="bg-white rounded-xl p-6 shadow-md flex flex-col md:flex-row md:items-center gap-4">
                    <img
                      src={post.thumbnail || 'https://via.placeholder.com/100'}
                      alt={post.title}
                      className="w-full md:w-24 h-24 object-cover rounded-lg"
                    />
                    <div className="flex-grow">
                      <h3 className="font-bold text-gray-900 mb-1">{post.title}</h3>
                      <div className="flex items-center space-x-4 text-sm text-gray-500">
                        <span>{post.views?.toLocaleString() || 0} views</span>
                        <span className={`px-2 py-0.5 rounded-full text-xs ${
                          post.status === 'published' 
                            ? 'bg-green-100 text-green-700'
                            : 'bg-yellow-100 text-yellow-700'
                        }`}>
                          {post.status}
                        </span>
                        <span>{new Date(post.createdAt).toLocaleDateString()}</span>
                      </div>
                    </div>
                    <div className="flex space-x-2">
                      <Link
                        to={`/edit-post/${post._id}`}
                        className="px-4 py-2 bg-primary-100 text-primary-600 rounded-lg hover:bg-primary-200 transition-colors"
                      >
                        Edit
                      </Link>
                      <Link
                        to={`/blog/${post.slug}`}
                        className="px-4 py-2 bg-gray-100 text-gray-600 rounded-lg hover:bg-gray-200 transition-colors"
                      >
                        View
                      </Link>
                      <button
                        onClick={() => handleDeletePost(post._id)}
                        className="px-4 py-2 bg-red-100 text-red-600 rounded-lg hover:bg-red-200 transition-colors"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-12 bg-white rounded-xl">
                <div className="text-5xl mb-4">📝</div>
                <h3 className="text-xl font-semibold text-gray-900 mb-2">No posts yet</h3>
                <p className="text-gray-600 mb-4">Create your first blog post to get started</p>
                <Link to="/create-post" className="btn-gradient">
                  Create New Post
                </Link>
              </div>
            )}
          </div>
        )}

        {activeTab === 'earnings' && (
          <div className="bg-white rounded-xl p-6 shadow-md">
            <h2 className="text-xl font-bold text-gray-900 mb-6">Earnings Overview</h2>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
              <div className="bg-green-50 rounded-lg p-4">
                <p className="text-sm text-green-600 mb-1">Total Earned</p>
                <p className="text-3xl font-bold text-green-700">₹{earnings.total.toFixed(2)}</p>
              </div>
              <div className="bg-orange-50 rounded-lg p-4">
                <p className="text-sm text-orange-600 mb-1">Pending</p>
                <p className="text-3xl font-bold text-orange-700">₹{earnings.pending.toFixed(2)}</p>
              </div>
              <div className="bg-blue-50 rounded-lg p-4">
                <p className="text-sm text-blue-600 mb-1">Paid Out</p>
                <p className="text-3xl font-bold text-blue-700">₹{earnings.paid.toFixed(2)}</p>
              </div>
            </div>

            <div className="border-t pt-6">
              <h3 className="font-semibold text-gray-900 mb-4">Request Withdrawal</h3>
              <p className="text-gray-600 mb-4">
                Minimum withdrawal amount: ₹10
              </p>
              <button className="btn-primary">
                Request Withdrawal
              </button>
            </div>

            {/* Referral Link */}
            <div className="border-t mt-6 pt-6">
              <h3 className="font-semibold text-gray-900 mb-4">Your Referral Link</h3>
              <div className="flex">
                <input
                  type="text"
                  value={`${window.location.origin}/?ref=${user.referral_code || 'USER123'}`}
                  readOnly
                  className="input flex-grow rounded-r-none"
                />
                <button
                  onClick={() => {
                    navigator.clipboard.writeText(`${window.location.origin}/?ref=${user.referral_code || 'USER123'}`);
                    alert('Copied to clipboard!');
                  }}
                  className="btn-primary rounded-l-none"
                >
                  Copy
                </button>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'settings' && (
          <div className="bg-white rounded-xl p-6 shadow-md">
            <h2 className="text-xl font-bold text-gray-900 mb-6">Account Settings</h2>
            
            <form className="space-y-4 max-w-md">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Name</label>
                <input
                  type="text"
                  defaultValue={user.name}
                  className="input"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Email</label>
                <input
                  type="email"
                  defaultValue={user.email}
                  className="input"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">UPI ID (for withdrawals)</label>
                <input
                  type="text"
                  placeholder="yourname@upi"
                  className="input"
                />
              </div>
              <button type="submit" className="btn-primary">
                Save Changes
              </button>
            </form>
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
    thumbnail: 'https://images.unsplash.com/photo-1633356122544-f134324a6cee?w=100',
    views: 1250,
    status: 'published',
    createdAt: '2024-01-15',
  },
  {
    _id: '2',
    title: 'The Future of Web Development',
    slug: 'future-web-development',
    thumbnail: 'https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=100',
    views: 980,
    status: 'published',
    createdAt: '2024-01-12',
  },
  {
    _id: '3',
    title: 'Draft Post',
    slug: 'draft-post',
    thumbnail: 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=100',
    views: 0,
    status: 'draft',
    createdAt: '2024-01-10',
  },
];

export default UserDashboard;

