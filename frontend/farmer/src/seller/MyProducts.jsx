import React, { useState, useEffect } from 'react';
import { Edit2, Trash2, PlusCircle, Search, Eye, Filter, Loader2, RefreshCw, Layers, TrendingUp, Archive, AlertCircle } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import apiClient, { fetchProducts, deleteProduct } from '../utils/apiClient'; // Adjust path if needed

export default function MyProducts() {
  const navigate = useNavigate();
  const [products, setProducts] = useState([]);
  const [metrics, setMetrics] = useState({ total_products: 0, active_stock: 0, total_revenue: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");

  const fetchData = async () => {
    setLoading(true);
    setError("");
    try {
      // Execute product catalog fetch and metrics API concurrently
      const [productsResult, metricsResult] = await Promise.allSettled([
        fetchProducts(),
        apiClient.get("my-products/dashboard-metrics/")
      ]);

      // 1. Process Product Catalog Response
      if (productsResult.status === "fulfilled") {
        const data = productsResult.value;
        // Handle paginated (DRF results) or direct array responses safely
        setProducts(Array.isArray(data) ? data : data.results || []);
      } else {
        console.error("Products API Failed:", productsResult.reason);
        setError("Failed to load inventory table rows from the server.");
      }

      // 2. Process Analytical Metrics Response
      if (metricsResult.status === "fulfilled") {
        setMetrics(metricsResult.value.data);
      } else {
        console.error("Dashboard Metrics API Failed:", metricsResult.reason);
        setMetrics({ total_products: 0, active_stock: 0, total_revenue: 0 });
      }

    } catch (err) {
      console.error("Error syncing dashboard matrix:", err);
      setError(err.response?.data?.detail || "Network connection failure occurred.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to permanently erase this produce listing from all databases?")) return;
    try {
      await deleteProduct(id);
      setProducts(prev => prev.filter(p => p.id !== id));
      fetchData(); // Recalculate analytical card metrics
    } catch (err) {
      alert(err.response?.data?.detail || "Could not execute item deletion command routines.");
    }
  };

  // Dynamic search tracking computations
  const filteredProducts = products.filter(product => {
    const matchesSearch = product.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          (product.sku && product.sku.toLowerCase().includes(searchTerm.toLowerCase()));
    const matchesCategory = selectedCategory === "All" || product.category_name === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  // Extract valid category selections present inside the database responses dynamically
  const uniqueCategories = ["All", ...new Set(products.map(p => p.category_name).filter(Boolean))];

  if (loading) {
    return (
      <div className="w-full min-h-[500px] flex flex-col justify-center items-center gap-3 text-slate-500">
        <Loader2 className="w-8 h-8 animate-spin text-emerald-600" />
        <p className="text-sm font-medium">Syncing live dashboard matrix pipelines...</p>
      </div>
    );
  }

  return (
    <div className="w-full min-h-screen px-4 sm:px-6 lg:px-8 py-6 space-y-6 bg-[#f8fafc]">
      {/* Header Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-black text-slate-900 tracking-tight">Inventory Catalogs</h2>
          <p className="text-slate-500 text-sm font-medium">Monitor batch levels, active stock metrics, and catalog validation status.</p>
        </div>
        <Link 
          to="/farmer-dashboard/add-product"
          className="inline-flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-4 py-2.5 rounded-xl text-sm shadow-xs transition-all self-start sm:self-auto"
        >
          <PlusCircle className="w-4 h-4" />
          <span>Add New Entry</span>
        </Link>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 flex items-center gap-3 text-sm font-medium">
          <AlertCircle className="w-5 h-5 text-amber-600 flex-shrink-0" />
          <p>{error}</p>
        </div>
      )}

      {/* Analytics Summary Panels */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex items-center gap-4">
          <div className="p-3 bg-slate-100 rounded-xl text-slate-700"><Archive className="w-6 h-6" /></div>
          <div>
            <span className="text-xs text-slate-400 block font-semibold">Total Products</span>
            <span className="text-xl font-black text-slate-900">{metrics.total_products} Skus Listed</span>
          </div>
        </div>
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex items-center gap-4">
          <div className="p-3 bg-emerald-50 rounded-xl text-emerald-700"><Layers className="w-6 h-6" /></div>
          <div>
            <span className="text-xs text-slate-400 block font-semibold">Active Warehouse Stock</span>
            <span className="text-xl font-black text-slate-900">{metrics.active_stock} General Units</span>
          </div>
        </div>
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex items-center gap-4 sm:col-span-2 lg:col-span-1">
          <div className="p-3 bg-amber-50 rounded-xl text-amber-700"><TrendingUp className="w-6 h-6" /></div>
          <div>
            <span className="text-xs text-slate-400 block font-semibold">Delivered Gross Revenue</span>
            <span className="text-xl font-black text-slate-900">₹{(metrics.total_revenue || 0).toLocaleString('en-IN')}</span>
          </div>
        </div>
      </div>

      {/* Control Filters Area */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex flex-col md:flex-row items-center gap-4 justify-between">
        <div className="relative w-full md:w-80">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input 
            type="text" 
            placeholder="Filter current items..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-4 py-2 border border-slate-200 rounded-xl text-sm font-medium focus:outline-none focus:border-emerald-500"
          />
        </div>
        <div className="flex items-center gap-2 w-full md:w-auto justify-end">
          <Filter className="w-4 h-4 text-slate-400 flex-shrink-0" />
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="px-3 py-2 border border-slate-200 bg-white rounded-xl text-sm font-semibold text-slate-600 focus:outline-none focus:border-emerald-500 cursor-pointer"
          >
            {uniqueCategories.map(cat => (
              <option key={cat} value={cat}>{cat}</option>
            ))}
          </select>
          <button 
            onClick={fetchData} 
            className="p-2 border border-slate-200 rounded-xl hover:bg-slate-50 transition-colors text-slate-600"
            title="Refresh database records"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Grid Display Mapping */}
      {filteredProducts.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-2xl p-12 text-center text-slate-400 text-sm font-medium">
          No matching operational warehouse profiles or catalog rows matched current logic query configurations.
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-6">
          {filteredProducts.map((product) => (
            <div key={product.id} className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden flex flex-col justify-between hover:shadow-md transition-shadow">
              <div>
                <div className="h-44 bg-slate-100 relative">
                  <img 
                    src={product.image || 'https://images.unsplash.com/photo-1610348725531-843dff563e2c?w=400'} 
                    alt={product.name} 
                    className="w-full h-full object-cover" 
                  />
                  <span className={`absolute top-3 right-3 px-2.5 py-0.5 rounded-full text-xs font-bold text-white shadow-xs ${
                    product.status === 'Active' ? 'bg-emerald-500' : 'bg-rose-500'
                  }`}>
                    {product.status || 'Active'}
                  </span>
                </div>
                
                <div className="p-5 space-y-3">
                  <div className="space-y-0.5">
                    <span className="text-[10px] font-black uppercase tracking-wider text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded">
                      {product.category_name || 'General Product'}
                    </span>
                    <h3 className="font-extrabold text-slate-800 text-base line-clamp-1 pt-1">{product.name}</h3>
                    <p className="text-[11px] font-mono font-semibold text-slate-400">SKU: {product.sku || 'N/A'}</p>
                  </div>

                  {/* Core Metrics Table */}
                  <div className="bg-slate-50 rounded-xl p-3 grid grid-cols-2 gap-y-2 gap-x-1 text-xs border border-slate-100">
                    <div>
                      <span className="text-slate-400 block font-medium scale-90 origin-left">Rate Base</span>
                      <span className="font-bold text-slate-900">₹{product.price}/{product.unit || 'unit'}</span>
                    </div>
                    <div className="text-right">
                      <span className="text-slate-400 block font-medium scale-90 origin-right">Stock Qty</span>
                      <span className={`font-bold ${product.stock_quantity === 0 ? 'text-rose-600' : 'text-slate-700'}`}>
                        {product.stock_quantity} Left
                      </span>
                    </div>
                    <div className="border-t border-slate-200/60 pt-1.5 mt-0.5">
                      <span className="text-slate-400 block font-medium scale-90 origin-left">Units Sold</span>
                      <span className="font-bold text-slate-800">{product.sold_quantity || 0} Delivered</span>
                    </div>
                    <div className="text-right border-t border-slate-200/60 pt-1.5 mt-0.5">
                      <span className="text-slate-400 block font-medium scale-90 origin-right">Gross Yield</span>
                      <span className="font-black text-emerald-700">₹{product.total_sales || 0}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Action Buttons Footer */}
              <div className="p-5 pt-0 grid grid-cols-3 gap-2">
                <button 
                  onClick={() => navigate(`/catalog/product/${product.id}`)}
                  className="flex items-center justify-center py-2 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-xl text-slate-600 transition-colors" 
                  title="Preview Product View"
                >
                  <Eye className="w-4 h-4" />
                </button>
                <button 
                  onClick={() => navigate(`/farmer-dashboard/edit-product/${product.id}`)}
                  className="flex items-center justify-center py-2 bg-emerald-50 hover:bg-emerald-100 border border-emerald-100 rounded-xl text-emerald-700 transition-colors" 
                  title="Modify Parameters"
                >
                  <Edit2 className="w-4 h-4" />
                </button>
                <button 
                  onClick={() => handleDelete(product.id)}
                  className="flex items-center justify-center py-2 bg-rose-50 hover:bg-rose-100 border border-rose-100 rounded-xl text-rose-600 transition-colors" 
                  title="Purge Entry"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}