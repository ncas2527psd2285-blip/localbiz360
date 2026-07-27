import React, { useState } from "react";
import { InventoryItem } from "../types";
import { Search, AlertTriangle, PlusCircle, Trash2, ArrowUpRight, ShieldCheck, Tag, ScanBarcode, CheckCircle2, Image as ImageIcon, Upload, X, Eye, Link as LinkIcon, Sparkles } from "lucide-react";

// Preset stock images for quick selection
const PRESET_PRODUCT_IMAGES = [
  { label: "Shampoo / Bottle", url: "https://images.unsplash.com/photo-1535585209827-a15fcdbc4c2d?auto=format&fit=crop&w=600&q=80" },
  { label: "Cosmetics / Beauty", url: "https://images.unsplash.com/photo-1620916566398-39f1143ab7be?auto=format&fit=crop&w=600&q=80" },
  { label: "Apparel / Shirt", url: "https://images.unsplash.com/photo-1521572267360-ee0c2909d518?auto=format&fit=crop&w=600&q=80" },
  { label: "Sneakers / Shoes", url: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=600&q=80" },
  { label: "Headphones / Tech", url: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=600&q=80" },
  { label: "Smartwatch", url: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=600&q=80" },
  { label: "Jewelry / Ring", url: "https://images.unsplash.com/photo-1605100804763-247f67b3557e?auto=format&fit=crop&w=600&q=80" },
  { label: "Coffee Beans", url: "https://images.unsplash.com/photo-1559056199-641a0ac8b55e?auto=format&fit=crop&w=600&q=80" },
  { label: "Fresh Fruits / Grocery", url: "https://images.unsplash.com/photo-1610832958506-aa56368176cf?auto=format&fit=crop&w=600&q=80" },
  { label: "Medicine / Pharma", url: "https://images.unsplash.com/photo-1471864190281-a93a3070b6de?auto=format&fit=crop&w=600&q=80" },
];

interface InventoryAlertsProps {
  inventory: InventoryItem[];
  onAddItem: (item: Omit<InventoryItem, "id">) => Promise<void>;
  onUpdateItem: (id: string, updates: Partial<InventoryItem>) => Promise<void>;
  onDeleteItem: (id: string) => Promise<void>;
}

export default function InventoryAlerts({
  inventory,
  onAddItem,
  onUpdateItem,
  onDeleteItem,
}: InventoryAlertsProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [showAddForm, setShowAddForm] = useState(false);
  const [scanning, setScanning] = useState(false);
  const [scanMessage, setScanMessage] = useState<string | null>(null);
  const [previewImageModal, setPreviewImageModal] = useState<string | null>(null);

  // Form states
  const [name, setName] = useState("");
  const [quantity, setQuantity] = useState<number>(10);
  const [lowStockLevel, setLowStockLevel] = useState<number>(5);
  const [price, setPrice] = useState<number>(15);
  const [supplier, setSupplier] = useState("");
  
  // Extended E-commerce fields
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("General");
  const [brand, setBrand] = useState("");
  const [sku, setSku] = useState("");
  const [barcode, setBarcode] = useState("");
  const [discountPrice, setDiscountPrice] = useState<number | "">("");
  const [deliveryCharges, setDeliveryCharges] = useState<number>(5);
  const [featured, setFeatured] = useState(false);
  const [trending, setTrending] = useState(false);
  const [status, setStatus] = useState<"Active" | "Hidden">("Active");

  // Product Images state
  const [images, setImages] = useState<string[]>([]);
  const [imageUrlInput, setImageUrlInput] = useState("");

  // Edit State
  const [editingItem, setEditingItem] = useState<InventoryItem | null>(null);

  const resetForm = () => {
    setName("");
    setQuantity(10);
    setLowStockLevel(5);
    setPrice(15);
    setSupplier("");
    setDescription("");
    setCategory("General");
    setBrand("");
    setSku("");
    setBarcode("");
    setDiscountPrice("");
    setDeliveryCharges(5);
    setFeatured(false);
    setTrending(false);
    setStatus("Active");
    setImages([]);
    setImageUrlInput("");
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    Array.from(files).forEach((file: File) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        if (typeof reader.result === "string") {
          setImages((prev) => [...prev, reader.result as string]);
        }
      };
      reader.readAsDataURL(file);
    });
  };

  const handleAddImageUrl = () => {
    if (!imageUrlInput.trim()) return;
    setImages((prev) => [...prev, imageUrlInput.trim()]);
    setImageUrlInput("");
  };

  const handleRemoveImage = (index: number) => {
    setImages((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSelectPresetImage = (url: string) => {
    if (!images.includes(url)) {
      setImages((prev) => [...prev, url]);
    }
  };

  const handleAddSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    const newItem: Omit<InventoryItem, "id"> = {
      name,
      quantity,
      lowStockLevel,
      price,
      supplier,
      description: description || undefined,
      category: category || "General",
      brand: brand || undefined,
      sku: sku || undefined,
      barcode: barcode || undefined,
      discountPrice: discountPrice !== "" ? Number(discountPrice) : undefined,
      deliveryCharges: Number(deliveryCharges),
      featured,
      trending,
      status,
      images: images.length > 0 ? images : undefined,
    };

    await onAddItem(newItem);
    resetForm();
    setShowAddForm(false);
  };

  const handleEditOpen = (item: InventoryItem) => {
    setEditingItem(item);
    setName(item.name);
    setQuantity(item.quantity);
    setLowStockLevel(item.lowStockLevel);
    setPrice(item.price);
    setSupplier(item.supplier);
    setDescription(item.description || "");
    setCategory(item.category || "General");
    setBrand(item.brand || "");
    setSku(item.sku || "");
    setBarcode(item.barcode || "");
    setDiscountPrice(item.discountPrice !== undefined ? item.discountPrice : "");
    setDeliveryCharges(item.deliveryCharges !== undefined ? item.deliveryCharges : 5);
    setFeatured(!!item.featured);
    setTrending(!!item.trending);
    setStatus(item.status || "Active");
    setImages(item.images || []);
    setImageUrlInput("");
  };

  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingItem) return;

    const updates: Partial<InventoryItem> = {
      name,
      quantity,
      lowStockLevel,
      price,
      supplier,
      description: description || undefined,
      category: category || "General",
      brand: brand || undefined,
      sku: sku || undefined,
      barcode: barcode || undefined,
      discountPrice: discountPrice !== "" ? Number(discountPrice) : undefined,
      deliveryCharges: Number(deliveryCharges),
      featured,
      trending,
      status,
      images: images.length > 0 ? images : undefined,
    };

    await onUpdateItem(editingItem.id, updates);
    setEditingItem(null);
    resetForm();
  };

  // Restock handler (+10 units quickly)
  const handleQuickRestock = async (item: InventoryItem) => {
    await onUpdateItem(item.id, { quantity: item.quantity + 10 });
  };

  // Simulate Barcode Scanning
  const handleBarcodeScan = () => {
    if (inventory.length === 0) return;
    setScanning(true);
    setScanMessage(null);
    setTimeout(() => {
      // Choose random product to restock
      const randomIndex = Math.floor(Math.random() * inventory.length);
      const randomItem = inventory[randomIndex];
      onUpdateItem(randomItem.id, { quantity: randomItem.quantity + 1 });
      setScanning(false);
      setScanMessage(`Barcode Scanned! Successfully registered +1 unit for "${randomItem.name}".`);
      setTimeout(() => setScanMessage(null), 4000);
    }, 1500);
  };

  const filteredInventory = inventory.filter((item) =>
    item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.supplier.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div id="inventory-alerts-view" className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-white p-6 border border-slate-200/80 rounded-xl shadow-sm">
        <div>
          <h1 className="text-xl font-bold text-slate-900 tracking-tight">Inventory Control</h1>
          <p className="text-xs text-slate-500 mt-1">
            Track active products, configure low-stock alarm thresholds, and manage suppliers.
          </p>
        </div>
        <div className="flex items-center space-x-2 self-start sm:self-center">
          <button
            onClick={handleBarcodeScan}
            disabled={scanning}
            className="inline-flex items-center space-x-1.5 px-4 py-2 border border-indigo-200 text-indigo-700 bg-indigo-50 hover:bg-indigo-100 disabled:bg-slate-100 disabled:text-slate-400 disabled:border-slate-200 text-xs font-semibold rounded-lg transition-all cursor-pointer shadow-xs"
          >
            <ScanBarcode className={`h-4 w-4 ${scanning ? "animate-pulse" : ""}`} />
            <span>{scanning ? "Scanning Laser..." : "Scan Barcode"}</span>
          </button>
          <button
            onClick={() => setShowAddForm(true)}
            className="inline-flex items-center space-x-1.5 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold rounded-lg transition-colors shadow-sm cursor-pointer"
          >
            <PlusCircle className="h-4 w-4" />
            <span>New Product</span>
          </button>
        </div>
      </div>

      {scanMessage && (
        <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl text-xs flex items-center space-x-2 font-medium">
          <CheckCircle2 className="h-4 w-4 text-emerald-600" />
          <span>{scanMessage}</span>
        </div>
      )}

      {/* Grid of Alert Warnings */}
      {inventory.some((item) => item.quantity <= item.lowStockLevel) && (
        <div className="p-4 bg-amber-50 border border-amber-200 text-amber-950 rounded-xl flex items-start space-x-3 shadow-xs">
          <AlertTriangle className="h-5 w-5 text-amber-500 shrink-0 mt-0.5 animate-bounce" />
          <div>
            <h4 className="text-xs font-bold text-amber-900 uppercase tracking-wide font-mono">Critical Low Stock Threshold Detected</h4>
            <p className="text-xs mt-1 leading-relaxed">
              The following supplies have dipped below their defined safety level. Consider restocking immediately from the suppliers listed below to avoid delivery delays.
            </p>
            <div className="flex flex-wrap gap-2 mt-3">
              {inventory
                .filter((item) => item.quantity <= item.lowStockLevel)
                .map((item) => (
                  <span
                    key={item.id}
                    className="inline-flex items-center space-x-1.5 bg-white border border-amber-300 text-amber-800 text-[10px] font-bold px-2 py-0.5 rounded-full shadow-xs"
                  >
                    <span>{item.name}</span>
                    <span className="font-mono bg-amber-100 text-amber-900 rounded-full px-1 py-0.2">
                      {item.quantity} Left
                    </span>
                  </span>
                ))}
            </div>
          </div>
        </div>
      )}

      {/* Inventory Table */}
      <div className="bg-white border border-slate-200/80 rounded-xl shadow-sm overflow-hidden">
        <div className="p-4 border-b border-slate-100 bg-slate-50/50 flex items-center">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search inventory or suppliers..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-9 pr-4 py-1.5 w-full border border-slate-300 rounded-lg text-xs focus:outline-none focus:ring-1 focus:ring-indigo-500 bg-white"
            />
          </div>
        </div>

        {filteredInventory.length === 0 ? (
          <div className="p-12 text-center text-slate-400 text-xs italic">
            No products found matching stock filters.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200">
              <thead className="bg-slate-50/75">
                <tr>
                  <th className="px-6 py-3 text-left text-[10px] font-bold text-slate-500 uppercase tracking-wider font-mono">
                    Product / Supply
                  </th>
                  <th className="px-6 py-3 text-left text-[10px] font-bold text-slate-500 uppercase tracking-wider font-mono">
                    Current Stock
                  </th>
                  <th className="px-6 py-3 text-left text-[10px] font-bold text-slate-500 uppercase tracking-wider font-mono">
                    Unit Price
                  </th>
                  <th className="px-6 py-3 text-left text-[10px] font-bold text-slate-500 uppercase tracking-wider font-mono">
                    Authorized Supplier
                  </th>
                  <th className="px-6 py-3 text-right text-[10px] font-bold text-slate-500 uppercase tracking-wider font-mono">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-slate-100">
                {filteredInventory.map((item) => {
                  const isLow = item.quantity <= item.lowStockLevel;
                  return (
                    <tr key={item.id} className={`hover:bg-slate-50/50 transition-colors ${isLow ? "bg-amber-50/20" : ""}`}>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center space-x-3">
                          {item.images && item.images.length > 0 ? (
                            <div className="relative group shrink-0">
                              <img
                                src={item.images[0]}
                                alt={item.name}
                                onClick={() => setPreviewImageModal(item.images![0])}
                                className="h-10 w-10 object-cover rounded-lg border border-slate-200 cursor-pointer shadow-2xs group-hover:scale-105 transition-transform"
                              />
                              <div className="absolute inset-0 bg-black/30 opacity-0 group-hover:opacity-100 rounded-lg transition-opacity flex items-center justify-center pointer-events-none">
                                <Eye className="h-4 w-4 text-white" />
                              </div>
                            </div>
                          ) : (
                            <div className={`h-10 w-10 rounded-lg flex items-center justify-center shrink-0 ${isLow ? "bg-amber-100 text-amber-700" : "bg-slate-100 text-slate-600"}`}>
                              <Tag className="h-5 w-5" />
                            </div>
                          )}
                          <div>
                            <div className="text-xs font-semibold text-slate-950 flex items-center space-x-1.5">
                              <span>{item.name}</span>
                              {item.images && item.images.length > 1 && (
                                <span className="text-[9px] bg-indigo-50 text-indigo-700 border border-indigo-100 font-bold font-mono px-1.5 py-0.2 rounded-full">
                                  +{item.images.length - 1} photos
                                </span>
                              )}
                            </div>
                            <div className="text-[10px] text-slate-400 font-mono">Threshold Alarm: {item.lowStockLevel} units</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center space-x-2">
                          <span className={`text-xs font-bold font-mono px-2.5 py-0.5 rounded-full ${
                            isLow ? "bg-amber-100 text-amber-900 border border-amber-300" : "bg-slate-100 text-slate-800"
                          }`}>
                            {item.quantity} Left
                          </span>
                          {isLow && (
                            <span className="text-[10px] text-amber-600 font-semibold flex items-center space-x-1">
                              <AlertTriangle className="h-3.5 w-3.5" />
                              <span>Low Stock</span>
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-xs font-semibold font-mono text-slate-700">
                        ${item.price.toFixed(2)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-xs text-slate-600">
                        <span className="inline-flex items-center space-x-1">
                          <ShieldCheck className="h-3.5 w-3.5 text-emerald-500" />
                          <span>{item.supplier}</span>
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right text-xs font-medium">
                        <div className="flex justify-end space-x-1.5">
                          <button
                            onClick={() => handleEditOpen(item)}
                            className="inline-flex items-center px-2 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-[10px] font-bold cursor-pointer"
                          >
                            Edit Details
                          </button>
                          <button
                            onClick={() => handleQuickRestock(item)}
                            className="inline-flex items-center space-x-1 px-2.5 py-1 bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 text-indigo-700 rounded-lg text-[10px] font-bold cursor-pointer"
                          >
                            <ArrowUpRight className="h-3 w-3" />
                            <span>Restock (+10)</span>
                          </button>
                          <button
                            onClick={() => onDeleteItem(item.id)}
                            className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-slate-50 rounded"
                            title="Remove Product"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add Product Modal */}
      {showAddForm && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl shadow-lg border border-slate-200 w-full max-w-lg p-6 overflow-hidden max-h-[90vh] flex flex-col">
            <h3 className="text-sm font-bold text-slate-900 border-b border-slate-100 pb-3 shrink-0">
              Register New E-Commerce Product / Material
            </h3>
            <form onSubmit={handleAddSubmit} className="mt-4 space-y-4 overflow-y-auto pr-1 flex-1">
              {/* PRODUCT IMAGES SECTION */}
              <div className="border border-slate-200 rounded-xl p-3 bg-slate-50/70 space-y-3">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-slate-700 uppercase tracking-wide flex items-center space-x-1">
                    <ImageIcon className="h-3.5 w-3.5 text-indigo-600" />
                    <span>Product Photos & Gallery ({images.length})</span>
                  </label>
                  <span className="text-[10px] text-slate-400 font-medium">PNG, JPG, WebP or URL</span>
                </div>

                {/* Attached Image Thumbnails */}
                {images.length > 0 && (
                  <div className="flex flex-wrap gap-2 pt-1">
                    {images.map((imgUrl, index) => (
                      <div key={index} className="relative group h-16 w-16 rounded-lg overflow-hidden border border-slate-300 bg-white shadow-2xs">
                        <img src={imgUrl} alt={`Product ${index + 1}`} className="h-full w-full object-cover" />
                        <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center space-x-1">
                          <button
                            type="button"
                            onClick={() => setPreviewImageModal(imgUrl)}
                            className="p-1 bg-white/90 hover:bg-white text-slate-800 rounded-full cursor-pointer"
                            title="Preview Image"
                          >
                            <Eye className="h-3 w-3" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleRemoveImage(index)}
                            className="p-1 bg-red-600 hover:bg-red-700 text-white rounded-full cursor-pointer"
                            title="Delete Image"
                          >
                            <X className="h-3 w-3" />
                          </button>
                        </div>
                        {index === 0 && (
                          <span className="absolute bottom-0 inset-x-0 bg-indigo-600 text-white text-[8px] font-bold text-center py-0.5 uppercase">Main</span>
                        )}
                      </div>
                    ))}
                  </div>
                )}

                {/* File Upload + Custom URL Input */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <label className="flex items-center justify-center space-x-2 px-3 py-2 bg-white border border-dashed border-slate-300 hover:border-indigo-500 rounded-lg text-xs font-bold text-slate-600 hover:text-indigo-600 cursor-pointer transition-colors shadow-2xs">
                    <Upload className="h-3.5 w-3.5 text-indigo-500" />
                    <span>Upload Local Photo</span>
                    <input type="file" accept="image/*" multiple onChange={handleFileUpload} className="hidden" />
                  </label>

                  <div className="flex space-x-1">
                    <input
                      type="url"
                      value={imageUrlInput}
                      onChange={(e) => setImageUrlInput(e.target.value)}
                      placeholder="Or paste image URL..."
                      className="flex-1 px-2.5 py-1.5 bg-white border border-slate-300 rounded-lg text-xs focus:outline-none focus:ring-1 focus:ring-indigo-500"
                    />
                    <button
                      type="button"
                      onClick={handleAddImageUrl}
                      className="px-2.5 py-1.5 bg-slate-800 hover:bg-slate-900 text-white rounded-lg text-xs font-bold cursor-pointer transition-colors shrink-0 flex items-center space-x-1"
                    >
                      <PlusCircle className="h-3.5 w-3.5" />
                      <span>Add</span>
                    </button>
                  </div>
                </div>

                {/* Quick Stock Presets */}
                <div>
                  <div className="text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1 flex items-center space-x-1">
                    <Sparkles className="h-3 w-3 text-amber-500" />
                    <span>Quick Stock Presets:</span>
                  </div>
                  <div className="flex flex-wrap gap-1">
                    {PRESET_PRODUCT_IMAGES.map((preset, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => handleSelectPresetImage(preset.url)}
                        className="px-2 py-0.5 bg-white hover:bg-indigo-50 border border-slate-200 hover:border-indigo-300 text-slate-700 hover:text-indigo-700 text-[10px] font-medium rounded-md transition-colors cursor-pointer"
                      >
                        + {preset.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 uppercase tracking-wide">Product / Supply Name *</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Lavender Infused Shampoo"
                  className="mt-1 block w-full px-3 py-1.5 border border-slate-300 rounded-lg text-xs focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 uppercase tracking-wide">Product Description</label>
                <textarea
                  rows={2}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Enter dynamic e-commerce catalog details..."
                  className="mt-1 block w-full px-3 py-1.5 border border-slate-300 rounded-lg text-xs focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-600 uppercase tracking-wide">Product Category</label>
                  <input
                    type="text"
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    placeholder="e.g. Hair Care"
                    className="mt-1 block w-full px-3 py-1.5 border border-slate-300 rounded-lg text-xs focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 uppercase tracking-wide">Brand Name</label>
                  <input
                    type="text"
                    value={brand}
                    onChange={(e) => setBrand(e.target.value)}
                    placeholder="e.g. Herbal Co"
                    className="mt-1 block w-full px-3 py-1.5 border border-slate-300 rounded-lg text-xs focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-600 uppercase tracking-wide">Initial Stock *</label>
                  <input
                    type="number"
                    required
                    min="0"
                    value={quantity}
                    onChange={(e) => setQuantity(Number(e.target.value))}
                    className="mt-1 block w-full px-3 py-1.5 border border-slate-300 rounded-lg text-xs focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 uppercase tracking-wide">Low Alarm *</label>
                  <input
                    type="number"
                    required
                    min="1"
                    value={lowStockLevel}
                    onChange={(e) => setLowStockLevel(Number(e.target.value))}
                    className="mt-1 block w-full px-3 py-1.5 border border-slate-300 rounded-lg text-xs focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 uppercase tracking-wide">Unit Cost ($) *</label>
                  <input
                    type="number"
                    required
                    min="0"
                    step="0.01"
                    value={price}
                    onChange={(e) => setPrice(Number(e.target.value))}
                    className="mt-1 block w-full px-3 py-1.5 border border-slate-300 rounded-lg text-xs focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-600 uppercase tracking-wide">Discount Cost ($)</label>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={discountPrice}
                    onChange={(e) => setDiscountPrice(e.target.value === "" ? "" : Number(e.target.value))}
                    placeholder="None"
                    className="mt-1 block w-full px-3 py-1.5 border border-slate-300 rounded-lg text-xs focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 uppercase tracking-wide">Ship Charge ($)</label>
                  <input
                    type="number"
                    min="0"
                    step="0.1"
                    value={deliveryCharges}
                    onChange={(e) => setDeliveryCharges(Number(e.target.value))}
                    className="mt-1 block w-full px-3 py-1.5 border border-slate-300 rounded-lg text-xs focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 uppercase tracking-wide">Visibility Status</label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value as any)}
                    className="mt-1 block w-full px-2.5 py-1.5 border border-slate-300 rounded-lg text-xs focus:outline-none"
                  >
                    <option value="Active">Active (Public)</option>
                    <option value="Hidden">Hidden (Draft)</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-600 uppercase tracking-wide">SKU Catalog Code</label>
                  <input
                    type="text"
                    value={sku}
                    onChange={(e) => setSku(e.target.value)}
                    placeholder="e.g. HAIR-SHAMP-01"
                    className="mt-1 block w-full px-3 py-1.5 border border-slate-300 rounded-lg text-xs focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 uppercase tracking-wide">Barcode / UPC</label>
                  <input
                    type="text"
                    value={barcode}
                    onChange={(e) => setBarcode(e.target.value)}
                    placeholder="e.g. 8901030733..."
                    className="mt-1 block w-full px-3 py-1.5 border border-slate-300 rounded-lg text-xs focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-600 uppercase tracking-wide">Supplier Partner *</label>
                  <input
                    type="text"
                    required
                    value={supplier}
                    onChange={(e) => setSupplier(e.target.value)}
                    placeholder="e.g. LuxeBeauty Corp"
                    className="mt-1 block w-full px-3 py-1.5 border border-slate-300 rounded-lg text-xs focus:outline-none"
                  />
                </div>
                <div className="flex items-center space-x-4 pt-4">
                  <label className="flex items-center space-x-1.5 text-xs font-bold text-slate-600 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={featured}
                      onChange={(e) => setFeatured(e.target.checked)}
                      className="rounded border-slate-300 text-indigo-600"
                    />
                    <span>Featured</span>
                  </label>
                  <label className="flex items-center space-x-1.5 text-xs font-bold text-slate-600 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={trending}
                      onChange={(e) => setTrending(e.target.checked)}
                      className="rounded border-slate-300 text-indigo-600"
                    />
                    <span>Trending</span>
                  </label>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-end space-x-2 shrink-0">
                <button
                  type="button"
                  onClick={() => setShowAddForm(false)}
                  className="px-4 py-2 border border-slate-200 rounded-lg text-xs text-slate-600 hover:bg-slate-50 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-semibold cursor-pointer"
                >
                  Confirm Registration
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Product Modal */}
      {editingItem && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl shadow-lg border border-slate-200 w-full max-w-lg p-6 overflow-hidden max-h-[90vh] flex flex-col">
            <h3 className="text-sm font-bold text-slate-900 border-b border-slate-100 pb-3 shrink-0">
              Edit Product Details: {editingItem.name}
            </h3>
            <form onSubmit={handleEditSubmit} className="mt-4 space-y-4 overflow-y-auto pr-1 flex-1">
              {/* PRODUCT IMAGES SECTION */}
              <div className="border border-slate-200 rounded-xl p-3 bg-slate-50/70 space-y-3">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-slate-700 uppercase tracking-wide flex items-center space-x-1">
                    <ImageIcon className="h-3.5 w-3.5 text-indigo-600" />
                    <span>Product Photos & Gallery ({images.length})</span>
                  </label>
                  <span className="text-[10px] text-slate-400 font-medium">PNG, JPG, WebP or URL</span>
                </div>

                {/* Attached Image Thumbnails */}
                {images.length > 0 && (
                  <div className="flex flex-wrap gap-2 pt-1">
                    {images.map((imgUrl, index) => (
                      <div key={index} className="relative group h-16 w-16 rounded-lg overflow-hidden border border-slate-300 bg-white shadow-2xs">
                        <img src={imgUrl} alt={`Product ${index + 1}`} className="h-full w-full object-cover" />
                        <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center space-x-1">
                          <button
                            type="button"
                            onClick={() => setPreviewImageModal(imgUrl)}
                            className="p-1 bg-white/90 hover:bg-white text-slate-800 rounded-full cursor-pointer"
                            title="Preview Image"
                          >
                            <Eye className="h-3 w-3" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleRemoveImage(index)}
                            className="p-1 bg-red-600 hover:bg-red-700 text-white rounded-full cursor-pointer"
                            title="Delete Image"
                          >
                            <X className="h-3 w-3" />
                          </button>
                        </div>
                        {index === 0 && (
                          <span className="absolute bottom-0 inset-x-0 bg-indigo-600 text-white text-[8px] font-bold text-center py-0.5 uppercase">Main</span>
                        )}
                      </div>
                    ))}
                  </div>
                )}

                {/* File Upload + Custom URL Input */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <label className="flex items-center justify-center space-x-2 px-3 py-2 bg-white border border-dashed border-slate-300 hover:border-indigo-500 rounded-lg text-xs font-bold text-slate-600 hover:text-indigo-600 cursor-pointer transition-colors shadow-2xs">
                    <Upload className="h-3.5 w-3.5 text-indigo-500" />
                    <span>Upload Local Photo</span>
                    <input type="file" accept="image/*" multiple onChange={handleFileUpload} className="hidden" />
                  </label>

                  <div className="flex space-x-1">
                    <input
                      type="url"
                      value={imageUrlInput}
                      onChange={(e) => setImageUrlInput(e.target.value)}
                      placeholder="Or paste image URL..."
                      className="flex-1 px-2.5 py-1.5 bg-white border border-slate-300 rounded-lg text-xs focus:outline-none focus:ring-1 focus:ring-indigo-500"
                    />
                    <button
                      type="button"
                      onClick={handleAddImageUrl}
                      className="px-2.5 py-1.5 bg-slate-800 hover:bg-slate-900 text-white rounded-lg text-xs font-bold cursor-pointer transition-colors shrink-0 flex items-center space-x-1"
                    >
                      <PlusCircle className="h-3.5 w-3.5" />
                      <span>Add</span>
                    </button>
                  </div>
                </div>

                {/* Quick Stock Presets */}
                <div>
                  <div className="text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1 flex items-center space-x-1">
                    <Sparkles className="h-3 w-3 text-amber-500" />
                    <span>Quick Stock Presets:</span>
                  </div>
                  <div className="flex flex-wrap gap-1">
                    {PRESET_PRODUCT_IMAGES.map((preset, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => handleSelectPresetImage(preset.url)}
                        className="px-2 py-0.5 bg-white hover:bg-indigo-50 border border-slate-200 hover:border-indigo-300 text-slate-700 hover:text-indigo-700 text-[10px] font-medium rounded-md transition-colors cursor-pointer"
                      >
                        + {preset.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 uppercase tracking-wide">Product / Supply Name *</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="mt-1 block w-full px-3 py-1.5 border border-slate-300 rounded-lg text-xs focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 uppercase tracking-wide">Product Description</label>
                <textarea
                  rows={2}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Enter dynamic e-commerce catalog details..."
                  className="mt-1 block w-full px-3 py-1.5 border border-slate-300 rounded-lg text-xs focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-600 uppercase tracking-wide">Product Category</label>
                  <input
                    type="text"
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    placeholder="e.g. Hair Care"
                    className="mt-1 block w-full px-3 py-1.5 border border-slate-300 rounded-lg text-xs focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 uppercase tracking-wide">Brand Name</label>
                  <input
                    type="text"
                    value={brand}
                    onChange={(e) => setBrand(e.target.value)}
                    placeholder="e.g. Herbal Co"
                    className="mt-1 block w-full px-3 py-1.5 border border-slate-300 rounded-lg text-xs focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-600 uppercase tracking-wide">Stock Quantity *</label>
                  <input
                    type="number"
                    required
                    min="0"
                    value={quantity}
                    onChange={(e) => setQuantity(Number(e.target.value))}
                    className="mt-1 block w-full px-3 py-1.5 border border-slate-300 rounded-lg text-xs focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 uppercase tracking-wide">Low Alarm Threshold *</label>
                  <input
                    type="number"
                    required
                    min="1"
                    value={lowStockLevel}
                    onChange={(e) => setLowStockLevel(Number(e.target.value))}
                    className="mt-1 block w-full px-3 py-1.5 border border-slate-300 rounded-lg text-xs focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 uppercase tracking-wide">Unit Cost ($) *</label>
                  <input
                    type="number"
                    required
                    min="0"
                    step="0.01"
                    value={price}
                    onChange={(e) => setPrice(Number(e.target.value))}
                    className="mt-1 block w-full px-3 py-1.5 border border-slate-300 rounded-lg text-xs focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-600 uppercase tracking-wide">Discount Cost ($)</label>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={discountPrice}
                    onChange={(e) => setDiscountPrice(e.target.value === "" ? "" : Number(e.target.value))}
                    placeholder="None"
                    className="mt-1 block w-full px-3 py-1.5 border border-slate-300 rounded-lg text-xs focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 uppercase tracking-wide">Ship Charge ($)</label>
                  <input
                    type="number"
                    min="0"
                    step="0.1"
                    value={deliveryCharges}
                    onChange={(e) => setDeliveryCharges(Number(e.target.value))}
                    className="mt-1 block w-full px-3 py-1.5 border border-slate-300 rounded-lg text-xs focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 uppercase tracking-wide">Visibility Status</label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value as any)}
                    className="mt-1 block w-full px-2.5 py-1.5 border border-slate-300 rounded-lg text-xs focus:outline-none"
                  >
                    <option value="Active">Active (Public)</option>
                    <option value="Hidden">Hidden (Draft)</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-600 uppercase tracking-wide">SKU Catalog Code</label>
                  <input
                    type="text"
                    value={sku}
                    onChange={(e) => setSku(e.target.value)}
                    className="mt-1 block w-full px-3 py-1.5 border border-slate-300 rounded-lg text-xs focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 uppercase tracking-wide">Barcode / UPC</label>
                  <input
                    type="text"
                    value={barcode}
                    onChange={(e) => setBarcode(e.target.value)}
                    className="mt-1 block w-full px-3 py-1.5 border border-slate-300 rounded-lg text-xs focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-600 uppercase tracking-wide">Supplier Partner *</label>
                  <input
                    type="text"
                    required
                    value={supplier}
                    onChange={(e) => setSupplier(e.target.value)}
                    className="mt-1 block w-full px-3 py-1.5 border border-slate-300 rounded-lg text-xs focus:outline-none"
                  />
                </div>
                <div className="flex items-center space-x-4 pt-4">
                  <label className="flex items-center space-x-1.5 text-xs font-bold text-slate-600 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={featured}
                      onChange={(e) => setFeatured(e.target.checked)}
                      className="rounded border-slate-300 text-indigo-600"
                    />
                    <span>Featured</span>
                  </label>
                  <label className="flex items-center space-x-1.5 text-xs font-bold text-slate-600 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={trending}
                      onChange={(e) => setTrending(e.target.checked)}
                      className="rounded border-slate-300 text-indigo-600"
                    />
                    <span>Trending</span>
                  </label>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-end space-x-2 shrink-0">
                <button
                  type="button"
                  onClick={() => setEditingItem(null)}
                  className="px-4 py-2 border border-slate-200 rounded-lg text-xs text-slate-600 hover:bg-slate-50 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-semibold cursor-pointer"
                >
                  Save Product Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      {/* Image Lightbox Preview Modal */}
      {previewImageModal && (
        <div
          className="fixed inset-0 bg-black/80 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fade-in"
          onClick={() => setPreviewImageModal(null)}
        >
          <div className="relative max-w-2xl w-full bg-white rounded-2xl overflow-hidden shadow-2xl p-2" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              onClick={() => setPreviewImageModal(null)}
              className="absolute top-4 right-4 bg-slate-900/80 hover:bg-black text-white p-2 rounded-full z-10 cursor-pointer shadow-md"
            >
              <X className="h-5 w-5" />
            </button>
            <img src={previewImageModal} alt="Enlarged Product View" className="w-full max-h-[80vh] object-contain rounded-xl bg-slate-950" />
          </div>
        </div>
      )}
    </div>
  );
}
