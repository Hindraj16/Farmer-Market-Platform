import React from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useProducts } from "../context/ProductContext";
import Header from "./components/Header";
import { ArrowLeft, ShoppingCart, Heart, Shield, Truck, Calendar, ShoppingBag } from "lucide-react";

export default function ProductDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { products } = useProducts();

  // Find target product from Context state
  const product = products.find((p) => String(p.id) === String(id));

  if (!product) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col font-sans">
        <Header />
        <div className="flex-1 flex flex-col items-center justify-center py-20">
          <ShoppingBag className="text-slate-300 mb-4" size={48} />
          <p className="text-sm font-bold text-slate-500">Product not found listing database parameters.</p>
          <button 
            onClick={() => navigate("/")} 
            className="mt-4 px-4 py-2 bg-emerald-600 text-white text-xs font-bold rounded-xl shadow-xs"
          >
            Return Home
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans text-slate-800 w-full">
      <Header />

      <main className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex-1">
        {/* Back Button Operations */}
        <button 
          onClick={() => navigate(-1)} 
          className="inline-flex items-center gap-2 text-xs font-bold text-slate-600 hover:text-emerald-600 transition mb-6"
        >
          <ArrowLeft size={16} /> Back to Products
        </button>

        {/* Layout Grid Split */}
        <div className="bg-white border border-slate-200 rounded-2xl shadow-xs overflow-hidden flex flex-col md:flex-row max-w-5xl mx-auto">
          
          {/* Gallery frame showcasing images */}
          <div className="w-full md:w-1/2 bg-slate-100 relative aspect-square md:aspect-auto min-h-[350px]">
            <img 
              src={product.image || "https://images.unsplash.com/photo-1610348725531-843dff563e2c?w=800&q=80"} 
              alt={product.name} 
              className="w-full h-full object-cover"
            />
          </div>

          {/* Details Spec Info */}
          <div className="w-full md:w-1/2 p-6 sm:p-8 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between gap-2 mb-3">
                <span className="bg-emerald-50 text-emerald-700 text-[10px] font-black uppercase tracking-wider px-2.5 py-1 rounded">
                  {product.category}
                </span>
                {product.rating && (
                  <span className="text-sm font-bold text-amber-500">★ {product.rating}</span>
                )}
              </div>

              <h1 className="text-xl sm:text-2xl font-black text-slate-900 leading-tight mb-2">
                {product.name}
              </h1>

              {product.seller_name && (
                <p className="text-xs text-slate-400 font-medium mb-4">
                  Harvested By: <span className="text-emerald-600 font-extrabold">{product.seller_name}</span>
                </p>
              )}

              <p className="text-2xl font-black text-slate-900 mb-6">
                ₹{product.price}
                <span className="text-sm font-medium text-slate-400"> / {product.unit || "kg"}</span>
              </p>

              {/* Dynamic Badges Block */}
              <div className="border-t border-slate-100 pt-6 space-y-3 text-xs">
                <div className="flex items-center gap-2.5 text-slate-600">
                  <Calendar size={16} className="text-emerald-600 shrink-0" />
                  <span><strong>Stock Availability:</strong> {product.stock_quantity ?? 0} units left in regional market fields</span>
                </div>
                <div className="flex items-center gap-2.5 text-slate-600">
                  <Truck size={16} className="text-emerald-600 shrink-0" />
                  <span><strong>Logistic Route:</strong> Direct local transit to consumer hubs within 24 hours</span>
                </div>
                <div className="flex items-center gap-2.5 text-slate-600">
                  <Shield size={16} className="text-emerald-600 shrink-0" />
                  <span><strong>Quality Parameter:</strong> 100% freshly certified eco-farmed agricultural metrics</span>
                </div>
              </div>
            </div>

            {/* Action Buttons Interface */}
            <div className="mt-8 pt-6 border-t border-slate-100 flex gap-3">
              <button 
            onClick={() => navigate("/cart", { 
                state: { 
                cart: [{
                    id: product.id,
                    name: product.name,
                    price: product.price,
                    discount_price: product.discount_price,
                    image: product.image,
                    quantity: 1 // Default initial product count
                }] 
                } 
            })} 
            className="flex-1 bg-slate-900 hover:bg-emerald-600 text-white font-bold py-3.5 rounded-xl text-xs transition-colors duration-200 flex items-center justify-center gap-2 shadow-xs"
            >
            <ShoppingCart size={14} /> Add item to Cart
            </button>
            <button className="p-3 bg-slate-100 hover:bg-rose-50 rounded-xl text-slate-400 hover:text-rose-600 border border-transparent hover:border-rose-100 transition">
                <Heart size={16} />
            </button>
            </div>
          </div>

        </div>
      </main>

      <footer className="w-full bg-slate-900 border-t border-slate-800 text-slate-400 mt-auto py-6 px-4">
        <div className="max-w-7xl mx-auto text-center text-[10px] text-slate-500 font-medium">
          &copy; 2026 AgriHub Inc. All rights reserved.
        </div>
      </footer>
    </div>
  );
}