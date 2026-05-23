import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useRecipeState } from '../context/RecipeProvider';

const C = {
  darkGreen:    "#0A3323",
  lightGreen:   "#839958",
  beige:        "#F7F4D5",
  rosyBrown:    "#D3968C",
  midnight:     "#105666",
};

export default function Navbar() {
  const navigate = useNavigate();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);

  const { user, setUser } = useRecipeState();

  useEffect(() => {
    const userInfo = localStorage.getItem("userInfo");
    if (userInfo) {
      try {
        setUser(JSON.parse(userInfo));
        console.log(userInfo)
      } catch (err) {
        console.error("Error parsing user context in navbar:", err);
      }
    }
  }, [setUser]);

  const handleLogout = () => {
    localStorage.removeItem("userInfo");
    setUser(null);
    setMenuOpen(false);
    navigate('/');
  };

  return (
    <nav style={{
      background: C.darkGreen,
      borderBottom: `1px solid rgba(247, 244, 213, 0.08)`,
      padding: '0 24px',
      height: 64,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      position: 'sticky', top: 0, zIndex: 100,
    }}>
      {/* Brand Identity Branding Logo */}
      <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: 10, textDecoration: 'none' }}>
        <span style={{ fontSize: 24 }}>🍳</span>
        <span style={{ fontSize: 20, color: C.beige, fontWeight: 800, letterSpacing: '-0.02em' }}>
          SmartChef <span style={{ color: C.lightGreen }}>AI</span>
        </span>
      </Link>

      {/* Center Segment Row Links */}
      <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
        {[
          { to: '/recipes', label: 'Recipes' },
          ...(user ? [
            { to: '/ai-chef', label: '🤖 AI Chef' },
            { to: '/meal-planner', label: 'Meal Planner' },
          ] : []),
        ].map(({ to, label }) => {
          const isActive = location.pathname === to;
          return (
            <Link key={to} to={to} style={{
              padding: '8px 16px',
              borderRadius: 8,
              fontSize: 14,
              textDecoration: 'none',
              color: isActive ? C.beige : 'rgba(247, 244, 213, 0.6)',
              background: isActive ? C.midnight : 'transparent',
              transition: 'all 0.2s',
              fontWeight: 600,
            }}>{label}</Link>
          );
        })}
      </div>

      {/* Right User Control Stack Panel */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        {user ? (
          <>
            <Link to="/recipes/new" style={{
              textDecoration: 'none',
              background: C.lightGreen,
              color: C.darkGreen,
              padding: '8px 16px',
              borderRadius: 8,
              fontSize: 13,
              fontWeight: 700,
              boxShadow: '0 4px 12px rgba(131, 153, 88, 0.2)'
            }}>
              + New Recipe
            </Link>
            
            <div style={{ position: 'relative' }}>
              <button
                onClick={() => setMenuOpen(!menuOpen)}
                style={{
                  display: 'flex', alignItems: 'center', gap: 10,
                  background: 'rgba(255, 255, 255, 0.04)', 
                  border: '1px solid rgba(247, 244, 213, 0.1)',
                  borderRadius: 8, padding: '6px 14px', cursor: 'pointer', color: C.beige,
                }}
              >
                <div style={{
                  width: 26, height: 26, borderRadius: '50%',
                  background: C.rosyBrown, display: 'flex', alignItems: 'center',
                  justifyContent: 'center', fontSize: 12, fontWeight: 700, color: C.beige,
                }}>
                  {user.user?.name?.charAt(0).toUpperCase() || user.name?.charAt(0).toUpperCase() || 'C'}
                </div>
                    <span>
                    {user.user?.name ? user.user.name.split(' ')[0] : user.name ? user.name.split(' ')[0] : 'Chef'}
                    </span>

                <span style={{ fontSize: 9, color: 'rgba(247, 244, 213, 0.4)' }}>▼</span>
              </button>

              {/* Action Dropdown Menu List Overlay */}
              {menuOpen && (
                <div style={{
                  position: 'absolute', right: 0, top: 'calc(100% + 8px)',
                  background: C.darkGreen, border: '1px solid rgba(247, 244, 213, 0.08)',
                  borderRadius: 12, padding: 6, minWidth: 190,
                  boxShadow: '0 10px 30px rgba(0,0,0,0.4)', zIndex: 200,
                }} onClick={() => setMenuOpen(false)}>
                  {[
                    { to: '/dashboard', label: '📊 Dashboard' },
                    { to: '/favorites', label: '❤️ Favorites' },
                    { to: '/grocery',   label: '🛒 Grocery Lists' },
                    { to: '/party-menu', label: '🎉 Party Menu' },
                    { to: '/profile',   label: '👤 Profile' },
                  ].map(({ to, label }) => (
                    <Link key={to} to={to} style={{
                      display: 'block', padding: '10px 14px', borderRadius: 8,
                      fontSize: 14, color: C.beige, textDecoration: 'none',
                      transition: 'background 0.15s', fontWeight: 500
                    }}
                    onMouseEnter={e => e.target.style.background = C.midnight}
                    onMouseLeave={e => e.target.style.background = 'transparent'}
                    >{label}</Link>
                  ))}
                  <div style={{ height: 1, background: 'rgba(247, 244, 213, 0.08)', margin: '6px 0' }} />
                  <button onClick={handleLogout} style={{
                    display: 'block', width: '100%', padding: '10px 14px',
                    borderRadius: 8, fontSize: 14, color: C.rosyBrown,
                    background: 'none', border: 'none', cursor: 'pointer', textAlign: 'left',
                    fontWeight: 600
                  }}>🚪 Log out</button>
                </div>
              )}
            </div>
          </>
        ) : (
          <>
            <Link to="/login" style={{ textDecoration: 'none', color: 'rgba(247, 244, 213, 0.7)', fontSize: 14, fontWeight: 600, padding: '8px 12px' }}>Login</Link>
            <Link to="/register" style={{ textDecoration: 'none', background: C.lightGreen, color: C.darkGreen, padding: '8px 16px', borderRadius: 8, fontSize: 13, fontWeight: 700 }}>Get Started</Link>
          </>
        )}
      </div>
    </nav>
  );
}