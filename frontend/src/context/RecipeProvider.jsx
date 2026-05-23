import React, { createContext, useContext, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

// 1. Create the distinct Recipe Context instance
export const RecipeContext = createContext();

const RecipeProvider = ({ children }) => {
  // --- Core State Configurations ---
  const [selectedRecipe, setSelectedRecipe] = useState(null);
  const [notification, setNotification] = useState([]);
  const [allUsers, setAllUsers] = useState([]);
  const [recipes, setRecipes] = useState([]);
  const [GroceryList, setGroceryList] = useState([]);
  const [mealPlan, setMealPlan] = useState([]);
  const [featured, setFeatured] = useState([]);
  
  // Initialize user state safely from local storage snapshot
  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("userInfo")) || null;
    } catch (error) {
      console.error("Failed parsing initial userInfo from localStorage:", error);
      return null;
    }
  });

  const navigate = useNavigate();

  // --- Auth Route Protection Guard Sync ---
//   useEffect(() => {
//     const userInfo = JSON.parse(localStorage.getItem("userInfo"));
//     setUser(userInfo);

//     // If no user object exists, boot them back out to the splash login window
//     if (!userInfo) {
//       navigate("/");
//     }
//   }, [navigate]);

  return (
    <RecipeContext.Provider
      value={{
        selectedRecipe,
        setSelectedRecipe,
        user,
        setUser,
        notification,
        setNotification,
        allUsers,
        setAllUsers,
        recipes,
        setRecipes,
        GroceryList,
        setGroceryList,
        mealPlan,
        setMealPlan,
        featured,
        setFeatured,
      }}
    >
      {children}
    </RecipeContext.Provider>
  );
};

// 2. Custom Named Hook for quick data queries inside pages
export const useRecipeState = () => {
  const context = useContext(RecipeContext);
  if (!context) {
    throw new Error("useRecipeState must be nested directly within a <RecipeProvider> wrapper.");
  }
  return context;
};

export default RecipeProvider;