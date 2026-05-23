import React, { useState, useEffect } from 'react';
import { useRecipeState } from '../context/RecipeProvider';
import { useToast } from '../context/ToastContext';
import jsPDF from 'jspdf';

// Layout Framework Imports
import Navbar from '../components/Navbar';
import Sidebar from '../components/Sidebar';

const C = {
  darkGreen:   "#0A3323",
  lightGreen:  "#839958",
  beige:       "#F7F4D5",
  rosyBrown:   "#D3968C",
  midnight:    "#105666",
};

const MEAL_ICONS = { breakfast: '🌅', lunch: '☀️', dinner: '🌙', snack: '🍎' };

export default function MealPlanner() {
  const { user } = useRecipeState();
  const toast = useToast();

  const [plans, setPlans]           = useState([]);
  const [aiPlan, setAIPlan]         = useState(null);
  const [loading, setLoading]       = useState(true);
  const [aiLoading, setAILoading]   = useState(false);
  const [view, setView]             = useState('list'); // 'list' | 'ai-gen' | 'generate'

  // AI Generation configuration form state matching your model structure
  const [genForm, setGenForm] = useState({
    planType: 'weekly',
    dietary: user?.dietary?.categories?.[0] || 'all',
    allergies: user?.dietary?.allergies?.join(', ') || '',
  });

  // Extract authentication mapping tokens out of local application data instances
  const getAuthHeaders = () => {
    const userInfo = JSON.parse(localStorage.getItem('userInfo'));
    const token = userInfo?.token || userInfo?.user?.token;
    return {
      'Content-Type': 'application/json',
      ...(token && { 'Authorization': `Bearer ${token}` }),
    };
  };

  useEffect(() => {
    loadPlans();
  }, []);

  const loadPlans = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/mealplans', { headers: getAuthHeaders() });
      if (!res.ok) throw new Error();
      const data = await res.json();
      setPlans(data.mealPlans || []);
    } catch { 
      toast.error('Failed to load meal plans'); 
    } finally { 
      setLoading(false); 
    }
  };

  const generateAIPlan = async () => {
    setAILoading(true);
    try {
      const splitAllergies = genForm.allergies.split(',').map(s => s.trim()).filter(Boolean);
      
      const res = await fetch('/api/ai/meal-plan', {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({ ...genForm, allergies: splitAllergies })
      });

      if (!res.ok) throw new Error();
      const data = await res.json();
      
      setAIPlan(data);
      setView('ai-gen');
      toast.success('Meal plan generated! 🎉');
    } catch { 
      toast.error('AI generation service unavailable'); 
    } finally { 
      setAILoading(false); 
    }
  };

  const saveAIPlan = async () => {
    if (!aiPlan) return;
    try {
      const startDate = new Date();
      const daysCount = aiPlan.days?.length || 7;
      const endDate = new Date(startDate);
      endDate.setDate(endDate.getDate() + daysCount - 1);

      const planData = {
        title: aiPlan.title,
        planType: genForm.planType,
        dietaryFilter: genForm.dietary,
        startDate,
        endDate,
        isAIGenerated: true,
        days: aiPlan.days.map(d => ({
          day: d.day,
          meals: Object.entries(d.meals || {}).map(([type, meal]) => ({
            mealType: type,
            customMeal: meal.name || meal,
            servings: 2,
          })),
        })),
        notes: aiPlan.summary,
      };

      const res = await fetch('/api/mealplans', {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify(planData)
      });

      if (!res.ok) throw new Error();
      
      toast.success('Meal plan saved to backend ledger!');
      loadPlans();
      setView('list');
    } catch { 
      toast.error('Failed to save target meal plan'); 
    }
  };

  const triggerGroceryGeneration = async (planId) => {
    try {
      const res = await fetch(`/api/mealplans/${planId}/grocery-list`, {
        method: 'POST',
        headers: getAuthHeaders()
      });
      if (!res.ok) throw new Error();
      toast.success('Smart grocery checklist compiled! 🛒');
    } catch {
      toast.error('Failed to parse shopping parameters.');
    }
  };

  const deletePlan = async (planId) => {
    if (!window.confirm('Delete this meal plan vector?')) return;
    try {
      const res = await fetch(`/api/mealplans/${planId}`, {
        method: 'DELETE',
        headers: getAuthHeaders()
      });
      if (!res.ok) throw new Error();
      toast.success('Meal plan deleted');
      loadPlans();
    } catch {
      toast.error('Failed to wipe layout matrix.');
    }
  };

  const exportPDF = (plan) => {
    const doc = new jsPDF();
    const title = plan.title || 'Meal Plan Matrix';

    doc.setFontSize(20);
    doc.setTextColor(10, 51, 35); // C.darkGreen
    doc.text('🍳 SmartChef AI — ' + title, 20, 25);

    doc.setFontSize(11);
    doc.setTextColor(16, 86, 102); // C.midnight
    doc.text(`Generated: ${new Date().toLocaleDateString()} | Strategy: ${plan.dietaryFilter || plan.planType || 'all'}`, 20, 34);

    let y = 48;
    (plan.days || aiPlan?.days || []).forEach((day) => {
      if (y > 260) { doc.addPage(); y = 20; }

      doc.setFontSize(13);
      doc.setTextColor(10, 51, 35);
      doc.text(`Day ${day.day}`, 20, y);
      y += 7;

      const meals = day.meals;
      const mealEntries = Array.isArray(meals) ? meals : Object.entries(meals || {});

      mealEntries.forEach((entry) => {
        let type = '';
        let mealName = '';
        
        if (Array.isArray(entry)) {
          type = entry[0];
          mealName = entry[1]?.name || entry[1] || '';
        } else {
          type = entry.mealType || 'Meal';
          mealName = entry.customMeal || '';
        }

        doc.setFontSize(10);
        doc.setTextColor(131, 153, 88); // C.lightGreen
        doc.text(`  ${type.toUpperCase()}: ${mealName}`, 25, y);
        y += 6;
      });

      if (day.totalCalories) {
        doc.setTextColor(211, 150, 140); // C.rosyBrown
        doc.text(`  Total Matrix Density: ~${day.totalCalories} kcal`, 25, y);
      }
      y += 10;
    });

    doc.save(`${title.replace(/\s+/g, '_')}.pdf`);
    toast.success('PDF generated and downloaded!');
  };

  // Reusable Structural Layout Properties
  const cardStyle = {
    background: '#fff', padding: '24px', borderRadius: '16px',
    border: '1px solid rgba(10,51,35,0.05)', boxShadow: '0 4px 20px rgba(10,51,35,0.01)'
  };

  const inputStyle = {
    width: "100%", padding: "10px 14px", borderRadius: 8, border: `1.5px solid rgba(10, 51, 35, 0.15)`,
    background: "#fff", fontSize: 14, color: C.darkGreen, outline: "none", boxSizing: "border-box", marginTop: 4
  };

  const labelStyle = { display: "block", fontSize: 11, fontWeight: 700, textTransform: "uppercase", color: C.darkGreen, letterSpacing: '0.02em' };

  return (
    <div style={{ background: C.beige, minHeight: '100vh', width: '100%', display: 'flex', flexDirection: 'column' }}>
      
      <Navbar />

      <div style={{ display: 'flex', flexGrow: 1, width: '100%' }}>
        
        <Sidebar />

        <div className="page" style={{ flexGrow: 1, padding: '40px 0', fontFamily: 'system-ui, sans-serif' }}>
          <div className="container" style={{ maxWidth: 1100, margin: '0 auto', padding: '0 24px' }}>
            
            {/* Context Header Configuration Actions row */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 32, flexWrap: 'wrap', gap: 16 }}>
              <div>
                <h1 style={{ fontSize: 32, fontWeight: 800, color: C.darkGreen, margin: 0, letterSpacing: '-0.02em' }}>📅 Meal Planner Matrix</h1>
                <p style={{ color: C.midnight, fontSize: 15, marginTop: 4, fontWeight: 500 }}>Formulate cyclical structural nutrition guides using automated AI models.</p>
              </div>
              <div style={{ display: 'flex', gap: 10 }}>
                <button style={{ background: view === 'list' ? C.darkGreen : 'transparent', color: view === 'list' ? C.beige : C.darkGreen, border: `1.5px solid ${C.darkGreen}`, padding: '10px 20px', borderRadius: 10, fontWeight: 700, fontSize: 13, cursor: 'pointer' }} onClick={() => setView('list')}>My Saved Plans</button>
                <button style={{ background: view === 'generate' ? C.darkGreen : C.midnight, color: C.beige, border: 'none', padding: '11px 20px', borderRadius: 10, fontWeight: 700, fontSize: 13, cursor: 'pointer', boxShadow: '0 4px 12px rgba(10,51,35,0.1)' }} onClick={() => setView('generate')}>✨ Generate with AI</button>
              </div>
            </div>

            {/* VIEW PHASE 1: GENERATE PARAMETERS INPUT FORM */}
            {view === 'generate' && (
              <div style={cardStyle}>
                <h2 style={{ fontSize: 18, fontWeight: 800, color: C.darkGreen, marginBottom: 20 }}>🤖 AI Macro Blueprint Engine</h2>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 16, marginBottom: 24 }}>
                  <div>
                    <label style={labelStyle}>Target Duration Loop</label>
                    <select style={inputStyle} value={genForm.planType} onChange={e => setGenForm(f => ({ ...f, planType: e.target.value }))}>
                      <option value="weekly">Weekly Cycle (7 Days)</option>
                      <option value="monthly">Monthly Cycle (30 Days)</option>
                    </select>
                  </div>
                  <div>
                    <label style={labelStyle}>Dietary Framework</label>
                    <select style={inputStyle} value={genForm.dietary} onChange={e => setGenForm(f => ({ ...f, dietary: e.target.value }))}>
                      <option value="all">All Profiles</option>
                      <option value="vegetarian">Vegetarian</option>
                      <option value="vegan">Vegan</option>
                      <option value="jain">Jain</option>
                    </select>
                  </div>
                  <div>
                    <label style={labelStyle}>Allergens to Banish</label>
                    <input style={inputStyle} placeholder="nuts, dairy, gluten, soy..." value={genForm.allergies}
                      onChange={e => setGenForm(f => ({ ...f, allergies: e.target.value }))} />
                  </div>
                </div>
                <button style={{ background: C.darkGreen, color: C.beige, border: 'none', padding: '14px 28px', borderRadius: 10, fontWeight: 700, fontSize: 14, cursor: aiLoading ? 'not-allowed' : 'pointer', width: '100%', boxShadow: '0 4px 14px rgba(10,51,35,0.15)' }} onClick={generateAIPlan} disabled={aiLoading}>
                  {aiLoading ? 'Synthesizing layout parameters...' : `✨ Compile AI ${genForm.planType} Meal Plan`}
                </button>
              </div>
            )}

            {/* VIEW PHASE 2: AI PREVIEW COMPILATION VIEWPORT */}
            {view === 'ai-gen' && aiPlan && (
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20, flexWrap: 'wrap', gap: 12 }}>
                  <div>
                    <h2 style={{ fontSize: 22, fontWeight: 800, color: C.darkGreen, margin: 0 }}>{aiPlan.title}</h2>
                    <p style={{ color: C.midnight, fontSize: 14, marginTop: 4, fontWeight: 500 }}>{aiPlan.summary}</p>
                  </div>
                  <div style={{ display: 'flex', gap: 10 }}>
                    <button style={{ background: 'transparent', color: C.midnight, border: `1.5px solid rgba(16,86,102,0.2)`, padding: '10px 20px', borderRadius: 10, fontWeight: 700, fontSize: 13, cursor: 'pointer' }} onClick={() => exportPDF({ title: aiPlan.title, days: aiPlan.days })}>📄 Export PDF</button>
                    <button style={{ background: C.darkGreen, color: C.beige, border: 'none', padding: '11px 22px', borderRadius: 10, fontWeight: 700, fontSize: 13, cursor: 'pointer' }} onClick={saveAIPlan}>💾 Commit & Save Plan</button>
                  </div>
                </div>

                {aiPlan.nutritionSummary && (
                  <div style={{ padding: '16px 20px', background: '#fff', border: '1px solid rgba(10,51,35,0.04)', borderRadius: 14, marginBottom: 24, display: 'flex', gap: 28, flexWrap: 'wrap', boxShadow: '0 4px 16px rgba(0,0,0,0.005)' }}>
                    <div><span style={{ color: C.midnight, fontSize: 13, fontWeight: 500 }}>Mean Daily Energy:</span> <strong style={{ color: C.lightGreen, fontSize: 15 }}>{aiPlan.nutritionSummary.avgCalories || aiPlan.nutritionSummary.avgCals} kcal</strong></div>
                    <div><span style={{ color: C.midnight, fontSize: 13, fontWeight: 500 }}>Macro Focus Vector:</span> <strong style={{ color: C.midnight, fontSize: 15 }}>{aiPlan.nutritionSummary.proteinFocus || 'Balanced Distribution'}</strong></div>
                  </div>
                )}

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 20 }}>
                  {aiPlan.days?.map((day) => (
                    <div key={day.day} style={cardStyle}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14, borderBottom: '1px solid rgba(10,51,35,0.05)', paddingBottom: 8 }}>
                        <h3 style={{ fontSize: 16, fontWeight: 800, color: C.darkGreen, margin: 0 }}>Day {day.day}</h3>
                        {day.totalCalories > 0 && <span style={{ fontSize: 12, color: C.lightGreen, fontWeight: 700 }}>~{day.totalCalories} kcal</span>}
                      </div>
                      {Object.entries(day.meals || {}).map(([mealType, meal]) => (
                        <div key={mealType} style={{ marginBottom: 12, display: 'flex', gap: 10, alignItems: 'flex-start' }}>
                          <span style={{ fontSize: 18, flexShrink: 0, marginTop: 2 }}>{MEAL_ICONS[mealType] || '🍲'}</span>
                          <div>
                            <div style={{ fontSize: 10, color: C.lightGreen, textTransform: 'uppercase', letterSpacing: '0.05em', fontWeight: 800 }}>{mealType}</div>
                            <div style={{ fontSize: 14, fontWeight: 700, color: C.darkGreen, marginTop: 1 }}>{meal.name || meal}</div>
                            {meal.cookingTime > 0 && <div style={{ fontSize: 11, color: C.midnight, fontWeight: 500, marginTop: 2 }}>⏱️ {meal.cookingTime}m · {meal.calories} cals</div>}
                          </div>
                        </div>
                      ))}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* VIEW PHASE 3: ACTIVE SYSTEM COMMITTED PLANS FEED INDEX */}
            {view === 'list' && (
              <div>
                {loading ? (
                  <div style={{ textAlign: 'center', padding: 100 }}>
                    <div className="spinner" style={{ width: 44, height: 44, border: `3px solid rgba(10,51,35,0.1)`, borderTopColor: C.darkGreen, borderRadius: '50%', animation: 'spin 1s linear infinite', margin: '0 auto' }} />
                  </div>
                ) : plans.length === 0 ? (
                  <div style={{ textAlign: 'center', padding: '80px 40px', color: C.midnight, background: '#fff', borderRadius: '24px', border: `1px solid rgba(10, 51, 35, 0.05)`, boxShadow: '0 8px 30px rgba(10, 51, 35, 0.015)' }}>
                    <div style={{ fontSize: 52, marginBottom: 18 }}>📅</div>
                    <h3 style={{ marginBottom: 8, fontSize: 20, fontWeight: 800, color: C.darkGreen }}>Plan log space empty</h3>
                    <p style={{ marginBottom: 24, fontWeight: 500, color: C.midnight }}>Initialize programmatic execution guidelines inside the AI synthesis layout.</p>
                    <button style={{ background: C.darkGreen, color: C.beige, border: 'none', padding: '14px 32px', borderRadius: '12px', fontWeight: 700, fontSize: 14, cursor: 'pointer' }} onClick={() => setView('generate')}>Generate Matrix Archetype →</button>
                  </div>
                ) : (
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: 20 }}>
                    {plans.map(plan => (
                      <div key={plan._id} style={{ ...cardStyle, display: 'flex', flexDirection: 'column', justifyContent: 'space-between', minHeight: 200 }}>
                        <div>
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 10 }}>
                            <h3 style={{ fontSize: 16, fontWeight: 800, color: C.darkGreen, margin: 0 }}>{plan.title}</h3>
                            {plan.isAIGenerated && <span style={{ fontSize: 10, background: 'rgba(16,86,102,0.08)', color: C.midnight, padding: '3px 10px', borderRadius: 20, fontWeight: 700, textTransform: 'uppercase' }}>🤖 AI Model</span>}
                          </div>
                          <div style={{ display: 'flex', gap: 8, marginBottom: 12, alignItems: 'center' }}>
                            <span style={{ fontSize: 11, fontWeight: 700, background: C.beige, color: C.darkGreen, padding: '3px 10px', borderRadius: 6, textTransform: 'uppercase' }}>{plan.planType}</span>
                            <span style={{ fontSize: 12, color: C.lightGreen, fontWeight: 700, textTransform: 'capitalize' }}>{plan.dietaryFilter || 'Standard'}</span>
                          </div>
                          <p style={{ fontSize: 12, color: C.midnight, fontWeight: 500, margin: '0 0 16px' }}>
                            🗓️ {new Date(plan.startDate).toLocaleDateString()} → {new Date(plan.endDate).toLocaleDateString()}
                          </p>
                        </div>
                        
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr auto', gap: 8, borderTop: '1px solid rgba(10,51,35,0.05)', paddingTop: 14 }}>
                          <button style={{ background: 'transparent', color: C.darkGreen, border: `1.5px solid rgba(10,51,35,0.15)`, padding: '6px', borderRadius: 8, fontSize: 12, fontWeight: 700, cursor: 'pointer' }} onClick={() => exportPDF(plan)}>📄 PDF</button>
                          <button style={{ background: 'transparent', color: C.midnight, border: `1.5px solid rgba(16,86,102,0.15)`, padding: '6px', borderRadius: 8, fontSize: 12, fontWeight: 700, cursor: 'pointer' }} onClick={() => triggerGroceryGeneration(plan._id)}>🛒 Ingredients</button>
                          <button style={{ background: 'transparent', color: C.rosyBrown, border: 'none', padding: '6px', borderRadius: 8, fontSize: 13, fontWeight: 700, cursor: 'pointer' }} onClick={() => deletePlan(plan._id)}>🗑️</button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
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