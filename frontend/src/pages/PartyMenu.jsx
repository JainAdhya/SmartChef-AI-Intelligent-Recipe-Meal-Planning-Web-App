import React, { useState } from 'react';
import { useRecipeState } from '../context/RecipeProvider';
import { useToast } from '../context/ToastContext';
import jsPDF from 'jspdf';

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

export default function PartyMenu() {
  const toast = useToast();
  const { user } = useRecipeState();
  
  const [form, setForm] = useState({ guests: 10, dietary: 'all', occasion: 'birthday party', budget: 'medium' });
  const [menu, setMenu]   = useState(null);
  const [loading, setLoading] = useState(false);

  // Helper to extract JWT token parameters from localStorage cache structures
  const getAuthHeaders = () => {
    const userInfo = JSON.parse(localStorage.getItem('userInfo'));
    const token = userInfo?.token || userInfo?.user?.token;
    return {
      'Content-Type': 'application/json',
      ...(token && { 'Authorization': `Bearer ${token}` }),
    };
  };

  const generateMenu = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/ai/party-menu', {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify(form)
      });

      if (!res.ok) throw new Error();
      const data = await res.json();
      setMenu(data);
      toast.success('Gourmet event menu compiled! 🎉');
    } catch { 
      toast.error('AI party planning node is currently unavailable.'); 
    } finally { 
      setLoading(false); 
    }
  };

  const exportPDF = () => {
    if (!menu) return;
    const doc = new jsPDF();

    doc.setFontSize(22);
    doc.setTextColor(10, 51, 35); // C.darkGreen
    doc.text('🎉 ' + (menu.title || 'Event Menu Layout'), 20, 25);

    doc.setFontSize(11);
    doc.setTextColor(16, 86, 102); // C.midnight
    doc.text(`Occasion: ${menu.occasion || form.occasion} | Serves: ${menu.serves || form.guests} | Est. time: ${menu.totalEstimatedTime || 0} min`, 20, 35);

    let y = 48;
    menu.sections?.forEach(section => {
      if (y > 250) { doc.addPage(); y = 20; }
      doc.setFontSize(14);
      doc.setTextColor(10, 51, 35);
      doc.text(section.name || 'Courses', 20, y);
      y += 8;
      
      section.items?.forEach(item => {
        if (y > 260) { doc.addPage(); y = 20; }
        doc.setFontSize(11);
        doc.setTextColor(50, 50, 50);
        doc.text(`• ${item.name} — ${item.description || ''}`, 25, y);
        y += 6;
        
        doc.setFontSize(10);
        doc.setTextColor(131, 153, 88); // C.lightGreen
        doc.text(`  Prep Time: ${item.prepTime || 0} mins | Target Servings: ${item.servings || menu.serves}`, 28, y);
        y += 8;
      });
      y += 4;
    });

    if (menu.shoppingTips?.length) {
      if (y > 240) { doc.addPage(); y = 20; }
      doc.setFontSize(13);
      doc.setTextColor(16, 86, 102);
      doc.text('🛒 Smart Operational Shopping Tips:', 20, y);
      y += 8;
      menu.shoppingTips.forEach(tip => {
        if (y > 270) { doc.addPage(); y = 20; }
        doc.setFontSize(10);
        doc.setTextColor(80, 80, 80);
        doc.text(`• ${tip}`, 25, y);
        y += 6;
      });
    }

    doc.save('party-menu-matrix.pdf');
    toast.success('Party menu PDF exported successfully!');
  };

  const printMenu = () => window.print();

  // Unified Functional Input Stylesheets Mapping Constants
  const cardStyle = {
    background: '#fff', padding: '28px', borderRadius: '20px',
    border: '1px solid rgba(10,51,35,0.05)', boxShadow: '0 8px 30px rgba(10,51,35,0.015)'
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
          <div className="container" style={{ maxWidth: 940, margin: '0 auto', padding: '0 24px' }}>
            
            {/* Context Header Identity Section */}
            <div style={{ marginBottom: 32 }}>
              <h1 style={{ fontSize: 32, fontWeight: 800, color: C.darkGreen, margin: 0, letterSpacing: '-0.02em' }}>🎉 Party Menu Generator</h1>
              <p style={{ color: C.midnight, fontSize: 15, marginTop: 4, fontWeight: 500 }}>Deploy conversational AI models to map multi-course event requirements.</p>
            </div>

            {/* Input Configuration Control Parameters Board */}
            <div style={cardStyle}>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 16, marginBottom: 20 }}>
                <div>
                  <label style={labelStyle}>Guest Density</label>
                  <input style={inputStyle} type="number" min={1} max={500} value={form.guests} onChange={e => setForm(f => ({ ...f, guests: Number(e.target.value) }))} />
                </div>
                <div>
                  <label style={labelStyle}>Dietary Restriction</label>
                  <select style={inputStyle} value={form.dietary} onChange={e => setForm(f => ({ ...f, dietary: e.target.value }))}>
                    <option value="all">All Profiles</option>
                    <option value="vegetarian">Vegetarian</option>
                    <option value="vegan">Vegan</option>
                    <option value="jain">Jain</option>
                  </select>
                </div>
                <div>
                  <label style={labelStyle}>Occasion Identifier</label>
                  <input style={inputStyle} placeholder="Birthday party, wedding brunch..." value={form.occasion} onChange={e => setForm(f => ({ ...f, occasion: e.target.value }))} />
                </div>
                <div>
                  <label style={labelStyle}>Budget Allocation</label>
                  <select style={inputStyle} value={form.budget} onChange={e => setForm(f => ({ ...f, budget: e.target.value }))}>
                    <option value="low">Budget-Friendly</option>
                    <option value="medium">Medium Balance</option>
                    <option value="high">Premium / Gourmet</option>
                  </select>
                </div>
              </div>
              
              <button style={{ background: C.darkGreen, color: C.beige, border: 'none', padding: '14px 28px', borderRadius: 10, fontWeight: 700, fontSize: 14, cursor: loading ? 'not-allowed' : 'pointer', width: '100%', boxShadow: '0 4px 14px rgba(10,51,35,0.15)' }} onClick={generateMenu} disabled={loading}>
                {loading ? 'Synthesizing event layout matrices...' : '✨ Generate Party Menu with AI'}
              </button>
            </div>

            {/* Primary Render Container for Response Outputs */}
            {menu && (
              <div id="party-menu-print" style={{ marginTop: 32 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 24, flexWrap: 'wrap', gap: 16 }}>
                  <div>
                    <h2 style={{ fontSize: 26, fontWeight: 800, color: C.darkGreen, margin: '0 0 6px', letterSpacing: '-0.01em' }}>{menu.title}</h2>
                    <div style={{ display: 'flex', gap: 16, color: C.midnight, fontSize: 14, fontWeight: 600 }}>
                      <span>👥 Serves {menu.serves || form.guests}</span>
                      <span>⏱️ ~{menu.totalEstimatedTime || 0} min prep</span>
                      <span style={{ textTransform: 'capitalize' }}>🎉 {menu.occasion || form.occasion}</span>
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: 10 }} className="no-print-actions">
                    <button style={{ background: 'transparent', color: C.midnight, border: `1.5px solid rgba(16,86,102,0.2)`, padding: '8px 18px', borderRadius: 10, fontWeight: 700, fontSize: 13, cursor: 'pointer' }} onClick={printMenu}>🖨️ Print Menu</button>
                    <button style={{ background: C.darkGreen, color: C.beige, border: 'none', padding: '10px 20px', borderRadius: 10, fontWeight: 700, fontSize: 13, cursor: 'pointer', boxShadow: '0 4px 12px rgba(10,51,35,0.1)' }} onClick={exportPDF}>📄 Export PDF</button>
                  </div>
                </div>

                {/* Event execution timeline guide panel block */}
                {menu.timeline && (
                  <div style={{ padding: '16px 20px', background: 'rgba(16,86,102,0.06)', borderLeft: `4px solid ${C.midnight}`, borderRadius: '0 12px 12px 0', marginBottom: 28, fontSize: 14, lineHeight: 1.6, color: C.darkGreen, fontWeight: 500 }}>
                    <strong style={{ color: C.midnight, display: 'block', marginBottom: 2 }}>📋 Preparation Timeline Milestone Sequences:</strong> {menu.timeline}
                  </div>
                )}

                {/* Course Sections Loop Layout Grid columns parsing */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: 28 }}>
                  {menu.sections?.map((section, si) => (
                    <div key={si}>
                      <h3 style={{ fontSize: 18, fontWeight: 800, color: C.darkGreen, marginBottom: 14, display: 'flex', alignItems: 'center', gap: 8 }}>
                        <span style={{ color: C.lightGreen }}>◆</span> {section.name}
                      </h3>
                      
                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 16 }}>
                        {section.items?.map((item, ii) => (
                          <div key={ii} style={{ background: '#fff', padding: '20px', borderRadius: '14px', border: '1px solid rgba(10,51,35,0.04)', boxShadow: '0 4px 14px rgba(0,0,0,0.005)' }}>
                            <h4 style={{ fontSize: 15, fontWeight: 700, color: C.darkGreen, margin: '0 0 6px' }}>{item.name}</h4>
                            <p style={{ fontSize: 13, color: C.midnight, marginBottom: 12, lineHeight: 1.5, fontWeight: 500 }}>{item.description}</p>
                            <div style={{ display: 'flex', gap: 14, fontSize: 11, color: C.lightGreen, fontWeight: 700, textTransform: 'uppercase', tracking: '0.3px' }}>
                              <span>⏱️ {item.prepTime || 0}m prep</span>
                              <span>👥 {item.servings || menu.serves} servings</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>

                {/* Shopping Tips Checklist Component container layout */}
                {menu.shoppingTips?.length > 0 && (
                  <div style={{ marginTop: 36, padding: '24px', background: '#fff', border: '1px solid rgba(10,51,35,0.05)', borderRadius: 16, boxShadow: '0 4px 20px rgba(0,0,0,0.01)' }}>
                    <h3 style={{ fontSize: 16, fontWeight: 800, color: C.darkGreen, marginBottom: 14 }}>🛒 Logistics & Shopping Strategies</h3>
                    <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 10, padding: 0, margin: 0 }}>
                      {menu.shoppingTips.map((tip, i) => (
                        <li key={i} style={{ display: 'flex', gap: 10, fontSize: 14, color: C.darkGreen, fontWeight: 500, alignItems: 'flex-start' }}>
                          <span style={{ color: C.lightGreen, fontWeight: 800 }}>→</span>
                          <span>{tip}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            )}
            
          </div>
        </div>

      </div>

      <style>{`
        @media print { 
          .no-print-actions, nav, aside { display: none !important; } 
          body { background: #fff !important; }
        }
      `}</style>
    </div>
  );
}