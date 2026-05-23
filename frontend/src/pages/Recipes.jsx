import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import RecipeCard from '../components/RecipeCard';
import RecipeFilter from '../components/RecipeFilter';
import { useRecipeState } from '../context/RecipeProvider';

// 1. Direct Modular Imports for Layout Components
import Navbar from '../components/Navbar';   // Adjust paths if they are in a different folder
import Sidebar from '../components/Sidebar'; // e.g., '../components/layout/Sidebar'

const C = {
  darkGreen:    "#0A3323",
  lightGreen:   "#839958",
  beige:        "#F7F4D5",
  rosyBrown:    "#D3968C",
  midnight:     "#105666",
};

export default function Recipes() {
  const { user, recipes, setRecipes } = useRecipeState();
  const [pagination, setPagination] = useState({ total: 0, pages: 1, page: 1 });
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ page: 1 });

  useEffect(() => {
    const fetchRecipes = async () => {
      setLoading(true);
      try {
        const queryParams = new URLSearchParams(filters).toString();
        const response = await fetch(`/api/recipes/?${queryParams}`);

        if (!response.ok) {
          throw new Error(`Error: ${response.status}`);
        }

        const data = await response.json();
        setRecipes(data.recipes || []);
        setPagination(data.pagination || { total: data.recipes?.length || 0, pages: 1, page: 1 });
      } catch (err) {
        console.error("Failed to fetch recipes:", err);
        setRecipes([]);
      } finally {
        setLoading(false);
      }
    };

    fetchRecipes();
  }, [filters, setRecipes]);

  return (
    <div style={{ background: C.beige, minHeight: '100vh', width: '100%', display: 'flex', flexDirection: 'column', overflow:'hidden'}}>
      
      {/* 2. Render Global Navbar */}
      <Navbar />

      {/* Main Container Core Layout holding Left Sidebar alongside Content Viewport */}
      <div style={{ display: 'flex', flexGrow: 1, width: '100%' }}>
        
        {/* 3. Render Context-Driven Sidebar */}
        <Sidebar />

        {/* 4. Page Content Canvas */}
        <div className="page" style={{ flexGrow: 1, padding: '24px 0', color: C.beige, width: '100%', height:'100vh', overflow:'scroll'}}>
          <div className="container" style={{ maxWidth: '100%', margin: '0 auto', padding: '0 20px' }}>
            
            {/* Header Section */}
            <div className="flex-between" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 28 }}>
              <div>
                <h1 style={{ fontSize: 32, fontWeight: '700', marginBottom: 4, color: C.midnight }}>Recipe Collection</h1>
                <p style={{ color: C.rosyBrown, fontSize: 14 }}>
                  {pagination.total} recipes available
                </p>
              </div>
              {user && (
                <Link to="/recipes/new" style={{
                  textDecoration: 'none',
                  background: C.midnight,
                  color: C.beige,
                  padding: '10px 20px',
                  borderRadius: '8px',
                  fontWeight: '600',
                  fontSize: '14px',
                  transition: 'opacity 0.2s'
                }}
                onMouseEnter={e => e.target.style.opacity = '0.9'}
                onMouseLeave={e => e.target.style.opacity = '1'}
                >
                  + Add Recipe
                </Link>
              )}
            </div>

            {/* Filters Layout */}
            <RecipeFilter filters={filters} onChange={setFilters} />

            {/* Dynamic List Rendering */}
            {loading ? (
              <div style={{ textAlign: 'center', padding: 80 }}>
                <div className="spinner" style={{ width: 48, height: 48, border: `4px solid ${C.darkGreen}`, borderTop: `4px solid ${C.lightGreen}`, borderRadius: '50%', animation: 'spin 1s linear infinite', margin: '0 auto' }} />
              </div>
            ) : recipes.length === 0 ? (
              <div style={{ textAlign: 'center', padding: 80, color: C.rosyBrown, background: C.darkGreen, borderRadius: '16px' }}>
                <div style={{ fontSize: 48, marginBottom: 16 }}>🍽️</div>
                <h3 style={{ marginBottom: 8, color: C.beige }}>No recipes found</h3>
                <p>Try adjusting your filters or search terms</p>
              </div>
            ) : (
              <>
                <div className="grid-4" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '24px' }}>
                  {recipes.map(r => (
                    <RecipeCard key={r._id} recipe={r} onFavoriteChange={() => setFilters({ ...filters })} />
                  ))}
                </div>

                {/* Pagination Buttons */}
                {pagination.pages > 1 && (
                  <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 8, marginTop: 40 }}>
                    <button
                      disabled={filters.page <= 1}
                      onClick={() => setFilters(f => ({ ...f, page: f.page - 1 }))}
                      style={{
                        background: filters.page <= 1 ? '#222' : C.darkGreen,
                        color: filters.page <= 1 ? '#555' : C.beige,
                        border: `1px solid ${C.lightGreen}`,
                        padding: '8px 16px',
                        borderRadius: '6px',
                        cursor: filters.page <= 1 ? 'not-allowed' : 'pointer'
                      }}
                    >
                      ← Prev
                    </button>
                    
                    {Array.from({ length: Math.min(pagination.pages, 7) }, (_, i) => i + 1).map(p => (
                      <button 
                        key={p}
                        onClick={() => setFilters(f => ({ ...f, page: p }))}
                        style={{
                          background: filters.page === p ? C.midnight : 'transparent',
                          color: C.beige,
                          border: `1px solid ${filters.page === p ? C.midnight : C.lightGreen}`,
                          padding: '8px 14px',
                          borderRadius: '6px',
                          cursor: 'pointer',
                          fontWeight: filters.page === p ? '700' : '400'
                        }}
                      >
                        {p}
                      </button>
                    ))}
                    
                    <button
                      disabled={filters.page >= pagination.pages}
                      onClick={() => setFilters(f => ({ ...f, page: f.page + 1 }))}
                      style={{
                        background: filters.page >= pagination.pages ? '#222' : C.darkGreen,
                        color: filters.page >= pagination.pages ? '#555' : C.beige,
                        border: `1px solid ${C.lightGreen}`,
                        padding: '8px 16px',
                        borderRadius: '6px',
                        cursor: filters.page >= pagination.pages ? 'not-allowed' : 'pointer'
                      }}
                    >
                      Next →
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}










