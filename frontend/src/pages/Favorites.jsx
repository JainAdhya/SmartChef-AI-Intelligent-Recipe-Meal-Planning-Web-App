import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useRecipeState } from '../context/RecipeProvider';
import RecipeCard from '../components/RecipeCard'; 
import { useToast } from '../context/ToastContext';

// Global Layout Frame Components
import Navbar from '../components/Navbar';
import Sidebar from '../components/Sidebar';

const C = {
  darkGreen:   "#0A3323",
  lightGreen:  "#839958",
  beige:       "#F7F4D5",
  rosyBrown:   "#D3968C",
  midnight:    "#105666",
};

export default function Favorites() {
  const toast = useToast();
  const { user } = useRecipeState();
  const [favorites, setFavorites] = useState([]);
  const [loading, setLoading]     = useState(true);

  // Helper to extract the token from your current userInfo format structure
  const getAuthHeaders = () => {
    const userInfo = JSON.parse(localStorage.getItem('userInfo'));
    const token = userInfo?.token || userInfo?.user?.token;
    return {
      'Content-Type': 'application/json',
      ...(token && { 'Authorization': `Bearer ${token}` }),
    };
  };

  const loadFavorites = async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/recipes/favorites', {
        headers: getAuthHeaders(),
      });

      if (!response.ok) throw new Error();
      const data = await response.json();
      
      setFavorites(data.favorites || []);
    } catch (err) { 
      toast.error('Failed to load favorites feed'); 
    } finally { 
      setLoading(false); 
    }
  };

  useEffect(() => { 
    loadFavorites(); 
  }, [user]);

  return (
    <div style={{ background: C.beige, minHeight: '100vh', width: '100%', display: 'flex', flexDirection: 'column' }}>
      
      {/* 1. Render Global Navigation Bar */}
      <Navbar />

      {/* Main Container Layout Context holding Left Sidebar alongside Content Viewport */}
      <div style={{ display: 'flex', flexGrow: 1, width: '100%' }}>
        
        {/* 2. Render Context-Driven Sidebar */}
        <Sidebar />

        {/* 3. Page Content Canvas Viewport */}
        <div className="page" style={{ flexGrow: 1, padding: '40px 0', fontFamily: 'system-ui, sans-serif' }}>
          <div className="container" style={{ maxWidth: 1200, margin: '0 auto', padding: '0 24px' }}>
            
            {/* Header Identity Section */}
            <div style={{ marginBottom: 32 }}>
              <h1 style={{ fontSize: 32, fontWeight: '800', color: C.darkGreen, marginBottom: 6, letterSpacing: '-0.02em' }}>
                ❤️ My Saved Masterpieces
              </h1>
              <p style={{ color: C.midnight, fontSize: 15, fontWeight: 500 }}>
                {favorites.length} customized recipe files ready for preparation
              </p>
            </div>

            {/* Dynamic Rendering Conditions Engine */}
            {loading ? (
              <div style={{ textAlign: 'center', padding: 100 }}>
                <div className="spinner" style={{ width: 44, height: 44, border: `3px solid rgba(10,51,35,0.1)`, borderTopColor: C.darkGreen, borderRadius: '50%', animation: 'spin 1s linear infinite', margin: '0 auto' }} />
              </div>
            ) : favorites.length === 0 ? (
              /* Zero State Empty Fallback UI Wrap Panel */
              <div style={{ textAlign: 'center', padding: '80px 40px', color: C.midnight, background: '#fff', borderRadius: '24px', border: `1px solid rgba(10, 51, 35, 0.05)`, boxShadow: '0 8px 30px rgba(10, 51, 35, 0.015)' }}>
                <div style={{ fontSize: 52, marginBottom: 18 }}>🤍</div>
                <h3 style={{ marginBottom: 8, fontSize: 20, fontWeight: 800, color: C.darkGreen }}>Your favorites vault is clear</h3>
                <p style={{ marginBottom: 24, fontWeight: 500, color: C.midnight }}>Browse the custom gourmet index and click the heart icon to save recipe profiles here.</p>
                <Link to="/recipes" style={{ 
                  display: 'inline-block', background: C.darkGreen, color: C.beige, 
                  fontWeight: 700, padding: '14px 32px', borderRadius: '12px', 
                  textDecoration: 'none', fontSize: 14, boxShadow: '0 4px 14px rgba(10,51,35,0.2)' 
                }}>
                  Browse Recipes →
                </Link>
              </div>
            ) : (
              /* Render Response Feed List inside organized responsive CSS template grid rows */
              <div className="grid-4" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '24px' }}>
                {favorites.map(r => (
                  <RecipeCard 
                    key={r._id} 
                    recipe={r} 
                    onFavoriteChange={loadFavorites} 
                  />
                ))}
              </div>
            )}
            
          </div>
        </div>

      </div>

      <style>{`
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
}