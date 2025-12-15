import axios from "axios";
import { useReducer, useContext } from "react";
import { AuthContext } from "../context/AuthContext";

const initialState = {
  title: "",
  description: "",
  ingredients: [{ name: "", qty: "", unit: "" }],
  instructions: "",
  tags: [],
  image: null
};

function reducer(state, action) {
  switch (action.type) {
    case "SET": return { ...state, [action.key]: action.value };
    case "SET_ING": {
      const ingredients = state.ingredients.map((ing, i) => (i === action.index ? { ...ing, [action.key]: action.value } : ing));
      return { ...state, ingredients };
    }
    case "ADD_ING": return { ...state, ingredients: [...state.ingredients, { name: "", qty: "", unit: "" }] };
    case "REMOVE_ING": return { ...state, ingredients: state.ingredients.filter((_, i) => i !== action.index) };
    case "SET_IMAGE": return { ...state, image: action.file };
    case "RESET": return initialState;
    default: return state;
  }
}

export default function AddRecipe() {
  const [state, dispatch] = useReducer(reducer, initialState);
  const { token } = useContext(AuthContext);

  async function handleSubmit(e) {
    e.preventDefault();
    if (!token) { alert("Login first"); return; }

    const form = new FormData();
    form.append("title", state.title);
    form.append("description", state.description);
    form.append("ingredients", JSON.stringify(state.ingredients));
    form.append("instructions", state.instructions);
    form.append("tags", JSON.stringify(state.tags));
    if (state.image) form.append("image", state.image);

    await axios.post("http://localhost:4000/api/recipes", form, {

      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "multipart/form-data"
      }
    });

    alert("Recipe added!");
    dispatch({ type: "RESET" });
  }

 return (
  <div className="max-w-3xl mx-auto px-6 py-10">
    <h2 className="text-3xl font-bold text-gray-800 mb-6">Add New Recipe</h2>

    <form onSubmit={handleSubmit} className="bg-white p-8 rounded-xl shadow space-y-5">
      <input
        className="w-full border rounded-lg px-4 py-2"
        placeholder="Recipe Title"
        value={state.title}
        onChange={e => dispatch({ type: "SET", key: "title", value: e.target.value })}
      />

      <textarea
        className="w-full border rounded-lg px-4 py-2"
        placeholder="Description"
        rows={3}
        value={state.description}
        onChange={e => dispatch({ type: "SET", key: "description", value: e.target.value })}
      />

      <textarea
        className="w-full border rounded-lg px-4 py-2"
        placeholder="Instructions"
        rows={4}
        value={state.instructions}
        onChange={e => dispatch({ type: "SET", key: "instructions", value: e.target.value })}
      />

      <div>
        <h4 className="font-semibold mb-2">Ingredients</h4>
        {state.ingredients.map((ing, i) => (
          <div key={i} className="flex gap-2 mb-2">
            <input className="border px-2 py-1 rounded w-1/2" placeholder="Name"
              value={ing.name}
              onChange={e => dispatch({ type: "SET_ING", index: i, key: "name", value: e.target.value })}
            />
            <input className="border px-2 py-1 rounded w-20" placeholder="Qty"
              value={ing.qty}
              onChange={e => dispatch({ type: "SET_ING", index: i, key: "qty", value: e.target.value })}
            />
            <input className="border px-2 py-1 rounded w-24" placeholder="Unit"
              value={ing.unit}
              onChange={e => dispatch({ type: "SET_ING", index: i, key: "unit", value: e.target.value })}
            />
          </div>
        ))}
        <button type="button" className="text-orange-600 font-medium" onClick={() => dispatch({ type: "ADD_ING" })}>
          + Add Ingredient
        </button>
      </div>

      <input type="file" onChange={e => dispatch({ type: "SET_IMAGE", file: e.target.files[0] })} />

      <button
        type="submit"
        className="bg-orange-600 text-white px-6 py-2 rounded-lg font-semibold hover:bg-orange-700"
      >
        Add Recipe
      </button>
    </form>
  </div>
);
}
