import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import MainLayout from './layouts/MainLayout';
import HomePage from './pages/HomePage';
import BlogListingPage from './pages/BlogListingPage';
import SingleBlogPage from './pages/SingleBlogPage';
import SearchPage from './pages/SearchPage';
import CategoryPage from './pages/CategoryPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import UserDashboard from './pages/UserDashboard';
import AdminDashboard from './pages/AdminDashboard';
import PostEditor from './pages/PostEditor';

/**
 * App Component
 * Main application with routing and authentication
 */
function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={<MainLayout />}>
            <Route index element={<HomePage />} />
            <Route path="blogs" element={<BlogListingPage />} />
            <Route path="blog/:slug" element={<SingleBlogPage />} />
            <Route path="search" element={<SearchPage />} />
            <Route path="category/:slug" element={<CategoryPage />} />
          </Route>

          {/* Auth Routes */}
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />

          {/* Protected Routes */}
          <Route path="/dashboard" element={<UserDashboard />} />
          <Route path="/create-post" element={<PostEditor />} />
          <Route path="/edit-post/:id" element={<PostEditor />} />

          {/* Admin Routes */}
          <Route path="/admin" element={<AdminDashboard />} />

          {/* Redirects */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;

