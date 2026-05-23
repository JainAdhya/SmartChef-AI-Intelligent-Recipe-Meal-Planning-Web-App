import React, { useEffect } from 'react';
import { NavLink } from 'react-router-dom';
import { useRecipeState } from '../context/RecipeProvider';

const C = {
  darkGreen:    "#0A3323",
  lightGreen:   "#839958",
  beige:        "#F7F4D5",
  rosyBrown:    "#D3968C",
  midnight:     "#105666",
};

const navItems = [
  { to: '/dashboard',   icon: '📊', label: 'Dashboard' },
  { to: '/recipes',     icon: '🍽️', label: 'Recipes' },
  { to: '/ai-chef',     icon: '🤖', label: 'AI Chef' },
  { to: '/meal-planner',icon: '📅', label: 'Meal Planner' },
  { to: '/grocery',     icon: '🛒', label: 'Grocery' },
  { to: '/favorites',   icon: '❤️', label: 'Favorites' },
  { to: '/party-menu',  icon: '🎉', label: 'Party Menu' },
  { to: '/profile',     icon: '👤', label: 'Profile' },
];

export default function Sidebar() {
  const { user, setUser } = useRecipeState();

  useEffect(() => {
    const userInfo = localStorage.getItem("userInfo");
    if (userInfo) {
      try {
        // Parse raw string to JSON object to allow key read/write access
        setUser(JSON.parse(userInfo));
      } catch (err) {
        console.error("Error parsing user context in sidebar:", err);
      }
    }
  }, [setUser]);

  if (!user) return null;

  return (
    <aside style={{
      width: 280,
      minHeight: 'calc(100vh - 64px)',
      background: C.darkGreen,
      borderRight: `1px solid rgba(131, 153, 88, 0.2)`,
      padding: '24px 12px',
      flexShrink: 0,
      position: 'sticky',
      top: 64,
      height: 'calc(100vh - 64px)',
      overflowY: 'auto',
    }}>
      <div style={{ marginBottom: 20, padding: '0 8px' }}>
        <p style={{ 
          fontSize: 10, 
          color: C.lightGreen, 
          textTransform: 'uppercase', 
          letterSpacing: '0.12em', 
          fontWeight: 700 
        }}>
          Navigation
        </p>
      </div>

      <nav style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
        {navItems.map(({ to, icon, label }) => (
          <NavLink
            key={to}
            to={to}
            style={({ isActive }) => ({
              display: 'flex', 
              alignItems: 'center', 
              gap: 12,
              padding: '10px 14px', 
              borderRadius: 10,
              fontSize: 14, 
              fontWeight: 600,
              textDecoration: 'none',
              color: isActive ? C.beige : 'rgba(247, 244, 213, 0.65)',
              background: isActive ? C.midnight : 'transparent',
              transition: 'all 0.2s ease',
            })}
          >
            <span style={{ fontSize: 16 }}>{icon}</span>
            {label}
          </NavLink>
        ))}
      </nav>

      {/* Structured Dietary Preferences Display */}
      {user.dietary?.categories?.length > 0 && (
        <div style={{ 
          marginTop: 32, 
          padding: '14px 12px', 
          background: 'rgba(255, 255, 255, 0.03)', 
          borderRadius: 12, 
          border: '1px solid rgba(247, 244, 213, 0.06)' 
        }}>
          <p style={{ 
            fontSize: 10, 
            color: C.rosyBrown, 
            marginBottom: 10, 
            textTransform: 'uppercase', 
            letterSpacing: '0.08em',
            fontWeight: 700
          }}>
            Diet Mode
          </p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
            {user.dietary.categories.map(pref => (
              <span 
                key={pref} 
                style={{
                  fontSize: 11,
                  fontWeight: 700,
                  textTransform: 'capitalize',
                  background: 'rgba(131, 153, 88, 0.15)',
                  color: C.lightGreen,
                  padding: '4px 10px',
                  borderRadius: 6,
                  border: `1px solid rgba(131, 153, 88, 0.25)`
                }}
              >
                {pref}
              </span>
            ))}
          </div>
        </div>
      )}
    </aside>
  );
}