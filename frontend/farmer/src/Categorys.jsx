import React, { useEffect, useState } from "react";
import { Plus, Edit2, Trash2 } from "lucide-react"; // for icons

function Category() {
  const [categories, setCategories] = useState([]);
  const [newCategory, setNewCategory] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [editingName, setEditingName] = useState("");

  // ✅ Fetch categories from backend
  useEffect(() => {
    fetch("http://localhost:8000/api/categories/") // <-- Django API endpoint
      .then((res) => res.json())
      .then((data) => setCategories(data))
      .catch((err) => console.error("Error:", err));
  }, []);

  // ✅ Add new category
  const handleAdd = async () => {
    if (!newCategory.trim()) return;
    const res = await fetch("http://localhost:8000/api/categories/", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: newCategory }),
    });
    if (res.ok) {
      const cat = await res.json();
      setCategories([...categories, cat]);
      setNewCategory("");
    }
  };

  // ✅ Edit category
  const handleUpdate = async (id) => {
    const res = await fetch(`http://localhost:8000/api/categories/${id}/`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: editingName }),
    });
    if (res.ok) {
      const updated = await res.json();
      setCategories(categories.map((c) => (c.id === id ? updated : c)));
      setEditingId(null);
    }
  };

  // ✅ Delete category
  const handleDelete = async (id) => {
    const res = await fetch(`http://localhost:8000/api/categories/${id}/`, {
      method: "DELETE",
    });
    if (res.ok) {
      setCategories(categories.filter((c) => c.id !== id));
    }
  };

  return (
    <div className="p-8 bg-gray-50 min-h-screen">
      <h1 className="text-3xl font-bold text-green-700 mb-6">📂 Categories</h1>

      {/* Add Category Input */}
      <div className="flex gap-2 mb-6">
        <input
          type="text"
          placeholder="Enter category name..."
          className="flex-1 px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-green-400"
          value={newCategory}
          onChange={(e) => setNewCategory(e.target.value)}
        />
        <button
          onClick={handleAdd}
          className="bg-green-600 text-white px-4 py-2 rounded-lg flex items-center gap-1 hover:bg-green-700"
        >
          <Plus size={18} /> Add
        </button>
      </div>

      {/* Categories Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
        {categories.map((cat) => (
          <div
            key={cat.id}
            className="bg-white shadow-md rounded-xl p-4 flex justify-between items-center"
          >
            {editingId === cat.id ? (
              <input
                type="text"
                className="border px-2 py-1 rounded-md w-full mr-2"
                value={editingName}
                onChange={(e) => setEditingName(e.target.value)}
              />
            ) : (
              <h2 className="text-lg font-semibold text-gray-800">{cat.name}</h2>
            )}

            <div className="flex gap-2">
              {editingId === cat.id ? (
                <button
                  onClick={() => handleUpdate(cat.id)}
                  className="bg-blue-500 text-white px-3 py-1 rounded-lg hover:bg-blue-600"
                >
                  Save
                </button>
              ) : (
                <button
                  onClick={() => {
                    setEditingId(cat.id);
                    setEditingName(cat.name);
                  }}
                  className="text-blue-500 hover:text-blue-700"
                >
                  <Edit2 size={20} />
                </button>
              )}
              <button
                onClick={() => handleDelete(cat.id)}
                className="text-red-500 hover:text-red-700"
              >
                <Trash2 size={20} />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default Category;
