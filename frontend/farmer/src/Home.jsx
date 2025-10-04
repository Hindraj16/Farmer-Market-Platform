// import React from "react";
import Header from "./Header";
import { Swiper, SwiperSlide } from "swiper/react";
import "swiper/css";
import "swiper/css/navigation";
import { Navigation, Autoplay } from "swiper/modules";
import { useState } from "react";
import { useNavigate } from "react-router-dom";

function Home() {
  const navigate = useNavigate();

  // Example product list
  const [products] = useState([
    {
      id: 1,
      name: "Chili",
      description: "Fresh and organic red chilies",
      price: 120,
      discountPrice: 90,
      image: "/images/products/a2.jpg",
      showImg: false,
    },
    {
      id: 2,
      name: "Turmeric",
      description: "Organic turmeric root & powder",
      price: 200,
      discountPrice: 150,
      image: "/images/products/a3.jpg",
      showImg: false,
    },
    {
      id: 3,
      name: "Chili Powder",
      description: "Pure homemade chili powder",
      price: 300,
      discountPrice: 250,
      image: "/images/products/a4.jpg",
      showImg: false,
    },
    {
      id: 4,
      name: "Seeds",
      description: "Mixed organic seeds",
      price: 180,
      discountPrice: 150,
      image: "/images/products/seed.jpg",
      showImg: false,
    },
  ]);

  // Add to Cart
  const addToCart = (product) => {
    let cart = JSON.parse(localStorage.getItem("cart")) || [];
    cart.push(product);
    localStorage.setItem("cart", JSON.stringify(cart));
    alert(`${product.name} added to cart`);
  };

  // Handle Add to Cart
  const handleAddToCart = (product) => {
    // if (!user) {
    //   alert("Please login now to add products to cart!");
    //   return;
    // }
    let cart = JSON.parse(localStorage.getItem("cart")) || [];
    cart.push(product);
    localStorage.setItem("cart", JSON.stringify(cart));
    alert(`${product.name} added to cart`);
    navigate("/home");
  };

  // Add to Wishlist
  const addToWishlist = (product) => {
    let wishlist = JSON.parse(localStorage.getItem("wishlist")) || [];
    wishlist.push(product);
    localStorage.setItem("wishlist", JSON.stringify(wishlist));
    alert(`${product.name} added to wishlist`);
  };

  // Navigate to Product Details
  const openProductDetails = (id) => {
    navigate(`/product/${id}`);
  };

  return (
    <div>
      <Header />
      <div className="min-h-screen bg-gradient-to-br from-blue-200 via-purple-200 to-pink-200">
        {/* Hero Section */}
        <section className="bg-green-100 py-20">
          <div className="container mx-auto flex flex-col md:flex-row items-center px-6">
            {/* Text */}
            <div className="flex-1 mb-10 md:mb-0">
              <h1 className="text-4xl md:text-5xl font-bold text-green-800 mb-6">
                Fresh From Farms to Your Table 
              </h1>
              <p className="text-gray-700 mb-6">
                Buy fresh, organic, and locally grown products directly from farmers.
              </p>
              <button className="px-6 py-3 bg-green-700 text-white rounded-lg shadow hover:bg-green-800">
                Shop Now
              </button>
            </div>

            {/* Image Slider */}
            <div className="flex-1 w-full md:w-1/2">
              <Swiper
                modules={[Navigation, Autoplay]}
                autoplay={{ delay: 3000 }}
                loop={true}
                navigation
                className="rounded-2xl shadow-lg relative"
              >
                <SwiperSlide>
                  <img
                    src="/public/images/products/seed.jpg"
                    alt="Fresh Vegetables"
                    className="rounded-2xl object-cover w-full h-80"
                  />
                </SwiperSlide>
                <SwiperSlide>
                  <img
                    src="/public/images/products/a3.jpg"
                    alt="Fresh Fruits"
                    className="rounded-2xl object-cover w-full h-80"
                  />
                </SwiperSlide>
                <SwiperSlide>
                  <img
                    src="/public/images/products/a2.jpg"
                    alt="Organic Products"
                    className="rounded-2xl object-cover w-full h-80"
                  />
                </SwiperSlide>
              </Swiper>
            </div>
          </div>
        </section>

        {/* Featured Products 
        <section className="container mx-auto py-16 px-6">
          <h2 className="text-3xl font-bold text-center mb-10 text-green-800">
            Featured Products
          </h2>*
          <div className="grid gap-8 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
            {["a2", "a3", "a4", "seed"].map((item, index) => (
            < key={index} className="bg-white rounded-xl shadow hover:shadow-lg p-5 text-center">
              <img
                src={`/images/Products/${item}.jpg`}
                alt={item}
                className="mx-auto mb-4 rounded-lg"
              />
              <h3 className="text-lg font-semibold capitalize">{item}</h3>
              <p className="text-gray-600">Fresh and organic</p>
              <button className="mt-3 px-4 py-2 bg-green-700 text-white rounded-lg hover:bg-green-800">
                Add to Cart
              </button>*/

        /* Featured Products */}
        <section className="container mx-auto py-16 px-6">
          <h2 className="text-3xl font-bold text-center mb-10 text-green-800">
            Featured Products
          </h2>

          <div className="grid gap-8 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
            {products.map((product) => (
              <div
                key={product.id}
                className="bg-white rounded-xl shadow hover:shadow-lg p-5 text-center cursor-pointer transition-transform transform hover:scale-105"
              >
                {/* Image */}
                <img
                  src={product.image}
                  alt={product.name}
                  className="mx-auto mb-4 rounded-lg h-40 w-full object-cover"
                  onClick={() => openProductDetails(product.id)}
                />

                {/* Name */}
                <h3 className="text-lg font-semibold">{product.name}</h3>

                {/* Description */}
                <p className="text-gray-600 text-sm mb-2">
                  {product.description}
                </p>

                {/* Price */}
                <div className="flex items-center justify-center space-x-3 mb-3">
                  <span className="text-xl font-bold text-green-700">
                    ₹{product.discountPrice}
                  </span>
                  <span className="text-sm line-through text-gray-400">
                    ₹{product.price}
                  </span>
                </div>

                {/* Buttons */}
                <div className="flex justify-between">
                  <button
                    className="px-4 py-2 bg-green-700 text-white rounded-lg hover:bg-green-800"
                    onClick={() => addToCart(product)}
                  >
                    Add to Cart
                  </button>
                  <button
                    className="px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600"
                    onClick={() => addToWishlist(product)}
                  >
                    Wishlist
                  </button>
                </div>
              </div>
            ))}
          </div>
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
    </div>
  );
}

export default Home;
