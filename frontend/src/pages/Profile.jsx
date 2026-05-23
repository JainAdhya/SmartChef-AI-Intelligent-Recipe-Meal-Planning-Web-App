import React, { useState } from 'react';
import { useRecipeState } from '../context/RecipeProvider';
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

const DIET_OPTIONS = ['vegetarian', 'vegan', 'jain', 'non-vegetarian', 'eggetarian', 'pescatarian', 'flexitarian'];

export default function Profile() {
  const { user, setUser } = useRecipeState();
  const toast = useToast();

  // Populate structural configuration maps from normalized schema locations
  const [form, setForm] = useState({
    name:       user?.name || '',
    categories: user?.dietary?.categories || [],
    allergies:  user?.dietary?.allergies?.join(', ') || '',
    lifestyle:  user?.dietary?.lifestyle || [],
    religious:  user?.dietary?.religious || [],
    avatar:     user?.avatar || '',
  });

  const [pwForm, setPwForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [saving, setSaving]   = useState(false);
  const [pwSaving, setPwSaving] = useState(false);
  const [tab, setTab]         = useState('profile');

  // Manual token generation reader mapping interceptor
  const getAuthHeaders = () => {
    const userInfo = JSON.parse(localStorage.getItem('userInfo'));
    const token = userInfo?.token || userInfo?.user?.token;
    return {
      'Content-Type': 'application/json',
      ...(token && { 'Authorization': `Bearer ${token}` }),
    };
  };

  const toggleDietCategory = (category) => {
    const isSelected = form.categories.includes(category);
    const updated = isSelected
      ? form.categories.filter(x => x !== category)
      : [...form.categories, category];
    setForm(f => ({ ...f, categories: updated }));
  };

  const saveProfile = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const response = await fetch('/api/auth/profile', {
        method: 'PUT',
        headers: getAuthHeaders(),
        body: JSON.stringify({
          name: form.name,
          avatar: form.avatar,
          dietary: {
            categories: form.categories,
            allergies: form.allergies.split(',').map(s => s.trim().toLowerCase()).filter(Boolean),
            lifestyle: form.lifestyle,
            religious: form.religious,
          }
        }),
      });

      if (!response.ok) throw new Error();
      const data = await response.json();

      // Mirror localstorage state cache values alongside unified provider mapping tracking instances
      const localSession = JSON.parse(localStorage.getItem('userInfo')) || {};
      const updatedUser = { ...localSession, ...data.user, token: localSession.token };
      
      localStorage.setItem('userInfo', JSON.stringify(updatedUser));
      setUser(updatedUser);
      toast.success('Profile updated successfully!');
    } catch (err) {
      toast.error('Failed to update profile parameters.');
    } finally {
      setSaving(false);
    }
  };

  const changePassword = async (e) => {
    e.preventDefault();
    if (pwForm.newPassword !== pwForm.confirmPassword) {
      toast.error('Passwords do not match'); 
      return;
    }
    setPwSaving(true);
    try {
      const response = await fetch('/api/auth/change-password', {
        method: 'PUT',
        headers: getAuthHeaders(),
        body: JSON.stringify({
          currentPassword: pwForm.currentPassword,
          newPassword: pwForm.newPassword,
        }),
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Failed to alter signature keys.');

      toast.success('Password updated successfully!');
      setPwForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (err) {
      toast.error(err.message || 'Failed to update system access keys.');
    } finally {
      setPwSaving(false);
    }
  };

  const TabBtn = ({ id, label }) => (
    <button 
      type="button"
      onClick={() => setTab(id)} 
      style={{
        padding: '10px 24px', 
        borderRadius: '10px', 
        fontSize: '14px', 
        fontWeight: '700',
        background: tab === id ? C.darkGreen : 'transparent',
        color: tab === id ? C.beige : C.midnight,
        border: `1.5px solid ${tab === id ? C.darkGreen : 'transparent'}`,
        cursor: 'pointer', 
        transition: 'all 0.2s ease',
      }}
    >
      {label}
    </button>
  );

  const inputStyle = {
    width: "100%",
    padding: "12px 14px",
    borderRadius: 10,
    border: `1.5px solid rgba(10, 51, 35, 0.15)`,
    background: "#fff",
    fontSize: 14,
    color: C.darkGreen,
    outline: "none",
    boxSizing: "border-box",
    fontFamily: "inherit",
    marginTop: 6,
  };

  const labelStyle = {
    display: "block",
    fontSize: 11,
    fontWeight: 700,
    letterSpacing: "0.08em",
    textTransform: "uppercase",
    color: C.darkGreen,
  };

  const cardStyle = {
    background: '#fff', 
    padding: '32px', 
    borderRadius: '20px',
    border: `1px solid rgba(10, 51, 35, 0.05)`,
    boxShadow: '0 8px 30px rgba(10, 51, 35, 0.015)'
  };

  return (
    <div style={{ background: C.beige, minHeight: '100vh', width: '100%', display: 'flex', flexDirection: 'column' }}>
      
      <Navbar />

      <div style={{ display: 'flex', flexGrow: 1, width: '100%' }}>
        
        <Sidebar />

        <div className="page" style={{ flexGrow: 1, padding: '40px 0', fontFamily: 'system-ui, sans-serif' }}>
          <div className="container" style={{ maxWidth: 680, margin: '0 auto', padding: '0 24px' }}>
            
            {/* Header Identity Bar Summary viewport */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 24, marginBottom: 36 }}>
              <div style={{
                width: 76, height: 76, borderRadius: '50%',
                background: C.darkGreen, display: 'flex', alignItems: 'center',
                justifyContent: 'center', fontSize: 28, fontWeight: 800, color: C.beige,
                flexShrink: 0, boxShadow: '0 4px 12px rgba(10,51,35,0.15)'
              }}>
                {user?.name?.charAt(0).toUpperCase() || 'C'}
              </div>
              <div>
                <h1 style={{ fontSize: 28, fontWeight: 800, color: C.darkGreen, margin: 0, letterSpacing: '-0.02em' }}>{user?.name}</h1>
                <p style={{ color: C.midnight, fontSize: 14, fontWeight: 500, margin: '4px 0 0' }}>{user?.email}</p>
                {user?.createdAt && (
                  <p style={{ color: C.lightGreen, fontSize: 12, fontWeight: 600, margin: '6px 0 0' }}>
                    Kitchen active since {new Date(user.createdAt).toLocaleDateString()}
                  </p>
                )}
              </div>
            </div>

            {/* Navigation Tabs Control Row Link elements */}
            <div style={{ display: 'flex', gap: 8, marginBottom: 32, background: 'rgba(10,51,35,0.04)', padding: '6px', borderRadius: 12, width: 'fit-content' }}>
              <TabBtn id="profile"  label="👤 Profile Preferences" />
              <TabBtn id="security" label="🔒 Account Security" />
            </div>

            {/* Profile configuration tab form map viewport */}
            {tab === 'profile' && (
              <form onSubmit={saveProfile} style={cardStyle}>
                <div style={{ marginBottom: 20 }}>
                  <label style={labelStyle}>Full Display Name</label>
                  <input style={inputStyle} value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} required />
                </div>

                <div style={{ marginBottom: 20 }}>
                  <label style={labelStyle}>Registered Email Address</label>
                  <input style={{ ...inputStyle, background: 'rgba(10,51,35,0.03)', color: C.midnight, cursor: 'not-allowed' }} value={user?.email || ''} disabled />
                  <p style={{ fontSize: 11, color: C.lightGreen, fontWeight: 600, marginTop: 6, margin: '6px 0 0' }}>Core credentials identity mapping cannot be changed manually.</p>
                </div>

                <div style={{ marginBottom: 20 }}>
                  <label style={labelStyle}>Dietary Type Classification</label>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 10 }}>
                    {DIET_OPTIONS.map(d => {
                      const active = form.categories.includes(d);
                      return (
                        <button key={d} type="button" onClick={() => toggleDietCategory(d)} style={{
                          padding: '6px 16px', borderRadius: 20, fontSize: 13, cursor: 'pointer', fontWeight: 600,
                          border: '1.5px solid',
                          borderColor: active ? C.lightGreen : 'rgba(10, 51, 35, 0.15)',
                          background: active ? C.lightGreen : 'transparent',
                          color: active ? '#fff' : C.darkGreen,
                          transition: 'all 0.15s ease',
                        }}>{d}</button>
                      );
                    })}
                  </div>
                </div>

                <div style={{ marginBottom: 28 }}>
                  <label style={labelStyle}>Known Allergies (Comma Separated)</label>
                  <input style={inputStyle} placeholder="e.g. gluten-free, dairy-free, nut-free"
                    value={form.allergies} onChange={e => setForm(f => ({ ...f, allergies: e.target.value }))} />
                </div>

                <button type="submit" style={{
                  background: C.darkGreen, color: C.beige, border: 'none', padding: '14px 28px',
                  borderRadius: 12, fontWeight: 700, fontSize: 14, cursor: saving ? 'not-allowed' : 'pointer',
                  width: '100%', boxShadow: '0 4px 14px rgba(10,51,35,0.2)', opacity: saving ? 0.8 : 1
                }} disabled={saving}>
                  {saving ? 'Saving changes...' : '✓ Save Profile Configuration'}
                </button>
              </form>
            )}

            {/* Cryptographic password assignment form elements panels block wrapper */}
            {tab === 'security' && (
              <form onSubmit={changePassword} style={cardStyle}>
                <h3 style={{ fontSize: 18, fontWeight: 800, color: C.darkGreen, margin: '0 0 20px', letterSpacing: '-0.01em' }}>Update Account Password</h3>

                <div style={{ marginBottom: 18 }}>
                  <label style={labelStyle}>Current System Password</label>
                  <input style={inputStyle} type="password" placeholder="Enter active validation keys" required
                    value={pwForm.currentPassword} onChange={e => setPwForm(f => ({ ...f, currentPassword: e.target.value }))} />
                </div>
                <div style={{ marginBottom: 18 }}>
                  <label style={labelStyle}>New Password Vector String</label>
                  <input style={inputStyle} type="password" placeholder="Minimum 6 characters required" required
                    value={pwForm.newPassword} onChange={e => setPwForm(f => ({ ...f, newPassword: e.target.value }))} />
                </div>
                <div style={{ marginBottom: 28 }}>
                  <label style={labelStyle}>Confirm New Account Key</label>
                  <input style={inputStyle} type="password" placeholder="Re-enter verification parameter map" required
                    value={pwForm.confirmPassword} onChange={e => setPwForm(f => ({ ...f, confirmPassword: e.target.value }))} />
                </div>

                <button type="submit" style={{
                  background: C.midnight, color: C.beige, border: 'none', padding: '14px 28px',
                  borderRadius: 12, fontWeight: 700, fontSize: 14, cursor: pwSaving ? 'not-allowed' : 'pointer',
                  width: '100%', boxShadow: '0 4px 14px rgba(16,86,102,0.2)', opacity: pwSaving ? 0.8 : 1
                }} disabled={pwSaving}>
                  {pwSaving ? 'Processing key update...' : '🔒 Commit Cryptographic Password Update'}
                </button>
              </form>
            )}
          </div>
        </div>

      </div>
    </div>
  );
}