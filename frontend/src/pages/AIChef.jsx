import React, { useState, useRef, useEffect } from 'react';
import { useRecipeState } from '../context/RecipeProvider';
import { useVoiceAssistant } from '../hooks/useVoiceAssistant';
import { useToast } from '../context/ToastContext';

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

export default function AIChef() {
  const { user } = useRecipeState();
  const toast = useToast();
  const { speak, listening, listen, speaking, supported } = useVoiceAssistant();

  // Ingredient suggester state
  const [ingredients, setIngredients] = useState('');
  const [dietary, setDietary]         = useState(user?.dietary?.categories?.[0] || 'all');
  const [suggestions, setSuggestions] = useState([]);
  const [suggestLoading, setSuggestLoading] = useState(false);

  // Chat assistant state
  const [messages, setMessages] = useState([
    { role: 'assistant', text: "👋 Hi! I'm your SmartChef AI assistant. Ask me anything about cooking — techniques, substitutes, timings, or recipe ideas!" }
  ]);
  const [question, setQuestion]   = useState('');
  const [chatLoading, setChatLoading] = useState(false);
  const chatEndRef = useRef(null);

  useEffect(() => { 
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' }); 
  }, [messages]);

  // Helper to extract JWT token from localStorage cache structure
  const getAuthHeaders = () => {
    const userInfo = JSON.parse(localStorage.getItem('userInfo'));
    const token = userInfo?.token || userInfo?.user?.token;
    return {
      'Content-Type': 'application/json',
      ...(token && { 'Authorization': `Bearer ${token}` }),
    };
  };

  // Inside your AIChef component:

const suggestRecipes = async () => {
  const ingList = ingredients.split(',').map(s => s.trim()).filter(Boolean);
  if (!ingList.length) { toast.error('Enter ingredients'); return; }
  
  setSuggestLoading(true);
  try {
    // 🟢 Ensure the URL matches your server's route definition exactly
    const res = await fetch('/api/ai/suggest-recipes', {
      method: 'POST',
      headers: { ...getAuthHeaders(), 'Content-Type': 'application/json' },
      body: JSON.stringify({ ingredients: ingList, dietary }),
    });

    if (!res.ok) throw new Error('Request failed');
    
    const data = await res.json();
    
    // 🟢 Debugging check
    console.log("Full AI response:", data);
    
    // Handle the data structure: Assuming backend returns { recipes: [...] }
    setSuggestions(data.recipes || []);
  } catch (err) { 
    console.error(err);
    toast.error('AI service unreachable.'); 
  } finally { 
    setSuggestLoading(false); 
  }
};

  const askAssistant = async (e) => {
    e?.preventDefault();
    if (!question.trim()) return;
    const q = question.trim();
    setQuestion('');
    setMessages(m => [...m, { role: 'user', text: q }]);
    setChatLoading(true);
    try {
      const res = await fetch('/api/ai/assistant', {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({ question: q }),
      });

      if (!res.ok) throw new Error();
      const data = await res.json();
      const answer = data.answer;
      
      setMessages(m => [...m, { role: 'assistant', text: answer }]);
      speak(answer);
    } catch {
      setMessages(m => [...m, { role: 'assistant', text: "⚠️ Sorry, I'm having trouble connecting to the cooking node." }]);
    } finally {
      setChatLoading(false);
    }
  };

  const startVoiceQuestion = () => {
    listen(
      (transcript) => { setQuestion(transcript); },
      (err) => toast.error(`Voice capture error: ${err}`)
    );
  };

  // Reusable inline style sheets configuration objects
  const cardStyle = {
    background: '#fff',
    padding: '24px',
    borderRadius: '16px',
    border: '1px solid rgba(10,51,35,0.05)',
    boxShadow: '0 4px 20px rgba(10,51,35,0.01)',
  };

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
          <div className="container" style={{ maxWidth: 1100, margin: '0 auto', padding: '0 24px' }}>
            
            {/* Header Identity Block */}
            <div style={{ marginBottom: 32 }}>
              <h1 style={{ fontSize: 32, fontWeight: 800, color: C.darkGreen, margin: 0, letterSpacing: '-0.02em' }}>🤖 AI Chef Workspace</h1>
              <p style={{ color: C.midnight, fontSize: 15, marginTop: 4, fontWeight: 500 }}>Powered by GPT-4o — your smart, reactive culinary engineering companion</p>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(450px, 1fr))', gap: 28, alignItems: 'start' }}>

              {/* ── LEFT PANEL: INGREDIENT SUGGESTER ── */}
              <div>
                <div style={cardStyle}>
                  <h2 style={{ fontSize: 18, fontWeight: 800, color: C.darkGreen, margin: '0 0 4px' }}>🧅 Fridge Component Analyzer</h2>
                  <p style={{ color: C.midnight, fontSize: 13, margin: '0 0 16px', fontWeight: 500 }}>Enter available base ingredients to extrapolate target recipes.</p>

                  <div style={{ marginBottom: 14 }}>
                    <label style={labelStyle}>Ingredients (comma separated)</label>
                    <textarea 
                      style={{ ...inputStyle, minHeight: 80, fontFamily: 'inherit', resize: 'vertical' }} 
                      rows={3}
                      placeholder="tomatoes, onions, garlic, chicken, paneer..."
                      value={ingredients} 
                      onChange={e => setIngredients(e.target.value)} 
                    />
                  </div>
                  <div style={{ marginBottom: 18 }}>
                    <label style={labelStyle}>Dietary Restriction Filter</label>
                    <select style={inputStyle} value={dietary} onChange={e => setDietary(e.target.value)}>
                      <option value="all">All Diets</option>
                      <option value="vegetarian">Vegetarian 🥦</option>
                      <option value="vegan">Vegan 🌱</option>
                      <option value="jain">Jain 🙏</option>
                    </select>
                  </div>
                  <button 
                    style={{ background: C.darkGreen, color: C.beige, width: '100%', border: 'none', padding: '12px', borderRadius: 10, fontWeight: 700, fontSize: 14, cursor: suggestLoading ? 'not-allowed' : 'pointer', boxShadow: '0 4px 14px rgba(10,51,35,0.15)' }} 
                    onClick={suggestRecipes} 
                    disabled={suggestLoading}
                  >
                    {suggestLoading ? '✨ Replicating Recipes...' : '✨ Suggest Recipes with AI'}
                  </button>
                </div>

                {/* Computational Suggestions Processing Pipeline Viewports */}
                {/* Use this structure to safely map the suggestions */}
 {/* Computational Suggestions Processing Pipeline Viewports */}
{Array.isArray(suggestions) && suggestions.length > 0 ? (
  suggestions.map((rec, i) => (
    <div key={`${rec.title}-${i}`} style={{ ...cardStyle, marginTop: 16 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8 }}>
        <h3 style={{ fontSize: 16, fontWeight: 800, color: C.darkGreen, margin: 0 }}>{rec.title}</h3>
        <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
          <span style={{ fontSize: 11, fontWeight: 700, padding: '3px 10px', borderRadius: 6, textTransform: 'uppercase', background: 'rgba(131,153,88,0.12)', color: C.lightGreen }}>{rec.difficulty}</span>
          <span style={{ fontSize: 12, color: C.midnight, fontWeight: 600 }}>⏱️ {rec.cookingTime}m</span>
        </div>
      </div>
      <p style={{ color: C.midnight, fontSize: 13, marginBottom: 12, lineHeight: 1.5, fontWeight: 500 }}>{rec.description}</p>

      {/* Missing Ingredients Section */}
      {rec.missingIngredients?.length > 0 && (
        <div style={{ marginBottom: 12, padding: '10px 14px', background: 'rgba(211,150,140,0.1)', borderRadius: 10, border: `1px solid rgba(211,150,140,0.2)` }}>
          <p style={{ fontSize: 12, color: C.rosyBrown, fontWeight: 700, margin: '0 0 6px' }}>⚠️ Missing Matrix Requirements:</p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
            {rec.missingIngredients.map((m, idx) => (
              <span key={idx} style={{ background: '#fff', color: C.rosyBrown, padding: '2px 8px', borderRadius: 6, fontSize: 11, fontWeight: 600, border: `1px solid rgba(211,150,140,0.15)` }}>{m}</span>
            ))}
          </div>
        </div>
      )}

      {/* Steps Section */}
      <details style={{ marginBottom: 12 }}>
        <summary style={{ cursor: 'pointer', fontSize: 13, color: C.midnight, fontWeight: 700, outline: 'none' }}>Show Execution Steps ({rec.steps?.length || 0})</summary>
        <div style={{ marginTop: 10, display: 'flex', flexDirection: 'column', gap: 8 }}>
          {rec.steps?.map((s, j) => (
            <div key={j} style={{ display: 'flex', gap: 10, fontSize: 13, alignItems: 'flex-start' }}>
              <span style={{ width: 18, height: 18, borderRadius: '50%', background: C.lightGreen, color: C.beige, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 10, fontWeight: 700, flexShrink: 0, marginTop: 2 }}>{s.stepNumber}</span>
              <span style={{ color: C.darkGreen, lineHeight: 1.4, fontWeight: 500 }}>{s.instruction}</span>
            </div>
          ))}
        </div>
      </details>

      {/* Tips Section */}
      {rec.tips && (
        <div style={{ padding: '8px 12px', background: 'rgba(16,86,102,0.06)', borderRadius: 8, fontSize: 12, color: C.midnight, fontWeight: 500, borderLeft: `3px solid ${C.midnight}` }}>
          💡 <strong>AI Tip:</strong> {rec.tips}
        </div>
      )}
    </div>
  ))
) : (
  !suggestLoading && (
    <div style={{ ...cardStyle, marginTop: 16, textAlign: 'center', color: C.darkGreen }}>
      Enter your ingredients to see AI-generated recipe suggestions.
    </div>
  )
)}
              </div>

              {/* ── RIGHT PANEL: CHAT INTERACTIVE ASSISTANT ── */}
              <div style={{ display: 'flex', flexDirection: 'column' }}>
                <div style={{ ...cardStyle, padding: 0, display: 'flex', flexDirection: 'column', overflow: 'hidden', background: '#fff' }}>
                  
                  {/* Internal Panel Frame Header */}
                  <div style={{ padding: '16px 20px', borderBottom: '1px solid rgba(10,51,35,0.06)', display: 'flex', alignItems: 'center', gap: 12 }}>
                    <div style={{ width: 36, height: 36, borderRadius: '50%', background: C.darkGreen, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18 }}>🤖</div>
                    <div>
                      <p style={{ fontSize: 15, fontWeight: 800, color: C.darkGreen, margin: 0 }}>SmartChef Dialog Kernel</p>
                      <p style={{ fontSize: 12, color: C.lightGreen, fontWeight: 700, margin: 0 }}>● Active Node</p>
                    </div>
                    {speaking && <span style={{ marginLeft: 'auto', fontSize: 12, color: C.rosyBrown, fontWeight: 700 }}>🔊 Streaming Audio...</span>}
                  </div>

                  {/* Messages Context Feed Map Canvas */}
                  <div style={{ flex: 1, overflowY: 'auto', padding: '20px', display: 'flex', flexDirection: 'column', gap: 14, minHeight: 400, maxHeight: 460 }}>
                    {messages.map((msg, i) => {
                      const isUser = msg.role === 'user';
                      return (
                        <div key={i} style={{ display: 'flex', justifyContent: isUser ? 'flex-end' : 'flex-start' }}>
                          <div style={{
                            maxWidth: '82%',
                            padding: '12px 16px',
                            borderRadius: isUser ? '16px 16px 4px 16px' : '16px 16px 16px 4px',
                            background: isUser ? C.midnight : C.beige,
                            fontSize: 14,
                            lineHeight: 1.5,
                            fontWeight: 500,
                            color: isUser ? C.beige : C.darkGreen,
                            whiteSpace: 'pre-wrap',
                            border: isUser ? 'none' : '1px solid rgba(131,153,88,0.15)',
                            boxShadow: '0 2px 8px rgba(0,0,0,0.01)'
                          }}>
                            {msg.text}
                          </div>
                        </div>
                      );
                    })}
                    
                    {chatLoading && (
                      <div style={{ display: 'flex', gap: 6, padding: '12px 16px', background: C.beige, border: '1px solid rgba(131,153,88,0.15)', borderRadius: '14px 14px 14px 4px', width: 'fit-content' }}>
                        {[0, 1, 2].map(j => (
                          <div key={j} style={{ width: 8, height: 8, borderRadius: '50%', background: C.lightGreen, animation: 'bounce 1.4s infinite', animationDelay: `${j * 0.2}s` }} />
                        ))}
                      </div>
                    )}
                    <div ref={chatEndRef} />
                  </div>

                  {/* Context Preset Quick Prompts Bar */}
                  <div style={{ padding: '10px 16px', display: 'flex', gap: 6, flexWrap: 'wrap', borderTop: '1px solid rgba(10,51,35,0.06)', background: 'rgba(10,51,35,0.01)' }}>
                    {['How do I caramelize onions?', 'Substitute for eggs?', 'Knife skills tips?'].map(q => (
                      <button key={q} type="button" style={{ fontSize: 12, padding: '6px 12px', border: `1px solid rgba(10,51,35,0.15)`, background: '#fff', borderRadius: 20, color: C.darkGreen, fontWeight: 600, cursor: 'pointer' }}
                        onClick={() => { setQuestion(q); }}>
                        {q}
                      </button>
                    ))}
                  </div>

                  {/* Message submission processing layout frame entry box */}
                  <form onSubmit={askAssistant} style={{ padding: '12px 16px', borderTop: '1px solid rgba(10,51,35,0.06)', display: 'flex', gap: 10, alignItems: 'center', background: '#fff' }}>
                    <input
                      style={{ ...inputStyle, flex: 1, marginTop: 0 }}
                      placeholder="Ask anything about cooking mechanics or substitute loops..."
                      value={question}
                      onChange={e => setQuestion(e.target.value)}
                    />
                    {supported && (
                      <button type="button" 
                        onClick={startVoiceQuestion} 
                        disabled={listening}
                        style={{ background: 'transparent', border: `1.5px solid ${listening ? C.lightGreen : 'rgba(10,51,35,0.2)'}`, color: listening ? C.lightGreen : C.midnight, borderRadius: 8, width: 38, height: 38, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', padding: 0 }}
                      >
                        🎙️
                      </button>
                    )}
                    <button type="submit" style={{ background: C.darkGreen, color: C.beige, border: 'none', padding: '10px 20px', borderRadius: 8, fontWeight: 700, fontSize: 13, cursor: (chatLoading || !question.trim()) ? 'not-allowed' : 'pointer' }} disabled={chatLoading || !question.trim()}>Send</button>
                  </form>
                </div>

                <style>{`@keyframes bounce { 0%,80%,100%{transform:scale(0)} 40%{transform:scale(1)} }`}</style>
              </div>

            </div>
          </div>
        </div>

      </div>
    </div>
  );
}