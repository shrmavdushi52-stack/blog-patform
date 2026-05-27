import React, { useState, useEffect } from 'react';

// ==========================================
// 🛠️ SIMULATED BACKEND DATABASE & API LAYER
// ==========================================
const MOCK_DB_KEY = 'mock_backend_db';

const initialSeedData = [
  {
    id: 1,
    title: 'Welcome to your New Teddy Blog! 🧸',
    content: '# Hello World!\nThis is a sample post stored in your simulated backend database. Try editing it or adding your own!',
    category: 'General',
    coverImage: 'https://images.unsplash.com/photo-1559251606-c623743a6d76?w=800&auto=format&fit=crop&q=60',
    isDraft: false,
    isPinned: true,
    date: new Date().toLocaleDateString(),
    readingTime: 1,
    likes: 5,
    comments: [{ id: 101, text: 'This platform is so cute! 😍', date: new Date().toLocaleDateString() }]
  }
];

// Initialize DB if empty
if (!localStorage.getItem(MOCK_DB_KEY)) {
  localStorage.setItem(MOCK_DB_KEY, JSON.stringify(initialSeedData));
}

// Simulated Network Latency Wrapper (mimics 600ms server response delay)
const apiDelay = (cb) => new Promise((resolve) => setTimeout(() => resolve(cb()), 600));

const api = {
  getPosts: () => apiDelay(() => JSON.parse(localStorage.getItem(MOCK_DB_KEY))),
  
  savePosts: (posts) => apiDelay(() => {
    localStorage.setItem(MOCK_DB_KEY, JSON.stringify(posts));
    return { success: true };
  })
};

