import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { adminAPI, postsAPI, categoriesAPI } from '../services/api';

/**
 * AdminDashboard Component
 * Admin panel for managing users, posts, categories, and withdrawals
 */
const AdminDashboard = () => {
  const { user, isAuthenticated, isAdmin } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalPosts: 0,
    totalViews: 0,
    pendingWithdrawals: 0,
  });
  const [posts, setPosts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [withdrawals, setWithdrawals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('dashboard');

  // Redirect if not admin
  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login');
    } else if (!isAdmin) {
      navigate('/dashboard');
    }
  }, [isAuthenticated, isAdmin, navigate]);

  useEffect(() => {
    if (user && isAdmin) {
      fetchAdminData();
    }
  }, [user, isAdmin]);

  const fetchAdminData = async () => {
    try {
      const [statsRes, postsRes, categoriesRes, withdrawalsRes] = await Promise.all([
        adminAPI.getStats(),
        adminAPI.getAllPosts(),
        categoriesAPI.getAll(),
        adminAPI.getPendingWithdrawals(),
      ]);
      setStats(statsRes.data);
      setPosts(postsRes.data.posts || []);
      setCategories(categoriesRes.data.categories || []);
      setWithdrawals(withdrawalsRes.data.withdrawals || []);
    } catch (error) {
      console.error('Error fetching admin data:', error);
      console.error('Error response:', error.response?.data);
      // If API fails due to auth, show error but don't auto-logout
      if (error.response?.status === 401 || error.response?.status === 403) {
        alert('Authentication error: ' + (error.response?.data?.message || 'Please login again'));
      }
      // Show empty arrays but keep the user logged in
      setStats({ totalUsers: 0, totalPosts: 0, totalViews: 0, pendingWithdrawals: 0 });
      setPosts([]);
      setCategories([]);
      setWithdrawals([]);
    } finally {
      setLoading(false);
    }
  };

  const handleApproveWithdrawal = async (id) => {
    try {
      await adminAPI.approveWithdrawal(id);
      setWithdrawals(withdrawals.filter(w => w._id !== id));
    } catch (error) {
      console.error('Error approving withdrawal:', error);
    }
  };

  const handleRejectWithdrawal = async (id) => {
    try {
      await adminAPI.rejectWithdrawal(id);
      setWithdrawals(withdrawals.filter(w => w._id !== id));
    } catch (error) {
      console.error('Error rejecting withdrawal:', error);
    }
  };

  const handleApprovePost = async (id) => {
    try {
      await adminAPI.approvePost(id);
      setPosts(posts.map(p => p._id === id ? { ...p, status: 'published' } : p));
    } catch (error) {
      console.error('Error approving post:', error);
    }
  };

  const handleRejectPost = async (id) => {
    try {
      await adminAPI.rejectPost(id);
      setPosts(posts.map(p => p._id === id ? { ...p, status: 'rejected' } : p));
    } catch (error) {
      console.error('Error rejecting post:', error);
    }
  };

  if (!user || !isAdmin) return null;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-gradient-to-r from-gray-900 to-gray-700 text-white py-8">
        <div className="container-custom">
          <h1 className="text-3xl font-bold">Admin Dashboard</h1>
          <p className="text-gray-300">Manage your platform</p>
        </div>
      </div>

      <div className="container-custom py-8">
        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-xl shadow-md p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500 mb-1">Total Users</p>
                <p className="text-2xl font-bold text-gray-900">{stats.totalUsers}</p>
              </div>
              <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
                </svg>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-md p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500 mb-1">Total Posts</p>
                <p className="text-2xl font-bold text-gray-900">{stats.totalPosts}</p>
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
                <p className="text-2xl font-bold text-gray-900">{stats.totalViews.toLocaleString()}</p>
              </div>
              <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                </svg>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-md p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500 mb-1">Pending Withdrawals</p>
                <p className="text-2xl font-bold text-orange-600">{stats.pendingWithdrawals}</p>
              </div>
              <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center">
                <svg className="w-6 h-6 text-orange-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex space-x-4 mb-6 border-b overflow-x-auto">
          {['dashboard', 'posts', 'categories', 'withdrawals'].map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`pb-3 px-4 font-medium capitalize transition-colors whitespace-nowrap ${
                activeTab === tab
                  ? 'text-primary-600 border-b-2 border-primary-600'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        {/* Tab Content */}
        {activeTab === 'dashboard' && (
          <div className="bg-white rounded-xl shadow-md p-6">
            <h2 className="text-xl font-bold text-gray-900 mb-6">Overview</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <h3 className="font-semibold text-gray-700 mb-4">Recent Activity</h3>
                <div className="space-y-3">
                  <div className="flex items-center space-x-3 text-sm">
                    <span className="w-2 h-2 bg-green-500 rounded-full"></span>
                    <span className="text-gray-600">New user registered</span>
                    <span className="text-gray-400 ml-auto">2 min ago</span>
                  </div>
                  <div className="flex items-center space-x-3 text-sm">
                    <span className="w-2 h-2 bg-primary-500 rounded-full"></span>
                    <span className="text-gray-600">New post submitted</span>
                    <span className="text-gray-400 ml-auto">15 min ago</span>
                  </div>
                  <div className="flex items-center space-x-3 text-sm">
                    <span className="w-2 h-2 bg-orange-500 rounded-full"></span>
                    <span className="text-gray-600">Withdrawal request</span>
                    <span className="text-gray-400 ml-auto">1 hour ago</span>
                  </div>
                </div>
              </div>
              <div>
                <h3 className="font-semibold text-gray-700 mb-4">Quick Actions</h3>
                <div className="grid grid-cols-2 gap-3">
                  <button className="btn-primary">Add Category</button>
                  <button className="btn-outline">View Reports</button>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'posts' && (
          <div className="bg-white rounded-xl shadow-md p-6">
            <h2 className="text-xl font-bold text-gray-900 mb-6">Manage Posts</h2>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b">
                    <th className="text-left py-3 px-4 font-semibold text-gray-700">Title</th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-700">Author</th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-700">Category</th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-700">Views</th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-700">Status</th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-700">Date</th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-700">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {posts.length === 0 ? (
                    <tr>
                      <td colSpan="7" className="py-8 text-center text-gray-500">
                        No posts found. Create your first post!
                      </td>
                    </tr>
                  ) : posts.map((post) => (
                    <tr key={post._id} className="border-b hover:bg-gray-50">
                      <td className="py-3 px-4">
                        <div className="max-w-xs truncate font-medium">{post.title}</div>
                        <div className="text-xs text-gray-400">{post.slug}</div>
                      </td>
                      <td className="py-3 px-4">
                        {post.author_id?.name || post.author?.name || 'Unknown'}
                      </td>
                      <td className="py-3 px-4">
                        {post.category_id?.name || post.category?.name || '-'}
                      </td>
                      <td className="py-3 px-4">
                        {post.views || 0}
                      </td>
                      <td className="py-3 px-4">
                        <span className={`px-2 py-1 rounded-full text-xs ${
                          post.status === 'published' ? 'bg-green-100 text-green-700' :
                          post.status === 'pending' ? 'bg-yellow-100 text-yellow-700' :
                          post.status === 'draft' ? 'bg-gray-100 text-gray-700' :
                          'bg-red-100 text-red-700'
                        }`}>
                          {post.status}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-sm text-gray-500">
                        {post.createdAt ? new Date(post.createdAt).toLocaleDateString() : '-'}
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex flex-col gap-1">
                          {post.status === 'pending' && (
                            <div className="flex space-x-2">
                              <button
                                onClick={() => handleApprovePost(post._id)}
                                className="text-xs px-2 py-1 bg-green-100 text-green-600 rounded hover:bg-green-200"
                              >
                                Approve
                              </button>
                              <button
                                onClick={() => handleRejectPost(post._id)}
                                className="text-xs px-2 py-1 bg-red-100 text-red-600 rounded hover:bg-red-200"
                              >
                                Reject
                              </button>
                            </div>
                          )}
                          {post.status === 'published' && (
                            <a
                              href={`/blog/${post.slug}`}
                              target="_blank"
                              className="text-xs px-2 py-1 bg-blue-100 text-blue-600 rounded hover:bg-blue-200 text-center"
                            >
                              View
                            </a>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === 'categories' && (
          <div className="bg-white rounded-xl shadow-md p-6">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-bold text-gray-900">Manage Categories</h2>
              <button className="btn-primary">Add Category</button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {categories.map((category) => (
                <div key={category._id} className="border rounded-lg p-4 flex items-center justify-between">
                  <div>
                    <h3 className="font-semibold text-gray-900">{category.name}</h3>
                    <p className="text-sm text-gray-500">{category.postCount || 0} posts</p>
                  </div>
                  <div className="flex space-x-2">
                    <button className="text-primary-600 hover:text-primary-700">Edit</button>
                    <button className="text-red-600 hover:text-red-700">Delete</button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'withdrawals' && (
          <div className="bg-white rounded-xl shadow-md p-6">
            <h2 className="text-xl font-bold text-gray-900 mb-6">Pending Withdrawals</h2>
            {withdrawals.length > 0 ? (
              <div className="space-y-4">
                {withdrawals.map((withdrawal) => (
                  <div key={withdrawal._id} className="border rounded-lg p-4 flex items-center justify-between">
                    <div>
                      <p className="font-semibold text-gray-900">₹{withdrawal.amount}</p>
                      <p className="text-sm text-gray-500">UPI: {withdrawal.upi_id}</p>
                      <p className="text-sm text-gray-500">User: {withdrawal.user?.name}</p>
                    </div>
                    <div className="flex space-x-2">
                      <button
                        onClick={() => handleApproveWithdrawal(withdrawal._id)}
                        className="px-4 py-2 bg-green-100 text-green-600 rounded-lg hover:bg-green-200"
                      >
                        Approve
                      </button>
                      <button
                        onClick={() => handleRejectWithdrawal(withdrawal._id)}
                        className="px-4 py-2 bg-red-100 text-red-600 rounded-lg hover:bg-red-200"
                      >
                        Reject
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-gray-500 text-center py-8">No pending withdrawals</p>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminDashboard;

