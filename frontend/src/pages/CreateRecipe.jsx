import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useRecipeState } from '../context/RecipeProvider';
import { useToast } from '../context/ToastContext';

// Layout Framework Core Modules
import Navbar from '../components/Navbar';
import Sidebar from '../components/Sidebar';

const C = {
  darkGreen:   "#0A3323",
  lightGreen:  "#839958",
  beige:       "#F7F4D5",
  rosyBrown:   "#D3968C",
  midnight:    "#105666",
};

const EMPTY_INGREDIENT = { name: '', quantity: '', unit: '', notes: '' };
const EMPTY_STEP = { stepNumber: 1, instruction: '', duration: 0, tips: '' };
const UNITS = ['g', 'kg', 'ml', 'l', 'tsp', 'tbsp', 'cup', 'oz', 'lb', 'piece', 'slice', 'bunch', 'clove', 'pinch', ''];

export default function CreateRecipe() {
  const { id } = useParams();
  const navigate = useNavigate();
  const toast = useToast();
  const { user } = useRecipeState();
  const isEdit = Boolean(id);

  const [form, setForm] = useState({
    title: '', description: '', category: 'vegetarian',
    cuisine: '', difficulty: 'medium',
    cookingTime: '', prepTime: '', servings: 2,
    allergens: '', tags: '',
    ingredients: [{ ...EMPTY_INGREDIENT }],
    steps: [{ ...EMPTY_STEP }],
    nutrition: { calories: '', protein: '', carbs: '', fat: '', fiber: '' },
  });

  const [loading, setLoading] = useState(false);
  const [imageLoading, setImageLoading] = useState(false);
  const [imageUrl, setImageUrl] = useState('');
  const [imagePreview, setImagePreview] = useState(null);

  // Manual token generation header interceptor assembly
  const getAuthHeaders = () => {
    const userInfo = JSON.parse(localStorage.getItem('userInfo'));
    const token = userInfo?.token || userInfo?.user?.token;
    return {
      'Content-Type': 'application/json',
      ...(token && { 'Authorization': `Bearer ${token}` }),
    };
  };

  useEffect(() => {
    if (isEdit) {
      fetch(`/api/recipes/${id}`, { headers: getAuthHeaders() })
        .then(res => {
          if (!res.ok) throw new Error();
          return res.json();
        })
        .then(data => {
          const rec = data.recipe;
          setForm({
            ...rec,
            allergens: rec.allergens?.join(', ') || '',
            tags: rec.tags?.join(', ') || '',
            nutrition: rec.nutrition || { calories: '', protein: '', carbs: '', fat: '', fiber: '' }
          });
          if (rec.images?.[0] || rec.image) {
            setImagePreview(rec.images?.[0] || rec.image);
            setImageUrl(rec.images?.[0] || rec.image);
          }
        })
        .catch(() => toast.error('Could not load recipe details'));
    }
  }, [id, isEdit]);

  // Integrated Cloudinary Media Assets Preprocessor Hook 
  const handleImageUpload = (e) => {
    const pic = e.target.files[0];
    if (!pic) return;
    if (pic.type !== "image/jpeg" && pic.type !== "image/png") {
      toast.error("Please upload a valid JPG or PNG image");
      return;
    }

    setImagePreview(URL.createObjectURL(pic));
    setImageLoading(true);

    const data = new FormData();
    data.append("file", pic);
    data.append("upload_preset", "Aria-chat");
    data.append("cloud_name", "dp2zvlh5o");

    fetch("https://api.cloudinary.com/v1_1/dp2zvlh5o/image/upload", { 
      method: "POST", 
      body: data 
    })
    .then(r => r.json())
    .then(d => {
      setImageUrl(d.url || "");
      toast.success("Image uploaded to Cloudinary successfully!");
    })
    .catch(err => {
      console.error(err);
      toast.error("Image asset uploading phase failed.");
    })
    .finally(() => setImageLoading(false));
  };

  const setField = (field, val) => setForm(f => ({ ...f, [field]: val }));

  // Dynamic Array Handlers — Ingredients
  const addIng = () => setForm(f => ({ ...f, ingredients: [...f.ingredients, { ...EMPTY_INGREDIENT }] }));
  const removeIng = (i) => setForm(f => ({ ...f, ingredients: f.ingredients.filter((_, idx) => idx !== i) }));
  const setIng = (i, field, val) => setForm(f => {
    const ings = [...f.ingredients];
    ings[i] = { ...ings[i], [field]: val };
    return { ...f, ingredients: ings };
  });

  // Dynamic Array Handlers — Steps
  const addStep = () => setForm(f => ({
    ...f,
    steps: [...f.steps, { ...EMPTY_STEP, stepNumber: f.steps.length + 1 }]
  }));
  const removeStep = (i) => setForm(f => ({
    ...f,
    steps: f.steps.filter((_, idx) => idx !== i).map((s, idx) => ({ ...s, stepNumber: idx + 1 }))
  }));
  const setStep = (i, field, val) => setForm(f => {
    const steps = [...f.steps];
    steps[i] = { ...steps[i], [field]: val };
    return { ...f, steps };
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.ingredients[0].name) { toast.error('Add at least one ingredient'); return; }
    if (!form.steps[0].instruction) { toast.error('Add at least one instruction step'); return; }

    setLoading(true);
    try {
      // Package payload structures to mirror database schemas cleanly
      const payload = {
        ...form,
        images: imageUrl ? [imageUrl] : [],
        allergens: form.allergens.split(',').map(s => s.trim().toLowerCase()).filter(Boolean),
        tags:      form.tags.split(',').map(s => s.trim().toLowerCase()).filter(Boolean),
      };

      const endpoint = isEdit ? `/api/recipes/${id}` : '/api/recipes';
      const method = isEdit ? 'PUT' : 'POST';

      const res = await fetch(endpoint, {
        method,
        headers: getAuthHeaders(),
        body: JSON.stringify(payload)
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Request routing failed downstream.');

      toast.success(isEdit ? 'Recipe updated successfully!' : 'Recipe published! 🎉');
      navigate(`/recipes/${data.recipe?._id || id}`);
    } catch (err) {
      toast.error(err.message || 'Failed to sync recipe data maps.');
    } finally {
      setLoading(false);
    }
  };

  const Section = ({ title, children }) => (
    <div style={{ background: '#fff', padding: '28px', borderRadius: '16px', border: '1px solid rgba(10,51,35,0.05)', boxShadow: '0 4px 20px rgba(10,51,35,0.01)', marginBottom: '28px' }}>
      <h3 style={{ fontSize: 16, fontWeight: 800, color: C.darkGreen, marginBottom: 20, paddingBottom: 10, borderBottom: '1px solid rgba(10,51,35,0.06)' }}>{title}</h3>
      {children}
    </div>
  );

  const inputStyle = {
    width: "100%", padding: "10px 14px", borderRadius: 8, border: `1.5px solid rgba(10, 51, 35, 0.15)`,
    background: "#fff", fontSize: 14, color: C.darkGreen, outline: "none", boxSizing: "border-box", marginTop: 4,
  };

  const labelStyle = { display: "block", fontSize: 11, fontWeight: 700, textTransform: "uppercase", color: C.darkGreen, letterSpacing: '0.02em' };

  return (
    <div style={{ background: C.beige, minHeight: '100vh', width: '100%', display: 'flex', flexDirection: 'column' }}>
      
      <Navbar />

      <div style={{ display: 'flex', flexGrow: 1, width: '100%' }}>
        
        <Sidebar />

        <div className="page" style={{ flexGrow: 1, padding: '40px 0', fontFamily: 'system-ui, sans-serif' }}>
          <div className="container" style={{ maxWidth: 820, margin: '0 auto', padding: '0 24px' }}>
            
            <div style={{ marginBottom: 32 }}>
              <h1 style={{ fontSize: 32, fontWeight: 800, color: C.darkGreen, margin: 0, letterSpacing: '-0.02em' }}>
                {isEdit ? '✏️ Edit Cataloged Recipe' : '➕ Create New Recipe'}
              </h1>
              <p style={{ color: C.midnight, fontSize: 15, margin: '6px 0 0', fontWeight: 500 }}>Share your culinary creation with the computing pipeline.</p>
            </div>

            <form onSubmit={handleSubmit}>
              
              {/* Basic Information segment configuration */}
              <Section title="📝 Basic Information">
                <div style={{ marginBottom: 18 }}>
                  <label style={labelStyle}>Recipe Title *</label>
                  <input style={inputStyle} placeholder="e.g. Traditional Spicy Paneer Burger" required
                    value={form.title} onChange={e => setField('title', e.target.value)} />
                </div>
                <div style={{ marginBottom: 18 }}>
                  <label style={labelStyle}>Description / Bio</label>
                  <textarea style={{ ...inputStyle, minHeight: 80, resize: 'vertical' }} placeholder="Brief background explanation of this gourmet set configuration..."
                    value={form.description} onChange={e => setField('description', e.target.value)} />
                </div>
                
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 16, marginBottom: 18 }}>
                  <div>
                    <label style={labelStyle}>Dietary Category *</label>
                    <select style={inputStyle} value={form.category} onChange={e => setField('category', e.target.value)}>
                      <option value="vegetarian">🥦 Vegetarian</option>
                      <option value="vegan">🌱 Vegan</option>
                      <option value="jain">🙏 Jain</option>
                      <option value="non-vegetarian">🍗 Non-Veg</option>
                      <option value="eggetarian">🥚 Eggetarian</option>
                    </select>
                  </div>
                  <div>
                    <label style={labelStyle}>Difficulty Target *</label>
                    <select style={inputStyle} value={form.difficulty} onChange={e => setField('difficulty', e.target.value)}>
                      <option value="easy">Easy</option>
                      <option value="medium">Medium</option>
                      <option value="hard">Hard</option>
                    </select>
                  </div>
                  <div>
                    <label style={labelStyle}>Cuisine Heritage</label>
                    <input style={inputStyle} placeholder="Indian, Continental, Fusion..." value={form.cuisine} onChange={e => setField('cuisine', e.target.value)} />
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16 }}>
                  <div><label style={labelStyle}>Prep Duration (min)</label><input style={inputStyle} type="number" min={0} value={form.prepTime} onChange={e => setField('prepTime', e.target.value)} /></div>
                  <div><label style={labelStyle}>Cook Duration (min) *</label><input style={inputStyle} type="number" min={1} required value={form.cookingTime} onChange={e => setField('cookingTime', e.target.value)} /></div>
                  <div><label style={labelStyle}>Servings Quantifier *</label><input style={inputStyle} type="number" min={1} required value={form.servings} onChange={e => setField('servings', e.target.value)} /></div>
                </div>
              </Section>

              {/* Media Imagery File Integration Canvas Section */}
              <Section title="🖼️ Recipe Presentation Cover Image">
                <div style={{ display: 'flex', gap: 20, alignItems: 'center', flexWrap: 'wrap' }}>
                  <div style={{
                    width: 160, height: 110, borderRadius: 12, background: C.beige,
                    border: `2px dashed ${C.rosyBrown}`, display: 'flex', alignItems: 'center',
                    justifyContent: 'center', overflow: 'hidden', position: 'relative'
                  }}>
                    {imagePreview ? (
                      <img src={imagePreview} style={{ width: '100%', height: '100%', objectFit: 'cover' }} alt="recipe display" />
                    ) : (
                      <span style={{ fontSize: 28 }}>🍲</span>
                    )}
                    {imageLoading && (
                      <div style={{ position: 'absolute', background: 'rgba(0,0,0,0.4)', width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: 12, fontWeight: 700 }}>Uploading...</div>
                    )}
                  </div>
                  <div style={{ flex: 1 }}>
                    <p style={{ margin: '0 0 10px', fontSize: 13, fontWeight: 600, color: C.darkGreen }}>Select a descriptive high-resolution snapshot preview:</p>
                    <input type="file" accept="image/*" onChange={handleImageUpload} style={{ fontSize: 13, color: C.midnight }} />
                  </div>
                </div>
              </Section>

              {/* Dynamic Subdoc Ingredients arrays logic */}
              <Section title="🧾 Ingredients Composition">
                {form.ingredients.map((ing, i) => (
                  <div key={i} style={{ display: 'grid', gridTemplateColumns: '3fr 1fr 1.5fr auto', gap: 12, marginBottom: 12, alignItems: 'center' }}>
                    <input style={inputStyle} placeholder="Ingredient name *" required value={ing.name} onChange={e => setIng(i, 'name', e.target.value)} />
                    <input style={inputStyle} placeholder="Qty" type="number" min={0} step="0.05" value={ing.quantity} onChange={e => setIng(i, 'quantity', e.target.value)} />
                    <select style={inputStyle} value={ing.unit} onChange={e => setIng(i, 'unit', e.target.value)}>
                      {UNITS.map(u => <option key={u} value={u}>{u || '(unit)'}</option>)}
                    </select>
                    {form.ingredients.length > 1 && (
                      <button type="button" onClick={() => removeIng(i)} style={{ background: 'transparent', border: 'none', color: C.rosyBrown, fontSize: 18, cursor: 'pointer', padding: '4px 8px' }}>✕</button>
                    )}
                  </div>
                ))}
                <button type="button" onClick={addIng} style={{ background: 'transparent', color: C.lightGreen, border: `1.5px dashed ${C.lightGreen}`, padding: '8px 16px', borderRadius: 8, fontSize: 13, fontWeight: 700, cursor: 'pointer', marginTop: 8 }}>+ Add Component Ingredient</button>
              </Section>

              {/* Ordered Process Execution Steps */}
              <Section title="📋 Instructional Blueprint Steps">
                {form.steps.map((s, i) => (
                  <div key={i} style={{ display: 'flex', gap: 14, marginBottom: 20, background: 'rgba(10,51,35,0.02)', padding: '16px', borderRadius: 12, border: '1px dashed rgba(10,51,35,0.08)' }}>
                    <div style={{ width: 28, height: 28, borderRadius: '50%', background: C.lightGreen, color: C.beige, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 13, fontWeight: 700, flexShrink: 0, marginTop: 4 }}>
                      {s.stepNumber}
                    </div>
                    <div style={{ flex: 1 }}>
                      <textarea style={{ ...inputStyle, minHeight: 70, resize: 'vertical' }} placeholder={`Specify item execution protocol metrics for step ${s.stepNumber}...`} required
                        value={s.instruction} onChange={e => setStep(i, 'instruction', e.target.value)} />
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr auto', gap: 12, marginTop: 10, alignItems: 'center' }}>
                        <input style={inputStyle} type="number" min={0} placeholder="Duration (mins)" value={s.duration || ''} onChange={e => setStep(i, 'duration', e.target.value)} />
                        <input style={inputStyle} placeholder="Pro operational tip (optional)" value={s.tips} onChange={e => setStep(i, 'tips', e.target.value)} />
                        {form.steps.length > 1 && (
                          <button type="button" onClick={() => removeStep(i)} style={{ background: 'transparent', border: 'none', color: C.rosyBrown, fontSize: 18, cursor: 'pointer', padding: '0 8px' }}>✕</button>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
                <button type="button" onClick={addStep} style={{ background: 'transparent', color: C.midnight, border: `1.5px dashed ${C.midnight}`, padding: '8px 16px', borderRadius: 8, fontSize: 13, fontWeight: 700, cursor: 'pointer' }}>+ Add Successive Step</button>
              </Section>

              {/* Optional Nutritional Densities Metrics Array mapping */}
              <Section title="🥗 Macro Nutrition Density Profiles (Optional)">
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(110px, 1fr))', gap: 12 }}>
                  {['calories', 'protein', 'carbs', 'fat', 'fiber'].map(n => (
                    <div key={n}>
                      <label style={{ ...labelStyle, fontSize: 10 }}>{n}</label>
                      <input style={inputStyle} type="number" min={0} placeholder="0"
                        value={form.nutrition[n]} onChange={e => setForm(f => ({ ...f, nutrition: { ...f.nutrition, [n]: e.target.value } }))} />
                    </div>
                  ))}
                </div>
              </Section>

              {/* Categorization tag inputs criteria layout boxes */}
              <Section title="🏷️ Metadata Descriptors & Allergens">
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                  <div>
                    <label style={labelStyle}>Known System Allergens (Comma separated)</label>
                    <input style={inputStyle} placeholder="e.g. gluten, dairy, peanuts, soy" value={form.allergens} onChange={e => setField('allergens', e.target.value)} />
                  </div>
                  <div>
                    <label style={labelStyle}>Search Query Classification Tags</label>
                    <input style={inputStyle} placeholder="e.g. quick, spicy, dinner, fastfood" value={form.tags} onChange={e => setField('tags', e.target.value)} />
                  </div>
                </div>
              </Section>

              {/* Form Actions Footer block trigger links group */}
              <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end', marginTop: 12 }}>
                <button type="button" style={{ background: 'transparent', color: C.midnight, border: `1.5px solid rgba(16,86,102,0.2)`, padding: '12px 28px', borderRadius: 10, fontWeight: 700, fontSize: 14, cursor: 'pointer' }} onClick={() => navigate(-1)}>Cancel</button>
                <button type="submit" style={{ background: C.darkGreen, color: C.beige, border: 'none', padding: '14px 32px', borderRadius: 10, fontWeight: 700, fontSize: 14, cursor: (loading || imageLoading) ? 'not-allowed' : 'pointer', boxShadow: '0 4px 14px rgba(10,51,35,0.2)' }} disabled={loading || imageLoading}>
                  {loading ? 'Committing catalog save...' : (isEdit ? '✓ Save Changes' : '🚀 Publish Recipe')}
                </button>
              </div>

            </form>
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