// ==========================================
// 🚀 MAIN APPLICATION COMPONENT
// ==========================================
export default function App() {
  // Database State
  const [posts, setPosts] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  // Form States
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [category, setCategory] = useState('General');
  const [coverImage, setCoverImage] = useState('');
  const [isPreview, setIsPreview] = useState(false);
  
  // Search, Filter & Sort States
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedFilter, setSelectedFilter] = useState('All');
  const [sortBy, setSortBy] = useState('newest');
  const [editingPostId, setEditingPostId] = useState(null);
  const [commentInputs, setCommentInputs] = useState({});
  
  // Theme State
  const [darkMode, setDarkMode] = useState(() => localStorage.getItem('blog_theme') === 'dark');

  // Active Toast Notification State
  const [toast, setToast] = useState(null);

  // --- 1. FETCH INITIAL DATA FROM BACKEND ---
  useEffect(() => {
    setIsLoading(true);
    api.getPosts().then((data) => {
      setPosts(data);
      setIsLoading(false);
    });
  }, []);

  // Sync theme
  useEffect(() => {
    localStorage.setItem('blog_theme', darkMode ? 'dark' : 'light');
    document.body.style.backgroundColor = darkMode ? '#121212' : '#ffffff';
  }, [darkMode]);

  // --- 2. ENHANCED TEDDY TOAST SYSTEM ---
  const showTeddyToast = (message, bearType) => {
    const bears = {
      publish: { emoji: '🧸✨', bg: '#e8f5e9', border: '#2e7d32', text: '#1b5e20', title: 'Celebration Bear!' },
      draft: { emoji: '🧸💤', bg: '#fff3e0', border: '#ef6c00', text: '#e65100', title: 'Sleepy Draft Bear' },
      like: { emoji: '🧸💖', bg: '#fce4ec', border: '#c2185b', text: '#880e4f', title: 'Loving Heart Bear' },
      comment: { emoji: '🧸💬', bg: '#e1f5fe', border: '#0288d1', text: '#01579b', title: 'Chatty Bear' },
      delete: { emoji: '🧸💔', bg: '#ffebee', border: '#c62828', text: '#b71c1c', title: 'Sad Bear' },
      edit: { emoji: '🧸🛠️', bg: '#f3e5f5', border: '#8e24aa', text: '#4a148c', title: 'Builder Bear' }
    };

    const selectedBear = bears[bearType] || bears.publish;
    setToast(null);
    setTimeout(() => {
      setToast({ message, ...selectedBear });
    }, 50);
  };

  useEffect(() => {
    if (toast) {
      const timer = setTimeout(() => setToast(null), 3500);
      return () => clearTimeout(timer);
    }
  }, [toast]);

  // Content Analytics Metrics
  const wordCount = content.trim() === '' ? 0 : content.trim().split(/\s+/).length;
  const charCount = content.length;
  const calculateReadingTime = (text) => Math.ceil((text.trim().split(/\s+/).filter(Boolean).length) / 200) || 1;

  // Custom Mini-Markdown Engine
  const parseMarkdown = (text) => {
    if (!text) return '';
    let html = text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    html = html.replace(/^#\s+(.+)$/gm, '<h1 style="margin: 10px 0; font-size: 28px;">$1</h1>');
    html = html.replace(/^##\s+(.+)$/gm, '<h2 style="margin: 10px 0; font-size: 22px;">$1</h2>');
    html = html.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
    html = html.replace(/\*(.*?)\*/g, '<em>$1</em>');
    html = html.replace(/`(.*?)`/g, '<code style="background: rgba(150,150,150,0.2); padding: 2px 6px; border-radius: 4px; font-family: monospace;">$1</code>');
    html = html.replace(/\n/g, '<br />');
    return { __html: html };
  };

  // --- 3. MUTATION HANDLERS (CONNECTING FRONTEND ACTIONS TO BACKEND) ---
  const handleSubmit = async (e, isDraft = false) => {
    e.preventDefault();
    if (!title || !content) return alert('Please fill out both fields!');

    setIsLoading(true); // Trigger server interaction loader
    let updatedPosts = [];

    if (editingPostId) {
      // API PUT request simulation
      updatedPosts = posts.map(post => post.id === editingPostId ? {
        ...post, title, content, category, coverImage, isDraft, readingTime: calculateReadingTime(content)
      } : post);
      setEditingPostId(null);
      showTeddyToast('Your masterpiece was safely updated on the server!', 'edit');
    } else {
      // API POST request simulation
      const newPost = {
        id: Date.now(), title, content, category, coverImage, isDraft, isPinned: false,
        date: new Date().toLocaleDateString(), readingTime: calculateReadingTime(content), likes: 0, comments: []
      };
      updatedPosts = [newPost, ...posts];
      showTeddyToast(isDraft ? 'Draft synced to database server!' : 'Woohoo! Successfully posted to backend!', isDraft ? 'draft' : 'publish');
    }

    await api.savePosts(updatedPosts);
    setPosts(updatedPosts);
    setIsLoading(false);

    setTitle(''); setContent(''); setCoverImage(''); setCategory('General'); setIsPreview(false);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this post from the database?')) return;
    
    setIsLoading(true);
    const updatedPosts = posts.filter(post => post.id !== id);
    await api.savePosts(updatedPosts);
    setPosts(updatedPosts);
    setIsLoading(false);
    showTeddyToast('Post permanently deleted from the backend server.', 'delete');
  };

  const handleEdit = (post) => {
    setTitle(post.title); setContent(post.content); setCategory(post.category); setCoverImage(post.coverImage || '');
    setEditingPostId(post.id); setIsPreview(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
    showTeddyToast('Fetched details into local memory form workbench.', 'edit');
  };

  const handleLike = async (id) => {
    const updatedPosts = posts.map(post => post.id === id ? { ...post, likes: post.likes + 1 } : post);
    setPosts(updatedPosts);
    // Silent sync background update to mock server data
    await api.savePosts(updatedPosts);
    showTeddyToast('Heart counter incremented successfully!', 'like');
  };

  const handleAddComment = async (postId) => {
    const commentText = commentInputs[postId];
    if (!commentText || !commentText.trim()) return alert('Comment cannot be empty!');

    setIsLoading(true);
    const updatedPosts = posts.map(post => post.id === postId ? {
      ...post, comments: [...post.comments, { id: Date.now(), text: commentText, date: new Date().toLocaleDateString() }]
    } : post);
    
    await api.savePosts(updatedPosts);
    setPosts(updatedPosts);
    setIsLoading(false);
    setCommentInputs({ ...commentInputs, [postId]: '' });
    showTeddyToast('New relational comment row generated!', 'comment');
  };

  const totalLikes = posts.reduce((sum, p) => sum + p.likes, 0);
  const totalPublished = posts.filter(p => !p.isDraft).length;
  const totalDrafts = posts.filter(p => p.isDraft).length;

  const processedPosts = posts
    .filter(post => {
      const matchesSearch = post.title.toLowerCase().includes(searchQuery.toLowerCase()) || post.content.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesCategory = selectedFilter === 'All' || post.category === selectedFilter;
      return matchesSearch && matchesCategory;
    })
    .sort((a, b) => {
      if (a.isPinned && !b.isPinned) return -1;
      if (!a.isPinned && b.isPinned) return 1;
      if (sortBy === 'oldest') return a.id - b.id;
      if (sortBy === 'popular') return b.likes - a.likes;
      return b.id - a.id;
    });

  const theme = {
    bg: darkMode ? '#121212' : '#ffffff',
    text: darkMode ? '#f3f4f6' : '#111111',
    textMuted: darkMode ? '#9ca3af' : '#666666',
    cardBg: darkMode ? '#1e1e1e' : '#f9f9f9',
    postBg: darkMode ? '#1e1e1e' : '#ffffff',
    border: darkMode ? '#333333' : '#ddd',
    inputBg: darkMode ? '#2d2d2d' : '#ffffff',
    commentBox: darkMode ? '#2d2d2d' : '#fafafa'
  };

  return (
    <div style={{ maxWidth: '850px', margin: '40px auto', padding: '0 20px', fontFamily: 'system-ui, sans-serif', color: theme.text, transition: 'color 0.3s ease' }}>
      
      {/* GLOBAL CSS KEYFRAMES */}
      <style>{`
        @keyframes teddyPopUp {
          0% { transform: translateY(120px) scale(0.6) rotate(15deg); opacity: 0; }
          70% { transform: translateY(-10px) scale(1.05) rotate(-5deg); opacity: 1; }
          100% { transform: translateY(0) scale(1) rotate(0deg); opacity: 1; }
        }
        @keyframes bearDance {
          0% { transform: scale(1) translateY(0); }
          50% { transform: scale(1.15) translateY(-8px) rotate(8deg); }
          100% { transform: scale(1) translateY(0); }
        }
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
      `}</style>

      {/* --- CUTE ANIMATED TOAST SCREEN POPUP --- */}
      {toast && (
        <div style={{
          position: 'fixed',
          bottom: '30px',
          right: '30px',
          background: toast.bg,
          border: `2px solid ${toast.border}`,
          borderLeft: `8px solid ${toast.border}`,
          padding: '18px 24px',
          borderRadius: '16px',
          boxShadow: '0 12px 35px rgba(0,0,0,0.18)',
          zIndex: 99999,
          display: 'flex',
          alignItems: 'center',
          gap: '18px',
          maxWidth: '380px',
          color: toast.text,
          animation: 'teddyPopUp 0.5s cubic-bezier(0.175, 0.885, 0.32, 1.275) forwards',
        }}>
          <div style={{ fontSize: '38px', animation: 'bearDance 0.8s ease-in-out infinite' }}>
            {toast.emoji}
          </div>
          <div>
            <div style={{ fontWeight: 'bold', fontSize: '16px', marginBottom: '4px', letterSpacing: '0.3px' }}>{toast.title}</div>
            <div style={{ fontSize: '13px', lineHeight: '1.4', fontWeight: '500' }}>{toast.message}</div>
          </div>
        </div>
      )}

      {/* BACKEND SERVER INTERACTION BANNER LOADER */}
      {isLoading && (
        <div style={{ position: 'fixed', top: '20px', left: '50%', transform: 'translateX(-50%)', backgroundColor: '#0070f3', color: 'white', padding: '10px 24px', borderRadius: '30px', boxShadow: '0 4px 15px rgba(0,112,243,0.3)', display: 'flex', alignItems: 'center', gap: '12px', zIndex: 999999, fontSize: '14px', fontWeight: 'bold' }}>
          <div style={{ width: '16px', height: '16px', border: '2px solid white', borderTopColor: 'transparent', borderRadius: '50%', animation: 'spin 0.6s linear infinite' }}></div>
          Communicating with Backend Server...
        </div>
      )}

      {/* HEADER NAVBAR */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '25px' }}>
        <h1 style={{ margin: 0, fontSize: '32px' }}>Teddy Stack Platform ✍️</h1>
        <button 
          onClick={() => setDarkMode(!darkMode)}
          style={{ background: theme.cardBg, color: theme.text, border: `1px solid ${theme.border}`, padding: '10px 16px', borderRadius: '20px', cursor: 'pointer', fontSize: '14px', fontWeight: 'bold' }}
        >
          {darkMode ? '☀️ Light Mode' : '🌙 Dark Mode'}
        </button>
      </div>

      {/* INTERACTIVE TEDDY TESTING PANEL */}
      <div style={{ background: theme.cardBg, border: `1px dashed ${theme.border}`, borderRadius: '12px', padding: '15px 20px', marginBottom: '25px' }}>
        <span style={{ fontSize: '13px', fontWeight: 'bold', color: theme.textMuted, display: 'block', marginBottom: '10px' }}>🌟 Click any button to test the Teddy Bear screen pop-ups instantly:</span>
        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
          <button type="button" onClick={() => showTeddyToast("Yay! You tested the celebratory bear!", "publish")} style={{ padding: '6px 12px', borderRadius: '20px', border: '1px solid #2e7d32', backgroundColor: '#e8f5e9', cursor: 'pointer', fontSize: '12px' }}>✨ Celebrate</button>
          <button type="button" onClick={() => showTeddyToast("Shhh... the draft bear is napping.", "draft")} style={{ padding: '6px 12px', borderRadius: '20px', border: '1px solid #ef6c00', backgroundColor: '#fff3e0', cursor: 'pointer', fontSize: '12px' }}>💤 Sleepy</button>
          <button type="button" onClick={() => showTeddyToast("Sending love directly to you!", "like")} style={{ padding: '6px 12px', borderRadius: '20px', border: '1px solid #c2185b', backgroundColor: '#fce4ec', cursor: 'pointer', fontSize: '12px' }}>💖 Loving</button>
          <button type="button" onClick={() => showTeddyToast("Let's talk! Chatty bear loves feedback.", "comment")} style={{ padding: '6px 12px', borderRadius: '20px', border: '1px solid #0288d1', backgroundColor: '#e1f5fe', cursor: 'pointer', fontSize: '12px' }}>💬 Chatty</button>
        </div>
      </div>

      {/* ANALYTICS DASHBOARD */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '15px', marginBottom: '30px' }}>
        <div style={{ background: theme.cardBg, padding: '15px', borderRadius: '8px', border: `1px solid ${theme.border}`, textAlign: 'center' }}>
          <div style={{ fontSize: '20px', fontWeight: 'bold' }}>{totalPublished}</div>
          <div style={{ fontSize: '12px', color: theme.textMuted }}>Published Posts</div>
        </div>
        <div style={{ background: theme.cardBg, padding: '15px', borderRadius: '8px', border: `1px solid ${theme.border}`, textAlign: 'center' }}>
          <div style={{ fontSize: '20px', fontWeight: 'bold' }}>{totalDrafts}</div>
          <div style={{ fontSize: '12px', color: theme.textMuted }}>Saved Drafts</div>
        </div>
        <div style={{ background: theme.cardBg, padding: '15px', borderRadius: '8px', border: `1px solid ${theme.border}`, textAlign: 'center' }}>
          <div style={{ fontSize: '20px', fontWeight: 'bold' }}>❤️ {totalLikes}</div>
          <div style={{ fontSize: '12px', color: theme.textMuted }}>Total Post Likes</div>
        </div>
      </div>
      
      {/* MAIN WRITING FORM */}
      <form style={{ display: 'flex', flexDirection: 'column', gap: '20px', background: theme.cardBg, padding: '30px', borderRadius: '12px', border: `1px solid ${theme.border}`, boxShadow: '0 4px 12px rgba(0,0,0,0.05)' }}>
        <div style={{ display: 'flex', justifycontent: 'space-between', alignItems: 'center' }}>
          <span style={{ fontSize: '14px', color: theme.textMuted }}>{editingPostId ? '⚙️ Server Edit Mode' : '✨ Write a New Post'}</span>
          <button
            type="button"
            onClick={() => setIsPreview(!isPreview)}
            style={{ backgroundColor: 'transparent', border: `1px solid ${theme.border}`, color: '#0070f3', padding: '6px 12px', borderRadius: '4px', cursor: 'pointer', fontSize: '13px', fontWeight: 'bold' }}
          >
            {isPreview ? '✍️ Edit Form' : '👁️ Live Preview'}
          </button>
        </div>

        <input 
          type="text" 
          placeholder="Blog Title" 
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          style={{ width: '100%', padding: '16px', fontSize: '18px', borderRadius: '6px', border: `1px solid ${theme.border}`, backgroundColor: theme.inputBg, color: theme.text, boxSizing: 'border-box' }}
        />

        <div style={{ display: 'flex', gap: '20px', flexWrap: 'wrap' }}>
          <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
            <label style={{ fontWeight: 'bold', fontSize: '15px' }}>Category:</label>
            <select 
              value={category} 
              onChange={(e) => setCategory(e.target.value)}
              style={{ padding: '10px 14px', borderRadius: '6px', border: `1px solid ${theme.border}`, fontSize: '15px', backgroundColor: theme.inputBg, color: theme.text }}
            >
              <option value="General">General</option>
              <option value="Tech">Tech 💻</option>
              <option value="Lifestyle">Lifestyle 🌱</option>
              <option value="Cooking">Cooking 🍳</option>
            </select>
          </div>

          <input 
            type="text" 
            placeholder="Cover Image URL (Optional)" 
            value={coverImage}
            onChange={(e) => setCoverImage(e.target.value)}
            style={{ flex: 1, padding: '10px 14px', borderRadius: '6px', border: `1px solid ${theme.border}`, backgroundColor: theme.inputBg, color: theme.text, fontSize: '15px' }}
          />
        </div>

        {isPreview ? (
          <div style={{ minHeight: '230px', padding: '16px', border: `1px dashed ${theme.border}`, borderRadius: '6px', backgroundColor: theme.inputBg, overflowY: 'auto' }}>
            {coverImage && <img src={coverImage} alt="Cover preview" style={{ width: '100%', maxHeight: '200px', objectFit: 'cover', borderRadius: '6px', marginBottom: '15px' }} />}
            <div dangerouslySetInnerHTML={parseMarkdown(content || '*No content written yet...*')} style={{ lineHeight: '1.7' }} />
          </div>
        ) : (
          <div>
            <textarea 
              placeholder="What's on your mind? Write your masterpiece here..." 
              rows="10" 
              value={content}
              onChange={(e) => setContent(e.target.value)}
              style={{ width: '100%', padding: '16px', fontSize: '16px', borderRadius: '6px', border: `1px solid ${theme.border}`, backgroundColor: theme.inputBg, color: theme.text, boxSizing: 'border-box', resize: 'vertical', lineHeight: '1.6', marginBottom: '8px' }}
            />
            <div style={{ display: 'flex', gap: '15px', fontSize: '12px', color: theme.textMuted }}>
              <span>🔤 Words: <strong>{wordCount}</strong></span>
              <span>📄 Characters: <strong>{charCount}</strong></span>
            </div>
          </div>
        )}

        <div style={{ display: 'flex', gap: '15px' }}>
          <button 
            type="button" 
            onClick={(e) => handleSubmit(e, false)}
            style={{ flex: 2, backgroundColor: '#0070f3', color: 'white', padding: '14px', border: 'none', borderRadius: '6px', cursor: 'pointer', fontSize: '16px', fontWeight: 'bold' }}
          >
            {editingPostId ? '💾 Sync Update To Server' : '🚀 Publish To Backend'}
          </button>
          <button 
            type="button" 
            onClick={(e) => handleSubmit(e, true)}
            style={{ flex: 1, backgroundColor: darkMode ? '#333' : '#eaeaea', color: theme.text, padding: '14px', border: 'none', borderRadius: '6px', cursor: 'pointer', fontSize: '16px' }}
          >
            📦 Push Draft Row
          </button>
        </div>
      </form>

      <hr style={{ margin: '50px 0', border: '0', borderTop: `2px solid ${theme.border}` }} />

      {/* FILTER & SORT CONTROLS */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '15px', marginBottom: '30px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px' }}>
          <h2 style={{ margin: 0 }}>Feed DB Core ({processedPosts.length})</h2>
          <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
            <span style={{ fontSize: '13px', color: theme.textMuted }}>Sort Order:</span>
            <select 
              value={sortBy} 
              onChange={(e) => setSortBy(e.target.value)}
              style={{ padding: '6px 10px', borderRadius: '6px', border: `1px solid ${theme.border}`, backgroundColor: theme.inputBg, color: theme.text, fontSize: '13px' }}
            >
              <option value="newest">Newest First</option>
              <option value="oldest">Oldest First</option>
              <option value="popular">Most Popular 🔥</option>
            </select>
          </div>
        </div>

        <div style={{ display: 'flex', gap: '10px' }}>
          <input 
            type="text"
            placeholder="🔍 Query items dynamically..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            style={{ flex: 1, padding: '12px 14px', borderRadius: '6px', border: `1px solid ${theme.border}`, backgroundColor: theme.inputBg, color: theme.text, fontSize: '14px' }}
          />
          <select
            value={selectedFilter}
            onChange={(e) => setSelectedFilter(e.target.value)}
            style={{ padding: '12px', borderRadius: '6px', border: `1px solid ${theme.border}`, fontSize: '14px', backgroundColor: theme.inputBg, color: theme.text }}
          >
            <option value="All">All Categories</option>
            <option value="General">General</option>
            <option value="Tech">Tech</option>
            <option value="Lifestyle">Lifestyle</option>
            <option value="Cooking">Cooking</option>
          </select>
        </div>
      </div>

      {/* DYNAMIC POST LIST FEED */}
      {processedPosts.length === 0 ? (
        <p style={{ color: theme.textMuted, fontStyle: 'italic', textAlign: 'center', marginTop: '20px' }}>No records found in database query.</p>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '30px' }}>
          {processedPosts.map((post) => (
            <article key={post.id} style={{ padding: '25px', border: post.isPinned ? '2px solid #0070f3' : `1px solid ${theme.border}`, borderRadius: '10px', background: theme.postBg, boxShadow: post.isPinned ? '0 4px 15px rgba(0,112,243,0.1)' : 'none' }}>
              
              {post.coverImage && (
                <img src={post.coverImage} alt={post.title} style={{ width: '100%', maxHeight: '320px', objectFit: 'cover', borderRadius: '6px', marginBottom: '20px' }} />
              )}

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}>
                <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                  <span style={{ backgroundColor: darkMode ? '#0288d133' : '#e1f5fe', color: '#0288d1', padding: '4px 10px', borderRadius: '4px', fontSize: '12px', fontWeight: 'bold' }}>
                    {post.category}
                  </span>
                  {post.isDraft && (
                    <span style={{ backgroundColor: darkMode ? '#f57c0033' : '#fff3e0', color: '#f57c00', padding: '4px 10px', borderRadius: '4px', fontSize: '12px', fontWeight: 'bold' }}>
                      Draft Row
                    </span>
                  )}
                  {post.isPinned && (
                    <span style={{ backgroundColor: '#e0f2f1', color: '#004d40', padding: '4px 10px', borderRadius: '4px', fontSize: '12px', fontWeight: 'bold' }}>
                      📌 Pinned Core
                    </span>
                  )}
                </div>

                <div style={{ display: 'flex', gap: '12px', fontSize: '14px' }}>
                  <button onClick={async () => { const updated = posts.map(p => p.id === post.id ? { ...p, isPinned: !p.isPinned } : p); setPosts(updated); await api.savePosts(updated); showTeddyToast(post.isPinned ? 'Post unpinned!' : 'Post pinned to top!', 'edit'); }} style={{ background: 'none', border: 'none', color: '#00a86b', cursor: 'pointer' }}>
                    {post.isPinned ? '📍 Unpin' : '📌 Pin'}
                  </button>
                  <button onClick={() => handleEdit(post)} style={{ background: 'none', border: 'none', color: '#0070f3', cursor: 'pointer' }}>✏️ Edit</button>
                  <button onClick={() => handleDelete(post.id)} style={{ background: 'none', border: 'none', color: '#ff3b30', cursor: 'pointer' }}>🗑️ Delete</button>
                </div>
              </div>

              <h3 style={{ margin: '0 0 12px 0', fontSize: '26px', color: theme.text }}>{post.title}</h3>
              
              <div style={{ display: 'flex', gap: '15px', color: theme.textMuted, fontSize: '13px', marginBottom: '20px' }}>
                <span>📅 {post.date}</span>
                <span>⏱️ {post.readingTime} min read</span>
              </div>

              <div dangerouslySetInnerHTML={parseMarkdown(post.content)} style={{ lineHeight: '1.7', color: theme.text, fontSize: '16px', marginBottom: '20px' }} />

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: `1px solid ${theme.border}`, paddingTop: '15px' }}>
                <button 
                  onClick={() => handleLike(post.id)}
                  style={{ background: 'none', border: `1px solid ${theme.border}`, color: theme.text, padding: '8px 16px', borderRadius: '20px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px' }}
                >
                  ❤️ {post.likes}
                </button>

                <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                  <span style={{ fontSize: '13px', color: theme.textMuted }}>Share:</span>
                  <button onClick={() => window.open(`https://twitter.com/intent/tweet?text=${encodeURIComponent(post.title)}`, '_blank')} style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '16px' }}>🐦</button>
                  <button onClick={() => { navigator.clipboard.writeText(window.location.href); showTeddyToast('Link copied to clipboard!', 'edit'); }} style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '16px' }}>🔗</button>
                </div>
              </div>

              {/* COMMENTS WRAPPER */}
              <div style={{ marginTop: '25px', background: theme.commentBox, padding: '15px', borderRadius: '8px' }}>
                <h4 style={{ margin: '0 0 10px 0', fontSize: '15px', color: theme.textMuted }}>Comments ({post.comments?.length || 0})</h4>
                
                {post.comments && post.comments.length > 0 ? (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '15px' }}>
                    {post.comments.map(comment => (
                      <div key={comment.id} style={{ background: theme.postBg, padding: '10px 12px', borderRadius: '6px', border: `1px solid ${theme.border}`, fontSize: '14px' }}>
                        <p style={{ margin: '0 0 4px 0', color: theme.text }}>{comment.text}</p>
                        <span style={{ fontSize: '11px', color: theme.textMuted }}>📅 {comment.date}</span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p style={{ fontSize: '13px', color: theme.textMuted, fontStyle: 'italic', margin: '0 0 15px 0' }}>No comments yet.</p>
                )}

                <div style={{ display: 'flex', gap: '10px' }}>
                  <input 
                    type="text"
                    placeholder="Write a comment..."
                    value={commentInputs[post.id] || ''}
                    onChange={(e) => setCommentInputs({ ...commentInputs, [post.id]: e.target.value })}
                    style={{ flex: 1, padding: '8px 12px', borderRadius: '6px', border: `1px solid ${theme.border}`, backgroundColor: theme.inputBg, color: theme.text, fontSize: '14px' }}
                  />
                  <button 
                    onClick={() => handleAddComment(post.id)}
                    style={{ backgroundColor: darkMode ? '#0070f3' : '#333', color: 'white', border: 'none', padding: '8px 14px', borderRadius: '6px', cursor: 'pointer', fontSize: '14px', fontWeight: 'bold' }}
                  >
                    Reply
                  </button>
                </div>
              </div>

            </article>
          ))}
        </div>
      )}
    </div>
  );
}