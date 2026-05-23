import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useRecipeState } from '../context/RecipeProvider';

import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend, LineChart, Line, CartesianGrid,
} from 'recharts';
import Navbar from '../components/Navbar';   // Adjust paths if they are in a different folder
import Sidebar from '../components/Sidebar'; // e.g., '../components/layout/Sidebar'


const C = {
  darkGreen:   "#0A3323",
  lightGreen:  "#839958",
  beige:       "#F7F4D5",
  rosyBrown:   "#D3968C",
  midnight:    "#105666",
};

// Array of theme-specific matching tones for graph segments
const CHART_COLORS = [C.midnight, C.lightGreen, C.rosyBrown, C.darkGreen, '#bfa15f'];

export default function Dashboard() {
  const { user } = useRecipeState();
  const [stats, setStats] = useState({ myRecipes: 0, favorites: 0, mealPlans: 0, groceryLists: 0 });
  const [myRecipes, setMyRecipes] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Read the active parsed storage token to populate authorization headers
    const userInfo = JSON.parse(localStorage.getItem('userInfo'));
    const token = userInfo?.token || userInfo?.user?.token;

    const requestHeaders = {
      'Content-Type': 'application/json',
      ...(token && { 'Authorization': `Bearer ${token}` })
    };

    // Parallel fetch orchestration substituting the legacy API file hooks
    Promise.all([
      fetch('/api/recipes/my-recipes', { headers: requestHeaders }).then(res => res.ok ? res.json() : { recipes: [] }),
      fetch('/api/recipes/favorites', { headers: requestHeaders }).then(res => res.ok ? res.json() : { favorites: [] }),
      fetch('/api/mealplans', { headers: requestHeaders }).then(res => res.ok ? res.json() : { mealPlans: [] }),
      fetch('/api/grocery', { headers: requestHeaders }).then(res => res.ok ? res.json() : { groceryLists: [] })
    ])
    .then(([recData, favData, plansData, groceryData]) => {
      const recipesList = recData.recipes || [];
      setMyRecipes(recipesList);
      setStats({
        myRecipes: recipesList.length,
        favorites: favData.favorites?.length || 0,
        mealPlans: plansData.mealPlans?.length || 0,
        groceryLists: groceryData.groceryLists?.length || 0,
      });
    })
    .catch((err) => console.error("Error loading dashboard aggregation metrics:", err))
    .finally(() => setLoading(false));
  }, []);

  // Compute operational data matrices from loaded state array sets
  const categoryData = myRecipes.reduce((acc, r) => {
    const c = r.dietary.categories || 'Other';
    const found = acc.find(a => a.name === c);
    if (found) found.value++;
    else acc.push({ name: c, value: 1 });
    return acc;
  }, []);

  const difficultyData = myRecipes.reduce((acc, r) => {
    const d = r.difficulty || 'medium';
    const found = acc.find(a => a.name === d);
    if (found) found.count++;
    else acc.push({ name: d, count: 1 });
    return acc;
  }, []);

  const cookTimeData = myRecipes.slice(0, 8).map(r => ({
    name: r.title.length > 12 ? r.title.slice(0, 12) + '…' : r.title,
    minutes: r.cookingTime || 0,
  }));

  const nutritionData = myRecipes.slice(0, 5).map(r => ({
    name: r.title.length > 10 ? r.title.slice(0, 10) + '…' : r.title,
    calories: r.nutrition?.calories || 0,
    protein:  r.nutrition?.protein  || 0,
    carbs:    r.nutrition?.carbs    || 0,
  }));

  // Reusable Component Blocks tailored with inline style variables
  const StatCard = ({ icon, label, value, to, accentBg }) => (
    <Link to={to} style={{ textDecoration: 'none' }}>
      <div style={{ 
        padding: '24px', 
        background: '#fff', 
        borderRadius: '16px',
        display: 'flex', 
        alignItems: 'center', 
        gap: 16,
        border: `1px solid rgba(10, 51, 35, 0.06)`,
        boxShadow: '0 4px 20px rgba(10, 51, 35, 0.02)'
      }}>
        <div style={{ 
          width: 52, 
          height: 52, 
          borderRadius: 14, 
          background: accentBg, 
          display: 'flex', 
          alignItems: 'center', 
          justifyContent: 'center', 
          fontSize: 22 
        }}>{icon}</div>
        <div>
          <div style={{ fontSize: 28, fontWeight: '800', color: C.darkGreen, lineHeight: 1.1 }}>{value}</div>
          <div style={{ fontSize: 13, color: C.midnight, marginTop: 4, fontWeight: 500 }}>{label}</div>
        </div>
      </div>
    </Link>
  );

  const ChartCard = ({ title, children }) => (
    <div style={{ 
      background: '#fff', 
      padding: '24px', 
      borderRadius: '20px',
      border: `1px solid rgba(10, 51, 35, 0.05)`,
      boxShadow: '0 10px 30px rgba(10, 51, 35, 0.015)'
    }}>
      <h3 style={{ fontSize: 15, fontWeight: 700, color: C.darkGreen, marginBottom: 20, letterSpacing: '-0.01em' }}>{title}</h3>
      {children}
    </div>
  );

  const ActionButton = ({ to, text, isPrimary }) => (
    <Link to={to} style={{
      textDecoration: 'none',
      background: isPrimary ? C.darkGreen : 'transparent',
      color: isPrimary ? C.beige : C.darkGreen,
      border: `1.5px solid ${C.darkGreen}`,
      padding: '12px 24px',
      borderRadius: '10px',
      fontWeight: '700',
      fontSize: '14px',
      transition: 'all 0.2s ease',
    }}
    onMouseEnter={e => {
      e.target.style.background = isPrimary ? C.midnight : 'rgba(10, 51, 35, 0.04)';
      e.target.style.borderColor = isPrimary ? C.midnight : C.darkGreen;
    }}
    onMouseLeave={e => {
      e.target.style.background = isPrimary ? C.darkGreen : 'transparent';
      e.target.style.borderColor = C.darkGreen;
    }}
    >
      {text}
    </Link>
  );

  return (
    <div style={{ background: C.beige, minHeight: '100vh', width: '100%', display: 'flex', flexDirection: 'column', overflow:'hidden'}}>
          
          {/* 2. Render Global Navbar */}
          <Navbar />
    
          {/* Main Container Core Layout holding Left Sidebar alongside Content Viewport */}
          <div style={{ display: 'flex', flexGrow: 1, width: '100%' }}>
            
            {/* 3. Render Context-Driven Sidebar */}
            <Sidebar />
    <div className="page" style={{ background: C.beige, minHeight: '100vh', width: '100%', padding: '40px 0', fontFamily: 'system-ui, sans-serif',overflow:'scroll' }}>
      <div className="container" style={{ maxWidth: 1200, margin: '0 auto', padding: '0 30px' }}>
        
        {/* Welcome Block Section Header */}
        <div style={{ marginBottom: 36 }}>
          <h1 style={{ fontSize: 32, fontWeight: '800', color: C.darkGreen, marginBottom: 6, letterSpacing: '-0.02em' }}>
            Welcome back, {user?.name ? user.name.split(' ')[0] : 'Chef'}! 👋
          </h1>
          <p style={{ color: C.midnight, fontSize: 15, fontWeight: 500 }}>Here is your personal SmartChef computational metrics overview.</p>
        </div>

        {loading ? (
          <div style={{ textAlign: 'center', padding: 100 }}>
            <div className="spinner" style={{ width: 44, height: 44, border: `3px solid rgba(10,51,35,0.1)`, borderTop: `3px solid ${C.darkGreen}`, borderRadius: '50%', animation: 'spin 1s linear infinite', margin: '0 auto' }} />
          </div>
        ) : (
          <>
            {/* Functional Numerical Metric Grid Row Layout */}
            <div className="grid-4" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: '20px', marginBottom: 36 }}>
              <StatCard icon="🍽️" label="My Recipes"   value={stats.myRecipes}    to="/recipes"       accentBg="rgba(16, 86, 102, 0.1)" />
              <StatCard icon="❤️" label="Favorites"    value={stats.favorites}    to="/favorites"    accentBg="rgba(211, 150, 140, 0.15)" />
              <StatCard icon="📅" label="Meal Plans"    value={stats.mealPlans}    to="/meal-planner"  accentBg="rgba(131, 153, 88, 0.15)" />
              <StatCard icon="🛒" label="Grocery Lists" value={stats.groceryLists} to="/grocery"       accentBg="rgba(191, 161, 95, 0.12)" />
            </div>

            {/* Application Quick Access Navigation Bar Row */}
            <div style={{ display: 'flex', gap: 12, marginBottom: 44, flexWrap: 'wrap' }}>
              <ActionButton to="/recipes/new" text="➕ New Recipe" isPrimary={true} />
              <ActionButton to="/ai-chef" text="🤖 Ask AI Chef" isPrimary={false} />
              <ActionButton to="/meal-planner" text="📅 Plan Meals" isPrimary={false} />
              <ActionButton to="/party-menu" text="🎉 Party Menu" isPrimary={false} />
            </div>

            {/* Recharts Analytics Rendering Panels */}
            {myRecipes.length > 0 ? (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(480px, 1fr))', gap: 24, marginBottom: 24 }}>
                
                {/* Structural Profile Composition Chart */}
                <ChartCard title="🥧 Recipes by Category">
                  <ResponsiveContainer width="100%" height={220}>
                    <PieChart>
                      <Pie data={categoryData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={80} label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}>
                        {categoryData.map((_, i) => <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />)}
                      </Pie>
                      <Tooltip contentStyle={{ background: C.darkGreen, border: 'none', borderRadius: 10, color: C.beige }} itemStyle={{ color: C.beige }} />
                    </PieChart>
                  </ResponsiveContainer>
                </ChartCard>

                {/* Difficulty Category Bar Progression Metric */}
                <ChartCard title="📊 Recipes by Difficulty">
                  <ResponsiveContainer width="100%" height={220}>
                    <BarChart data={difficultyData} margin={{ top: 5, right: 10, left: -20, bottom: 5 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(10,51,35,0.06)" />
                      <XAxis dataKey="name" tick={{ fill: C.midnight, fontSize: 12, fontWeight: 500 }} />
                      <YAxis tick={{ fill: C.midnight, fontSize: 12 }} />
                      <Tooltip contentStyle={{ background: C.darkGreen, border: 'none', borderRadius: 10, color: C.beige }} itemStyle={{ color: C.beige }} />
                      <Bar dataKey="count" fill={C.lightGreen} radius={[6, 6, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </ChartCard>
              </div>
            ) : null}

            {cookTimeData.length > 1 && (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(480px, 1fr))', gap: 24, marginBottom: 44 }}>
                
                {/* Cooking Duration Metric Delta Stack Chart */}
                <ChartCard title="⏱️ Cooking Time Comparison (min)">
                  <ResponsiveContainer width="100%" height={220}>
                    <BarChart data={cookTimeData} margin={{ top: 5, right: 10, left: -20, bottom: 5 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(10,51,35,0.06)" />
                      <XAxis dataKey="name" tick={{ fill: C.midnight, fontSize: 11, fontWeight: 500 }} />
                      <YAxis tick={{ fill: C.midnight, fontSize: 12 }} />
                      <Tooltip contentStyle={{ background: C.darkGreen, border: 'none', borderRadius: 10, color: C.beige }} itemStyle={{ color: C.beige }} />
                      <Bar dataKey="minutes" fill={C.midnight} radius={[6, 6, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </ChartCard>

                {/* Nutritional Micro-Density Vector Plot Lines */}
                {nutritionData.some(d => d.calories > 0) && (
                  <ChartCard title="🥗 Nutrition Comparison Feed">
                    <ResponsiveContainer width="100%" height={220}>
                      <LineChart data={nutritionData} margin={{ top: 5, right: 10, left: -20, bottom: 5 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="rgba(10,51,35,0.06)" />
                        <XAxis dataKey="name" tick={{ fill: C.midnight, fontSize: 11, fontWeight: 500 }} />
                        <YAxis tick={{ fill: C.midnight, fontSize: 12 }} />
                        <Tooltip contentStyle={{ background: C.darkGreen, border: 'none', borderRadius: 10, color: C.beige }} itemStyle={{ color: C.beige }} />
                        <Legend wrapperStyle={{ fontSize: 12, fontWeight: 600, pt: 10 }} />
                        <Line type="monotone" dataKey="calories" stroke={C.rosyBrown} strokeWidth={2.5} dot={{ r: 4 }} />
                        <Line type="monotone" dataKey="protein"  stroke={C.lightGreen} strokeWidth={2.5} dot={{ r: 4 }} />
                        <Line type="monotone" dataKey="carbs"    stroke="#bfa15f" strokeWidth={2.5} dot={{ r: 4 }} />
                      </LineChart>
                    </ResponsiveContainer>
                  </ChartCard>
                )}
              </div>
            )}

            {/* Recents Listing Rows Panel View */}
            {myRecipes.length > 0 && (
              <div style={{ background: '#fff', padding: '30px 24px', borderRadius: '24px', border: `1px solid rgba(10, 51, 35, 0.05)` }}>
                <h2 style={{ fontSize: 20, fontWeight: 800, color: C.darkGreen, marginBottom: 20, letterSpacing: '-0.01em' }}>My Recent Masterpieces</h2>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                  {myRecipes.slice(0, 5).map(r => (
                    <Link key={r._id} to={`/recipes/${r._id}`} style={{ textDecoration: 'none' }}>
                      <div style={{
                        display: 'flex', alignItems: 'center', gap: 14,
                        padding: '16px 20px', background: C.beige,
                        border: '1px solid transparent', borderRadius: 14,
                        transition: 'all 0.2s ease',
                      }}
                      onMouseEnter={e => {
                        e.currentTarget.style.borderColor = C.lightGreen;
                        e.currentTarget.style.background = '#fff';
                      }}
                      onMouseLeave={e => {
                        e.currentTarget.style.borderColor = 'transparent';
                        e.currentTarget.style.background = C.beige;
                      }}>
                        <span style={{ fontSize: 24 }}>🍽️</span>
                        <div style={{ flex: 1 }}>
                          <div style={{ fontWeight: 700, fontSize: 15, color: C.darkGreen }}>{r.title}</div>
                          <div style={{ fontSize: 12, color: C.midnight, fontWeight: 500, marginTop: 2 }}>⏱️ {r.cookingTime}m · {r.category}</div>
                        </div>
                        <span style={{
                          fontSize: 11, fontWeight: 700, padding: '4px 12px', borderRadius: '6px', textTransform: 'uppercase',
                          background: r.difficulty === 'easy' ? 'rgba(131,153,88,0.15)' : r.difficulty === 'hard' ? 'rgba(211,150,140,0.15)' : 'rgba(16,86,102,0.15)',
                          color: r.difficulty === 'easy' ? C.lightGreen : r.difficulty === 'hard' ? C.rosyBrown : C.midnight
                        }}>{r.difficulty}</span>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            )}

            {/* Zero State Fallback Block Wrapper */}
            {myRecipes.length === 0 && (
              <div style={{ textAlign: 'center', padding: '80px 40px', color: C.midnight, background: '#fff', borderRadius: '24px', border: `1px solid rgba(10, 51, 35, 0.05)` }}>
                <div style={{ fontSize: 52, marginBottom: 18 }}>🍽️</div>
                <h3 style={{ marginBottom: 8, fontSize: 20, fontWeight: 800, color: C.darkGreen }}>Your canvas is clear</h3>
                <p style={{ marginBottom: 24, fontWeight: 500, color: C.midnight }}>Start logging your personalized gourmet catalog to spin up calculations.</p>
                <Link to="/recipes/new" style={{ 
                  display: 'inline-block', background: C.darkGreen, color: C.beige, 
                  fontWeight: 700, padding: '14px 32px', borderRadius: '12px', 
                  textDecoration: 'none', fontSize: 14, boxShadow: '0 4px 14px rgba(10,51,35,0.2)' 
                }}>
                  Create Your First Recipe
                </Link>
              </div>
            )}
          </>
        )}
      </div>

      <style>{`
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
      `}</style>
    </div>
    </div>
      </div>
  );
}