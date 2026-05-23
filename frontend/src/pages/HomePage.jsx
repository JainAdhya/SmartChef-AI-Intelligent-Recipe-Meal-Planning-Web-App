import React, { useState, useEffect } from 'react';
// 1. Added useNavigate to the react-router-dom import line
import { Link, useNavigate } from 'react-router-dom'; 
import { useRecipeState } from "../context/RecipeProvider";

// Color Palette Constants
const C = {
  darkGreen:   "#0A3323",
  lightGreen:  "#839958",
  beige:       "#F7F4D5",
  rosyBrown:   "#D3968C",
  midnight:    "#105666",
};

export default function Home() {
  // 2. Initialize the navigate hook here at the top of your component
  const navigate = useNavigate(); 

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const {
    selectedRecipe,
    setSelectedRecipe,
    user,
    setUser,
    notification,
    setNotification,
    allUsers,
    setAllUsers,
    recipes,
    setRecipes,
    GroceryList,
    setGroceryList,
    mealPlan,
    setMealPlan,
    featured,
    setFeatured,
  } = useRecipeState();

  useEffect(() => {
    const fetchFeaturedRecipes = async () => {
      try {
        setLoading(true);
        const response = await fetch('/api/recipes/featured');
        if (!response.ok) {
          throw new Error(`Server responded with status ${response.status}`);
        }
        const data = await response.json();
        setFeatured(data);
      } catch (err) {
        console.error("Error fetching featured recipes:", err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchFeaturedRecipes();
  }, [setFeatured]);

  useEffect(() => {
    const userInfo = localStorage.getItem("userInfo");
    if (userInfo) {
      try {
        const parsedUser = JSON.parse(userInfo);
        setUser(parsedUser);
        
        // Now navigate is fully defined and won't crash your runtime execution tree!
        if (parsedUser && (parsedUser.token || parsedUser.user)) {
          navigate("/recipes");
        }
      } catch (err) {
        console.error("Clearing corrupted session context:", err);
        localStorage.removeItem("userInfo");
        setUser(null);
      }
    }
  }, [navigate, setUser]);

  return (
    <div style={{ backgroundColor: '#051b12', minHeight: '100vh', color: C.beige, fontFamily: 'system-ui, sans-serif', width: '100%', overflowX: 'hidden' }}>
      
      {/* Hero Section */}
      <section style={{
        background: `linear-gradient(135deg, ${C.darkGreen} 0%, #051610 100%)`,
        padding: '100px 24px 80px',
        textAlign: 'center',
        position: 'relative',
        overflow: 'hidden',
        borderBottom: `1px solid rgba(131, 153, 88, 0.2)`,
      }}>
        {/* Abstract Glow Effects */}
        <div style={{
          position: 'absolute', top: '-10%', right: '-10%',
          width: '500px', height: '500px', borderRadius: '50%',
          background: `radial-gradient(circle, rgba(131, 153, 88, 0.15) 0%, transparent 70%)`,
          pointerEvents: 'none',
        }} />
        <div style={{
          position: 'absolute', bottom: '-10%', left: '-10%',
          width: '400px', height: '400px', borderRadius: '50%',
          background: `radial-gradient(circle, rgba(211, 150, 140, 0.1) 0%, transparent 70%)`,
          pointerEvents: 'none',
        }} />

        <div style={{ maxWidth: 800, margin: '0 auto', position: 'relative', zIndex: 2 }}>
          <div style={{
            display: 'inline-flex', alignItems: 'center', gap: 8,
            background: 'rgba(131, 153, 88, 0.15)', border: `1px solid ${C.lightGreen}`,
            borderRadius: 30, padding: '6px 16px', fontSize: 13, color: C.lightGreen,
            marginBottom: 24, fontWeight: 600, letterSpacing: '0.5px'
          }}>
            🤖 Powered by GPT-4o
          </div>
          <h1 style={{ 
            fontSize: 'clamp(38px, 5.5vw, 60px)', 
            marginBottom: 24, 
            lineHeight: 1.15, 
            fontWeight: 800,
            color: '#ffffff'
          }}>
            Cook Smarter with <span style={{ color: C.lightGreen }}>AI</span>
          </h1>
          <p style={{ fontSize: 'clamp(16px, 2vw, 19px)', color: 'rgba(247, 244, 213, 0.75)', marginBottom: 40, lineHeight: 1.7, maxWidth: 640, margin: '0 auto 40px' }}>
            Discover recipes, generate meal plans, get voice-guided cooking — 
            all powered by AI. Tailored to your specific dietary preferences.
          </p>
          <div style={{ display: 'flex', gap: 16, justifyContent: 'center', flexWrap: 'wrap' }}>
            <Link to="/recipes" style={{
              backgroundColor: C.lightGreen, color: C.darkGreen,
              padding: '14px 28px', borderRadius: '12px', fontWeight: '700',
              textDecoration: 'none', transition: 'transform 0.2s', boxShadow: '0 4px 14px rgba(131, 153, 88, 0.3)'
            }}>
              Browse Recipes →
            </Link>
            <Link to="/ai-chef" style={{
              backgroundColor: 'transparent', color: '#ffffff',
              padding: '14px 28px', borderRadius: '12px', fontWeight: '600',
              textDecoration: 'none', border: '1px solid rgba(255,255,255,0.3)', transition: 'background 0.2s'
            }}>
              Try AI Chef 🤖
            </Link>
          </div>
        </div>
      </section>

      {/* Feature Badges Section */}
      <section style={{ padding: '30px 24px', background: '#04140e' }}>
        <div style={{ maxWidth: 1200, margin: '0 auto', display: 'flex', gap: 12, flexWrap: 'wrap', justifyContent: 'center' }}>
          {[
            { icon: '🎙️', label: 'Voice Cooking Mode' },
            { icon: '📅', label: 'AI Meal Planner' },
            { icon: '🛒', label: 'Smart Grocery Lists' },
            { icon: '🔄', label: 'Ingredient Substitutes' },
            { icon: '🖨️', label: 'Printable Plans & PDF' },
            { icon: '🎉', label: 'Party Menu Generator' },
          ].map(({ icon, label }) => (
            <div key={label} style={{
              display: 'flex', alignItems: 'center', gap: 10,
              background: 'rgba(255, 255, 255, 0.03)', border: `1px solid rgba(247, 244, 213, 0.08)`,
              borderRadius: 50, padding: '10px 20px', fontSize: 14, color: 'rgba(247, 244, 213, 0.7)',
            }}>
              <span style={{ fontSize: 16 }}>{icon}</span> {label}
            </div>
          ))}
        </div>
      </section>

      {/* Featured Recipes Grid Section */}
      <section style={{ padding: '80px 24px', maxWidth: 1200, margin: '0 auto' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 36, borderBottom: `1px solid rgba(247, 244, 213, 0.1)`, paddingBottom: '16px' }}>
          <h2 style={{ fontSize: 28, fontWeight: 700, color: '#ffffff', margin: 0 }}>
            <span style={{ color: C.rosyBrown }}>✨</span> Featured Masterpieces
          </h2>
          <Link to="/recipes" style={{ color: C.lightGreen, fontSize: 15, fontWeight: 600, textDecoration: 'none' }}>
            View All Recipes →
          </Link>
        </div>

        {loading ? (
          <div style={{ textAlign: 'center', padding: '80px 0' }}>
            <div style={{
              width: 40, height: 40, border: `3px solid rgba(133, 153, 88, 0.2)`,
              borderTopColor: C.lightGreen, borderRadius: '50%', display: 'inline-block',
              animation: 'spin 1s linear infinite'
            }} />
            <p style={{ marginTop: 16, color: 'rgba(247, 244, 213, 0.5)' }}>Gathering gourmet selections...</p>
          </div>
        ) : error ? (
          <div style={{ textAlign: 'center', padding: '40px', background: 'rgba(211, 150, 140, 0.1)', borderRadius: 12, border: `1px solid ${C.rosyBrown}` }}>
            <p style={{ color: C.rosyBrown, margin: 0 }}>Failed to sync featured feed: {error}</p>
          </div>
        ) : featured.length > 0 ? (
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
            gap: '28px'
          }}>
            {featured.map(recipe => (
              <div key={recipe._id} style={{
                background: `linear-gradient(180deg, rgba(16, 86, 102, 0.2) 0%, rgba(10, 51, 35, 0.4) 100%)`,
                border: '1px solid rgba(247, 244, 213, 0.08)',
                borderRadius: '16px',
                overflow: 'hidden',
                display: 'flex',
                flexDirection: 'column',
                transition: 'transform 0.2s, box-shadow 0.2s'
              }}>
                <div style={{ width: '100%', height: '200px', backgroundColor: '#132a22', position: 'relative' }}>
                  {recipe.images?.[0] || recipe.image ? (
                    <img src={recipe.images?.[0] || recipe.image} alt={recipe.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  ) : (
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', color: 'rgba(247, 244, 213, 0.2)', fontSize: '40px' }}>🍲</div>
                  )}
                  {recipe.cookingTime && (
                    <span style={{
                      position: 'absolute', bottom: 12, right: 12,
                      backgroundColor: 'rgba(10, 51, 35, 0.85)', padding: '4px 10px',
                      borderRadius: 20, fontSize: 12, fontWeight: 600, color: C.beige
                    }}>
                      ⏱️ {recipe.cookingTime} mins
                    </span>
                  )}
                </div>
                <div style={{ padding: '20px', flexGrow: 1, display: 'flex', flexDirection: 'column', justifyContent: 'between' }}>
                  <div>
                    {recipe.category && (
                      <span style={{ fontSize: 11, textTransform: 'uppercase', tracking: '1px', color: C.rosyBrown, fontWeight: 700 }}>
                        {recipe.category}
                      </span>
                    )}
                    <h3 style={{ fontSize: 19, fontWeight: 600, marginTop: 6, marginBottom: 12, color: '#ffffff', lineHeight: 1.3 }}>
                      {recipe.title}
                    </h3>
                  </div>
                  <Link to={`/recipes/${recipe._id}`} style={{
                    marginTop: 'auto', display: 'block', textAlign: 'center',
                    padding: '10px', borderRadius: '8px', border: `1px solid rgba(131, 153, 88, 0.3)`,
                    color: C.lightGreen, textDecoration: 'none', fontWeight: 600, fontSize: 14
                  }}>
                    View Recipe
                  </Link>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div style={{ textAlign: 'center', padding: '60px', background: 'rgba(255,255,255,0.02)', borderRadius: 16, border: '1px dashed rgba(247, 244, 213, 0.1)' }}>
            <p style={{ color: 'rgba(247, 244, 213, 0.5)', margin: 0, fontSize: 16 }}>No featured culinary sets available right now.</p>
            <Link to="/recipes/new" style={{ display: 'inline-block', marginTop: 16, color: C.lightGreen, fontWeight: 600, textDecoration: 'none' }}>
              + Create the First Recipe
            </Link>
          </div>
        )}
      </section>

      {/* Call to Action Wrapper Banner */}
      <section style={{ padding: '0 24px 80px' }}>
        <div style={{
          maxWidth: 1150, margin: '0 auto',
          background: `linear-gradient(115deg, ${C.midnight} 0%, ${C.darkGreen} 100%)`,
          borderRadius: '24px', padding: '60px 40px', textAlign: 'center',
          boxShadow: '0 10px 30px rgba(0,0,0,0.3)',
          border: '1px solid rgba(247, 244, 213, 0.05)'
        }}>
          <h2 style={{ fontSize: 'clamp(26px, 4vw, 36px)', color: '#ffffff', marginBottom: 14, fontWeight: 700 }}>
            Start Cooking Smarter Today
          </h2>
          <p style={{ color: 'rgba(247, 244, 213, 0.75)', marginBottom: 36, fontSize: 16, maxWidth: 500, margin: '0 auto 36px' }}>
            Join thousands of home culinary experts leveraging customized structural meal sets.
          </p>
          <Link to="/register" style={{ 
            display: 'inline-block', background: C.beige, color: C.darkGreen, 
            fontWeight: 700, padding: '15px 36px', borderRadius: '12px', 
            textDecoration: 'none', fontSize: 16, boxShadow: '0 4px 15px rgba(0,0,0,0.2)'
          }}>
            Get Started Free
          </Link>
        </div>
      </section>

      {/* Native keyframe styling injector hook for loading spinner */}
      <style>{`
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
}