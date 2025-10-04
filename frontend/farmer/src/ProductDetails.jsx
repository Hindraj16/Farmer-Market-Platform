import React, { useState } from "react";
import { Star, ShoppingCart, Heart } from "lucide-react";

export default function ProductDetails() {
  const [selectedImage, setSelectedImage] = useState(
    "https://images.unsplash.com/photo-1606788075761-1a9078c2e94d"
  );

  const product = {
    name: "Fresh Organic Apples",
    category: "Fruits",
    price: 250,
    discountPrice: 199,
    rating: 4.5,
    reviewsCount: 24,
    description:
      "These organic apples are freshly harvested from local farms. Juicy, sweet, and rich in nutrients, they are perfect for your healthy lifestyle.",
    images: [
      "https://images.unsplash.com/photo-1606788075761-1a9078c2e94d",
      "https://images.unsplash.com/photo-1603022201900-f0e3e410b879",
      "https://images.unsplash.com/photo-1617196034760-b872a76e2aab",
    ],
  };

  return (
    <div className="max-w-7xl mx-auto px-6 py-10">
      {/* Layout Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
        {/* Left: Images */}
        <div>
          <img
            src={selectedImage}
            alt="Product"
            className="w-full h-96 object-cover rounded-2xl shadow-lg"
          />
          <div className="flex gap-3 mt-4">
            {product.images.map((img, index) => (
              <img
                key={index}
                src={img}
                alt="Thumbnail"
                onClick={() => setSelectedImage(img)}
                className={`w-20 h-20 rounded-xl cursor-pointer border-2 ${
                  selectedImage === img ? "border-green-500" : "border-gray-200"
                }`}
              />
            ))}
          </div>
        </div>

        {/* Right: Details */}
        <div className="space-y-6">
          {/* Category */}
          <span className="text-sm text-green-600 uppercase font-medium">
            {product.category}
          </span>

          {/* Name */}
          <h1 className="text-3xl font-bold text-gray-800">
            {product.name}
          </h1>

          {/* Rating */}
          <div className="flex items-center gap-2">
            <div className="flex text-yellow-400">
              {[...Array(5)].map((_, i) => (
                <Star
                  key={i}
                  size={20}
                  fill={i < Math.floor(product.rating) ? "currentColor" : "none"}
                />
              ))}
            </div>
            <span className="text-gray-600">
              {product.rating} ({product.reviewsCount} reviews)
            </span>
          </div>

          {/* Price */}
          <div className="flex items-center gap-4">
            <span className="text-3xl font-bold text-green-600">
              ₹{product.discountPrice}
            </span>
            <span className="text-lg line-through text-gray-400">
              ₹{product.price}
            </span>
          </div>

          {/* Description */}
          <p className="text-gray-700 leading-relaxed">
            {product.description}
          </p>

          {/* Actions */}
          <div className="flex gap-4">
            <button className="flex items-center gap-2 bg-green-600 text-white px-6 py-3 rounded-2xl shadow-md hover:bg-green-700 transition">
              <ShoppingCart size={20} /> Add to Cart
            </button>
            <button className="flex items-center gap-2 border border-gray-300 px-6 py-3 rounded-2xl hover:bg-gray-100 transition">
              <Heart size={20} /> Wishlist
            </button>
          </div>
        </div>
      </div>

      {/* Reviews */}
      <div className="mt-12">
        <h2 className="text-2xl font-semibold text-gray-800 mb-4">
          Customer Reviews
        </h2>
        <div className="space-y-4">
          <div className="p-4 border rounded-xl shadow-sm">
            <p className="font-medium">John Doe</p>
            <p className="text-sm text-gray-600">⭐️⭐️⭐️⭐️⭐️</p>
            <p className="text-gray-700 mt-2">
              Amazing quality apples! Super fresh and tasty.
            </p>
          </div>
          <div className="p-4 border rounded-xl shadow-sm">
            <p className="font-medium">Sarah Khan</p>
            <p className="text-sm text-gray-600">⭐️⭐️⭐️⭐️</p>
            <p className="text-gray-700 mt-2">
              Loved it, but delivery took a bit longer.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
