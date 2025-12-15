import { useParams, useNavigate } from "react-router-dom";
import useSWR from "swr";
import axios from "axios";
import { useContext } from "react";
import { AuthContext } from "../context/AuthContext";

const fetcher = url => axios.get(url).then(res => res.data);

export default function RecipeView() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { token } = useContext(AuthContext);

  const { data, error, isLoading } = useSWR(
    `http://localhost:4000/api/recipes/${id}`,fetcher
  );

  if (isLoading) return <p>Loading recipe...</p>;
  if (error) return <p>Error loading recipe.</p>;

  async function handleDelete() {
    if (!token) {
      alert("Login first");
      return;
    }

    if (!window.confirm("Delete this recipe?")) return;

    await axios.delete(`http://localhost:4000/api/recipes/${id}`, {

      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    alert("Recipe deleted");
    navigate("/recipes");
  }

  return (
    <div className="max-w-3xl mx-auto p-6 bg-white rounded-xl shadow">
      <h2 className="text-3xl font-bold mb-4">{data.title}</h2>

      <p className="mb-4">{data.description}</p>

      {data.imageUrl && (
        <img
          src={data.imageUrl}
          alt={data.title}
          className="w-full h-64 object-cover rounded mb-6"
        />
      )}

      <h3 className="font-semibold">Ingredients</h3>
      <ul className="list-disc pl-6 mb-4">
        {data.ingredients?.map((ing, i) => (
          <li key={i}>
            {ing.qty} {ing.unit} {ing.name}
          </li>
        ))}
      </ul>

{data.nutrition && (
  <div className="mt-8 bg-green-50 border border-green-200 rounded-xl p-6">
    <h3 className="text-xl font-semibold text-green-800 mb-4">
      Nutrition Information (Estimated)
    </h3>

    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
      <div>
        <p className="text-sm text-gray-600">Calories</p>
        <p className="text-lg font-bold">
          {data.nutrition.calories || "—"}
        </p>
      </div>

      <div>
        <p className="text-sm text-gray-600">Protein</p>
        <p className="text-lg font-bold">
          {data.nutrition.totalNutrients?.PROCNT?.quantity
            ? `${Math.round(data.nutrition.totalNutrients.PROCNT.quantity)} g`
            : "—"}
        </p>
      </div>

      <div>
        <p className="text-sm text-gray-600">Carbs</p>
        <p className="text-lg font-bold">
          {data.nutrition.totalNutrients?.CHOCDF?.quantity
            ? `${Math.round(data.nutrition.totalNutrients.CHOCDF.quantity)} g`
            : "—"}
        </p>
      </div>

      <div>
        <p className="text-sm text-gray-600">Fat</p>
        <p className="text-lg font-bold">
          {data.nutrition.totalNutrients?.FAT?.quantity
            ? `${Math.round(data.nutrition.totalNutrients.FAT.quantity)} g`
            : "—"}
        </p>
      </div>
    </div>
  </div>
)}


      <button
        onClick={handleDelete}
        className="bg-red-500 text-white px-4 py-2 rounded hover:bg-red-600"
      >
        Delete Recipe
      </button>
    </div>
  );
}
