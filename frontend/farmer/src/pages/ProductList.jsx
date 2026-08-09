import React, { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useProducts } from "../context/ProductContext";
import apiClient from "../utils/apiClient";
import {
  Search,
  ShoppingCart,
  Loader2,
  ArrowLeft,
  ShieldCheck,
  Truck,
  Package,
  MapPin,
  Store,
  Sparkles,
  SlidersHorizontal,
} from "lucide-react";

export default function ProductList() {
  const location = useLocation();
  const navigate = useNavigate();
  const { products, loading, error, refreshProducts } = useProducts();
  const [searchTerm, setSearchTerm] = useState("");
  const [sortBy, setSortBy] = useState("default");

  const [selectedProduct, setSelectedProduct] = useState(null);

  useEffect(() => {
    refreshProducts();
  }, [refreshProducts]);

  useEffect(() => {
    if (location.state && location.state.initialProduct) {
      setSelectedProduct(location.state.initialProduct);
      window.history.replaceState({}, document.title);
    }
  }, [location.state]);

  const handleAddToCart = async (product, e) => {
    if (e) e.stopPropagation();

    try {
      // FIX 1: Removed duplicate "/api/v1" prefix. BaseURL already contains it.
      const res = await apiClient.post("/cart/add_item/", {
        product_id: product.id,
        quantity: 1,
      });

      console.log("Successfully added to backend cart:", res.data);

      const existingCart = JSON.parse(localStorage.getItem("cart") || "[]");
      const existingIndex = existingCart.findIndex((item) => item.id === product.id);

      if (existingIndex > -1) {
        existingCart[existingIndex].quantity = (existingCart[existingIndex].quantity || 1) + 1;
      } else {
        existingCart.push({
          id: product.id,
          name: product.name,
          price: product.price,
          discount_price: product.discount_price || product.price,
          image: product.image,
          unit: product.unit || "Kg",
          quantity: 1,
        });
      }
      localStorage.setItem("cart", JSON.stringify(existingCart));

      navigate("/cart", { state: { cart: existingCart } });
    } catch (err) {
      console.error("Failed to add item to cart:", err);
      alert("Could not add item to cart. Please check your connection or log in again.");
    }
  };

  const cleanProducts = products.filter((p) =>
    p.name?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (sortBy === "low-to-high") cleanProducts.sort((a, b) => a.price - b.price);
  if (sortBy === "high-to-low") cleanProducts.sort((a, b) => b.price - a.price);

  const relatedProducts = selectedProduct
    ? products.filter((p) => p.category === selectedProduct.category && p.id !== selectedProduct.id)
    : [];

  const handleProductSelect = (product) => {
    setSelectedProduct(product);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // ─── VIEW 1: PRODUCT DETAILS PANEL VIEW ───
  if (selectedProduct) {
    return (
      <div className="w-full px-4 md:px-8 py-8 space-y-6 min-h-screen bg-slate-50/50 flex flex-col items-center">
        {/* FIX 2: Constrained container with max-w-5xl for compact display */}
        <div className="w-full max-w-5xl space-y-6">

          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 bg-white border border-slate-200/80 p-5 md:p-6 rounded-2xl shadow-xs w-full items-start">
            
            {/* Image Showcase - Adjusted sizing */}
            <div className="md:col-span-5 relative overflow-hidden rounded-xl bg-slate-100 group border border-slate-100 flex items-center justify-center">
              <img
                src={
                  selectedProduct.image ||
                  "https://images.unsplash.com/photo-1610348725531-843dff563e2c?w=600"
                }
                alt={selectedProduct.name}
                className="w-full max-h-80 md:max-h-96 object-cover group-hover:scale-105 transition-transform duration-500"
              />
              <span className="absolute top-3 left-3 bg-emerald-600/90 backdrop-blur-md text-white text-[10px] font-black uppercase tracking-wider px-2.5 py-1 rounded-full shadow-xs">
                {selectedProduct.category || "General Produce"}
              </span>
            </div>

            {/* Product Info */}
            <div className="md:col-span-7 flex flex-col justify-between space-y-5">
              <div className="space-y-3">
                <div>
                  <h2 className="text-xl md:text-2xl font-black text-slate-900 tracking-tight">
                    {selectedProduct.name}
                  </h2>

                  {selectedProduct.sku && (
                    <p className="text-[10px] text-slate-400 font-mono tracking-wider mt-0.5">
                      SKU: {selectedProduct.sku}
                    </p>
                  )}

                  <div className="flex items-baseline gap-1.5 mt-2">
                    <p className="text-2xl font-black text-emerald-600">
                      ₹{selectedProduct.price}
                    </p>
                    <span className="text-xs text-slate-400 font-bold uppercase">
                      / {selectedProduct.unit || "Kg"}
                    </span>
                  </div>
                </div>

                <hr className="border-slate-100" />

                <div className="space-y-1">
                  <span className="text-xs font-bold text-slate-900 block uppercase tracking-wider">
                    Description & Quality
                  </span>
                  <p className="text-xs text-slate-600 leading-relaxed font-medium">
                    {selectedProduct.description ||
                      "Fresh yield item locally processed and curated under natural marketplace supervision parameters directly via organic farms."}
                  </p>
                </div>

                <hr className="border-slate-100" />

                {/* Attributes Grid */}
                <div className="grid grid-cols-2 gap-2.5 text-[11px]">
                  <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-100 flex flex-col justify-between">
                    <span className="text-slate-400 flex items-center gap-1.5 font-medium mb-1">
                      <Store size={13} className="text-emerald-600" /> Merchant Publisher
                    </span>
                    <span className="font-bold text-slate-800 break-words">
                      {selectedProduct.seller_name || selectedProduct.seller || "Verified Local Producer"}
                    </span>
                  </div>

                  <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-100 flex flex-col justify-between">
                    <span className="text-slate-400 flex items-center gap-1.5 font-medium mb-1">
                      <MapPin size={13} className="text-emerald-600" /> Origin Location
                    </span>
                    <span className="font-bold text-slate-800 break-words">
                      {selectedProduct.farm_location || selectedProduct.location || "Regional Hub"}
                    </span>
                  </div>

                  <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-100 flex flex-col justify-between">
                    <span className="text-slate-400 flex items-center gap-1.5 font-medium mb-1">
                      <Package size={13} className="text-emerald-600" /> Stock Level
                    </span>
                    <span
                      className={`font-bold ${
                        selectedProduct.stock !== undefined && selectedProduct.stock > 0
                          ? "text-emerald-600"
                          : "text-slate-800"
                      }`}
                    >
                      {selectedProduct.stock !== undefined
                        ? `${selectedProduct.stock} ${selectedProduct.unit || "Units"} Available`
                        : "In Stock"}
                    </span>
                  </div>

                  <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-100 flex flex-col justify-between">
                    <span className="text-slate-400 flex items-center gap-1.5 font-medium mb-1">
                      <Truck size={13} className="text-emerald-600" /> Logistics Status
                    </span>
                    <span className="font-bold text-emerald-600">
                      {selectedProduct.delivery_status || selectedProduct.status || "Ready for Dispatch"}
                    </span>
                  </div>
                </div>

                {selectedProduct.shelf_life && (
                  <div className="bg-emerald-50/60 border border-emerald-100/80 p-2.5 rounded-xl text-[11px] text-slate-700 flex justify-between items-center font-bold">
                    <span className="flex items-center gap-1.5 text-emerald-800">
                      <Sparkles size={13} className="text-emerald-600" /> Estimated Shelf Life:
                    </span>
                    <span className="text-emerald-700 font-black">{selectedProduct.shelf_life}</span>
                  </div>
                )}
              </div>

              {/* Guarantees & Action */}
              <div className="space-y-3 pt-1">
                <div className="grid grid-cols-3 gap-2 text-center text-[10px] text-slate-500 font-bold bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                  <div className="flex flex-col items-center gap-0.5">
                    <ShieldCheck size={15} className="text-emerald-600" /> <span>100% Organic</span>
                  </div>
                  <div className="flex flex-col items-center gap-0.5">
                    <Truck size={15} className="text-emerald-600" /> <span>Direct Dispatch</span>
                  </div>
                  <div className="flex flex-col items-center gap-0.5">
                    <Package size={15} className="text-emerald-600" /> <span>Verified Yield</span>
                  </div>
                </div>

                <button
                  onClick={(e) => handleAddToCart(selectedProduct, e)}
                  className="w-full bg-slate-900 hover:bg-emerald-600 active:scale-[0.99] text-white py-3 rounded-xl text-xs font-black flex items-center justify-center gap-2 transition-all shadow-md hover:shadow-emerald-200 cursor-pointer"
                >
                  <ShoppingCart size={15} /> Add to Cart
                </button>
              </div>
            </div>
          </div>

          {/* ─── RELATED PRODUCTS SECTION ─── */}
          <div className="space-y-4 w-full pt-2">
            <div className="flex items-center justify-between border-b border-slate-200 pb-2">
              <h3 className="text-xs font-black text-slate-900 tracking-tight uppercase">
                Related Products in <span className="text-emerald-600">{selectedProduct.category || "Produce"}</span>
              </h3>
            </div>

            {relatedProducts.length === 0 ? (
              <p className="text-xs text-slate-400 italic">
                No additional active listings in this category.
              </p>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3 w-full">
                {relatedProducts.map((product) => (
                  <div
                    key={product.id}
                    onClick={() => handleProductSelect(product)}
                    className="bg-white border border-slate-200/80 p-2.5 rounded-xl flex flex-col justify-between hover:shadow-md hover:border-emerald-300 transition-all duration-200 cursor-pointer group"
                  >
                    <div className="overflow-hidden rounded-lg bg-slate-100 mb-2">
                      <img
                        src={
                          product.image ||
                          "https://images.unsplash.com/photo-1610348725531-843dff563e2c?w=400"
                        }
                        alt={product.name}
                        className="w-full aspect-square object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                    </div>
                    <div className="flex-1 space-y-0.5">
                      <span className="text-[9px] uppercase font-black tracking-wider text-emerald-600 block">
                        {product.category || "Produce"}
                      </span>
                      <h3 className="text-xs font-black text-slate-800 line-clamp-1 group-hover:text-emerald-600 transition-colors">
                        {product.name}
                      </h3>
                      <p className="text-xs font-black text-slate-900">
                        ₹{product.price}
                        <span className="text-[10px] text-slate-400 font-medium">
                          /{product.unit || "Kg"}
                        </span>
                      </p>
                    </div>

                    <button
                      onClick={(e) => handleAddToCart(product, e)}
                      className="w-full mt-2 bg-slate-100 hover:bg-emerald-600 text-slate-800 hover:text-white py-1.5 rounded-lg text-[10px] font-bold flex items-center justify-center gap-1 transition-colors"
                    >
                      <ShoppingCart size={11} /> Add
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  // ─── VIEW 2: STANDARD MARKETPLACE CATALOG GRID VIEW ───
  return (
    <div className="w-full px-4 md:px-8 py-8 space-y-6 bg-slate-50/50 min-h-screen">
      {/* Header Controls Bar */}
      <div className="flex flex-col sm:flex-row gap-4 justify-between items-center bg-white p-4 rounded-2xl border border-slate-200/80 shadow-2xs w-full">
        <div className="relative w-full sm:max-w-md">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={15} />
          <input
            type="text"
            placeholder="Search produce, harvests, or items..."
            className="w-full pl-10 pr-4 py-2.5 text-xs border border-slate-200 bg-slate-50/50 rounded-xl outline-none focus:ring-2 focus:ring-emerald-100 focus:bg-white transition"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <SlidersHorizontal size={14} className="text-slate-400 hidden sm:block" />
          <select
            className="border border-slate-200 p-2.5 rounded-xl text-xs outline-none bg-slate-50/50 focus:bg-white font-semibold text-slate-700 w-full sm:w-auto cursor-pointer"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
          >
            <option value="default">Sort: Default</option>
            <option value="low-to-high">Price: Low to High</option>
            <option value="high-to-low">Price: High to Low</option>
          </select>
        </div>
      </div>

      {loading ? (
        <div className="flex flex-col items-center justify-center py-24 space-y-3">
          <Loader2 className="animate-spin text-emerald-600" size={32} />
          <p className="text-xs font-bold text-slate-500">Loading catalog items...</p>
        </div>
      ) : error ? (
        <div className="text-center py-16 bg-rose-50 border border-rose-100 rounded-2xl p-6">
          <p className="text-xs font-bold text-rose-800">{error}</p>
        </div>
      ) : cleanProducts.length === 0 ? (
        <div className="text-center py-20 bg-white rounded-2xl border border-slate-200/60 shadow-2xs w-full">
          <p className="text-xs font-bold text-slate-400">No product items match your search criteria.</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 2xl:grid-cols-8 gap-4 w-full">
          {cleanProducts.map((product) => (
            <div
              key={product.id}
              onClick={() => handleProductSelect(product)}
              className="bg-white border border-slate-200/80 p-3 rounded-2xl flex flex-col justify-between hover:shadow-lg hover:border-emerald-300 transition-all duration-200 cursor-pointer group relative"
            >
              <div className="overflow-hidden rounded-xl bg-slate-100 mb-2.5 relative">
                <img
                  src={
                    product.image ||
                    "https://images.unsplash.com/photo-1610348725531-843dff563e2c?w=400"
                  }
                  alt={product.name}
                  className="w-full aspect-square object-cover group-hover:scale-105 transition-transform duration-300"
                />
              </div>

              <div className="flex-1 space-y-1">
                <span className="text-[9px] uppercase font-black tracking-wider text-emerald-600 block">
                  {product.category || "Produce"}
                </span>
                <h3 className="text-xs font-black text-slate-800 line-clamp-1 group-hover:text-emerald-600 transition-colors">
                  {product.name}
                </h3>
                <p className="text-xs font-black text-slate-900">
                  ₹{product.price}
                  <span className="text-[10px] text-slate-400 font-medium">
                    /{product.unit || "Kg"}
                  </span>
                </p>
                {(product.seller_name || product.seller) && (
                  <span className="text-[9px] font-bold text-slate-400 block truncate">
                    By {product.seller_name || product.seller}
                  </span>
                )}
              </div>

              <button
                onClick={(e) => handleAddToCart(product, e)}
                className="w-full mt-3 bg-slate-900 hover:bg-emerald-600 text-white py-2 rounded-xl text-[10px] font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
              >
                <ShoppingCart size={12} /> Add to Cart
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}