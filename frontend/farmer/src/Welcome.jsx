import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Swiper, SwiperSlide } from "swiper/react";
import { Autoplay, Navigation } from "swiper/modules";
import "swiper/css";
import "swiper/css/navigation";

import Header from "./Header";

function Welcome() {
  const [loading, setLoading] = useState(true);
  const [user] = useState(null); // check if user logged in
  const navigate = useNavigate();

  // Sample product list (later fetch from backend)
  const products = [
    {
      id: 1,
      name: "Fresh Tomatoes",
      price: 120,
      discountPrice: 90,
      offer: "Limited Time Offer!",
      image: "/images/products/tomatoes.jpg",
    },
    {
      id: 2,
      name: "Organic Potatoes",
      price: 100,
      discountPrice: 75,
      offer: "50% OFF Today!",
      image: "/images/products/potatoes.jpg",
    },
    {
      id: 3,
      name: "Fresh Bananas",
      price: 80,
      discountPrice: 60,
      offer: "Deal of the Day",
      image: "/images/products/bananas.jpg",
    },
    {
      id: 4,
      name: "Premium Rice",
      price: 200,
      discountPrice: 150,
      offer: "Flash Sale",
      image: "/images/products/rice.jpg",
    },
  ];

  // Show loading for 2s, then welcome
  useEffect(() => {
    setTimeout(() => setLoading(false), 2000);
  }, []);

  // Handle Add to Cart
  const handleAddToCart = (product) => {
    if (!user) {
      alert("⚠️ Please login now to add products to cart!");
      return;
    }
    let cart = JSON.parse(localStorage.getItem("cart")) || [];
    cart.push(product);
    localStorage.setItem("cart", JSON.stringify(cart));
    alert(`${product.name} added to cart`);
    navigate("/home");
  };

  return (
    <div>
      <Header />

      {/* Loading Section */}
      {loading ? (
        <div className="flex items-center justify-center h-screen bg-green-50">
          <h1 className="text-3xl font-bold text-green-700 animate-pulse">
            Welcome to website...
          </h1>
        </div>
      ) : (
        <div className="min-h-screen bg-gradient-to-br from-green-100 via-purple-100 to-pink-100">
          {/* Hero Section */}
          <section className="text-center py-12">
            <h1 className="text-4xl font-bold text-green-800 mb-4">
              Fresh From Farms to Your Table
            </h1>
            <p className="text-lg text-gray-700 mb-6">
              Buy fresh, organic, and locally grown products directly from
              farmers.
            </p>
            <button
              onClick={() => (user ? navigate("/home") : alert("Please login now"))}
              className="px-6 py-3 bg-green-700 text-white rounded-lg shadow hover:bg-green-800"
            >
              Shop Now
            </button>
          </section>

          {/* Product Slider */}
          <section className="container mx-auto px-6 py-10">
            <h2 className="text-2xl font-bold text-center mb-6 text-green-800">
              Limited Time Offers
            </h2>
            <Swiper
              modules={[Autoplay, Navigation]}
              autoplay={{ delay: 3000 }}
              loop={true}
              navigation
              spaceBetween={20}
              slidesPerView={1}
              breakpoints={{
                640: { slidesPerView: 2 },
                1024: { slidesPerView: 3 },
              }}
              className="rounded-xl shadow-lg"
            >
              {products.map((product) => (
                <SwiperSlide key={product.id}>
                  <div className="bg-white rounded-xl shadow-lg p-5 text-center">
                    <img
                      src={product.image}
                      alt={product.name}
                      className="w-full h-40 object-cover rounded-lg mb-4"
                    />
                    <h3 className="text-lg font-semibold">{product.name}</h3>
                    <p className="text-gray-600 text-sm mb-2">
                      {product.offer}
                    </p>
                    <div className="flex justify-center space-x-3 mb-3">
                      <span className="text-xl font-bold text-green-700">
                        ₹{product.discountPrice}
                      </span>
                      <span className="text-sm line-through text-gray-400">
                        ₹{product.price}
                      </span>
                    </div>
                    <button
                      className="mt-3 px-4 py-2 bg-green-700 text-white rounded-lg hover:bg-green-800"
                      onClick={() => handleAddToCart(product)}
                    >
                      Add to Cart
                    </button>
                  </div>
                </SwiperSlide>
              ))}
            </Swiper>
          </section>
        </div>
      )}
    </div>
  );
}

export default Welcome;