// import React, { useState, useEffect } from 'react';
// import { Link } from 'react-router-dom';
// import RecipeCard from '../components/RecipeCard';
// import RecipeFilter from '../components/RecipeFilter';
// import { useRecipeState } from '../context/RecipeProvider';

// const C = {
//   darkGreen:    "#0A3323",
//   lightGreen:   "#839958",
//   beige:        "#F7F4D5",
//   rosyBrown:    "#D3968C",
//   midnight:     "#105666",
// };

// export default function Recipes() {
//   const { user, recipes, setRecipes } = useRecipeState();
//   const [pagination, setPagination] = useState({ total: 0, pages: 1, page: 1 });
//   const [loading, setLoading] = useState(true);
//   const [filters, setFilters] = useState({ page: 1 });

//   useEffect(() => {
//     const fetchRecipes = async () => {
//       setLoading(true);
//       try {
//         const queryParams = new URLSearchParams(filters).toString();
//         const response = await fetch(`/api/recipes/?${queryParams}`);

//         if (!response.ok) {
//           throw new Error(`Error: ${response.status}`);
//         }

//         const data = await response.json();
//         setRecipes(data.recipes || []);
//         setPagination(data.pagination || { total: data.recipes?.length || 0, pages: 1, page: 1 });
//       } catch (err) {
//         console.error("Failed to fetch recipes:", err);
//         setRecipes([]);
//       } finally {
//         setLoading(false);
//       }
//     };

//     fetchRecipes();
//   }, [filters, setRecipes]);

//   return (
//     <div className="page" style={{ background: C.beige, minHeight: '100vh', padding: '24px 0', color: C.beige, width:'100%' }}>
//       <div className="container" style={{ maxWidth: '100%', margin: '0 auto', padding: '0 20px' }}>
        
