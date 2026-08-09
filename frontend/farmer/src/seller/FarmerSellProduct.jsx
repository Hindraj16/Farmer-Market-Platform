import React, { useState, useRef, useEffect } from "react";
import { Package, TrendingUp, CheckCircle, ShoppingBag, ArrowRightLeft, ArrowLeft, LogOut } from "lucide-react";
import { useNavigate } from "react-router-dom";
import {
  Plus,
  Edit2,
  Trash2,
  Search,
  X,
  Upload,
} from "lucide-react";

export default function FarmerSellProduct() {
  const navigate = useNavigate();

  // --- STATE MANAGEMENT ---
  const [products, setProducts] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);

  // Unified Form Inputs State
  const [formDataState, setFormDataState] = useState({
    name: "",
    category: "Vegetables",
    price: "",
    discount_price: "",
    stock: "",
    unit: "kg",
  });

  const [selectedFile, setSelectedFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);

  const fileInputRef = useRef(null);

  // --- URL CONFIGURATION ---
  const API_URL = "http://127.0.0.1:8000/api/v1/products/";
  const REFRESH_URL = "http://127.0.0.1:8000/api/token/refresh/";

  // --- AUTOMATIC JWT TOKEN REFRESH HANDLING ---
  const getValidToken = async () => {
    let accessToken = 
      localStorage.getItem("accessToken") || 
      localStorage.getItem("access") || 
      localStorage.getItem("token");
      
    const refreshToken = localStorage.getItem("refresh");

    if (!accessToken) return null;

    try {
      const payload = JSON.parse(atob(accessToken.split(".")[1]));
      const isExpired = Date.now() >= payload.exp * 1000;

      if (isExpired && refreshToken) {
        console.log("Access token expired. Requesting refresh...");
        const res = await fetch(REFRESH_URL, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ refresh: refreshToken }),
        });

        if (res.ok) {
          const data = await res.json();
          localStorage.setItem("accessToken", data.access);
          localStorage.setItem("access", data.access);
          return data.access;
        } else {
          localStorage.clear();
          navigate("/login");
          return null;
        }
      }
    } catch (err) {
      console.error("Token verification failure:", err);
    }
    return accessToken;
  };

  // --- FETCH INVENTORY DATA ---
  const fetchInventory = async () => {
    try {
      setIsLoading(true);
      setErrorMsg("");
      const token = await getValidToken();
      
      const headers = {
        "Content-Type": "application/json",
      };
      
      if (token) {
        headers["Authorization"] = `Bearer ${token}`;
      } else {
        console.warn("No authentication token discovered. Requests might return 401.");
      }

      const resProducts = await fetch(`${API_URL}?dashboard=true`, {
        method: "GET",
        headers,
      });

      if (!resProducts.ok) {
        throw new Error(`Server responded with status code: ${resProducts.status} while fetching inventory.`);
      }
      const productData = await resProducts.json();
      setProducts(Array.isArray(productData) ? productData : productData.results || []);

    } catch (err) {
      console.error("Fetch operational data dashboard pipeline failure:", err);
      setErrorMsg(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchInventory();
  }, []);

  // --- HANDLERS FOR MODAL TRIGGERS ---
  const handleAddClick = () => {
    setEditingProduct(null);
    setFormDataState({
      name: "",
      category: "Vegetables",
      price: "",
      discount_price: "",
      stock: "",
      unit: "kg",
    });
    setSelectedFile(null);
    setImagePreview(null);
    setIsModalOpen(true);
  };

  const handleEditClick = (product) => {
    setEditingProduct(product);
    setFormDataState({
      name: product.name || "",
      category: typeof product.category === "object" ? product.category?.name : product.category || "Vegetables",
      price: product.price || "",
      discount_price: product.discount_price || "",
      stock: product.stock || "",
      unit: product.unit || "kg",
    });
    setSelectedFile(null);
    setImagePreview(product.image || null);
    setIsModalOpen(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this listing permanently?")) return;

    try {
      const token = await getValidToken();
      const headers = {};
      if (token) headers["Authorization"] = `Bearer ${token}`;

      const res = await fetch(`${API_URL}${id}/`, {
        method: "DELETE",
        headers,
      });

      if (!res.ok) throw new Error(`Could not delete item. Status: ${res.status}`);
      setProducts(products.filter((p) => p.id !== id));
      alert("Product listing removed successfully.");
    } catch (err) {
      alert(err.message);
    }
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setSelectedFile(file);
      setImagePreview(URL.createObjectURL(file));
    }
  };

  const handleProductSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);

    const submissionData = new FormData();
    submissionData.append("name", formDataState.name);
    submissionData.append("unit", formDataState.unit);
    submissionData.append("price", formDataState.price);
    submissionData.append("discount_price", formDataState.discount_price || "");
    submissionData.append("stock", formDataState.stock);
    submissionData.append("category_name", formDataState.category);

    if (selectedFile) {
      submissionData.append("image", selectedFile);
    }

    try {
      const token = await getValidToken();
      if (!token) {
        alert("Session lost. Please log in again.");
        navigate("/login");
        return;
      }

      const isEditMode = editingProduct !== null;
      const targetEndpoint = isEditMode ? `${API_URL}${editingProduct.id}/` : API_URL;
      const targetMethod = isEditMode ? "PUT" : "POST";

      const res = await fetch(targetEndpoint, {
        method: targetMethod,
        headers: {
          "Authorization": `Bearer ${token}`
        },
        body: submissionData,
      });

      const contentType = res.headers.get("content-type");
      let responseData;
      
      if (contentType && contentType.includes("application/json")) {
        responseData = await res.json();
      } else {
        responseData = await res.text();
      }

      if (res.ok) {
        alert(isEditMode ? "Product updated successfully!" : "Product added successfully!");
        setIsModalOpen(false);
        
        setFormDataState({ name: "", category: "Vegetables", price: "", discount_price: "", stock: "", unit: "kg" });
        setSelectedFile(null);
        setImagePreview(null);
        setEditingProduct(null);
        
        fetchInventory(); 
      } else {
        const errorMessage = typeof responseData === 'object' 
          ? JSON.stringify(responseData) 
          : responseData;
        alert(`Submission Failure: [Status ${res.status}] ${errorMessage}`);
      }

    } catch (error) {
      console.error("Network interface error:", error);
      alert(`Submission Failure: ${error.message}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  // --- FILTERS SYSTEM ---
  const filteredProducts = products.filter((p) => {
    const searchMatch = p.name?.toLowerCase().includes(searchQuery.toLowerCase());
    
    let currentCat = "Uncategorized";
    if (p.category && typeof p.category === "object") {
      currentCat = p.category.name || "Uncategorized";
    } else if (typeof p.category === "string") {
      currentCat = p.category;
    }

    const categoryMatch =
      selectedCategory === "All" ||
      currentCat.toLowerCase() === selectedCategory.toLowerCase();

    return searchMatch && categoryMatch;
  });

  return (
    <div className="min-h-screen bg-[#f8fafc] text-slate-900 pb-16 font-sans">
      
      {/* Adjusted padding wrapper since top fixed Header was removed */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 sm:pt-12">
        
        {/* HEADER AREA */}
        <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 mb-8">
          <div>
            <h2 className="text-3xl font-black tracking-tight text-slate-800">Sell Products</h2>
            <p className="text-slate-400 text-sm mt-1">Database Sync Console. Track live metrics.</p>
          </div>
          <button
            onClick={handleAddClick}
            className="bg-emerald-600 hover:bg-emerald-700 text-white px-5 py-3 rounded-xl flex items-center justify-center gap-2 font-bold transition shadow-md shadow-emerald-100"
          >
            <Plus size={18} /> Add New Product
          </button>
        </div>

        {errorMsg && (
          <div className="bg-amber-50 border border-amber-200 text-amber-800 p-4 rounded-xl text-sm font-semibold max-w-xl mx-auto mb-6 text-center">
            ⚠️ Could not load your farm inventory: {errorMsg}
          </div>
        )}

        {/* FILTERS TOOLBAR */}
        <div className="bg-white border border-slate-100 rounded-2xl p-4 mb-8 shadow-xs flex flex-col md:flex-row gap-4 justify-between items-center">
          <div className="relative w-full md:max-w-md">
            <Search size={16} className="absolute left-3.5 top-3.5 text-slate-400" />
            <input
              type="text"
              placeholder="Search products..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-hidden focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
            />
          </div>
          <div className="flex gap-2 overflow-x-auto w-full md:w-auto py-1">
            {["All", "Vegetables", "Fruits", "Grains", "Dairy"].map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`text-xs font-bold px-4 py-2 rounded-xl border transition shrink-0 ${
                  selectedCategory.toLowerCase() === cat.toLowerCase()
                    ? "bg-slate-900 text-white border-slate-900"
                    : "bg-slate-50 text-slate-500 hover:bg-slate-100 border-slate-200"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* CARDS INVENTORY GRID */}
        {isLoading ? (
          <div className="text-center py-20 text-slate-400 font-medium tracking-wide animate-pulse">
            Syncing Records...
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="text-center bg-white border border-slate-100 text-slate-400 py-16 rounded-2xl font-medium shadow-2xs">
            No active listings match the query parameters.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {filteredProducts.map((product) => (
              <div 
                key={product.id} 
                className="bg-white border border-slate-100 rounded-2xl overflow-hidden hover:shadow-md transition-all duration-200 flex flex-col h-full group"
              >
                <div className="aspect-square bg-slate-50 relative overflow-hidden border-b border-slate-100">
                  <img
                    src={product.image ? (product.image.startsWith("http") ? product.image : `http://127.0.0.1:8000${product.image}`) : "https://images.unsplash.com/photo-1597362925123-77861d3fbac7?w=400"}
                    alt={product.name}
                    className="w-full h-full object-cover group-hover:scale-102 transition-transform duration-300"
                  />
                  <span className="absolute top-3 left-3 text-[10px] font-black tracking-wider uppercase bg-white/90 backdrop-blur-md px-2.5 py-1 rounded-lg shadow-2xs text-emerald-700 border border-slate-100">
                    {typeof product.category === "object" ? product.category?.name : product.category || "Produce"}
                  </span>
                </div>

                <div className="p-4 flex flex-col justify-between flex-grow">
                  <div className="space-y-1">
                    <h3 className="font-bold text-slate-800 text-base line-clamp-1 group-hover:text-emerald-600 transition-colors">
                      {product.name}
                    </h3>
                    
                    <div className="flex items-baseline gap-2 pt-0.5">
                      <span className="text-slate-950 font-black text-lg">
                        ₹{Number(product.price).toFixed(2)}
                      </span>
                      {product.discount_price && Number(product.discount_price) > 0 && (
                        <span className="text-slate-400 line-through text-xs font-medium">
                          ₹{Number(product.discount_price).toFixed(2)}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="mt-4 space-y-3">
                    <div className="flex justify-between items-center text-xs bg-slate-50 border border-slate-100/60 px-3 py-2 rounded-xl">
                      <span className="text-slate-400 font-semibold tracking-wide uppercase text-[10px]">Stock Level</span>
                      <span className="font-extrabold text-slate-700 bg-white px-2 py-0.5 rounded-md border border-slate-100 shadow-3xs">
                        {product.stock} <span className="text-slate-400 font-normal text-[11px]">{product.unit || "kg"}</span>
                      </span>
                    </div>

                    <div className="flex gap-2 pt-0.5">
                      <button 
                        onClick={() => handleEditClick(product)} 
                        className="flex-1 bg-white border border-slate-200 hover:border-slate-300 text-slate-700 hover:bg-slate-50 py-2.5 rounded-xl text-xs font-bold transition-all flex justify-center items-center gap-1.5 active:scale-98 shadow-3xs"
                      >
                        <Edit2 size={13} className="text-slate-400" /> Edit
                      </button>
                      <button 
                        onClick={() => handleDelete(product.id)} 
                        className="bg-white border border-slate-200 text-slate-400 hover:text-red-600 hover:border-red-200 hover:bg-red-50/50 p-2.5 rounded-xl transition-all active:scale-98 shadow-3xs"
                        title="Delete Listing"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* DIALOG COMPONENTS (ADD & EDIT MODAL FRAME) */}
        {isModalOpen && (
          <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs flex justify-center items-center z-50 p-4">
            <div className="bg-white rounded-2xl w-full max-w-md p-6 max-h-[90vh] overflow-y-auto shadow-xl transition-all">
              
              <div className="flex justify-between items-center mb-4 pb-3 border-b border-slate-100">
                <h3 className="font-bold text-lg text-slate-800">
                  {editingProduct ? "Modify Product Details" : "List New Harvest Stock"}
                </h3>
                <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                  <X size={18} />
                </button>
              </div>

              <form onSubmit={handleProductSubmit} className="space-y-4">
                <div>
                  <label className="text-xs font-bold text-slate-400 uppercase block mb-1 tracking-wider">Product Name</label>
                  <input 
                    type="text" 
                    required 
                    value={formDataState.name} 
                    onChange={(e) => setFormDataState({ ...formDataState, name: e.target.value })} 
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm focus:outline-hidden focus:border-emerald-500" 
                  />
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-bold text-slate-400 uppercase block mb-1 tracking-wider">Category</label>
                    <select 
                      value={formDataState.category} 
                      onChange={(e) => setFormDataState({ ...formDataState, category: e.target.value })} 
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-2 py-2 text-sm focus:outline-hidden focus:ring-2 focus:ring-emerald-500/20"
                    >
                      <option>Vegetables</option>
                      <option>Fruits</option>
                      <option>Grains</option>
                      <option>Dairy</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-xs font-bold text-slate-400 uppercase block mb-1 tracking-wider">Scale Unit</label>
                    <input 
                      type="text" 
                      required 
                      value={formDataState.unit} 
                      onChange={(e) => setFormDataState({ ...formDataState, unit: e.target.value })} 
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm focus:outline-hidden" 
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-bold text-slate-400 uppercase block mb-1 tracking-wider">Price (₹)</label>
                    <input 
                      type="number" 
                      step="0.01"
                      required 
                      value={formDataState.price} 
                      onChange={(e) => setFormDataState({ ...formDataState, price: e.target.value })} 
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm focus:outline-hidden" 
                    />
                  </div>
                  <div>
                    <label className="text-xs font-bold text-slate-400 uppercase block mb-1 tracking-wider">Original Cut Price (₹)</label>
                    <input 
                      type="number" 
                      step="0.01"
                      value={formDataState.discount_price} 
                      onChange={(e) => setFormDataState({ ...formDataState, discount_price: e.target.value })} 
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm focus:outline-hidden" 
                    />
                  </div>
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-400 uppercase block mb-1 tracking-wider">Available Quantity</label>
                  <input 
                    type="number" 
                    required 
                    value={formDataState.stock} 
                    onChange={(e) => setFormDataState({ ...formDataState, stock: e.target.value })} 
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm focus:outline-hidden" 
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-400 uppercase block mb-1 tracking-wider">Image Asset File</label>
                  <input 
                    type="file" 
                    ref={fileInputRef} 
                    accept="image/*" 
                    className="hidden" 
                    onChange={handleFileChange} 
                  />
                  <div 
                    onClick={() => fileInputRef.current.click()} 
                    className="border-2 border-dashed border-slate-200 hover:border-emerald-500 rounded-xl p-4 text-center cursor-pointer bg-slate-50 transition"
                  >
                    <Upload className="mx-auto mb-1 text-slate-400" size={18} />
                    <span className="text-xs font-bold text-slate-600 block truncate">
                      {selectedFile ? `📄 ${selectedFile.name}` : imagePreview ? "📄 Keep Existing Image" : "Upload file"}
                    </span>
                  </div>
                </div>

                <div className="flex justify-end gap-2 pt-4 border-t border-slate-100">
                  <button 
                    type="button" 
                    onClick={() => setIsModalOpen(false)} 
                    className="px-4 py-2 border border-slate-200 rounded-xl text-xs font-bold text-slate-500 hover:bg-slate-50 transition"
                  >
                    Cancel
                  </button>
                  <button 
                    type="submit" 
                    disabled={isSubmitting}
                    className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-300 text-white rounded-xl text-xs font-bold transition shadow-sm"
                  >
                    {isSubmitting ? "Saving Changes..." : "Save Changes"}
                  </button>
                </div>
              </form>

            </div>
          </div>
        )}
      </div>
    </div>
  );
}