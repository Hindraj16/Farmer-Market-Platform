import React, { useState } from "react";

// Dummy product data
const productsData = [
  { id: 1, name: "Apple", price: 100, discount_price: 80, category: "Fruits", image: "https://via.placeholder.com/120x120?text=Apple" },
  { id: 2, name: "Banana", price: 60, discount_price: 50, category: "Fruits", image: "https://via.placeholder.com/120x120?text=Banana" },
  { id: 3, name: "Carrot", price: 40, discount_price: 35, category: "Vegetables", image: "https://via.placeholder.com/120x120?text=Carrot" },
  { id: 4, name: "Potato", price: 30, discount_price: 25, category: "Vegetables", image: "https://via.placeholder.com/120x120?text=Potato" },
  { id: 5, name: "Milk", price: 50, discount_price: 45, category: "Dairy", image: "https://via.placeholder.com/120x120?text=Milk" },
  { id: 6, name: "Cheese", price: 200, discount_price: 180, category: "Dairy", image: "https://via.placeholder.com/120x120?text=Cheese" },
  { id: 7, name: "Grapes", price: 150, discount_price: 125, category: "Fruits", image: "https://via.placeholder.com/120x120?text=Grapes" },
  { id: 8, name: "Onion", price: 25, discount_price: 20, category: "Vegetables", image: "https://via.placeholder.com/120x120?text=Onion" },
  { id: 9, name: "Yogurt", price: 70, discount_price: 65, category: "Dairy", image: "https://via.placeholder.com/120x120?text=Yogurt" },
  { id: 10, name: "Spinach", price: 30, discount_price: 28, category: "Vegetables", image: "https://via.placeholder.com/120x120?text=Spinach" },
];

const categories = ["All", ...Array.from(new Set(productsData.map(p => p.category)))];

function ProductList() {
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [cart, setCart] = useState([]);

  const filteredProducts = selectedCategory === "All"
    ? productsData
    : productsData.filter(product => product.category === selectedCategory);

  const addToCart = (product) => {
    setCart(prevCart => {
      const existingProduct = prevCart.find(item => item.id === product.id);
      if (existingProduct) {
        return prevCart.map(item =>
          item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item
        );
      } else {
        return [...prevCart, { ...product, quantity: 1 }];
      }
    });
  };

  const removeFromCart = (productId) => {
    setCart(prevCart => prevCart.filter(item => item.id !== productId));
  };

  const updateQuantity = (productId, change) => {
    setCart(prevCart => {
      const updatedCart = prevCart.map(item =>
        item.id === productId ? { ...item, quantity: Math.max(1, item.quantity + change) } : item
      );
      return updatedCart;
    });
  };

  return (
    <div className="bg-gray-100 min-h-screen p-6">
      <h1 className="text-3xl font-bold text-center mb-6 text-green-700">
        🌾 Our Fresh Products
      </h1>

      {/* Category Filter Buttons */}
      <div className="flex flex-wrap justify-center mb-8 gap-4">
        {categories.map(cat => (
          <button
            key={cat}
            onClick={() => setSelectedCategory(cat)}
            className={`px-6 py-2 rounded-full font-semibold transition-colors
              ${selectedCategory === cat
                ? 'bg-green-600 text-white shadow-lg'
                : 'bg-white text-green-700 border border-green-600 hover:bg-green-50'
              }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Product Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
        {filteredProducts.length > 0 ? (
          filteredProducts.map(product => (
            <div
              key={product.id}
              className="bg-white rounded-2xl shadow-md hover:shadow-xl transition-shadow duration-300 p-4 flex flex-col"
            >
              <img
                src={product.image}
                alt={product.name}
                className="rounded-lg h-40 w-full object-cover mb-3"
              />
              <div className="flex-grow">
                <h2 className="text-lg font-semibold text-gray-800">{product.name}</h2>
                <p className="text-sm text-gray-500">{product.category}</p>
                <div className="mt-2 flex items-center space-x-2">
                  <span className="text-green-600 font-bold text-lg">
                    ₹{product.discount_price}
                  </span>
                  <span className="text-gray-500 line-through text-sm">
                    ₹{product.price}
                  </span>
                </div>
              </div>
              <button
                onClick={() => addToCart(product)}
                className="mt-4 w-full bg-green-600 text-white py-2 rounded-xl font-semibold hover:bg-green-700 transition-colors"
              >
                Add to Cart 🛒
              </button>
            </div>
          ))
        ) : (
          <p className="col-span-full text-center text-gray-500 text-xl py-10">
            No products found in this category.
          </p>
        )}
      </div>

      {/* Cart Display */}
      {cart.length > 0 && (
        <div className="mt-12 bg-white rounded-xl shadow-lg p-6">
          <h2 className="text-2xl font-bold text-green-700 mb-4">Your Cart ({cart.length})</h2>
          <div className="space-y-4">
            {cart.map(item => (
              <div key={item.id} className="flex items-center justify-between border-b pb-4 last:border-b-0 last:pb-0">
                <div className="flex items-center space-x-4">
                  <img src={item.image} alt={item.name} className="w-16 h-16 object-cover rounded-lg" />
                  <div>
                    <h3 className="font-semibold text-lg">{item.name}</h3>
                    <p className="text-green-600 font-bold">₹{item.discount_price}</p>
                  </div>
                </div>
                <div className="flex items-center space-x-4">
                  <div className="flex items-center space-x-2">
                    <button
                      onClick={() => updateQuantity(item.id, -1)}
                      className="px-2 py-1 bg-gray-200 rounded-md hover:bg-gray-300"
                    >
                      -
                    </button>
                    <span>{item.quantity}</span>
                    <button
                      onClick={() => updateQuantity(item.id, 1)}
                      className="px-2 py-1 bg-gray-200 rounded-md hover:bg-gray-300"
                    >
                      +
                    </button>
                  </div>
                  <button
                    onClick={() => removeFromCart(item.id)}
                    className="text-red-600 hover:text-red-800 transition-colors"
                  >
                    Remove
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default ProductList;