import React, { useState, useEffect } from 'react';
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

const CATEGORY_ICONS = { produce: '🥦', dairy: '🥛', protein: '🥩', pantry: '🧂', fruits: '🍎', spices: '🌶️', other: '📦' };

export default function GroceryList() {
  const toast = useToast();
  const { user } = useRecipeState();

  const [lists, setLists]       = useState([]);
  const [active, setActive]     = useState(null);
  const [loading, setLoading]   = useState(true);
  const [newItem, setNewItem]   = useState({ name: '', quantity: 1, unit: '', category: 'other' });
  const [showAdd, setShowAdd]   = useState(false);

  // Helper to extract JWT token from local session context safely
  const getAuthHeaders = () => {
    const userInfo = JSON.parse(localStorage.getItem('userInfo'));
    const token = userInfo?.token || userInfo?.user?.token;
    return {
      'Content-Type': 'application/json',
      ...(token && { 'Authorization': `Bearer ${token}` }),
    };
  };

  useEffect(() => { 
    loadLists(); 
  }, []);

  const loadLists = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/grocery', { headers: getAuthHeaders() });
      if (!res.ok) throw new Error();
      const data = await res.json();
      
      const fetchedLists = data.groceryLists || [];
      setLists(fetchedLists);
      if (fetchedLists.length && !active) {
        setActive(fetchedLists[0]);
      }
    } catch { 
      toast.error('Failed to load grocery lists'); 
    } finally { 
      setLoading(false); 
    }
  };

  const toggleItem = async (listId, itemId) => {
    try {
      const res = await fetch(`/api/grocery/${listId}/toggle/${itemId}`, {
        method: 'PATCH',
        headers: getAuthHeaders()
      });
      if (!res.ok) throw new Error();
      const data = await res.json();

      setActive(data.groceryList);
      setLists(ls => ls.map(l => l._id === listId ? data.groceryList : l));
    } catch { 
      toast.error('Failed to update item state'); 
    }
  };

  const addItem = async () => {
    if (!active || !newItem.name.trim()) return;
    try {
      const updatedItems = [...active.items, { ...newItem, isChecked: false }];
      
      const res = await fetch(`/api/grocery/${active._id}`, {
        method: 'PUT',
        headers: getAuthHeaders(),
        body: JSON.stringify({ items: updatedItems })
      });
      if (!res.ok) throw new Error();
      const data = await res.json();

      setActive(data.groceryList);
      setLists(ls => ls.map(l => l._id === active._id ? data.groceryList : l));
      setNewItem({ name: '', quantity: 1, unit: '', category: 'other' });
      setShowAdd(false);
      toast.success('Item added successfully');
    } catch { 
      toast.error('Failed to add ingredient item'); 
    }
  };

  const createNewList = async () => {
    const title = prompt('Enter a title name for your new grocery list:');
    if (!title || !title.trim()) return;
    try {
      const res = await fetch('/api/grocery', {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({ title: title.trim(), items: [] })
      });
      if (!res.ok) throw new Error();
      const data = await res.json();

      setLists(ls => [data.groceryList, ...ls]);
      setActive(data.groceryList);
      toast.success('Shopping list cataloged!');
    } catch { 
      toast.error('Failed to compile new list structure'); 
    }
  };

  const deleteList = async (id) => {
    if (!window.confirm('Are you sure you want to delete this grocery list?')) return;
    try {
      const res = await fetch(`/api/grocery/${id}`, {
        method: 'DELETE',
        headers: getAuthHeaders()
      });
      if (!res.ok) throw new Error();

      const remaining = lists.filter(l => l._id !== id);
      setLists(remaining);
      setActive(remaining[0] || null);
      toast.success('List removed from storage');
    } catch { 
      toast.error('Failed to delete target collection'); 
    }
  };

  const groupedItems = active?.items?.reduce((acc, item) => {
    const cat = item.category || 'other';
    if (!acc[cat]) acc[cat] = [];
    acc[cat].push(item);
    return acc;
  }, {}) || {};

  const checkedCount = active?.items?.filter(i => i.isChecked).length || 0;
  const totalCount = active?.items?.length || 0;
  const progress = totalCount ? (checkedCount / totalCount) * 100 : 0;

  // Global Input and Selection Node Styling Schemas
  const inputStyle = {
    width: "100%", padding: "10px 14px", borderRadius: 8, border: `1.5px solid rgba(10, 51, 35, 0.15)`,
    background: "#fff", fontSize: 13, color: C.darkGreen, outline: "none", boxSizing: "border-box"
  };

  return (
    <div style={{ background: C.beige, minHeight: '100vh', width: '100%', display: 'flex', flexDirection: 'column' }}>
      
      <Navbar />

      <div style={{ display: 'flex', flexGrow: 1, width: '100%' }}>
        
        <Sidebar />

        <div className="page" style={{ flexGrow: 1, padding: '40px 0', fontFamily: 'system-ui, sans-serif' }}>
          <div className="container" style={{ maxWidth: 1140, margin: '0 auto', padding: '0 24px' }}>
            
            {/* Header section panel */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 32, flexWrap: 'wrap', gap: 16 }}>
              <div>
                <h1 style={{ fontSize: 32, fontWeight: 800, color: C.darkGreen, margin: 0, letterSpacing: '-0.02em' }}>🛒 Grocery Lists</h1>
                <p style={{ color: C.midnight, fontSize: 15, marginTop: 4, fontWeight: 500 }}>Smart shopping lists auto-generated from your programmatic meal plans.</p>
              </div>
              <button 
                style={{ background: C.darkGreen, color: C.beige, border: 'none', padding: '12px 24px', borderRadius: 10, fontWeight: 700, fontSize: 14, cursor: 'pointer', boxShadow: '0 4px 14px rgba(10,51,35,0.15)' }} 
                onClick={createNewList}
              >
                + Create New List
              </button>
            </div>

            {loading ? (
              <div style={{ textAlign: 'center', padding: 100 }}>
                <div className="spinner" style={{ width: 44, height: 44, border: `3px solid rgba(10,51,35,0.1)`, borderTopColor: C.darkGreen, borderRadius: '50%', animation: 'spin 1s linear infinite', margin: '0 auto' }} />
              </div>
            ) : lists.length === 0 ? (
              /* Zero State Empty Module Fallback Wrapper */
              <div style={{ textAlign: 'center', padding: '80px 40px', color: C.midnight, background: '#fff', borderRadius: '24px', border: `1px solid rgba(10, 51, 35, 0.05)`, boxShadow: '0 8px 30px rgba(10, 51, 35, 0.015)' }}>
                <div style={{ fontSize: 52, marginBottom: 18 }}>🛒</div>
                <h3 style={{ marginBottom: 8, fontSize: 20, fontWeight: 800, color: C.darkGreen }}>Your inventory ledger is clear</h3>
                <p style={{ marginBottom: 24, fontWeight: 500, color: C.midnight }}>Generate shopping requirements explicitly inside meal planner vectors or construct standalone boards.</p>
                <button style={{ background: C.darkGreen, color: C.beige, border: 'none', padding: '14px 32px', borderRadius: '12px', fontWeight: 700, fontSize: 14, cursor: 'pointer' }} onClick={createNewList}>+ Initialize List</button>
              </div>
            ) : (
              /* Core Multi-Column Navigation Workspace */
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr)) 3fr', gap: 28, alignItems: 'start' }}>
                
                {/* LEFT SIDEBAR: LIST PICKER INDEX ROWS */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  {lists.map(list => {
                    const isActive = active?._id === list._id;
                    return (
                      <div key={list._id}
                        onClick={() => setActive(list)}
                        style={{
                          padding: '16px', borderRadius: 14, cursor: 'pointer',
                          background: isActive ? '#fff' : 'rgba(10,51,35,0.03)',
                          border: `1.5px solid ${isActive ? C.lightGreen : 'transparent'}`,
                          boxShadow: isActive ? '0 8px 24px rgba(10,51,35,0.04)' : 'none',
                          transition: 'all 0.2s ease',
                        }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <span style={{ fontSize: 15, fontWeight: 700, color: C.darkGreen }}>{list.title}</span>
                          <button onClick={e => { e.stopPropagation(); deleteList(list._id); }}
                            style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: 14, color: C.rosyBrown, fontWeight: 700, padding: '2px 6px' }}>✕</button>
                        </div>
                        <div style={{ fontSize: 12, color: C.midnight, marginTop: 6, fontWeight: 500 }}>
                          {list.items?.filter(i => i.isChecked).length || 0} / {list.items?.length || 0} items checked
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* RIGHT AREA: PRESENTATION FRAME OF CHOSEN LIST METRICS */}
                {active && (
                  <div style={{ background: '#fff', padding: '32px', borderRadius: '24px', border: '1px solid rgba(10,51,35,0.05)', boxShadow: '0 10px 30px rgba(10,51,35,0.015)' }}>
                    
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16, flexWrap: 'wrap', gap: 12 }}>
                      <h2 style={{ fontSize: 24, fontWeight: 800, color: C.darkGreen, margin: 0 }}>{active.title}</h2>
                      <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
                        <span style={{ fontSize: 13, color: C.midnight, fontWeight: 600, background: C.beige, padding: '4px 10px', borderRadius: 6 }}>{checkedCount}/{totalCount} completed</span>
                        <button style={{ background: 'transparent', color: C.midnight, border: `1.5px solid rgba(16,86,102,0.2)`, padding: '8px 16px', borderRadius: 8, fontSize: 13, fontWeight: 700, cursor: 'pointer' }} onClick={() => setShowAdd(s => !s)}>
                          {showAdd ? 'Cancel Form' : '＋ Add Item'}
                        </button>
                      </div>
                    </div>

                    {/* Proportional Linear Loading Progress Tracking Node */}
                    <div style={{ height: 6, background: 'rgba(10,51,35,0.05)', borderRadius: 3, marginBottom: 24, overflow: 'hidden' }}>
                      <div style={{ height: '100%', width: `${progress}%`, background: progress === 100 ? C.lightGreen : C.midnight, borderRadius: 3, transition: 'width 0.4s ease' }} />
                    </div>

                    {/* Inline conditional expansion: item submission inputs */}
                    {showAdd && (
                      <div style={{ padding: '20px', background: C.beige, borderRadius: 14, marginBottom: 24, border: '1px solid rgba(10,51,35,0.05)' }}>
                        <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr 1.5fr auto', gap: 10, alignItems: 'center' }}>
                          <input style={inputStyle} placeholder="Item description" value={newItem.name} onChange={e => setNewItem(n => ({ ...n, name: e.target.value }))} />
                          <input style={inputStyle} type="number" min={0} placeholder="Qty" value={newItem.quantity} onChange={e => setNewItem(n => ({ ...n, quantity: Number(e.target.value) }))} />
                          <input style={inputStyle} placeholder="Unit (g, pcs)" value={newItem.unit} onChange={e => setNewItem(n => ({ ...n, unit: e.target.value }))} />
                          <select style={inputStyle} value={newItem.category} onChange={e => setNewItem(n => ({ ...n, category: e.target.value }))}>
                            {Object.keys(CATEGORY_ICONS).map(c => <option key={c} value={c}>{c.toUpperCase()}</option>)}
                          </select>
                          <button style={{ background: C.darkGreen, color: C.beige, border: 'none', padding: '10px 16px', borderRadius: 8, fontWeight: 700, fontSize: 13, cursor: 'pointer' }} onClick={addItem}>Add</button>
                        </div>
                      </div>
                    )}

                    {/* Grouped categorical mapping arrays display */}
                    {Object.entries(groupedItems).map(([category, items]) => (
                      <div key={category} style={{ marginBottom: 24 }}>
                        <h3 style={{ fontSize: 12, color: C.lightGreen, textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 12, display: 'flex', alignItems: 'center', gap: 6, fontWeight: 800 }}>
                          <span style={{ fontSize: 16 }}>{CATEGORY_ICONS[category] || '📦'}</span> {category}
                        </h3>
                        
                        <div style={{ display: 'flex', flexType: 'column', flexDirection: 'column', gap: 8 }}>
                          {items.map(item => (
                            <div key={item._id}
                              onClick={() => toggleItem(active._id, item._id)}
                              style={{
                                display: 'flex', alignItems: 'center', gap: 14,
                                padding: '12px 16px', background: item.isChecked ? 'transparent' : 'rgba(10,51,35,0.01)',
                                border: `1px solid ${item.isChecked ? 'rgba(10,51,35,0.05)' : 'rgba(10,51,35,0.03)'}`, 
                                borderRadius: 10, cursor: 'pointer',
                                opacity: item.isChecked ? 0.5 : 1,
                                transition: 'all 0.15s ease',
                              }}>
                              <div style={{
                                width: 20, height: 20, borderRadius: 6,
                                border: `2px solid ${item.isChecked ? C.lightGreen : 'rgba(10,51,35,0.2)'}`,
                                background: item.isChecked ? C.lightGreen : 'transparent',
                                display: 'flex', alignItems: 'center', justifyContent: 'center',
                                flexShrink: 0, transition: 'all 0.15s ease',
                              }}>
                                {item.isChecked && <span style={{ color: '#fff', fontSize: 11, fontWeight: 900 }}>✓</span>}
                              </div>
                              <span style={{ flex: 1, fontSize: 14, fontWeight: 600, color: C.darkGreen, textDecoration: item.isChecked ? 'line-through' : 'none' }}>
                                {item.name}
                              </span>
                              <span style={{ fontSize: 13, color: C.midnight, fontWeight: 700 }}>
                                {item.quantity} {item.unit}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}

                    {totalCount === 0 && (
                      <div style={{ textAlign: 'center', padding: '30px 0', color: C.midnight, fontWeight: 500 }}>
                        <p>This grocery ledger contains no items. Initialize some ingredients above!</p>
                      </div>
                    )}

                    {progress === 100 && totalCount > 0 && (
                      <div style={{ marginTop: 24, padding: '14px', background: 'rgba(131,153,88,0.12)', border: `1px solid ${C.lightGreen}`, borderRadius: 12, textAlign: 'center', color: C.lightGreen, fontWeight: 700, fontSize: 14 }}>
                        🎉 All items checked! Your kitchen matrix is ready for formulation.
                      </div>
                    )}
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