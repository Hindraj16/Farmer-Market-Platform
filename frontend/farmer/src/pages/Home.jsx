import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useProducts } from "../context/ProductContext";
import {
  Search,
  SlidersHorizontal,
  ShoppingCart,
  ShoppingBag,
  ChevronLeft,
  ChevronRight,
  Heart,
  RefreshCw,
  Bolt,
} from "lucide-react";

const CAROUSEL_IMAGES = [
  {
    id: 1,
    url: "https://images.unsplash.com/photo-1610348725531-843dff563e2c?w=1200&auto=format&fit=crop&q=80",
    title: "Fresh Organic Vegetables Daily",
  },
  {
    id: 2,
    url: "https://images.unsplash.com/photo-1542838132-92c53300491e?w=1200&auto=format&fit=crop&q=80",
    title: "Directly From Local Farmer Markets",
  },
  {
    id: 3,
    url: "https://images.unsplash.com/photo-1595855759920-86582396756a?w=1200&auto=format&fit=crop&q=80",
    title: "Pure Natural High Quality Produce",
  },
];

export default function Home() {
  const { products, loading, error, refreshProducts } = useProducts();
  const navigate = useNavigate();
  const [currentSlide, setCurrentSlide] = useState(0);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");

  useEffect(() => {
    refreshProducts();
  }, [refreshProducts]);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % CAROUSEL_IMAGES.length);
    }, 4500);
    return () => clearInterval(timer);
  }, []);

  const handlePrevSlide = () => {
    setCurrentSlide((prev) => (prev === 0 ? CAROUSEL_IMAGES.length - 1 : prev - 1));
  };

  const handleNextSlide = () => {
    setCurrentSlide((prev) => (prev + 1) % CAROUSEL_IMAGES.length);
  };

  const filteredProducts = products.filter((product) => {
    const matchesSearch = product.name?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === "All" || product.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const categories = ["All", "Vegetables", "Fruits", "Leafy Greens", "Dairy & Dairy-like"];

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans text-slate-800 w-full m-0 p-0 overflow-x-hidden">
      {/* ─── 1. AUTO CAROUSEL BANNER SECTION ─── */}
      <section className="w-full px-4 md:px-8 pt-6">
        <div className="relative h-48 sm:h-64 md:h-80 xl:h-[400px] w-full bg-slate-200 rounded-2xl overflow-hidden shadow-xs group">
          <div className="w-full h-full relative">
            <img
              src={CAROUSEL_IMAGES[currentSlide].url}
              alt={CAROUSEL_IMAGES[currentSlide].title}
              className="w-full h-full object-cover transition-all duration-700 ease-in-out transform scale-102"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent flex flex-col justify-end p-6 md:p-8">
              <h2 className="text-white text-sm sm:text-lg md:text-2xl xl:text-3xl font-black uppercase tracking-wide drop-shadow-md">
                {CAROUSEL_IMAGES[currentSlide].title}
              </h2>
            </div>
          </div>

          <button
            onClick={handlePrevSlide}
            className="absolute left-4 top-1/2 -translate-y-1/2 bg-white/80 hover:bg-white text-slate-800 p-2 rounded-full shadow-md transition opacity-0 group-hover:opacity-100 hidden sm:flex items-center justify-center"
          >
            <ChevronLeft size={20} />
          </button>

          <button
            onClick={handleNextSlide}
            className="absolute right-4 top-1/2 -translate-y-1/2 bg-white/80 hover:bg-white text-slate-800 p-2 rounded-full shadow-md transition opacity-0 group-hover:opacity-100 hidden sm:flex items-center justify-center"
          >
            <ChevronRight size={20} />
          </button>

          <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-1.5">
            {CAROUSEL_IMAGES.map((_, index) => (
              <button
                key={index}
                onClick={() => setCurrentSlide(index)}
                className={`w-1.5 h-1.5 rounded-full transition-all ${
                  currentSlide === index ? "bg-emerald-500 w-5" : "bg-white/60"
                }`}
              />
            ))}
          </div>
        </div>
      </section>

      {/* ─── 2. FILTER STRIP OPERATIONS ─── */}
      <section className="w-full px-4 md:px-8 pt-6">
        <div className="flex flex-col md:flex-row gap-4 items-center justify-between bg-white p-4 rounded-xl border border-slate-200/80 shadow-2xs w-full">
          <div className="relative w-full md:max-w-md">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={15} />
            <input
              type="text"
              placeholder="Search live farmer listings..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 rounded-xl text-xs border border-slate-200 bg-slate-50/50 outline-none focus:ring-2 focus:ring-emerald-100 focus:bg-white text-slate-700 font-medium placeholder-slate-400 transition"
            />
          </div>

          <div className="flex items-center gap-2 overflow-x-auto w-full md:w-auto pb-1 md:pb-0 no-scrollbar">
            <SlidersHorizontal size={14} className="text-slate-400 shrink-0 mr-1" />
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`text-[11px] font-bold px-3.5 py-2 rounded-lg whitespace-nowrap border transition ${
                  selectedCategory === cat
                    ? "bg-emerald-600 text-white border-emerald-600 shadow-xs"
                    : "bg-white text-slate-600 border-slate-200 hover:bg-slate-50"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* ─── TODAY'S SPECIAL OFFERS ─── */}
      <section className="bg-amber-50 py-8 border-y border-amber-100 my-8 w-full px-4 md:px-8">
        <div className="w-full flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
          <div>
            <h2 className="text-xl font-bold text-amber-950 flex items-center gap-2">
              <Bolt className="w-5 h-5 text-amber-500 fill-current animate-bounce" /> Today's Flash Sale Offers
            </h2>
            <p className="text-xs text-amber-800">
              Limited promotional codes supplied straight from region fields
            </p>
          </div>
          <div className="bg-amber-950 text-white font-mono text-xs font-bold px-3 py-1.5 rounded-lg">
            Ends In: 04h : 18m
          </div>
        </div>
        <div className="w-full grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <div className="bg-gradient-to-r from-amber-500 to-orange-600 rounded-2xl text-white p-6 relative overflow-hidden shadow">
            <span className="bg-white/20 px-2 py-0.5 text-[10px] uppercase font-bold rounded">
              Flash Deal
            </span>
            <h4 className="text-lg font-bold mt-2">Get 20% off Wild Honey Varieties</h4>
            <p className="text-xs text-amber-100 mt-1">
              Coupon Code:{" "}
              <span className="bg-white text-orange-600 font-extrabold px-1.5 py-0.5 rounded ml-1">
                PUREHONEY20
              </span>
            </p>
          </div>
        </div>
      </section>

      {/* ─── 3. CORE PRODUCTS GRID RENDERING ─── */}
      <main className="w-full px-4 md:px-8 py-4 flex-1">
        {loading ? (
          <div className="flex flex-col items-center justify-center py-24 space-y-3">
            <RefreshCw className="animate-spin text-emerald-600" size={32} />
            <p className="text-xs font-bold text-slate-500">Retrieving real-time farmer harvests...</p>
          </div>
        ) : error ? (
          <div className="text-center py-16 bg-rose-50 border border-rose-100 rounded-2xl p-6">
            <p className="text-sm font-bold text-rose-800">{error}</p>
            <button
              onClick={() => refreshProducts()}
              className="mt-4 inline-flex items-center gap-2 px-4 py-2 bg-rose-600 text-white text-xs font-bold rounded-xl hover:bg-rose-700 transition"
            >
              <RefreshCw size={12} /> Retry Connections
            </button>
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="text-center py-20 bg-white rounded-2xl border border-slate-200/60 shadow-xs w-full">
            <ShoppingBag className="mx-auto text-slate-300 mb-3" size={32} />
            <p className="text-xs font-bold text-slate-500">
              No product items found matching your parameters.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 2xl:grid-cols-8 gap-4 sm:gap-5 w-full">
            {filteredProducts.map((product) => (
              <div
                key={product.id}
                onClick={() => navigate("/productlist", { state: { initialProduct: product } })}
                className="bg-white rounded-xl border border-slate-200 p-3 flex flex-col justify-between hover:shadow-md hover:border-emerald-300 transition-all duration-200 group relative cursor-pointer"
              >
                <div className="w-full aspect-square rounded-lg bg-slate-100 overflow-hidden relative mb-2.5">
                  <img
                    src={
                      product.image ||
                      "https://images.unsplash.com/photo-1610348725531-843dff563e2c?w=400&q=80"
                    }
                    alt={product.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                  />
                  <button
                    onClick={(e) => e.stopPropagation()}
                    className="absolute top-2 right-2 p-1.5 bg-white/90 hover:bg-white rounded-full text-slate-400 hover:text-rose-500 shadow-2xs transition"
                  >
                    <Heart size={14} />
                  </button>
                </div>

                <div className="space-y-1.5 px-0.5 flex-1 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between gap-1 mb-1 flex-wrap">
                      <span className="text-[9px] font-black tracking-wider uppercase text-emerald-600 block bg-emerald-50 px-1.5 py-0.5 rounded">
                        {product.category}
                      </span>
                      {product.stock_quantity !== undefined && (
                        <span
                          className={`text-[9px] font-bold px-1.5 py-0.5 rounded ${
                            product.stock_quantity <= 5
                              ? "bg-amber-50 text-amber-700"
                              : "bg-slate-100 text-slate-600"
                          }`}
                        >
                          Qty: {product.stock_quantity}
                        </span>
                      )}
                    </div>
                    <h3 className="text-xs font-black text-slate-800 line-clamp-2 group-hover:text-emerald-700 transition min-h-[32px]">
                      {product.name}
                    </h3>
                    {product.seller_name && (
                      <p className="text-[10px] text-slate-400 font-medium truncate mt-0.5">
                        By {product.seller_name}
                      </p>
                    )}
                  </div>
                  <div className="flex justify-between items-baseline pt-1">
                    <p className="text-xs font-black text-slate-900">
                      ₹{product.price}
                      <span className="text-[10px] font-medium text-slate-400">
                        /{product.unit || "kg"}
                      </span>
                    </p>
                    {product.rating && (
                      <span className="text-[10px] font-bold text-amber-500">
                        ★ {product.rating}
                      </span>
                    )}
                  </div>
                </div>

                <button
                  onClick={(e) => e.stopPropagation()}
                  className="w-full mt-3 bg-slate-900 hover:bg-emerald-600 text-white font-bold py-2 rounded-lg text-[10px] transition-colors duration-200 flex items-center justify-center gap-1.5"
                >
                  <ShoppingCart size={12} />
                  <span>Add to Cart</span>
                </button>
              </div>
            ))}
          </div>
        )}
      </main>

      {/* ─── FOOTER ─── */}
      <footer className="w-full bg-slate-900 border-t border-slate-800 text-slate-400 mt-auto py-8 px-4 md:px-8">
        <div className="w-full flex flex-col sm:flex-row justify-between items-center gap-4 text-center sm:text-left">
          <div className="space-y-0.5">
            <p className="text-xs font-black text-white uppercase tracking-wider">
              AgriHub Smart Marketplace
            </p>
            <p className="text-[10px] text-slate-500">
              Connecting regional farmers directly to rural and city consumers securely.
            </p>
          </div>
          <div className="text-[10px] text-slate-500 font-medium">
            &copy; 2026 AgriHub Inc. All rights reserved.
          </div>
        </div>
      </footer>
    </div>
  );
}