//         {/* Header Section */}
//         <div className="flex-between" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 28 }}>
//           <div>
//             <h1 style={{ fontSize: 32, fontWeight: '700', marginBottom: 4, color: C.midnight }}>Recipe Collection</h1>
//             <p style={{ color: C.rosyBrown, fontSize: 14 }}>
//               {pagination.total} recipes available
//             </p>
//           </div>
//           {user && (
//             <Link to="/recipes/new" style={{
//               textDecoration: 'none',
//               background: C.midnight,
//               color: C.beige,
//               padding: '10px 20px',
//               borderRadius: '8px',
//               fontWeight: '600',
//               fontSize: '14px',
//               transition: 'opacity 0.2s'
//             }}
//             onMouseEnter={e => e.target.style.opacity = '0.9'}
//             onMouseLeave={e => e.target.style.opacity = '1'}
//             >
//               + Add Recipe
//             </Link>
//           )}
//         </div>

//         {/* Filters Layout */}
//         <RecipeFilter filters={filters} onChange={setFilters} />

//         {/* Dynamic List Rendering */}
//         {loading ? (
//           <div style={{ textAlign: 'center', padding: 80 }}>
//             <div className="spinner" style={{ width: 48, height: 48, border: `4px solid ${C.darkGreen}`, borderTop: `4px solid ${C.lightGreen}`, borderRadius: '50%', animation: 'spin 1s linear infinite', margin: '0 auto' }} />
//           </div>
//         ) : recipes.length === 0 ? (
//           <div style={{ textAlign: 'center', padding: 80, color: C.rosyBrown, background: C.darkGreen, borderRadius: '16px' }}>
//             <div style={{ fontSize: 48, marginBottom: 16 }}>🍽️</div>
//             <h3 style={{ marginBottom: 8, color: C.beige }}>No recipes found</h3>
//             <p>Try adjusting your filters or search terms</p>
//           </div>
//         ) : (
//           <>
//             <div className="grid-4" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '24px' }}>
//               {recipes.map(r => (
//                 <RecipeCard key={r._id} recipe={r} onFavoriteChange={() => setFilters({ ...filters })} />
//               ))}
//             </div>

//             {/* Pagination Buttons */}
//             {pagination.pages > 1 && (
//               <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 8, marginTop: 40 }}>
//                 <button
//                   disabled={filters.page <= 1}
//                   onClick={() => setFilters(f => ({ ...f, page: f.page - 1 }))}
//                   style={{
//                     background: filters.page <= 1 ? '#222' : C.darkGreen,
//                     color: filters.page <= 1 ? '#555' : C.beige,
//                     border: `1px solid ${C.lightGreen}`,
//                     padding: '8px 16px',
//                     borderRadius: '6px',
//                     cursor: filters.page <= 1 ? 'not-allowed' : 'pointer'
//                   }}
//                 >
//                   ← Prev
//                 </button>
                
//                 {Array.from({ length: Math.min(pagination.pages, 7) }, (_, i) => i + 1).map(p => (
//                   <button 
//                     key={p}
//                     onClick={() => setFilters(f => ({ ...f, page: p }))}
//                     style={{
//                       background: filters.page === p ? C.midnight : 'transparent',
//                       color: C.beige,
//                       border: `1px solid ${filters.page === p ? C.midnight : C.lightGreen}`,
//                       padding: '8px 14px',
//                       borderRadius: '6px',
//                       cursor: 'pointer',
//                       fontWeight: filters.page === p ? '700' : '400'
//                     }}
//                   >
//                     {p}
//                   </button>
//                 ))}
                
//                 <button
//                   disabled={filters.page >= pagination.pages}
//                   onClick={() => setFilters(f => ({ ...f, page: f.page + 1 }))}
//                   style={{
//                     background: filters.page >= pagination.pages ? '#222' : C.darkGreen,
//                     color: filters.page >= pagination.pages ? '#555' : C.beige,
//                     border: `1px solid ${C.lightGreen}`,
//                     padding: '8px 16px',
//                     borderRadius: '6px',
//                     cursor: filters.page >= pagination.pages ? 'not-allowed' : 'pointer'
//                   }}
//                 >
//                   Next →
//                 </button>
//               </div>
//             )}
//           </>
//         )}
//       </div>
//     </div>
//   );
// }