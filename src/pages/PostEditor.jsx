import { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { postsAPI, categoriesAPI, tagsAPI } from '../services/api';
import ReactQuill from 'react-quill';
import 'react-quill/dist/quill.snow.css';

const PostEditor = () => {
  const { id } = useParams();
  const { user, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const isEditing = Boolean(id);
  const fileInputRef = useRef(null);

  // Form state
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [excerpt, setExcerpt] = useState('');
  const [category, setCategory] = useState('');
  const [selectedTags, setSelectedTags] = useState([]);
  const [tagInput, setTagInput] = useState('');
  const [thumbnail, setThumbnail] = useState('');
  const [status, setStatus] = useState('draft');
  const [categories, setCategories] = useState([]);
  const [allTags, setAllTags] = useState([]);
  const [trendingTags, setTrendingTags] = useState([]);
  const [saving, setSaving] = useState(false);
  
  // UI state
  const [showImageModal, setShowImageModal] = useState(false);
  const [showLinkModal, setShowLinkModal] = useState(false);
  const [showVideoModal, setShowVideoModal] = useState(false);
  const [showCategoryDropdown, setShowCategoryDropdown] = useState(false);
  const [showTagDropdown, setShowTagDropdown] = useState(false);
  const [linkUrl, setLinkUrl] = useState('');
  const [linkText, setLinkText] = useState('');
  const [videoUrl, setVideoUrl] = useState('');

  // Redirect if not authenticated
  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login');
    }
  }, [isAuthenticated, navigate]);

  // Fetch categories and tags
  useEffect(() => {
    const fetchData = async () => {
      try {
        // Fetch categories
        const categoriesRes = await categoriesAPI.getAll();
        setCategories(categoriesRes.data.categories || []);

        // Fetch tags (all + trending)
        const tagsRes = await tagsAPI.getAll();
        setAllTags(tagsRes.data.tags || []);
        setTrendingTags(tagsRes.data.trending || []);

        // Fetch post data if editing
        if (isEditing) {
          const postRes = await postsAPI.getById(id);
          const post = postRes.data.post;
          console.log('Post data for editing:', post); // Debug log
          setTitle(post.title);
          setContent(post.content);
          setExcerpt(post.excerpt_text || post.excerpt || '');
          setCategory(post.category_id?._id || post.category?._id || '');
          setSelectedTags(post.tags || []);
          setThumbnail(post.thumbnail || '');
          setStatus(post.status || 'draft');
        }
      } catch (error) {
        console.error('Error fetching data:', error);
      }
    };
    fetchData();
  }, [id, isEditing]);

  // Quill toolbar configuration
  const modules = {
    toolbar: [
      [{ 'header': [1, 2, 3, 4, 5, 6, false] }],
      ['bold', 'italic', 'underline', 'strike'],
      ['blockquote', 'code-block'],
      [{ 'list': 'ordered' }, { 'list': 'bullet' }],
      [{ 'indent': '-1' }, { 'indent': '+1' }],
      [{ 'color': [] }, { 'background': [] }],
      [{ 'align': [] }],
      ['link', 'image', 'video'],
      ['clean']
    ],
  };

  const formats = [
    'header',
    'bold', 'italic', 'underline', 'strike',
    'blockquote', 'code-block',
    'list', 'bullet',
    'indent',
    'color', 'background',
    'align',
    'link', 'image', 'video'
  ];

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);

    const postData = {
      title,
      content,
      excerpt,
      category_id: category,
      tags: selectedTags,
      thumbnail,
      status,
    };

    try {
      if (isEditing) {
        await postsAPI.update(id, postData);
      } else {
        await postsAPI.create(postData);
      }
      
      // Increment tag usage for selected tags
      if (selectedTags.length > 0) {
        try {
          await tagsAPI.incrementUsage(selectedTags);
        } catch (err) {
          console.error('Error updating tag usage:', err);
        }
      }
      
      navigate('/dashboard');
    } catch (error) {
      console.error('Error saving post:', error);
    } finally {
      setSaving(false);
    }
  };

  // Tag handlers
  const handleAddTag = async (tagName) => {
    const trimmedTag = tagName.trim().toLowerCase();
    if (!trimmedTag) return;
    
    // Check if tag already selected
    if (selectedTags.includes(trimmedTag)) {
      setTagInput('');
      setShowTagDropdown(false);
      return;
    }

    try {
      // Try to create or get existing tag
      const res = await tagsAPI.create(trimmedTag);
      const newTag = res.data.tag;
      
      setSelectedTags([...selectedTags, newTag.name || newTag._id]);
    } catch (error) {
      // If error, just add the tag name directly
      setSelectedTags([...selectedTags, trimmedTag]);
    }
    
    setTagInput('');
    setShowTagDropdown(false);
  };

  const handleRemoveTag = (tagToRemove) => {
    setSelectedTags(selectedTags.filter(tag => tag !== tagToRemove));
  };

  const handleTagInputChange = (e) => {
    setTagInput(e.target.value);
    setShowTagDropdown(true);
  };

  const filteredTags = tagInput 
    ? allTags.filter(tag => 
        tag.name.toLowerCase().includes(tagInput.toLowerCase()) &&
        !selectedTags.includes(tag.name)
      )
    : [];

  // Custom image handler
  const handleImageButton = () => {
    setShowImageModal(true);
  };

  const insertImage = () => {
    if (thumbnail) {
      const imageHtml = `<p><img src="${thumbnail}" alt="Blog image" style="max-width: 100%; height: auto;" /></p>`;
      setContent(content + imageHtml);
    }
    setShowImageModal(false);
  };

  // Custom link handler
  const handleLinkButton = () => {
    setShowLinkModal(true);
  };

  const insertLink = () => {
    if (linkUrl) {
      const linkHtml = `<a href="${linkUrl}" target="_blank">${linkText || linkUrl}</a>`;
      setContent(content + linkHtml);
    }
    setLinkUrl('');
    setLinkText('');
    setShowLinkModal(false);
  };

  // Custom video handler
  const handleVideoButton = () => {
    setShowVideoModal(true);
  };

  const insertVideo = () => {
    if (videoUrl) {
      let videoHtml = '';
      if (videoUrl.includes('youtube.com') || videoUrl.includes('youtu.be')) {
        const videoId = videoUrl.includes('youtu.be') 
          ? videoUrl.split('/').pop()
          : videoUrl.split('v=')[1]?.split('&')[0];
        videoHtml = `<p><iframe width="560" height="315" src="https://www.youtube.com/embed/${videoId}" frameborder="0" allowfullscreen></iframe></p>`;
      } else if (videoUrl.includes('vimeo.com')) {
        const videoId = videoUrl.split('/').pop();
        videoHtml = `<p><iframe width="560" height="315" src="https://player.vimeo.com/video/${videoId}" frameborder="0" allowfullscreen></iframe></p>`;
      } else {
        videoHtml = `<p><video src="${videoUrl}" controls style="max-width: 100%;"></video></p>`;
      }
      setContent(content + videoHtml);
    }
    setVideoUrl('');
    setShowVideoModal(false);
  };

  // Handle image file upload
  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setThumbnail(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  if (!user) return null;

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="container-custom">
        <div className="max-w-5xl mx-auto">
          {/* Header */}
          <div className="flex items-center justify-between mb-8">
            <div>
              <Link to="/dashboard" className="text-primary-600 hover:text-primary-700 mb-2 inline-flex items-center">
                ← Back to Dashboard
              </Link>
              <h1 className="text-3xl font-bold text-gray-900">
                {isEditing ? 'Edit Post' : 'Create New Post'}
              </h1>
            </div>
            <div className="flex space-x-3">
              <button
                type="button"
                onClick={() => setStatus('draft')}
                className={`px-4 py-2 rounded-lg font-medium ${
                  status === 'draft' ? 'bg-yellow-100 text-yellow-700' : 'bg-gray-100 text-gray-600'
                }`}
              >
                Save as Draft
              </button>
              <button
                type="button"
                onClick={() => setStatus('published')}
                className={`px-4 py-2 rounded-lg font-medium ${
                  status === 'published' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'
                }`}
              >
                Publish
              </button>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Title */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Title</label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Enter post title..."
                required
                className="input text-xl font-semibold"
              />
            </div>

            {/* Thumbnail */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Featured Image</label>
              <div className="flex gap-4 items-start">
                <div className="flex-grow">
                  <input
                    type="url"
                    value={thumbnail}
                    onChange={(e) => setThumbnail(e.target.value)}
                    placeholder="Enter image URL or upload..."
                    className="input"
                  />
                  <p className="text-sm text-gray-500 mt-1">Or</p>
                  <input
                    type="file"
                    ref={fileInputRef}
                    onChange={handleImageUpload}
                    accept="image/*"
                    className="hidden"
                  />
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="mt-2 px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors text-sm"
                  >
                    📁 Upload Image
                  </button>
                </div>
                {thumbnail && (
                  <div className="w-32 h-32 flex-shrink-0">
                    <img
                      src={thumbnail}
                      alt="Preview"
                      className="w-full h-full object-cover rounded-lg"
                      onError={(e) => e.target.src = 'https://via.placeholder.com/150'}
                    />
                  </div>
                )}
              </div>
            </div>

            {/* Category Selection */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="relative">
                <label className="block text-sm font-medium text-gray-700 mb-2">Category</label>
                <div className="relative">
                  <button
                    type="button"
                    onClick={() => setShowCategoryDropdown(!showCategoryDropdown)}
                    className="input text-left flex justify-between items-center"
                  >
                    <span className={category ? 'text-gray-900' : 'text-gray-400'}>
                      {category 
                        ? categories.find(c => c._id === category)?.name || 'Select category'
                        : 'Select category'}
                    </span>
                    <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                    </svg>
                  </button>
                  
                  {showCategoryDropdown && (
                    <div className="absolute z-10 w-full mt-1 bg-white border border-gray-200 rounded-lg shadow-lg max-h-60 overflow-y-auto">
                      <div className="p-2">
                        <button
                          type="button"
                          onClick={() => {
                            setCategory('');
                            setShowCategoryDropdown(false);
                          }}
                          className="w-full px-3 py-2 text-left text-gray-400 hover:bg-gray-100 rounded-lg"
                        >
                          Select category
                        </button>
                        {categories.map((cat) => (
                          <button
                            key={cat._id}
                            type="button"
                            onClick={() => {
                              setCategory(cat._id);
                              setShowCategoryDropdown(false);
                            }}
                            className={`w-full px-3 py-2 text-left hover:bg-gray-100 rounded-lg flex justify-between items-center ${
                              category === cat._id ? 'bg-primary-50 text-primary-600' : 'text-gray-700'
                            }`}
                          >
                            <span>{cat.name}</span>
                            <span className="text-xs text-gray-400">{cat.postCount || 0} posts</span>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Tags Selection */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Tags</label>
                <div className="relative">
                  <input
                    type="text"
                    value={tagInput}
                    onChange={handleTagInputChange}
                    onFocus={() => setShowTagDropdown(true)}
                    placeholder="Search or add tags..."
                    className="input"
                  />
                  
                  {showTagDropdown && (
                    <div className="absolute z-10 w-full mt-1 bg-white border border-gray-200 rounded-lg shadow-lg max-h-60 overflow-y-auto">
                      {/* Selected Tags Display */}
                      {selectedTags.length > 0 && (
                        <div className="p-2 border-b">
                          <p className="text-xs text-gray-500 mb-2">Selected:</p>
                          <div className="flex flex-wrap gap-1">
                            {selectedTags.map((tag) => (
                              <span key={tag} className="inline-flex items-center px-2 py-1 bg-primary-100 text-primary-700 rounded-full text-xs">
                                {tag}
                                <button
                                  type="button"
                                  onClick={() => handleRemoveTag(tag)}
                                  className="ml-1 text-primary-500 hover:text-primary-700"
                                >
                                  ×
                                </button>
                              </span>
                            ))}
                          </div>
                        </div>
                      )}
                      
                      {/* Trending Tags */}
                      {trendingTags.length > 0 && !tagInput && (
                        <div className="p-2 border-b">
                          <p className="text-xs text-gray-500 mb-2">🔥 Trending:</p>
                          <div className="flex flex-wrap gap-1">
                            {trendingTags.slice(0, 8).map((tag) => (
                              <button
                                key={tag._id}
                                type="button"
                                onClick={() => {
                                  if (!selectedTags.includes(tag.name)) {
                                    setSelectedTags([...selectedTags, tag.name]);
                                  }
                                }}
                                className="px-2 py-1 bg-gray-100 text-gray-600 rounded-full text-xs hover:bg-gray-200"
                              >
                                + {tag.name}
                              </button>
                            ))}
                          </div>
                        </div>
                      )}
                      
                      {/* Search Results */}
                      {filteredTags.length > 0 && (
                        <div className="p-2">
                          <p className="text-xs text-gray-500 mb-2">Search Results:</p>
                          {filteredTags.slice(0, 10).map((tag) => (
                            <button
                              key={tag._id}
                              type="button"
                              onClick={() => {
                                setSelectedTags([...selectedTags, tag.name]);
                                setTagInput('');
                                setShowTagDropdown(false);
                              }}
                              className="w-full px-3 py-2 text-left hover:bg-gray-100 rounded-lg text-sm"
                            >
                              {tag.name}
                              <span className="text-xs text-gray-400 ml-2">({tag.usage_count} uses)</span>
                            </button>
                          ))}
                        </div>
                      )}
                      
                      {/* Add New Tag */}
                      {tagInput && (
                        <div className="p-2 border-t">
                          <button
                            type="button"
                            onClick={() => handleAddTag(tagInput)}
                            className="w-full px-3 py-2 text-left text-primary-600 hover:bg-primary-50 rounded-lg text-sm"
                          >
                            + Add "{tagInput}" as new tag
                          </button>
                        </div>
                      )}
                    </div>
                  )}
                </div>
                <p className="text-xs text-gray-500 mt-1">Press Enter to add custom tags</p>
              </div>
            </div>

            {/* Excerpt */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Excerpt</label>
              <textarea
                value={excerpt}
                onChange={(e) => setExcerpt(e.target.value)}
                placeholder="Brief description for the post preview..."
                rows={3}
                className="input"
              />
            </div>

            {/* Content Editor */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Content</label>
              <div className="bg-white rounded-lg">
                <ReactQuill
                  theme="snow"
                  value={content}
                  onChange={setContent}
                  modules={modules}
                  formats={formats}
                  placeholder="Write your post content here..."
                  className="h-64 mb-12"
                />
              </div>
            </div>

            {/* Quick Insert Buttons */}
            <div className="flex flex-wrap gap-2 pt-4">
              <button
                type="button"
                onClick={handleImageButton}
                className="px-3 py-1.5 bg-blue-50 text-blue-600 rounded-lg hover:bg-blue-100 transition-colors text-sm"
              >
                🖼️ Insert Image
              </button>
              <button
                type="button"
                onClick={handleLinkButton}
                className="px-3 py-1.5 bg-green-50 text-green-600 rounded-lg hover:bg-green-100 transition-colors text-sm"
              >
                🔗 Insert Link
              </button>
              <button
                type="button"
                onClick={handleVideoButton}
                className="px-3 py-1.5 bg-red-50 text-red-600 rounded-lg hover:bg-red-100 transition-colors text-sm"
              >
                🎥 Insert Video
              </button>
              <button
                type="button"
                onClick={() => setContent(content + '<hr/>')}
                className="px-3 py-1.5 bg-gray-50 text-gray-600 rounded-lg hover:bg-gray-100 transition-colors text-sm"
              >
                ➖ Divider
              </button>
              <button
                type="button"
                onClick={() => setContent(content + '<blockquote><p>Quote text here...</p></blockquote>')}
                className="px-3 py-1.5 bg-purple-50 text-purple-600 rounded-lg hover:bg-purple-100 transition-colors text-sm"
              >
                ❝ Quote
              </button>
              <button
                type="button"
                onClick={() => setContent(content + '<pre><code>Code here...</code></pre>')}
                className="px-3 py-1.5 bg-yellow-50 text-yellow-600 rounded-lg hover:bg-yellow-100 transition-colors text-sm"
              >
                {'</>'} Code
              </button>
            </div>

            {/* Submit Buttons */}
            <div className="flex justify-end space-x-4 pt-6 border-t">
              <Link to="/dashboard" className="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50">
                Cancel
              </Link>
              <button type="submit" disabled={saving} className="btn-gradient px-6 py-2">
                {saving ? 'Saving...' : isEditing ? 'Update Post' : 'Create Post'}
              </button>
            </div>
          </form>

          {/* Image Modal */}
          {showImageModal && (
            <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
              <div className="bg-white rounded-xl p-6 w-full max-w-md">
                <h3 className="text-lg font-semibold mb-4">Insert Image</h3>
                <input
                  type="url"
                  value={thumbnail}
                  onChange={(e) => setThumbnail(e.target.value)}
                  placeholder="Enter image URL..."
                  className="input mb-4"
                />
                <div className="flex gap-2 justify-end">
                  <button
                    onClick={() => setShowImageModal(false)}
                    className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={insertImage}
                    className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700"
                  >
                    Insert
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Link Modal */}
          {showLinkModal && (
            <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
              <div className="bg-white rounded-xl p-6 w-full max-w-md">
                <h3 className="text-lg font-semibold mb-4">Insert Link</h3>
                <input
                  type="url"
                  value={linkUrl}
                  onChange={(e) => setLinkUrl(e.target.value)}
                  placeholder="Enter URL..."
                  className="input mb-3"
                />
                <input
                  type="text"
                  value={linkText}
                  onChange={(e) => setLinkText(e.target.value)}
                  placeholder="Link text (optional)..."
                  className="input mb-4"
                />
                <div className="flex gap-2 justify-end">
                  <button
                    onClick={() => setShowLinkModal(false)}
                    className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={insertLink}
                    className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700"
                  >
                    Insert
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Video Modal */}
          {showVideoModal && (
            <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
              <div className="bg-white rounded-xl p-6 w-full max-w-md">
                <h3 className="text-lg font-semibold mb-4">Insert Video</h3>
                <input
                  type="url"
                  value={videoUrl}
                  onChange={(e) => setVideoUrl(e.target.value)}
                  placeholder="YouTube, Vimeo or video URL..."
                  className="input mb-3"
                />
                <p className="text-sm text-gray-500 mb-4">
                  Supports YouTube, Vimeo, and direct video URLs
                </p>
                <div className="flex gap-2 justify-end">
                  <button
                    onClick={() => setShowVideoModal(false)}
                    className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={insertVideo}
                    className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700"
                  >
                    Insert
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default PostEditor;

