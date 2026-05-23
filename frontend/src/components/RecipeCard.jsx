import React from 'react';
import { Link } from 'react-router-dom';
import { useRecipeState } from '../context/RecipeProvider';
import { useToast } from '../context/ToastContext';

const C = {
  darkGreen:    "#0A3323",
  lightGreen:   "#839958",
  beige:        "#F7F4D5",
  rosyBrown:    "#D3968C",
  midnight:     "#105666",
};

const PLACEHOLDER = 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400&q=80';

export default function RecipeCard({ recipe, onFavoriteChange }) {
  const { user } = useRecipeState();
  const toast = useToast();
  
  // 1. Unique storage key tied explicitly to this specific user + recipe combination
  const storageKey = user ? `fav_${user._id || user.email}_${recipe._id}` : null;

  // 2. Initialize state by checking localStorage first, falling back to the user object array
  const [faved, setFaved] = React.useState(() => {
    if (storageKey) {
      const localValue = localStorage.getItem(storageKey);
      if (localValue !== null) return localValue === 'true';
    }
    return !!user?.savedRecipes?.includes(recipe._id);
  });
  
  const [loading, setLoading] = React.useState(false);

  // 3. Track structural identity changes to keep state perfectly locked across parent re-fetches
  React.useEffect(() => {
    if (storageKey) {
      const localValue = localStorage.getItem(storageKey);
      if (localValue !== null) {
        setFaved(localValue === 'true');
        return;
      }
    }
    setFaved(!!user?.savedRecipes?.includes(recipe._id));
  }, [user?.savedRecipes, recipe._id, storageKey]);

  const toggleFav = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    
    if (!user) { 
      toast?.info?.('Login to save favorites'); 
      return; 
    }
    
    const nextFavedState = !faved;
    
    // Optimistic UI state lock execution
    setFaved(nextFavedState);
    if (storageKey) {
      localStorage.setItem(storageKey, String(nextFavedState));
    }
    
    setLoading(true);
    try {
      const method = faved ? 'DELETE' : 'POST';
      const url = `/api/recipes/favorites/${recipe._id}`;

      const response = await fetch(url, {
        method: method,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${user.token}`
        }
      });

      if (!response.ok) throw new Error(`Server error: ${response.status}`);

      if (faved) {
        toast?.success?.('Removed from favorites');
      } else {
        toast?.success?.('Added to favorites');
      }
      
      // Fire parent reload safely
      onFavoriteChange?.();
    } catch (err) {
      console.error(err);
      toast?.error?.('Something went wrong');
      
      // Rollback memory configurations on connection breakdown
      setFaved(!nextFavedState);
      if (storageKey) {
        localStorage.setItem(storageKey, String(!nextFavedState));
      }
    } finally {
      setLoading(false);
    }
  };

  const stars = '★'.repeat(Math.round(recipe.rating?.average || 0)) +
                '☆'.repeat(5 - Math.round(recipe.rating?.average || 0));

  const combinedTags = React.useMemo(() => {
    const categories = recipe.dietary?.categories || [];
    const lifestyle = recipe.dietary?.lifestyle || [];
    const regularTags = recipe.tags || [];
    return Array.from(new Set([...categories, ...lifestyle, ...regularTags]));
  }, [recipe]);

  const displayCategory = recipe.dietary?.categories?.[0] || recipe.cuisine || "Recipe";

  return (
    <Link to={`/recipes/${recipe._id}`} style={{ textDecoration: 'none' }}>
      <div className="card" style={{ 
        cursor: 'pointer', 
        background: C.darkGreen, 
        borderRadius: '12px', 
        overflow: 'hidden',
        boxShadow: '0 4px 12px rgba(0,0,0,0.3)',
        transition: 'transform 0.2s',
      }}
      onMouseEnter={e => e.currentTarget.style.transform = 'translateY(-4px)'}
      onMouseLeave={e => e.currentTarget.style.transform = 'translateY(0)'}
      >
        <div style={{ position: 'relative', height: 200, overflow: 'hidden' }}>
          <img
            src={recipe.images?.[0] || PLACEHOLDER}
            alt={recipe.title}
            style={{ width: '100%', height: '100%', objectFit: 'cover', transition: 'transform 0.4s ease' }}
            onMouseEnter={e => e.target.style.transform = 'scale(1.05)'}
            onMouseLeave={e => e.target.style.transform = 'scale(1)'}
            onError={e => { e.target.src = PLACEHOLDER; }}
          />
          <button onClick={toggleFav} disabled={loading} style={{
            position: 'absolute', top: 10, right: 10,
            width: 36, height: 36, borderRadius: '50%',
            background: 'rgba(10, 51, 35, 0.8)',
            border: `1px solid ${C.lightGreen}`,
            fontSize: 16, cursor: 'pointer',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            backdropFilter: 'blur(4px)',
            zIndex: 3
          }}>
            {faved ? '❤️' : '🤍'}
          </button>
          
          <span style={{ 
            position: 'absolute', bottom: 10, left: 10,
            background: C.midnight,
            color: C.beige,
            padding: '4px 10px',
            borderRadius: '6px',
            fontSize: '11px',
            fontWeight: '600',
            textTransform: 'uppercase',
            letterSpacing: '0.5px'
          }}>
            {displayCategory}
          </span>
        </div>

        <div style={{ padding: '16px' }}>
          <h3 style={{ fontSize: 17, fontWeight: '600', marginBottom: 6, lineHeight: 1.3, color: C.beige }}>
            {recipe.title}
          </h3>

          {recipe.description && (
            <p style={{
              fontSize: 13,
              color: 'rgba(247, 244, 213, 0.75)',
              margin: '0 0 12px 0',
              lineHeight: 1.4,
              display: '-webkit-box',
              WebkitLineClamp: 2,
              WebkitBoxOrient: 'vertical',
              overflow: 'hidden'
            }}>
              {recipe.description}
            </p>
          )}

          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12 }}>
            <span style={{ fontSize: 13, color: C.rosyBrown, display: 'flex', alignItems: 'center', gap: 4 }}>
              ⏱ {recipe.cookingTime}m
            </span>
            <span style={{ fontSize: 13, color: C.rosyBrown, display: 'flex', alignItems: 'center', gap: 4 }}>
              👥 {recipe.servings}
            </span>
            {recipe.difficulty && (
              <span style={{ 
                fontSize: 11, 
                background: C.lightGreen, 
                color: C.darkGreen, 
                padding: '2px 8px', 
                borderRadius: '4px', 
                fontWeight: '700',
                textTransform: 'capitalize' 
              }}>
                {recipe.difficulty}
              </span>
            )}
          </div>

          {recipe.rating?.count > 0 && (
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 12 }}>
              <span className="stars" style={{ fontSize: 14, color: C.beige }}>{stars}</span>
              <span style={{ fontSize: 12, color: C.rosyBrown }}>
                {recipe.rating.average} ({recipe.rating.count})
              </span>
            </div>
          )}

          {combinedTags.length > 0 && (
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 4 }}>
              {combinedTags.map((tag, idx) => (
                <span key={idx} style={{
                  fontSize: 11,
                  background: 'rgba(131, 153, 88, 0.15)',
                  color: C.lightGreen,
                  border: `1px solid rgba(131, 153, 88, 0.3)`,
                  padding: '2px 8px',
                  borderRadius: '12px',
                  textTransform: 'capitalize',
                  fontWeight: '500'
                }}>
                  {tag.replace('-', ' ')}
                </span>
              ))}
            </div>
          )}

          {recipe.author && (
            <div style={{ marginTop: 12, paddingTop: 12, borderTop: `1px solid rgba(247,244,213,0.1)`, fontSize: 13, color: C.beige, display: 'flex', alignItems: 'center', gap: 8 }}>
              <div style={{
                width: 24, height: 24, borderRadius: '50%',
                background: C.lightGreen, display: 'flex', alignItems: 'center',
                justifyContent: 'center', fontSize: 11, fontWeight: 700, color: C.darkGreen,
              }}>
                {recipe.author?.name?.charAt(0).toUpperCase()}
              </div>
              {recipe.author?.name}
            </div>
          )}
        </div>
      </div>
    </Link>
  );
}