import React, { useState, useEffect, useRef } from 'react';
import { Upload, Plus, Trash2, CheckCircle, Edit3, Loader2, RefreshCw, X, AlertCircle, Images } from 'lucide-react';
import { createProduct, updateProduct, deleteProduct } from "../utils/apiClient";
import { useProducts } from '../context/ProductContext';

export default function AddProduct({ preselectedProduct = null, onOperationComplete = null }) {
  const { products, refreshProducts } = useProducts();
  const fileInputRef = useRef(null);
  const galleryInputRef = useRef(null);
  
  // Operational UI feedback states
  const [loading, setLoading] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [status, setStatus] = useState({ type: null, title: "", desc: "" });
  
  // File stream binary trackers
  const [selectedFile, setSelectedFile] = useState(null);
  const [imagePreview, setImagePreview] = useState("");
  
  // Multiple Gallery Images Trackers
  const [galleryFiles, setGalleryFiles] = useState([]); // holds File objects for new uploads
  const [galleryPreviews, setGalleryPreviews] = useState([]); // holds URLs/Paths for UI rendering

  // Enhanced data structure mapped directly onto professional e-commerce requirements
  const [formData, setFormData] = useState({
    title: '', 
    sku: '', 
    category: 'Vegetables', 
    standardPrice: '', 
    salesPrice: '',
    costPrice: '',
    totalStock: '', 
    weightMetric: 'Kg', 
    description: '', 
    shelfLife: '', 
    farmLocation: '',
    farmName: '',
    farmingMethod: 'Organic',
    harvestDate: new Date().toISOString().split('T')[0],
    minOrderQty: '1',
    maxOrderQty: '',
    qualityGrade: 'Premium',
    isDeliveryAvailable: 'Yes',
    productStatus: 'Active',
    tags: []
  });

  const availableCategories = [
    "Vegetables", "Fruits", "Grains & Cereals", "Dairy & Poultry", 
    "Spices", "Flowers", "Organic Honey & Oils", "Seeds"
  ];

  const availableTags = ["Organic", "Fresh", "Seasonal", "Chemical-Free"];

  // Watch for external update requests injected from a parent dashboard
  useEffect(() => {
    if (preselectedProduct) {
      handleEditSelect(preselectedProduct);
    }
  }, [preselectedProduct]);

  useEffect(() => {
    if (refreshProducts) refreshProducts();
  }, []);

  const showStatus = (type, title, desc) => {
    setStatus({ type, title, desc });
    setTimeout(() => setStatus({ type: null, title: "", desc: "" }), 5000);
  };

  // Professional feature: Auto-generate SKU based on parameters
  const generateSKU = () => {
    if (!formData.title) {
      showStatus("error", "SKU Generation Failed", "Please enter a product title first.");
      return;
    }
    const cleanTitle = formData.title.substring(0, 3).toUpperCase().replace(/[^A-Z0-9]/g, 'X');
    const cleanCat = formData.category.substring(0, 3).toUpperCase();
    const randDigits = Math.floor(1000 + Math.random() * 9000);
    const autoSku = `FM-${cleanCat}-${cleanTitle}-${randDigits}`;
    setFormData(prev => ({ ...prev, sku: autoSku }));
  };

  const handleTagToggle = (tag) => {
    setFormData(prev => {
      const isSelected = prev.tags.includes(tag);
      return {
        ...prev,
        tags: isSelected ? prev.tags.filter(t => t !== tag) : [...prev.tags, tag]
      };
    });
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        showStatus("error", "File Too Large", "Please select a main image smaller than 5MB.");
        return;
      }
      setSelectedFile(file);
      setImagePreview(URL.createObjectURL(file));
    }
  };

  const handleGalleryChange = (e) => {
    const files = Array.from(e.target.files);
    
    // Rule validation: Max 5 images limit
    if (galleryPreviews.length + files.length > 5) {
      showStatus("error", "Limit Exceeded", "You can upload a maximum of 5 gallery images.");
      return;
    }

    const validatedFiles = [];
    const validatedPreviews = [];

    for (const file of files) {
      if (file.size > 5 * 1024 * 1024) {
        showStatus("error", "File Too Large", `${file.name} exceeds the 5MB size limit.`);
        continue;
      }
      validatedFiles.push(file);
      validatedPreviews.push(URL.createObjectURL(file));
    }

    setGalleryFiles(prev => [...prev, ...validatedFiles]);
    setGalleryPreviews(prev => [...prev, ...validatedPreviews]);
  };

  const removeGalleryItem = (indexToRemove) => {
    // Determine if the item is an existing backend string URL or a newly added local file preview
    const previewItem = galleryPreviews[indexToRemove];
    
    setGalleryPreviews(prev => prev.filter((_, idx) => idx !== indexToRemove));
    
    // If it was a newly chosen file, calculate its relative offset index inside galleryFiles array
    if (previewItem.startsWith('blob:')) {
      // Find how many blob files came before this one to map correctly to galleryFiles array
      const localFileIndex = galleryPreviews
        .slice(0, indexToRemove)
        .filter(p => p.startsWith('blob:')).length;
        
      setGalleryFiles(prev => prev.filter((_, idx) => idx !== localFileIndex));
    }
  };

  const prepareMultipartData = () => {
    const data = new FormData();
    data.append('name', formData.title);
    data.append('category', formData.category); 
    data.append('price', parseFloat(formData.salesPrice || formData.standardPrice || 0));
    data.append('original_price', parseFloat(formData.standardPrice || 0));
    data.append('cost_price', parseFloat(formData.costPrice || 0));
    data.append('unit', formData.weightMetric);
    data.append('stock_quantity', parseInt(formData.totalStock || 0, 10));
    data.append('sku', formData.sku);
    data.append('description', formData.description);
    data.append('shelf_life', formData.shelfLife);
    data.append('farm_location', formData.farmLocation);
    data.append('farm_name', formData.farmName);
    data.append('farming_method', formData.farmingMethod);
    data.append('harvest_date', formData.harvestDate);
    data.append('min_order_quantity', parseInt(formData.minOrderQty || 1, 10));
    data.append('max_order_quantity', formData.maxOrderQty ? parseInt(formData.maxOrderQty, 10) : '');
    data.append('quality_grade', formData.qualityGrade);
    data.append('delivery_available', formData.isDeliveryAvailable === 'Yes');
    data.append('status', formData.productStatus);
    data.append('tags', JSON.stringify(formData.tags));
    
    if (selectedFile) {
      data.append('image', selectedFile);
    }

    // Append newly uploaded gallery files
    galleryFiles.forEach((file) => {
      data.append('gallery_images', file);
    });

    // Send retained existing structural URL paths so backend knows not to delete them
    const existingGalleryUrls = galleryPreviews.filter(url => !url.startsWith('blob:'));
    data.append('retained_gallery_urls', JSON.stringify(existingGalleryUrls));

    return data;
  };

  const clearForm = () => {
    setFormData({
      title: '', sku: '', category: 'Vegetables', standardPrice: '', salesPrice: '', costPrice: '',
      totalStock: '', weightMetric: 'Kg', description: '', shelfLife: '', farmLocation: '',
      farmName: '', farmingMethod: 'Organic', harvestDate: new Date().toISOString().split('T')[0],
      minOrderQty: '1', maxOrderQty: '', qualityGrade: 'Premium', isDeliveryAvailable: 'Yes',
      productStatus: 'Active', tags: []
    });
    setSelectedFile(null);
    setImagePreview("");
    setGalleryFiles([]);
    setGalleryPreviews([]);
    setEditingId(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
    if (galleryInputRef.current) galleryInputRef.current.value = "";
    if (onOperationComplete) onOperationComplete();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const payload = prepareMultipartData();
      if(editingId){
        await updateProduct(editingId, payload);
        showStatus("success", "Product Updated", "Product updated successfully.");
      } else {
        await createProduct(payload);
        showStatus("success", "Product Added", "Product created successfully.");
      }
      clearForm();
      if(refreshProducts) await refreshProducts();
    } catch(err) {
      console.error("Product API Error:", err.response?.data || err);
      let message = "Unable to save product data lines.";
      if(err.response?.status === 401) message = "Login expired. Please login again.";
      if(err.response?.status === 403) message = "Access Denied: Action unauthorized.";
      if(err.response?.status === 400) message = JSON.stringify(err.response.data);
      showStatus("error", "Save Failed", message);
    } finally {
      setLoading(false);
    }
  };

  const handleEditSelect = (product) => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    setEditingId(product.id);
    setFormData({
      title: product.name || '',
      sku: product.sku || '',
      category: product.category?.name || product.category || 'Vegetables',
      standardPrice: product.original_price || product.price || '',
      salesPrice: product.price || '',
      costPrice: product.cost_price || '',
      totalStock: product.stock_quantity || '',
      weightMetric: product.unit || 'Kg',
      description: product.description || '',
      shelfLife: product.shelf_life || '', 
      farmLocation: product.farm_location || '',
      farmName: product.farm_name || '',
      farmingMethod: product.farming_method || 'Organic',
      harvestDate: product.harvest_date || new Date().toISOString().split('T')[0],
      minOrderQty: product.min_order_quantity || '1',
      maxOrderQty: product.max_order_quantity || '',
      qualityGrade: product.quality_grade || 'Premium',
      isDeliveryAvailable: product.delivery_available ? 'Yes' : 'No',
      productStatus: product.status || 'Active',
      tags: Array.isArray(product.tags) ? product.tags : typeof product.tags === 'string' ? JSON.parse(product.tags || '[]') : []
    });
    setSelectedFile(null);
    setImagePreview(product.image || "");
    
    // Hydrate existing gallery arrays from backend catalog records
    setGalleryFiles([]);
    let operationalGallery = [];
    if (Array.isArray(product.gallery_images)) {
      operationalGallery = product.gallery_images;
    } else if (typeof product.gallery_images === 'string') {
      try { operationalGallery = JSON.parse(product.gallery_images || '[]'); } catch(e) { operationalGallery = []; }
    }
    setGalleryPreviews(operationalGallery);
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this product entry permanently?")) return;
    try {
      await deleteProduct(id);
      showStatus("success", "Deleted", "Product removed successfully.");
      if(refreshProducts) await refreshProducts();
    } catch(err) {
      console.error(err);
      showStatus("error", "Delete Failed", "Unable to remove catalog row entry.");
    }
  };

  const getFarmerDisplayName = (farmerId) => {
    if (!farmerId) return 'System Catalog';
    switch (String(farmerId)) {
      case '2': return 'Farmer2';
      case '3': return 'Farmer1';
      default: return `Farmer (${farmerId})`;
    }
  };

 return (
    <div className="w-full space-y-8 p-4 md:p-8">
      {/* Header Metric Bar */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center bg-slate-50 border border-slate-200/60 p-5 rounded-2xl gap-4">
        <div>
          <h2 className="text-xl font-black text-slate-900">
            {editingId ? "Modify Existing Produce" : "Publish New Produce"}
          </h2>
          <p className="text-slate-500 text-xs mt-0.5">
            List items directly into your active seller catalog linked securely to your account profile.
          </p>
        </div>
        <div className="bg-white border border-slate-200 px-4 py-2.5 rounded-xl shadow-xs text-center min-w-[140px]">
          <span className="block text-[10px] text-slate-400 font-bold uppercase tracking-wider">
            Your Active Yields
          </span>
          <span className="text-xl font-black text-emerald-600">
            {products?.length || 0} Products
          </span>
        </div>
      </div>

      {status.type && (
        <div
          className={`p-4 rounded-xl flex items-center gap-3 border ${
            status.type === "success"
              ? "bg-emerald-50 border-emerald-200 text-emerald-800"
              : "bg-rose-50 border-rose-200 text-rose-800"
          }`}
        >
          {status.type === "success" ? (
            <CheckCircle className="w-5 h-5 flex-shrink-0 text-emerald-600" />
          ) : (
            <AlertCircle className="w-5 h-5 flex-shrink-0 text-rose-600" />
          )}
          <div className="flex-1">
            <p className="font-semibold text-sm">{status.title}</p>
            <p className="text-xs opacity-90">{status.desc}</p>
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Content Side: Left Columns */}
          <div className="lg:col-span-2 space-y-6">
            {/* 1. Basic Information Block */}
            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
              <h3 className="text-sm font-bold text-slate-900 border-b border-slate-100 pb-2 uppercase tracking-wide">
                Basic Information
              </h3>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-700">
                  Product Title / Name *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g., Organic Tomatoes"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  className="w-full px-4 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-700">
                    Category Sector *
                  </label>
                  <select
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    className="w-full px-4 py-2.5 border border-slate-200 rounded-xl bg-white text-sm focus:outline-none focus:border-emerald-500"
                  >
                    {availableCategories.map((cat) => (
                      <option key={cat}>{cat}</option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-700 flex justify-between">
                    <span>SKU Identifier</span>
                    <button
                      type="button"
                      onClick={generateSKU}
                      className="text-[10px] text-emerald-600 font-bold hover:underline"
                    >
                      Auto-Generate
                    </button>
                  </label>
                  <input
                    type="text"
                    placeholder="Auto or Custom (e.g. FM-VEG-TOM-4321)"
                    value={formData.sku}
                    onChange={(e) => setFormData({ ...formData, sku: e.target.value })}
                    className="w-full px-4 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-emerald-500 font-mono text-xs"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-700">
                  Product Description *
                </label>
                <textarea
                  rows="3"
                  required
                  placeholder="Detail production methodologies, crop varieties, flavors, and certifications..."
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="w-full px-4 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-emerald-500 resize-none"
                ></textarea>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-700 block">
                  Product Tags
                </label>
                <div className="flex flex-wrap gap-2 pt-1">
                  {availableTags.map((tag) => {
                    const active = formData.tags.includes(tag);
                    return (
                      <button
                        type="button"
                        key={tag}
                        onClick={() => handleTagToggle(tag)}
                        className={`px-3 py-1.5 rounded-lg border text-xs font-medium transition ${
                          active
                            ? "bg-emerald-50 border-emerald-500 text-emerald-700 font-bold"
                            : "bg-white border-slate-200 text-slate-600 hover:bg-slate-50"
                        }`}
                      >
                        {tag}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* 2. Stock and Quantity Configuration */}
            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
              <h3 className="text-sm font-bold text-slate-900 border-b border-slate-100 pb-2 uppercase tracking-wide">
                Stock & Quantity Constraints
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-700">
                    Available Stock *
                  </label>
                  <input
                    type="number"
                    required
                    placeholder="150"
                    value={formData.totalStock}
                    onChange={(e) => setFormData({ ...formData, totalStock: e.target.value })}
                    className="w-full px-4 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-emerald-500"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-700">Unit Type</label>
                  <select
                    value={formData.weightMetric}
                    onChange={(e) => setFormData({ ...formData, weightMetric: e.target.value })}
                    className="w-full px-4 py-2.5 border border-slate-200 rounded-xl bg-white text-sm focus:outline-none focus:border-emerald-500"
                  >
                    <option>Kg</option>
                    <option>Gram</option>
                    <option>Litre</option>
                    <option>Pieces</option>
                    <option>Bunch</option>
                    <option>Packet</option>
                  </select>
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-700">
                    Estimated Shelf Life
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. 7-10 Days"
                    value={formData.shelfLife}
                    onChange={(e) => setFormData({ ...formData, shelfLife: e.target.value })}
                    className="w-full px-4 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-emerald-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-700">
                    Minimum Order Qty
                  </label>
                  <input
                    type="number"
                    min="1"
                    placeholder="1"
                    value={formData.minOrderQty}
                    onChange={(e) => setFormData({ ...formData, minOrderQty: e.target.value })}
                    className="w-full px-4 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-emerald-500"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-700">
                    Maximum Order Qty (Optional)
                  </label>
                  <input
                    type="number"
                    placeholder="No Limit"
                    value={formData.maxOrderQty}
                    onChange={(e) => setFormData({ ...formData, maxOrderQty: e.target.value })}
                    className="w-full px-4 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-emerald-500"
                  />
                </div>
              </div>
            </div>

            {/* 3. Farm & Harvest Specific Information */}
            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
              <h3 className="text-sm font-bold text-slate-900 border-b border-slate-100 pb-2 uppercase tracking-wide">
                Farm Origin & Quality Parameters
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-700">
                    Farm Name / Operational Identity
                  </label>
                  <input
                    type="text"
                    placeholder="e.g., Green Valley Homestead"
                    value={formData.farmName}
                    onChange={(e) => setFormData({ ...formData, farmName: e.target.value })}
                    className="w-full px-4 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-emerald-500"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-700">
                    Origin Location Node
                  </label>
                  <input
                    type="text"
                    placeholder="e.g., Nashik, Block B"
                    value={formData.farmLocation}
                    onChange={(e) => setFormData({ ...formData, farmLocation: e.target.value })}
                    className="w-full px-4 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-emerald-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-700">
                    Farming Method
                  </label>
                  <select
                    value={formData.farmingMethod}
                    onChange={(e) => setFormData({ ...formData, farmingMethod: e.target.value })}
                    className="w-full px-4 py-2.5 border border-slate-200 rounded-xl bg-white text-sm focus:outline-none focus:border-emerald-500"
                  >
                    <option>Organic</option>
                    <option>Natural / Hydroponic</option>
                    <option>Conventional</option>
                    <option>Chemical-Free</option>
                  </select>
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-700">
                    Harvest Date *
                  </label>
                  <input
                    type="date"
                    required
                    value={formData.harvestDate}
                    onChange={(e) => setFormData({ ...formData, harvestDate: e.target.value })}
                    className="w-full px-4 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-emerald-500"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-700">
                    Quality Classification
                  </label>
                  <select
                    value={formData.qualityGrade}
                    onChange={(e) => setFormData({ ...formData, qualityGrade: e.target.value })}
                    className="w-full px-4 py-2.5 border border-slate-200 rounded-xl bg-white text-sm focus:outline-none focus:border-emerald-500"
                  >
                    <option>Premium</option>
                    <option>Standard</option>
                    <option>Economy</option>
                  </select>
                </div>
              </div>
            </div>
          </div>

          {/* Right Layout Side: Assets, Pricing & Visibility Controls */}
          <div className="space-y-6">
            {/* SECTION 3 — Product Images */}
            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-5">
              <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wide border-b border-slate-100 pb-2">
                Yield Asset Images
              </h3>

              {/* Main Product Image Container */}
              <div className="space-y-2">
                <label className="text-xs font-semibold text-slate-600 block">
                  Main Product Image *
                </label>
                <input
                  type="file"
                  accept="image/*"
                  ref={fileInputRef}
                  className="hidden"
                  onChange={handleImageChange}
                />
                <div
                  onClick={() => fileInputRef.current?.click()}
                  className="border-2 border-dashed border-slate-200 rounded-xl p-4 text-center cursor-pointer hover:border-emerald-500 hover:bg-emerald-50/20 transition-all overflow-hidden relative min-h-[140px] flex flex-col justify-center items-center"
                >
                  {imagePreview ? (
                    <>
                      <img
                        src={imagePreview}
                        alt="Preview"
                        className="absolute inset-0 w-full h-full object-cover"
                      />
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedFile(null);
                          setImagePreview("");
                          if (fileInputRef.current) fileInputRef.current.value = "";
                        }}
                        className="absolute top-2 right-2 p-1.5 bg-slate-900/70 hover:bg-slate-900 text-white rounded-full transition z-10"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </>
                  ) : (
                    <>
                      <Upload className="w-6 h-6 text-slate-400 mx-auto mb-1.5" />
                      <p className="text-xs font-semibold text-slate-600">
                        Upload Main Image
                      </p>
                      <p className="text-[10px] text-slate-400 mt-0.5">
                        JPG, PNG, WEBP up to 5MB
                      </p>
                    </>
                  )}
                </div>
              </div>

              {/* Multiple Gallery Images Container */}
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <label className="text-xs font-semibold text-slate-600 block">
                    Gallery Images
                  </label>
                  <span className="text-[10px] font-bold text-slate-400">
                    {galleryPreviews.length} / 5
                  </span>
                </div>

                <input
                  type="file"
                  accept="image/*"
                  multiple
                  ref={galleryInputRef}
                  className="hidden"
                  onChange={handleGalleryChange}
                  disabled={galleryPreviews.length >= 5}
                />

                <div
                  onClick={() =>
                    galleryPreviews.length < 5 && galleryInputRef.current?.click()
                  }
                  className={`border-2 border-dashed rounded-xl p-4 text-center transition-all flex flex-col justify-center items-center ${
                    galleryPreviews.length >= 5
                      ? "bg-slate-50 border-slate-100 cursor-not-allowed opacity-60"
                      : "border-slate-200 cursor-pointer hover:border-emerald-500 hover:bg-emerald-50/20"
                  }`}
                >
                  <Images className="w-6 h-6 text-slate-400 mx-auto mb-1.5" />
                  <p className="text-xs font-semibold text-slate-600">
                    Upload Multiple Images
                  </p>
                  <p className="text-[10px] text-slate-400 mt-0.5">
                    Max 5 images • JPG, PNG, WEBP up to 5MB
                  </p>
                </div>

                {/* Gallery Previews Grid Matrix */}
                {galleryPreviews.length > 0 && (
                  <div className="grid grid-cols-5 gap-2 pt-2">
                    {galleryPreviews.map((src, index) => (
                      <div
                        key={index}
                        className="relative aspect-square border border-slate-200 rounded-lg overflow-hidden bg-slate-50 group"
                      >
                        <img
                          src={src}
                          alt={`Gallery ${index + 1}`}
                          className="w-full h-full object-cover"
                        />
                        <button
                          type="button"
                          onClick={() => removeGalleryItem(index)}
                          className="absolute inset-0 bg-slate-900/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                        >
                          <X className="w-4 h-4 text-white" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Financial Scaling Block */}
            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
              <h4 className="font-bold text-xs text-slate-400 uppercase tracking-wider border-b border-slate-100 pb-2">
                Financial Scales
              </h4>

              <div className="space-y-2">
                <label className="text-xs font-semibold text-slate-600 block">
                  Sale Selling Price (₹) *
                </label>
                <input
                  type="number"
                  required
                  placeholder="60"
                  value={formData.salesPrice}
                  onChange={(e) => setFormData({ ...formData, salesPrice: e.target.value })}
                  className="w-full px-3 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-emerald-500 font-semibold text-slate-900"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[11px] font-semibold text-slate-500 block">
                    Original Price (₹)
                  </label>
                  <input
                    type="number"
                    placeholder="80"
                    value={formData.standardPrice}
                    onChange={(e) => setFormData({ ...formData, standardPrice: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:border-emerald-500 text-xs"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[11px] font-semibold text-slate-500 block">
                    Cost Price (₹)
                  </label>
                  <input
                    type="number"
                    placeholder="40"
                    value={formData.costPrice}
                    onChange={(e) => setFormData({ ...formData, costPrice: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:border-emerald-500 text-xs"
                  />
                </div>
              </div>
            </div>

            {/* Logistics & Status Configuration */}
            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
              <h4 className="font-bold text-xs text-slate-400 uppercase tracking-wider border-b border-slate-100 pb-2">
                Visibility & Fulfillment
              </h4>

              <div className="space-y-2">
                <label className="text-xs font-semibold text-slate-600 block">
                  Delivery Available
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {["Yes", "No"].map((opt) => (
                    <button
                      type="button"
                      key={opt}
                      onClick={() => setFormData({ ...formData, isDeliveryAvailable: opt })}
                      className={`py-2 text-xs font-medium border rounded-xl transition ${
                        formData.isDeliveryAvailable === opt
                          ? "bg-emerald-50 border-emerald-500 text-emerald-700 font-bold"
                          : "bg-white text-slate-600 hover:bg-slate-50"
                      }`}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-semibold text-slate-600 block">
                  Product Catalog Visibility
                </label>
                <select
                  value={formData.productStatus}
                  onChange={(e) => setFormData({ ...formData, productStatus: e.target.value })}
                  className="w-full px-3 py-2.5 border border-slate-200 rounded-xl bg-white text-sm focus:outline-none focus:border-emerald-500 text-xs font-bold"
                >
                  <option>Active</option>
                  <option>Draft</option>
                  <option>Out of Stock</option>
                </select>
              </div>
            </div>

            {/* Operational Form Action Submits */}
            <div className="flex gap-2 pt-2">
              {editingId && (
                <button
                  type="button"
                  onClick={clearForm}
                  className="bg-slate-200 hover:bg-slate-300 text-slate-700 font-semibold py-3 px-4 rounded-xl text-sm transition"
                >
                  Cancel
                </button>
              )}
              <button
                type="submit"
                disabled={loading}
                className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold py-3 px-4 rounded-xl shadow-md transition-all flex items-center justify-center gap-2 text-sm disabled:opacity-50"
              >
                {loading ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : (
                  <Plus className="w-5 h-5" />
                )}
                <span>{editingId ? "Update Product" : "Publish Product"}</span>
              </button>
            </div>
          </div>
        </div>
      </form>

      {/* Table Data Matrix Section */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-6">
        <h3 className="text-lg font-bold text-slate-900 mb-4 flex items-center gap-2">
          <RefreshCw className="w-4 h-4 text-emerald-600" /> Active Database Inventory Matrix
        </h3>
        {!products || products.length === 0 ? (
          <p className="text-xs text-slate-400 py-4 text-center">
            No matching database product records found running on current database nodes.
          </p>
        ) : (
          <div className="overflow-x-auto w-full">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-100 text-slate-500 uppercase tracking-wider font-bold">
                  <th className="p-3">Asset</th>
                  <th className="p-3">Product Info</th>
                  <th className="p-3">Seller Name</th>
                  <th className="p-3">Quality Method</th>
                  <th className="p-3">Origin Location</th>
                  <th className="p-3">Category</th>
                  <th className="p-3">Price Structures</th>
                  <th className="p-3">Stock Metrics</th>
                  <th className="p-3 text-center">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
                {products.map((product) => (
                  <tr key={product.id} className="hover:bg-slate-50/80 transition">
                    <td className="p-3">
                      <img
                        src={
                          product.image ||
                          "https://images.unsplash.com/photo-1610348725531-843dff563e2c?w=100"
                        }
                        alt="Crop Item"
                        className="w-10 h-10 object-cover rounded-lg border bg-slate-50 shadow-2xs"
                      />
                    </td>
                    <td className="p-3 font-bold text-slate-900">
                      <div>{product.name}</div>
                      <div className="text-[10px] text-slate-400 font-mono tracking-tight">
                        {product.sku || "NO-SKU"}
                      </div>
                    </td>
                    <td className="p-3">
                      <div className="flex items-center gap-1.5">
                        <div className="w-2 h-2 rounded-full bg-blue-500"></div>
                        <span className="font-bold text-slate-800">
                          {getFarmerDisplayName(product.farmer)}
                        </span>
                      </div>
                    </td>
                    <td className="p-3">
                      <span className="text-slate-900 font-semibold">
                        {product.farming_method || "Organic"}
                      </span>
                      <div className="text-[10px] text-slate-400 font-normal">
                        {product.quality_grade || "Premium"}
                      </div>
                    </td>
                    <td className="p-3">
                      <div className="text-slate-800 font-semibold">
                        {product.farm_location || "System Core"}
                      </div>
                      {product.farm_name && (
                        <div className="text-[10px] text-slate-400 font-normal tracking-tight">
                          {product.farm_name}
                        </div>
                      )}
                    </td>
                    <td className="p-3">
                      <span className="px-2 py-1 bg-slate-100 rounded-md text-slate-600 font-semibold">
                        {product.category?.name || product.category}
                      </span>
                    </td>
                    <td className="p-3 font-bold text-slate-900">
                      <div>₹{product.price}</div>
                      {product.original_price > product.price && (
                        <div className="text-[10px] text-slate-400 line-through font-normal">
                          ₹{product.original_price}
                        </div>
                      )}
                    </td>
                    <td className="p-3 font-semibold">
                      <div
                        className={
                          product.stock_quantity > 0 ? "text-emerald-600" : "text-rose-600"
                        }
                      >
                        {product.stock_quantity} {product.unit || "Kg"}
                      </div>
                    </td>
                    <td className="p-3 text-center">
                      <div className="flex justify-center items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleEditSelect(product)}
                          className="p-1.5 text-slate-400 hover:text-emerald-600 rounded-lg hover:bg-emerald-50 transition"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(product.id)}
                          className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-rose-50 transition"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}