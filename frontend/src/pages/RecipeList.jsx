import { motion } from "framer-motion";
import useSWR from "swr";
import axios from "axios";
import { Link } from "react-router-dom";

const fetcher = (url) => axios.get(url).then(res => res.data);

export default function RecipeList() {
  const { data, error, isLoading } = useSWR("http://localhost:4000/api/recipes", fetcher);


  if (isLoading) return <p className="text-center mt-10">Loading...</p>;
  if (error) return <p className="text-center mt-10">Error loading recipes.</p>;

  return (
    <div className="max-w-6xl mx-auto px-6 py-10">
      <h2 className="text-3xl font-bold text-gray-800 mb-8">All Recipes</h2>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {data.map(recipe => (
          <motion.div
            key={recipe.id}
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            whileHover={{ scale: 1.05 }}
            transition={{ duration: 0.3 }}
            className="bg-white rounded-xl shadow hover:shadow-lg transition p-6"
            >

            <h3 className="text-xl font-semibold text-gray-800 mb-3">
              {recipe.title}
            </h3>

            <Link
              to={`/recipes/${recipe.id}`}
              className="text-orange-600 font-medium hover:underline"
            >
              View Recipe →
            </Link>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
