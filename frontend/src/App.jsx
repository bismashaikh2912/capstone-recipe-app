import { Routes, Route, Link } from "react-router-dom";
import Home from "./pages/Home";
import RecipeList from "./pages/RecipeList";
import AddRecipe from "./pages/AddRecipe";
import RecipeView from "./pages/RecipeView";
import NotFound from "./pages/NotFound";
import { GoogleOAuthProvider } from '@react-oauth/google';

export default function App() {
  const googleClientId = import.meta.env.VITE_GOOGLE_CLIENT_ID;
  console.log(googleClientId)
  return (
    <GoogleOAuthProvider clientId={googleClientId}>
    <div className="min-h-screen bg-orange-50">
  {/* NAVBAR */}
  <nav className="bg-white shadow-sm px-8 py-4 flex justify-between items-center">
    <h1 className="text-2xl font-bold text-orange-600">🍳 Recipe App</h1>
    <div className="space-x-6">
      <Link className="text-gray-700 hover:text-orange-600 font-medium" to="/">Home</Link>
      <Link className="text-gray-700 hover:text-orange-600 font-medium" to="/recipes">Recipes</Link>
      <Link className="text-gray-700 hover:text-orange-600 font-medium" to="/add">Add Recipe</Link>
    </div>
  </nav>

  {/* PAGE CONTENT */}
  <Routes>
    <Route path="/" element={<Home />} />
    <Route path="/recipes" element={<RecipeList />} />
    <Route path="/recipes/:id" element={<RecipeView />} />
    <Route path="/add" element={<AddRecipe />} />
    <Route path="*" element={<NotFound />} />
  </Routes>
</div>

    </GoogleOAuthProvider>
  );
}
