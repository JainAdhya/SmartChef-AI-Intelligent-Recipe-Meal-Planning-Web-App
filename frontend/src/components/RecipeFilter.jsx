import React from 'react';

const C = {
  darkGreen:    "#0A3323",
  lightGreen:   "#839958",
  beige:        "#F7F4D5",
  rosyBrown:    "#D3968C",
  midnight:     "#105666",
};

export default function RecipeFilter({ filters, onChange }) {
  const set = (key, val) => onChange({ ...filters, [key]: val, page: 1 });

  // Extracted styles to keep elements uniform
  const labelStyle = {
    display: 'block',
    fontSize: '12px',
    fontWeight: '600',
    color: C.rosyBrown,
    marginBottom: '6px',
    textTransform: 'uppercase',
    letterSpacing: '0.5px'
  };

  const selectElementStyle = {
    width: '100%',
    background: '#121212',
    border: `1px solid ${C.lightGreen}`,
    borderRadius: '8px',
    padding: '10px 12px',
    color: C.beige,
    fontSize: '14px',
    outline: 'none',
    boxSizing: 'border-box'
  };

  return (
    <div style={{
      background: C.darkGreen, 
      border: `1px solid ${C.lightGreen}`,
      borderRadius: 16, 
      padding: '20px',
      display: 'flex', 
      gap: 16, 
      flexWrap: 'wrap', 
      alignItems: 'flex-end',
      marginBottom: 32,
      boxShadow: '0 4px 20px rgba(0,0,0,0.2)'
    }}>
      {/* Search */}
      <div style={{ flex: '1 1 220px', minWidth: 200 }}>
        <label style={labelStyle}>Search Recipes</label>
        <input
          style={selectElementStyle}
          placeholder="🔍 Pizza, Dal, Pasta..."
          value={filters.search || ''}
          onChange={e => set('search', e.target.value)}
        />
      </div>

      {/* Category */}
      <div style={{ flex: '1 1 160px' }}>
        <label style={labelStyle}>Category</label>
        <select style={selectElementStyle} value={filters['dietary.categories'] || ''} onChange={e => set('dietary.categories', e.target.value)}>
          <option value="">All</option>
          <option value="vegetarian">Vegetarian</option>
          <option value="vegan">Vegan</option>
          <option value="jain">Jain</option>
          <option value="non-vegetarian">Non-Veg</option>
        </select>
      </div>

      {/* Difficulty */}
      <div style={{ flex: '1 1 140px' }}>
        <label style={labelStyle}>Difficulty</label>
        <select style={selectElementStyle} value={filters.difficulty || ''} onChange={e => set('difficulty', e.target.value)}>
          <option value="">Any Level</option>
          <option value="easy">Easy</option>
          <option value="medium">Medium</option>
          <option value="hard">Hard</option>
        </select>
      </div>

      {/* Max Time */}
      <div style={{ flex: '1 1 160px' }}>
        <label style={labelStyle}>Max Cook Time</label>
        <select style={selectElementStyle} value={filters.maxTime || ''} onChange={e => set('maxTime', e.target.value)}>
          <option value="">Any Time</option>
          <option value="15">Under 15 min</option>
          <option value="30">Under 30 min</option>
          <option value="60">Under 1 hour</option>
          <option value="120">Under 2 hours</option>
        </select>
      </div>

      {/* Sort */}
      <div style={{ flex: '1 1 160px' }}>
        <label style={labelStyle}>Sort By</label>
        <select style={selectElementStyle} value={filters.sort || '-createdAt'} onChange={e => set('sort', e.target.value)}>
          <option value="-createdAt">Newest First</option>
          <option value="-rating.average">Top Rated</option>
          <option value="-views">Most Viewed</option>
          <option value="cookingTime">Quickest</option>
        </select>
      </div>

      {/* Clear Filters Button */}
      <button
        onClick={() => onChange({ page: 1 })}
        style={{ 
          alignSelf: 'flex-end',
          background: 'transparent',
          border: 'none',
          color: C.rosyBrown,
          fontSize: '14px',
          fontWeight: '600',
          cursor: 'pointer',
          padding: '10px 12px',
          transition: 'color 0.2s'
        }}
        onMouseEnter={e => e.target.style.color = C.beige}
        onMouseLeave={e => e.target.style.color = C.rosyBrown}
      >
        Clear Filters
      </button>
    </div>
  );
}