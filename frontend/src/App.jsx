import "./App.css";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import HomePage from "./pages/Homepage";
import LoginPage from "./pages/LoginPage";
import Recipes from "./pages/Recipes";
import RecipeDetail from "./pages/RecipeDetail";
import Profile from "./pages/Profile";
import Dashboard from "./pages/Dashboard";
import CreateRecipe from "./pages/CreateRecipe"
import Favorites from "./pages/Favorites"
// import CookingMode from "./pages/CookingMode"
import MealPlanner from "./pages/MealPlanner"
import PartyMenu from "./pages/PartyMenu"
import GroceryList from "./pages/GroceryList"
import AIChef from "./pages/AIChef"



function App() {
  return (
    <div className="App min-h-screen flex bg-black text-white">
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/register" element={<LoginPage />}/>
        <Route path="/recipes" element={<Recipes />} />
        <Route path="/recipes/:id" element={<RecipeDetail />} /> 

          
         <Route path="/dashboard" element={<Dashboard /> }/>
        <Route path="/recipes/new" element={ <CreateRecipe />}/>
        <Route path="/recipes/:id/edit" element={<CreateRecipe />}/>
        <Route path="/favorites" element={<Favorites />}/>

        {/* <Route path="/recipes/:id/cook" element={<CookingMode /> } /> */}
      
        <Route path="/meal-planner" element={<MealPlanner />} />
        <Route path="/grocery" element={<GroceryList />} />
        <Route path="/ai-chef" element={<AIChef />}/>
        <Route path="/party-menu" element={<PartyMenu /> } /> 

        <Route path="/profile" element={<Profile />}/>  

        {/* <Route path="/ai-chef" element={<AIChef />}/> */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </div>
  );
}

export default App;
