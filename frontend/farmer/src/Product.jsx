import { useLocation, useNavigate } from "react-router-dom";
import { ArrowLeft, ShoppingCart, Star, Tag, User } from "lucide-react";

function ProductsPage() {
  const location = useLocation();
  const navigate = useNavigate();

  // Guard clause against direct page access without state
  const { selectedProduct, allProducts = [], farmers = {} } = location.state || {};

  if (!selectedProduct) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50 p-4 text-center">
        <h2 className="text-2xl font-bold mb-4">No Product Selected</h2>
        <button onClick={() => navigate("/")} className="bg-green-600 text-white px-6 py-2 rounded-xl font-bold">
          Return to Marketplace
        </button>
      </div>
    );
  }

  // Find related products matching the same category, excluding the main item itself
  const relatedProducts = allProducts.filter(
    (item) => item.cat === selectedProduct.cat && item.id !== selectedProduct.id
  );

  const productFarmer = farmers[selectedProduct.farmerId];

  return (
    <div className="min-h-screen bg-[#fcfdfb] pt-24 pb-16 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-12">
        
        {/* Back Link Button */}
        <button onClick={() => navigate("/")} className="inline-flex items-center gap-2 text-sm font-bold text-slate-600 hover:text-green-600 transition">
          <ArrowLeft size={16} /> Back to Marketplace Home
        </button>

        {/* Selected Product Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12 bg-white border border-slate-100 rounded-[2.5rem] p-6 sm:p-8 shadow-sm">
          <div className="h-80 sm:h-96 rounded-[2rem] overflow-hidden bg-slate-50">
            <img src={selectedProduct.img} alt={selectedProduct.name} className="w-full h-full object-cover" />
          </div>

          <div className="flex flex-col justify-between py-2 space-y-6">
            <div className="space-y-4">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-green-700 bg-green-50 px-3 py-1 rounded-full">
                <Tag size={12} /> {selectedProduct.cat}
              </span>
              <h1 className="text-3xl sm:text-4xl font-black text-slate-900">{selectedProduct.name}</h1>
              
              <div className="flex items-center gap-2 text-sm font-bold text-yellow-500">
                <Star size={16} fill="currentColor" /> {selectedProduct.rating} <span className="text-slate-400 font-normal">(Verified Yield)</span>
              </div>

              {productFarmer && (
                <div className="p-4 bg-slate-50 border border-slate-100 rounded-2xl space-y-1">
                  <p className="text-xs font-bold text-slate-400 flex items-center gap-1 uppercase tracking-tight">
                    <User size={12} /> Producer Origin
                  </p>
                  <h4 className="font-bold text-slate-800 text-base">{productFarmer.name}</h4>
                  <p className="text-xs text-slate-500">{productFarmer.location}</p>
                </div>
              )}
            </div>

            <div className="pt-6 border-t border-slate-100 flex items-center justify-between gap-4">
              <div>
                <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Direct Price</p>
                <span className="text-3xl sm:text-4xl font-black text-slate-900">₹{selectedProduct.price}</span>
              </div>
              <button className="flex-1 sm:flex-initial px-8 py-4 bg-slate-900 text-white font-bold rounded-2xl shadow-lg hover:bg-green-600 transition flex items-center justify-center gap-3">
                <ShoppingCart size={20} /> Add to Order Basket
              </button>
            </div>
          </div>
        </div>

        {/* RELATED PRODUCTS LOGIC SECTION */}
        <div className="space-y-6 pt-6">
          <div>
            <h2 className="text-2xl sm:text-3xl font-black text-slate-900">Related <span className="text-green-600">Fresh Picks</span></h2>
            <p className="text-sm text-slate-500">Other available options from the "{selectedProduct.cat}" collection.</p>
          </div>

          {relatedProducts.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {relatedProducts.map((item) => (
                <div key={item.id} className="bg-white rounded-[2rem] p-3 border border-slate-100 hover:border-green-100 shadow-sm transition flex flex-col justify-between">
                  <div>
                    {/* Clicking a related product re-routes and swaps the view to that item */}
                    <div 
                      onClick={() => navigate("/products", { state: { selectedProduct: item, allProducts, farmers } })}
                      className="h-44 rounded-[1.2rem] overflow-hidden bg-slate-50 cursor-pointer"
                    >
                      <img src={item.img} alt={item.name} className="w-full h-full object-cover" />
                    </div>
                    <div className="pt-3 px-1">
                      <p className="text-[10px] font-extrabold text-green-600 uppercase tracking-widest">{item.cat}</p>
                      <h4 
                        onClick={() => navigate("/products", { state: { selectedProduct: item, allProducts, farmers } })}
                        className="text-base font-black mt-0.5 text-slate-800 hover:text-green-600 cursor-pointer line-clamp-1"
                      >
                        {item.name}
                      </h4>
                    </div>
                  </div>
                  <div className="pt-3 px-1 flex items-center justify-between mt-4 border-t border-slate-50">
                    <span className="text-lg font-black text-slate-900">₹{item.price}</span>
                    <button className="bg-slate-900 text-white p-2.5 rounded-xl hover:bg-green-600 transition">
                      <ShoppingCart size={14} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12 bg-slate-50 rounded-[2rem] text-slate-400 text-sm font-medium border border-dashed">
              No additional matching items listed in this specific category right now.
            </div>
          )}
        </div>

      </div>
    </div>
  );
}

export default ProductsPage;