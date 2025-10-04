import React, { useState } from "react";
import { useNavigate } from "react-router-dom";

function AddProductList() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: "",
    description: "",
    price: "",
    discount_price: "",
    category: "",
    unit: "kg",
    stock: "",
    image: null,
  });

  const [imagePreview, setImagePreview] = useState(null);
  const [loading, setLoading] = useState(false);
  const [submissionStatus, setSubmissionStatus] = useState(null);

  const handleChange = (e) => {
    const { name, value, files } = e.target;
    if (name === "image" && files.length > 0) {
      const file = files[0];
      setFormData({ ...formData, image: file });
      setImagePreview(URL.createObjectURL(file));
    } else {
      setFormData({ ...formData, [name]: value });
    }
  };

  const handleClear = () => {
    setFormData({
      name: "",
      description: "",
      price: "",
      discount_price: "",
      category: "",
      unit: "kg",
      stock: "",
      image: null,
    });
    setImagePreview(null);
    setSubmissionStatus(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setSubmissionStatus(null);

    // Basic validation
    if (!formData.name || !formData.price || !formData.category || !formData.stock) {
      setSubmissionStatus({ type: "error", message: "Please fill out all required fields." });
      setLoading(false);
      return;
    }

    try {
      // In a real application, you would send formData to an API
      // Example API call using FormData for file upload
      const data = new FormData();
      for (const key in formData) {
        data.append(key, formData[key]);
      }
      
      console.log("Submitting form data:", formData);
      await new Promise(resolve => setTimeout(resolve, 1500)); // Simulate API call delay
      
      setSubmissionStatus({ type: "success", message: "Product added successfully!" });
      handleClear(); // Clear form on success
      
      // Optional: Navigate back to the dashboard after a short delay
      setTimeout(() => {
        navigate("/farmerdashboard");
      }, 2000);

    } catch (error) {
      console.error("Submission error:", error);
      setSubmissionStatus({ type: "error", message: "Failed to add product. Please try again." });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center p-6">
      <div className="w-full max-w-3xl bg-white shadow-lg rounded-2xl p-8">
        <h2 className="text-2xl font-bold text-gray-800 mb-6 text-center">
          🥦 Add New Product
        </h2>

        {submissionStatus && (
          <div
            className={`p-4 mb-4 rounded-lg text-center font-semibold ${
              submissionStatus.type === "success" ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"
            }`}
          >
            {submissionStatus.message}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Product Name */}
          <div>
            <label htmlFor="name" className="block text-gray-700 mb-2 font-medium">Product Name <span className="text-red-500">*</span></label>
            <input
              type="text"
              id="name"
              name="name"
              placeholder="Enter product name"
              value={formData.name}
              onChange={handleChange}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring focus:ring-green-300 transition-colors"
              required
            />
          </div>

          {/* Description */}
          <div>
            <label htmlFor="description" className="block text-gray-700 mb-2 font-medium">Description</label>
            <textarea
              id="description"
              name="description"
              placeholder="Enter product description"
              value={formData.description}
              onChange={handleChange}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring focus:ring-green-300 transition-colors"
              rows="3"
            ></textarea>
          </div>

          {/* Price & Discount */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label htmlFor="price" className="block text-gray-700 mb-2 font-medium">Price <span className="text-red-500">*</span></label>
              <input
                type="number"
                id="price"
                name="price"
                placeholder="₹ Price"
                value={formData.price}
                onChange={handleChange}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring focus:ring-green-300 transition-colors"
                required
              />
            </div>
            <div>
              <label htmlFor="discount_price" className="block text-gray-700 mb-2 font-medium">Discount Price</label>
              <input
                type="number"
                id="discount_price"
                name="discount_price"
                placeholder="₹ Discount"
                value={formData.discount_price}
                onChange={handleChange}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring focus:ring-green-300 transition-colors"
              />
            </div>
          </div>

          {/* Category, Unit, & Stock */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label htmlFor="category" className="block text-gray-700 mb-2 font-medium">Category <span className="text-red-500">*</span></label>
              <select
                id="category"
                name="category"
                value={formData.category}
                onChange={handleChange}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg bg-white focus:ring focus:ring-green-300 transition-colors"
                required
              >
                <option value="">Select category</option>
                <option value="fruits">Fruits</option>
                <option value="vegetables">Vegetables</option>
                <option value="grains">Grains</option>
                <option value="dairy">Dairy</option>
              </select>
            </div>
            <div>
              <label htmlFor="unit" className="block text-gray-700 mb-2 font-medium">Unit</label>
              <select
                id="unit"
                name="unit"
                value={formData.unit}
                onChange={handleChange}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg bg-white focus:ring focus:ring-green-300 transition-colors"
              >
                <option value="kg">Kg</option>
                <option value="ltr">Litre</option>
                <option value="pkt">Packet</option>
                <option value="pcs">Pieces</option>
              </select>
            </div>
            <div>
              <label htmlFor="stock" className="block text-gray-700 mb-2 font-medium">Stock Quantity <span className="text-red-500">*</span></label>
              <input
                type="number"
                id="stock"
                name="stock"
                placeholder="Available stock"
                value={formData.stock}
                onChange={handleChange}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring focus:ring-green-300 transition-colors"
                required
              />
            </div>
          </div>

          {/* Image Upload */}
          <div>
            <label htmlFor="image" className="block text-gray-700 mb-2 font-medium">Upload Product Image</label>
            <input
              type="file"
              id="image"
              name="image"
              accept="image/*"
              onChange={handleChange}
              className="w-full text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-green-50 file:text-green-700 hover:file:bg-green-100"
            />
            {imagePreview && (
              <div className="mt-4 text-center">
                <img src={imagePreview} alt="Image Preview" className="w-32 h-32 object-cover rounded-lg mx-auto" />
                <p className="text-sm text-gray-500 mt-2">Image Preview</p>
              </div>
            )}
          </div>

          {/* Buttons */}
          <div className="flex justify-end space-x-4 pt-4">
            <button
              type="button"
              onClick={handleClear}
              className="px-6 py-3 bg-gray-200 text-gray-800 rounded-lg font-semibold hover:bg-gray-300 transition-colors"
            >
              Clear
            </button>
            <button
              type="submit"
              disabled={loading}
              className={`px-6 py-3 rounded-lg font-semibold transition-colors ${
                loading
                  ? "bg-green-400 cursor-not-allowed"
                  : "bg-green-600 text-white hover:bg-green-700"
              }`}
            >
              {loading ? "Adding..." : "Add Product"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default AddProductList;