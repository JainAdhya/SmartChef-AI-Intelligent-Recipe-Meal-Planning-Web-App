import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useRecipeState } from '../context/RecipeProvider';
import { useToast } from '../context/ToastContext';

// Import Global Layout Frame Modules
import Navbar from '../components/Navbar';
import Sidebar from '../components/Sidebar';

const C = {
  darkGreen:   "#0A3323",
  lightGreen:  "#839958",
  beige:       "#F7F4D5",
  rosyBrown:   "#D3968C",
  midnight:    "#105666",
};

const PLACEHOLDER = 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=800&q=80';

export default function RecipeDetail() {
  const { id } = useParams();
  const { user, setUser } = useRecipeState();
  const toast = useToast();
  const navigate = useNavigate();

  const [recipe, setRecipe]         = useState(null);
  const [loading, setLoading]       = useState(true);
  const [substitute, setSubstitute] = useState(null);
  const [subIng, setSubIng]         = useState('');
  const [subLoading, setSubLoading] = useState(false);
  const [faved, setFaved]           = useState(false);
  const [servings, setServings]     = useState(1);

  const getAuthHeaders = () => {
    const userInfo = JSON.parse(localStorage.getItem('userInfo'));
    const token = userInfo?.token || userInfo?.user?.token;
    return {
      'Content-Type': 'application/json',
      ...(token && { 'Authorization': `Bearer ${token}` }),
    };
  };

  useEffect(() => {
    setLoading(true);
    fetch(`/api/recipes/${id}`, { headers: getAuthHeaders() })
      .then(res => {
        if (!res.ok) throw new Error();
        return res.json();
      })
      .then(data => {
        const foundRecipe = data.recipe;
        setRecipe(foundRecipe);
        setServings(foundRecipe.servings || 1);
        
        const isFavorited = user?.savedRecipes?.includes(id) || foundRecipe.isFavorited;
        setFaved(!!isFavorited);
      })
      .catch(() => toast.error('Recipe not found'))
      .finally(() => setLoading(false));
  }, [id, user]);

  const toggleFav = async () => {
    if (!user) { toast.info('Please login first'); return; }
    try {
      const method = faved ? 'DELETE' : 'POST';
      const res = await fetch(`/api/favorites/${id}`, {
        method,
        headers: getAuthHeaders(),
      });

      if (!res.ok) throw new Error();
      const data = await res.json();
      toast.success(faved ? 'Removed from favorites' : 'Added to favorites ❤️');
      setFaved(!faved);
      
      if (data.updatedSavedRecipes) {
        setUser(prev => ({ ...prev, savedRecipes: data.updatedSavedRecipes }));
      }
    } catch {
      toast.error('Failed to update favorites');
    }
  };

  const handleDelete = async () => {
    if (!window.confirm('Delete this recipe?')) return;
    try {
      const res = await fetch(`/api/recipes/${id}`, {
        method: 'DELETE',
        headers: getAuthHeaders(),
      });
      if (!res.ok) throw new Error();
      toast.success('Recipe deleted');
      navigate('/recipes');
    } catch {
      toast.error('Failed to delete recipe');
    }
  };

  const findSubstitute = async () => {
    if (!subIng.trim()) return;
    setSubLoading(true);
    try {
      const res = await fetch('/api/ai/substitute', {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({
          ingredient: subIng,
          recipe: recipe?.title,
          dietary: user?.dietary?.categories?.[0] || 'all',
        }),
      });
      if (!res.ok) throw new Error();
      const data = await res.json();
      setSubstitute(data);
    } catch {
      toast.error('AI service unavailable');
    } finally {
      setSubLoading(false);
    }
  };

  if (loading) {
    return (
      <div style={{ background: C.beige, minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div className="spinner" style={{ width: 48, height: 48, border: `4px solid rgba(10,51,35,0.1)`, borderTopColor: C.darkGreen, borderRadius: '50%', animation: 'spin 1s linear infinite' }} />
      </div>
    );
  }

  if (!recipe) {
    return (
      <div style={{ background: C.beige, minHeight: '100vh', textAlign: 'center', padding: 80, color: C.midnight, fontWeight: 600 }}>
        Recipe not found.
      </div>
    );
  }

  const scale = servings / (recipe.servings || 1);

  // Grouping active attributes into single uniform classification array arrays
  const lifestyleTags = [
    ...(recipe.dietary?.categories || []),
    ...(recipe.dietary?.lifestyle || []),
    ...(recipe.dietary?.religious || [])
  ];

  return (
    <div style={{ background: C.beige, minHeight: '100vh', width: '100%', display: 'flex', flexDirection: 'column' }}>
      
      {/* 1. Global Navigation Bar */}
      <Navbar />

      {/* Main Structural Layout Splits holding Sidebar and Main Form view canvas */}
      <div style={{ display: 'flex', flexGrow: 1, width: '100%' }}>
        
        {/* 2. Global Side Navigation Panel */}
        <Sidebar />

        {/* 3. Primary Workspace Content Canvas Area */}
        <div className="page" style={{ flexGrow: 1, padding: '40px 0', fontFamily: 'system-ui, sans-serif', height:'100vh', overflow:'scroll' }}>
          <div className="container" style={{ maxWidth: 960, margin: '0 auto', padding: '0 24px' }}>
            
            {/* Back action link layout step */}
            <Link to="/recipes" style={{ color: C.midnight, fontSize: 14, display: 'inline-flex', alignItems: 'center', gap: 6, marginBottom: 28, textDecoration: 'none', fontWeight: 600 }}>
              ← Back to Recipes
            </Link>

            {/* Split Grid row content layer */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', gap: 40, marginBottom: 44 }}>
              <div>
                
                {/* 🟢 COMBINED DIETARY/PREFERENCES/TAGS SECTION */}
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 16 }}>
                  {recipe.category && (
                    <span style={{ fontSize: 11, fontWeight: 700, padding: '5px 12px', borderRadius: 20, textTransform: 'uppercase', background: C.midnight, color: C.beige }}>
                      🌱 {recipe.category}
                    </span>
                  )}
                  
                  {recipe.difficulty && (
                    <span style={{ fontSize: 11, fontWeight: 700, padding: '5px 12px', borderRadius: 20, textTransform: 'uppercase', background: 'rgba(131, 153, 88, 0.12)', color: C.lightGreen, border: `1px solid rgba(131, 153, 88, 0.2)` }}>
                      📊 {recipe.difficulty}
                    </span>
                  )}

                  {recipe.cuisine && (
                    <span style={{ fontSize: 11, fontWeight: 700, padding: '5px 12px', borderRadius: 20, textTransform: 'uppercase', background: '#fff', color: C.darkGreen, border: '1px solid rgba(10,51,35,0.06)' }}>
                      🌍 {recipe.cuisine}
                    </span>
                  )}

                  {/* Render mapping sub-document criteria fields safely inside chips loop layout row */}
                  {lifestyleTags.map((tag) => (
                    <span key={tag} style={{ fontSize: 11, fontWeight: 700, padding: '5px 12px', borderRadius: 20, textTransform: 'uppercase', background: 'rgba(16,86,102,0.08)', color: C.midnight }}>
                      ✨ {tag}
                    </span>
                  ))}
                </div>
                
                <h1 style={{ fontSize: 'clamp(28px, 4vw, 40px)', fontWeight: 800, color: C.darkGreen, lineHeight: 1.15, marginBottom: 16, letterSpacing: '-0.02em' }}>
                  {recipe.title}
                </h1>
                
                {recipe.description && (
                  <p style={{ color: C.midnight, lineHeight: 1.6, fontSize: 15, marginBottom: 24, fontWeight: 500 }}>
                    {recipe.description}
                  </p>
                )}

                {/* Grid performance card metrics parameters blocks */}
                <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginBottom: 28 }}>
                  {[
                    { icon: '⏱️', label: 'Prep', val: `${recipe.prepTime || 0}m` },
                    { icon: '🔥', label: 'Cook', val: `${recipe.cookingTime || 0}m` },
                    { icon: '👥', label: 'Serves', val: recipe.servings || 1 },
                    { icon: '⭐', label: 'Rating', val: recipe.rating?.average || 'N/A' },
                  ].map(({ icon, label, val }) => (
                    <div key={label} style={{ textAlign: 'center', background: '#fff', border: '1px solid rgba(10,51,35,0.05)', borderRadius: 12, padding: '12px', minWidth: 80, flex: 1, boxShadow: '0 4px 12px rgba(10,51,35,0.01)' }}>
                      <div style={{ fontSize: 20 }}>{icon}</div>
                      <div style={{ fontSize: 16, fontWeight: 700, color: C.darkGreen, marginTop: 4 }}>{val}</div>
                      <div style={{ fontSize: 10, color: C.lightGreen, fontWeight: 700, textTransform: 'uppercase', tracking: '0.5px', marginTop: 2 }}>{label}</div>
                    </div>
                  ))}
                </div>

                {/* Primary workspace submission controls dashboard layout setup */}
                <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
                  <Link to={`/recipes/${id}/cook`} style={{ textDecoration: 'none', background: C.darkGreen, color: C.beige, padding: '12px 24px', borderRadius: 10, fontWeight: 700, fontSize: 14, boxShadow: '0 4px 14px rgba(10,51,35,0.2)' }}>
                    🎙️ Start Cooking
                  </Link>
                  <button onClick={toggleFav} style={{ background: '#fff', color: faved ? C.rosyBrown : C.midnight, border: `1.5px solid ${faved ? C.rosyBrown : 'rgba(10,51,35,0.15)'}`, padding: '11px 20px', borderRadius: 10, fontWeight: 700, fontSize: 14, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 6 }}>
                    {faved ? '❤️ Saved' : '🤍 Save'}
                  </button>
                  {user && recipe.author === user._id && (
                    <>
                      <Link to={`/recipes/${id}/edit`} style={{ textDecoration: 'none', background: 'transparent', color: C.midnight, border: `1.5px solid rgba(16,86,102,0.2)`, padding: '11px 20px', borderRadius: 10, fontWeight: 700, fontSize: 14 }}>
                        ✏️ Edit
                      </Link>
                      <button onClick={handleDelete} style={{ background: 'transparent', color: C.rosyBrown, border: 'none', fontSize: 14, fontWeight: 700, cursor: 'pointer', padding: '12px' }}>
                        🗑️ Delete Recipe
                      </button>
                    </>
                  )}
                </div>
              </div>

              {/* Main graphical layout panels cards */}
              <div style={{ borderRadius: 20, overflow: 'hidden', height: 340, boxShadow: '0 12px 36px rgba(10,51,35,0.08)', border: '4px solid #fff' }}>
                <img
                  src={recipe.images?.[0] || recipe.image || PLACEHOLDER}
                  alt={recipe.title}
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                  onError={e => { e.target.src = PLACEHOLDER; }}
                />
              </div>
            </div>

            {/* Split layout block grid map section setup array views */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: 40 }}>
              
              {/* Ingredient list rendering canvas row component block */}
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
                  <h2 style={{ fontSize: 22, fontWeight: 800, color: C.darkGreen, margin: 0, letterSpacing: '-0.01em' }}>Ingredients</h2>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <label style={{ fontSize: 12, fontWeight: 700, color: C.midnight, textTransform: 'uppercase' }}>Servings:</label>
                    <input
                      type="number" min={1} max={100}
                      value={servings}
                      onChange={e => setServings(Math.max(1, Number(e.target.value)))}
                      style={{ width: 56, padding: '6px', textAlign: 'center', border: '1.5px solid rgba(10,51,35,0.15)', borderRadius: 8, outline: 'none', fontWeight: 700, color: C.darkGreen }}
                    />
                  </div>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {recipe.ingredients?.map((ing, i) => (
                    <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 16px', background: '#fff', border: '1px solid rgba(10,51,35,0.04)', borderRadius: 10, boxShadow: '0 2px 8px rgba(0,0,0,0.005)' }}>
                      <span style={{ fontSize: 14, fontWeight: 600, color: C.darkGreen }}>{ing.name}</span>
                      <span style={{ fontSize: 14, color: C.lightGreen, fontWeight: 700 }}>
                        {Math.round(ing.quantity * scale * 10) / 10} {ing.unit}
                      </span>
                    </div>
                  ))}
                </div>

                {/* 🟢 COMBINED ALLERGEN ALERT DESIGN COMPONENT CARD */}
                {recipe.allergens?.length > 0 && (
                  <div style={{ marginTop: 24, padding: '16px', background: 'rgba(211,150,140,0.12)', border: `1px solid rgba(211,150,140,0.25)`, borderRadius: 12 }}>
                    <p style={{ fontSize: 13, color: C.rosyBrown, fontWeight: 700, marginBottom: 8, display: 'flex', alignItems: 'center', gap: 4 }}>⚠️ Contains System Allergens</p>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                      {recipe.allergens.map(a => (
                        <span key={a} style={{ background: '#fff', color: C.rosyBrown, padding: '4px 12px', borderRadius: 8, fontSize: 12, fontWeight: 600, border: `1px solid rgba(211,150,140,0.15)` }}>{a}</span>
                      ))}
                    </div>
                  </div>
                )}

                {/* AI Predictive substitution block layer modules container */}
                <div style={{ marginTop: 28, padding: '20px', background: '#fff', border: '1px solid rgba(10,51,35,0.05)', borderRadius: 16, boxShadow: '0 8px 24px rgba(10,51,35,0.01)' }}>
                  <h3 style={{ fontSize: 15, fontWeight: 700, color: C.darkGreen, marginBottom: 12 }}>🔄 AI Ingredient Substitute</h3>
                  <div style={{ display: 'flex', gap: 8 }}>
                    <input style={{ flex: 1, padding: '10px 14px', borderRadius: 8, border: '1px solid rgba(10,51,35,0.15)', fontSize: 13, outline: 'none' }} placeholder="e.g. butter, eggs..." value={subIng} onChange={e => setSubIng(e.target.value)} onKeyDown={e => e.key === 'Enter' && findSubstitute()} />
                    <button style={{ background: C.midnight, color: C.beige, border: 'none', borderRadius: 8, padding: '0 16px', cursor: 'pointer', fontWeight: 700 }} onClick={findSubstitute} disabled={subLoading}>
                      {subLoading ? '...' : '🤖 Ask'}
                    </button>
                  </div>
                  
                  {substitute && (
                    <div style={{ marginTop: 14 }}>
                      {substitute.substitutes?.map((s, i) => (
                        <div key={i} style={{ padding: '12px', background: C.beige, borderRadius: 10, marginBottom: 8, border: `1px solid rgba(131,153,88,0.15)` }}>
                          <strong style={{ color: C.darkGreen, fontSize: 13 }}>{s.name}</strong>
                          <span style={{ color: C.lightGreen, marginLeft: 6, fontSize: 12, fontWeight: 700 }}>({s.ratio})</span>
                          <p style={{ color: C.midnight, marginTop: 4, fontSize: 12, marginBottom: 0, lineHeight: 1.4 }}>{s.notes}</p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Instructions steps sequence container row execution card */}
              <div>
                <h2 style={{ fontSize: 22, fontWeight: 800, color: C.darkGreen, marginBottom: 20, letterSpacing: '-0.01em' }}>Instructions</h2>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                  {recipe.steps?.map((step, i) => (
                    <div key={i} style={{ display: 'flex', gap: 14, padding: '18px', background: '#fff', border: '1px solid rgba(10,51,35,0.04)', borderRadius: 14, boxShadow: '0 4px 16px rgba(10,51,35,0.005)' }}>
                      <div style={{ width: 30, height: 30, borderRadius: '50%', background: C.lightGreen, color: C.beige, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 13, fontWeight: 700, flexShrink: 0 }}>
                        {step.stepNumber}
                      </div>
                      <div>
                        <p style={{ fontSize: 14, lineHeight: 1.6, color: C.darkGreen, fontWeight: 500, margin: 0 }}>{step.instruction}</p>
                        {step.duration > 0 && <span style={{ fontSize: 11, color: C.lightGreen, fontWeight: 700, marginTop: 6, display: 'block' }}>⏱️ {step.duration} min</span>}
                        {step.tips && <p style={{ fontSize: 12, color: C.midnight, background: 'rgba(191,161,95,0.08)', padding: '6px 10px', borderRadius: 6, marginTop: 8, marginBottom: 0, borderLeft: `3px solid #bfa15f` }}>💡 {step.tips}</p>}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

            </div>

            {/* Nutrition metrics rows component layout block */}
            {recipe.nutrition?.calories > 0 && (
              <div style={{ marginTop: 44 }}>
                <h2 style={{ fontSize: 22, fontWeight: 800, color: C.darkGreen, marginBottom: 18, letterSpacing: '-0.01em' }}>Nutrition per Serving</h2>
                <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
                  {[
                    { label: 'Calories', val: recipe.nutrition.calories, unit: 'kcal', color: C.midnight },
                    { label: 'Protein',  val: recipe.nutrition.protein,  unit: 'g', color: C.lightGreen },
                    { label: 'Carbs',    val: recipe.nutrition.carbs,    unit: 'g', color: '#bfa15f' },
                    { label: 'Fat',      val: recipe.nutrition.fat,      unit: 'g', color: C.rosyBrown },
                    { label: 'Fiber',    val: recipe.nutrition.fiber,    unit: 'g', color: '#8e6b88' },
                  ].map(({ label, val, unit, color }) => (
                    <div key={label} style={{ flex: '1 1 120px', textAlign: 'center', padding: '16px 12px', background: '#fff', border: '1px solid rgba(10,51,35,0.04)', borderRadius: 14 }}>
                      <div style={{ fontSize: 24, fontWeight: 800, color }}>{val}</div>
                      <div style={{ fontSize: 10, color: C.midnight, fontWeight: 700, textTransform: 'uppercase', marginTop: 4 }}>{unit} {label}</div>
                    </div>
                  ))}
                </div>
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