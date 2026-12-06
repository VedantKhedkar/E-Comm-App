'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  ChevronRight,
  Upload,
  Trash2,
  AlertCircle,
  Plus,
  Image as ImageIcon,
  Info,
  Layers,
  IndianRupee,
  Cpu,
  Globe,
  Star,
  CheckCircle2,
  ArrowLeft,
  X,
} from 'lucide-react';
import { useAdmin } from '../../store/adminContext';
import { formatRupees } from '../../lib/api/mappers';
import { GST_SLABS } from '../../lib/gst';
import { productService, categoryService, uploadService } from '../../lib/api';
import {
  PageHeader,
  Button,
  IconButton,
  ImageWithFallback,
  FormSection,
  FormField,
  StatusBadge,
} from '../ui';

export default function ProductForm({ initialData = null, isEdit = false }) {
  const router = useRouter();
  const { showToast } = useAdmin();

  const [categories, setCategories] = useState([]);
  const [activeTab, setActiveTab] = useState('basic');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [serverError, setServerError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});

  useEffect(() => {
    categoryService
      .getCategories()
      .then((cats) => {
        setCategories(cats);
        if (!initialData && cats.length > 0 && !formData.categoryId) {
          setFormData((prev) => ({
            ...prev,
            category: cats[0].name,
            categoryId: cats[0].id,
          }));
        }
      })
      .catch(console.error);
  }, []);

  const [formData, setFormData] = useState({
    title: initialData?.title || initialData?.name || '',
    brand: initialData?.brand || 'BharatMart Select',
    sku: initialData?.sku || `BM-SKU-${Math.floor(100 + Math.random() * 900)}`,
    hsnCode: initialData?.hsnCode || '851830',
    category: initialData?.category || 'Mobiles',
    categoryId: initialData?.categoryId || '',
    subcategory: initialData?.subcategory || 'Smartphones',
    description:
      initialData?.description ||
      'Authentic handcrafted build, superior finish, guaranteed manufacturer warranty, and pan-India doorstep delivery.',
    mrp: initialData?.mrp || 19999,
    price: initialData?.price || 16999,
    taxRate: initialData?.taxRate || initialData?.gstRate || 18,
    stock: initialData?.stock || 45,
    lowStockThreshold: initialData?.lowStockThreshold || 10,
    hub: initialData?.hub || 'BLR-Hub',
    image:
      initialData?.image ||
      initialData?.imageUrl ||
      '',
    images: (initialData?.images && initialData.images.length > 0)
      ? initialData.images.map((img) => (typeof img === 'string' ? img : img.url))
      : initialData?.image || initialData?.imageUrl
      ? [initialData.image || initialData.imageUrl]
      : [],
    rating: initialData?.rating || 4.7,
    reviewsCount: initialData?.reviewsCount || initialData?.reviewCount || 124,
    status: initialData?.status || 'Active',
    isCodAvailable: initialData?.isCodAvailable ?? true,
    isExpressAvailable: initialData?.isExpressAvailable ?? true,
    isBestSeller: initialData?.isBestSeller ?? false,
    variants: (initialData?.variants && initialData.variants.length > 0)
      ? initialData.variants.map((v) => ({
          id: v.id,
          name: v.name || v.title || 'Standard',
          sku: v.sku || 'SKU-1',
          stock: v.stock || 0,
          price: v.price || 16999,
          mrp: v.mrp || 19999,
        }))
      : [
          { name: 'Standard (Base)', skuSuffix: 'STD', stock: 25, price: 16999 },
          { name: 'Pro Edition (Extended)', skuSuffix: 'PRO', stock: 20, price: 18999 },
        ],
    specifications: initialData?.specifications || [
      { key: 'Material & Craft', value: 'Pure Mulberry Silk with Traditional Zari' },
      { key: 'Dimensions', value: '6.2 Meters with Blouse Piece' },
      { key: 'Origin / GI Tag', value: 'Tamil Nadu, India' },
      { key: 'Care Instructions', value: 'Dry Clean Only' },
    ],
    seo: {
      metaTitle: initialData?.seo?.metaTitle || initialData?.metaTitle || '',
      metaDescription: initialData?.seo?.metaDescription || initialData?.metaDescription || '',
      slug: initialData?.seo?.slug || initialData?.slug || '',
      keywords: initialData?.seo?.keywords || initialData?.metaKeywords || '',
    },
  });

  // Variant addition state
  const [newVariantName, setNewVariantName] = useState('');
  const [newVariantStock, setNewVariantStock] = useState(15);
  const [newVariantPrice, setNewVariantPrice] = useState(formData.price);

  // Specification addition state
  const [newSpecKey, setNewSpecKey] = useState('');
  const [newSpecValue, setNewSpecValue] = useState('');

  // Image upload state
  const [isUploadingImage, setIsUploadingImage] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [uploadError, setUploadError] = useState('');

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  const handleSeoChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      seo: {
        ...prev.seo,
        [name]: value,
      },
    }));
  };

  // Specification management
  const handleAddSpecification = (e) => {
    e.preventDefault();
    if (!newSpecKey.trim() || !newSpecValue.trim()) return;
    setFormData((prev) => ({
      ...prev,
      specifications: [
        ...prev.specifications,
        { key: newSpecKey.trim(), value: newSpecValue.trim() },
      ],
    }));
    setNewSpecKey('');
    setNewSpecValue('');
  };

  const handleRemoveSpecification = (index) => {
    setFormData((prev) => ({
      ...prev,
      specifications: prev.specifications.filter((_, i) => i !== index),
    }));
  };

  // Variant management
  const handleAddVariant = (e) => {
    e.preventDefault();
    if (!newVariantName.trim()) return;
    setFormData((prev) => ({
      ...prev,
      variants: [
        ...prev.variants,
        {
          name: newVariantName.trim(),
          skuSuffix: newVariantName.toUpperCase().slice(0, 3),
          stock: Number(newVariantStock) || 0,
          price: Number(newVariantPrice) || Number(prev.price),
        },
      ],
    }));
    setNewVariantName('');
    setNewVariantStock(15);
  };

  const handleRemoveVariant = (index) => {
    setFormData((prev) => ({
      ...prev,
      variants: prev.variants.filter((_, i) => i !== index),
    }));
  };

  // Image Upload Processing
  const processImageUpload = async (file) => {
    if (!file) return;
    setIsUploadingImage(true);
    setUploadError('');
    try {
      const uploaded = await uploadService.uploadImage(file);
      if (uploaded?.url) {
        setFormData((prev) => ({
          ...prev,
          images: [...prev.images, uploaded.url],
          image: prev.image || uploaded.url,
        }));
        showToast('Image uploaded successfully!');
      }
    } catch (err) {
      const msg = err.message || 'Image upload failed';
      setUploadError(msg);
      showToast(msg, 'error');
    } finally {
      setIsUploadingImage(false);
    }
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files?.[0];
    if (file) {
      await processImageUpload(file);
    }
  };

  const handleDrop = async (e) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer?.files?.[0];
    if (file) {
      await processImageUpload(file);
    }
  };

  const handleRemoveImage = (index) => {
    setFormData((prev) => {
      const nextImages = prev.images.filter((_, i) => i !== index);
      return {
        ...prev,
        images: nextImages,
        image: nextImages[0] || '',
      };
    });
  };

  const handleSetPrimaryImage = (index) => {
    setFormData((prev) => {
      const nextImages = [...prev.images];
      const [primary] = nextImages.splice(index, 1);
      nextImages.unshift(primary);
      return {
        ...prev,
        images: nextImages,
        image: primary,
      };
    });
  };

  // Submit Handler
  const handleSave = async (publishStatus = 'Active') => {
    setServerError('');
    setFieldErrors({});

    let catId = formData.categoryId;
    if (!catId && categories.length > 0) {
      const match = categories.find((c) => c.name === formData.category || c.id === formData.category);
      catId = match?.id || categories[0]?.id;
    }

    const validationErrors = {};
    if (!formData.title || formData.title.trim().length < 2) {
      validationErrors.title = 'Product title must be at least 2 characters';
    }
    if (!formData.brand || !formData.brand.trim()) {
      validationErrors.brand = 'Brand is required';
    }
    if (!catId) {
      validationErrors.categoryId = 'Category is required (ensure API server is running so categories load)';
    }
    if (!formData.sku || formData.sku.trim().length < 2) {
      validationErrors.sku = 'Product SKU must be at least 2 characters';
    }
    if (!formData.description || formData.description.trim().length < 5) {
      validationErrors.description = 'Description must be at least 5 characters';
    }
    if (Object.keys(validationErrors).length > 0) {
      setFieldErrors(validationErrors);
      setServerError(Object.values(validationErrors)[0]);
      setActiveTab('basic');
      return;
    }

    const mrp = Number(formData.mrp);
    const price = Number(formData.price);
    if (mrp < price) {
      setServerError('MRP cannot be lower than the selling price.');
      setFieldErrors({ mrp: 'MRP must be greater than or equal to selling price' });
      setActiveTab('pricing');
      return;
    }

    const payload = {
      ...formData,
      categoryId: catId,
      mrp,
      price,
      gstRate: Number(formData.taxRate || 18),
      stock: Number(formData.stock || 0),
      lowStockThreshold: Number(formData.lowStockThreshold || 5),
      status: publishStatus,
    };

    setIsSubmitting(true);
    try {
      if (isEdit && initialData?.id) {
        await productService.updateProduct(initialData.id, payload);
        showToast(`Product "${formData.title}" updated successfully!`);
      } else {
        await productService.createProduct(payload);
        showToast(`Product "${formData.title}" created successfully!`);
      }
      router.push('/products');
    } catch (err) {
      setServerError(err.message || 'Failed to save product');
      if (err.fieldErrors && Object.keys(err.fieldErrors).length > 0) {
        setFieldErrors(err.fieldErrors);
        if (err.fieldErrors.name || err.fieldErrors.title || err.fieldErrors.brand || err.fieldErrors.categoryId || err.fieldErrors.sku || err.fieldErrors.description || err.fieldErrors.hsnCode) {
          setActiveTab('basic');
        } else if (err.fieldErrors.mrpPaise || err.fieldErrors.pricePaise || err.fieldErrors.mrp || err.fieldErrors.stock) {
          setActiveTab('pricing');
        }
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  // Tabs for section navigation
  const tabs = [
    { id: 'basic', label: 'Basic information', icon: Info },
    { id: 'media', label: 'Images & Media', icon: ImageIcon, count: formData.images.length },
    { id: 'pricing', label: 'Pricing & inventory', icon: IndianRupee },
    { id: 'variants', label: 'Variants', icon: Layers, count: formData.variants.length },
    { id: 'specs', label: 'Specifications', icon: Cpu, count: formData.specifications.length },
    { id: 'seo', label: 'SEO & Search', icon: Globe },
  ];

  return (
    <div className="space-y-8 pb-24">
      {/* Breadcrumb Navigation */}
      <nav className="flex items-center gap-2 text-[13px] text-on-surface-variant">
        <Link href="/products" className="hover:text-primary transition-colors flex items-center gap-1">
          <ArrowLeft className="w-4 h-4" />
          <span>Back to products</span>
        </Link>
        <span>/</span>
        <span className="text-on-surface font-medium truncate max-w-md">
          {isEdit ? `Edit: ${formData.title || formData.sku}` : 'New product'}
        </span>
      </nav>

      {/* Header */}
      <PageHeader
        title={isEdit ? `Edit product` : 'Add new product'}
        subtitle={
          isEdit
            ? `Editing SKU ${formData.sku}. Changes will update the storefront upon saving.`
            : 'Fill in the product details, upload photos, and configure pricing and variants.'
        }
      />

      {/* Server Error Alert */}
      {serverError && (
        <div className="p-4 bg-red-500/10 border border-red-500/20 text-red-600 rounded-xl text-[14px] font-medium flex items-center gap-3">
          <AlertCircle className="w-5 h-5 shrink-0 text-red-600" />
          <span>{serverError}</span>
        </div>
      )}

      {/* Section Navigation Tabs */}
      <div className="flex items-center gap-1 border-b border-outline/15 overflow-x-auto pb-px">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;

          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`h-11 px-4 text-[14px] font-medium border-b-2 flex items-center gap-2 transition-colors whitespace-nowrap cursor-pointer ${
                active
                  ? 'border-primary text-primary font-semibold'
                  : 'border-transparent text-on-surface-variant hover:text-on-surface hover:border-outline/30'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{tab.label}</span>
              {tab.count !== undefined && (
                <span
                  className={`text-[13px] px-1.5 py-0.2 rounded-full ${
                    active ? 'bg-primary/10 text-primary' : 'bg-surface-container text-on-surface-variant'
                  }`}
                >
                  {tab.count}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Form Sections */}
      <div className="space-y-6">
        {/* Tab 1: Basic Information */}
        {activeTab === 'basic' && (
          <FormSection
            title="Basic information"
            description="Enter the public name, brand, category, and catalog description shown to customers."
          >
            <FormField
              label="Product title"
              name="title"
              required
              error={fieldErrors.name || fieldErrors.title}
              helpText="Provide a clear, descriptive title. Authentic handloom or artisan origins will boost discoverability."
            >
              <input
                id="title"
                name="title"
                type="text"
                required
                value={formData.title}
                onChange={handleChange}
                placeholder="e.g. Kanjeevaram Pure Zari Silk Saree"
                className="w-full h-11 px-3.5 bg-surface-container-low text-on-surface rounded-lg text-[14px] border border-outline/20 focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
              />
            </FormField>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <FormField
                label="Brand or artisan cooperative"
                name="brand"
                required
                error={fieldErrors.brand}
                helpText="Name of the weaver guild, certified brand, or cooperative."
              >
                <input
                  id="brand"
                  name="brand"
                  type="text"
                  required
                  value={formData.brand}
                  onChange={handleChange}
                  placeholder="e.g. BharatMart Select"
                  className="w-full h-11 px-3.5 bg-surface-container-low text-on-surface rounded-lg text-[14px] border border-outline/20 focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                />
              </FormField>

              <FormField
                label="Store category"
                name="categoryId"
                required
                error={fieldErrors.categoryId}
                helpText="Choose the primary department where this product will appear."
              >
                <select
                  id="categoryId"
                  name="categoryId"
                  value={formData.categoryId}
                  onChange={handleChange}
                  className="w-full h-11 px-3.5 bg-surface-container-low text-on-surface rounded-lg text-[14px] border border-outline/20 focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary cursor-pointer"
                >
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </FormField>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <FormField
                label="Master SKU identifier"
                name="sku"
                required
                error={fieldErrors.sku}
                helpText="Unique catalog barcode or inventory tracking code."
              >
                <input
                  id="sku"
                  name="sku"
                  type="text"
                  required
                  value={formData.sku}
                  onChange={handleChange}
                  placeholder="e.g. BHR-SKU-441-GRN"
                  className="w-full h-11 px-3.5 bg-surface-container-low text-on-surface rounded-lg text-[14px] border border-outline/20 focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary font-mono"
                />
              </FormField>

              <FormField
                label="Product code (HSN code)"
                name="hsnCode"
                helpTooltip="Harmonized System of Nomenclature code used for Indian GST classification."
                helpText="Standard 6-digit Indian GST goods code (e.g. 5208 for cotton fabrics)."
              >
                <input
                  id="hsnCode"
                  name="hsnCode"
                  type="text"
                  value={formData.hsnCode}
                  onChange={handleChange}
                  placeholder="e.g. 520811"
                  className="w-full h-11 px-3.5 bg-surface-container-low text-on-surface rounded-lg text-[14px] border border-outline/20 focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary font-mono"
                />
              </FormField>
            </div>

            <FormField
              label="Full product description"
              name="description"
              helpText="Describe the craftsmanship, materials, dimensions, and washing instructions."
            >
              <textarea
                id="description"
                name="description"
                rows={4}
                value={formData.description}
                onChange={handleChange}
                placeholder="Write an authentic, compelling description for your customers..."
                className="w-full p-3.5 bg-surface-container-low text-on-surface rounded-lg text-[14px] border border-outline/20 focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary leading-relaxed"
              />
            </FormField>
          </FormSection>
        )}

        {/* Tab 2: Images & Media */}
        {activeTab === 'media' && (
          <FormSection
            title="Product images"
            description="Upload high-quality photos. The first image will be used as the primary catalog cover."
          >
            {/* Dropzone Upload */}
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragging(true);
              }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={handleDrop}
              className={`p-8 border-2 border-dashed rounded-xl text-center transition-all flex flex-col items-center justify-center gap-3 ${
                isDragging
                  ? 'border-primary bg-primary/5'
                  : 'border-outline/25 bg-surface-container-lowest hover:border-outline/40'
              }`}
            >
              <div className="w-12 h-12 rounded-xl bg-primary/10 text-primary flex items-center justify-center">
                <Upload className="w-6 h-6" />
              </div>

              <div>
                <p className="text-[14px] font-medium text-on-surface">
                  Drag and drop your photos here, or click to browse
                </p>
                <p className="text-[13px] text-on-surface-variant mt-1">
                  Supported formats: PNG, JPG, WebP up to 10 MB.
                </p>
              </div>

              <label className="cursor-pointer">
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  onChange={handleFileUpload}
                  className="hidden"
                />
                <span className="h-10 px-4 bg-white border border-outline/20 hover:bg-surface-container rounded-lg text-[14px] font-medium text-on-surface inline-flex items-center gap-2 transition-colors shadow-xs">
                  <Upload className="w-4 h-4" />
                  <span>Choose photo</span>
                </span>
              </label>

              {isUploadingImage && (
                <p className="text-[13px] text-primary font-medium animate-pulse">
                  Uploading image to storage server...
                </p>
              )}

              {uploadError && (
                <p className="text-[13px] text-red-600 font-medium">
                  {uploadError}
                </p>
              )}
            </div>

            {/* Uploaded Images Grid */}
            {formData.images.length > 0 && (
              <div className="space-y-3 pt-3">
                <h3 className="text-[14px] font-semibold text-on-surface">
                  Uploaded gallery ({formData.images.length} images)
                </h3>

                <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-4">
                  {formData.images.map((imgUrl, idx) => (
                    <div
                      key={idx}
                      className="group relative rounded-xl border border-outline/20 overflow-hidden bg-surface-container-lowest shadow-xs flex flex-col"
                    >
                      <ImageWithFallback
                        src={imgUrl}
                        alt={`Photo ${idx + 1}`}
                        className="w-full h-32 object-cover"
                      />

                      <div className="p-2 flex items-center justify-between bg-white text-[13px]">
                        {idx === 0 ? (
                          <span className="text-[13px] font-semibold text-primary">
                            Primary
                          </span>
                        ) : (
                          <button
                            type="button"
                            onClick={() => handleSetPrimaryImage(idx)}
                            className="text-[13px] text-on-surface-variant hover:text-primary transition-colors cursor-pointer"
                          >
                            Set cover
                          </button>
                        )}

                        <button
                          type="button"
                          onClick={() => handleRemoveImage(idx)}
                          className="text-on-surface-variant hover:text-red-600 transition-colors cursor-pointer"
                          title="Remove image"
                          aria-label="Remove image"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </FormSection>
        )}

        {/* Tab 3: Pricing & Inventory */}
        {activeTab === 'pricing' && (
          <FormSection
            title="Pricing and inventory"
            description="Set standard retail price, customer discount, stock counts, and GST tax bracket."
          >
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <FormField
                label="Maximum retail price (MRP in ₹)"
                name="mrp"
                required
                error={fieldErrors.mrp}
                helpText="Original list price printed on packaging."
              >
                <input
                  id="mrp"
                  name="mrp"
                  type="number"
                  min="1"
                  required
                  value={formData.mrp}
                  onChange={handleChange}
                  className="w-full h-11 px-3.5 bg-surface-container-low text-on-surface rounded-lg text-[14px] border border-outline/20 focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                />
              </FormField>

              <FormField
                label="Selling price (Offer price in ₹)"
                name="price"
                required
                error={fieldErrors.price}
                helpText="Actual amount charged to customer at checkout."
              >
                <input
                  id="price"
                  name="price"
                  type="number"
                  min="1"
                  required
                  value={formData.price}
                  onChange={handleChange}
                  className="w-full h-11 px-3.5 bg-surface-container-low text-on-surface rounded-lg text-[14px] border border-outline/20 focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary font-semibold text-primary"
                />
              </FormField>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              <FormField
                label="Initial stock quantity"
                name="stock"
                required
                error={fieldErrors.stock}
                helpText="Units available for sale right now."
              >
                <input
                  id="stock"
                  name="stock"
                  type="number"
                  min="0"
                  required
                  value={formData.stock}
                  onChange={handleChange}
                  className="w-full h-11 px-3.5 bg-surface-container-low text-on-surface rounded-lg text-[14px] border border-outline/20 focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                />
              </FormField>

              <FormField
                label="Low stock threshold"
                name="lowStockThreshold"
                helpText="Alert when inventory drops below this number."
              >
                <input
                  id="lowStockThreshold"
                  name="lowStockThreshold"
                  type="number"
                  min="1"
                  value={formData.lowStockThreshold}
                  onChange={handleChange}
                  className="w-full h-11 px-3.5 bg-surface-container-low text-on-surface rounded-lg text-[14px] border border-outline/20 focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                />
              </FormField>

              <FormField
                label="GST tax slab"
                name="taxRate"
                helpTooltip="Statutory Indian Goods and Services Tax bracket."
                helpText="Standard GST reform rate post-Sept 2025."
              >
                <select
                  id="taxRate"
                  name="taxRate"
                  value={formData.taxRate}
                  onChange={handleChange}
                  className="w-full h-11 px-3.5 bg-surface-container-low text-on-surface rounded-lg text-[14px] border border-outline/20 focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary cursor-pointer"
                >
                  {GST_SLABS.map((slab) => (
                    <option key={slab.rate} value={slab.rate}>
                      {slab.label}
                    </option>
                  ))}
                </select>
              </FormField>
            </div>

            <div className="pt-2 border-t border-outline/10 space-y-3">
              <h4 className="text-[14px] font-semibold text-on-surface">Delivery and payment flags</h4>
              <div className="flex flex-col sm:flex-row gap-6">
                <label className="flex items-center gap-2.5 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    name="isCodAvailable"
                    checked={formData.isCodAvailable}
                    onChange={handleChange}
                    className="w-4 h-4 rounded text-primary border-outline/30 focus:ring-primary cursor-pointer accent-primary"
                  />
                  <span className="text-[14px] text-on-surface">Allow Cash on Delivery (COD)</span>
                </label>

                <label className="flex items-center gap-2.5 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    name="isExpressAvailable"
                    checked={formData.isExpressAvailable}
                    onChange={handleChange}
                    className="w-4 h-4 rounded text-primary border-outline/30 focus:ring-primary cursor-pointer accent-primary"
                  />
                  <span className="text-[14px] text-on-surface">Eligible for Express Same-Day Delivery</span>
                </label>
              </div>
            </div>
          </FormSection>
        )}

        {/* Tab 4: Variants */}
        {activeTab === 'variants' && (
          <FormSection
            title="Product variants"
            description="Configure size, color, or edition options with their individual stock and prices."
          >
            <div className="space-y-3">
              {formData.variants.map((v, idx) => (
                <div
                  key={idx}
                  className="p-4 rounded-xl border border-outline/20 bg-surface-container-lowest flex items-center justify-between gap-4"
                >
                  <div className="space-y-0.5">
                    <p className="font-semibold text-on-surface text-[14px]">{v.name}</p>
                    <p className="text-[13px] text-on-surface-variant font-mono">
                      SKU: {v.sku || `${formData.sku}-${v.skuSuffix || idx + 1}`}
                    </p>
                  </div>

                  <div className="flex items-center gap-6 text-[14px]">
                    <span className="text-on-surface-variant">
                      Stock: <strong className="text-on-surface">{v.stock}</strong>
                    </span>
                    <span className="text-on-surface-variant">
                      Price: <strong className="text-primary">₹{v.price}</strong>
                    </span>

                    <button
                      type="button"
                      onClick={() => handleRemoveVariant(idx)}
                      className="text-on-surface-variant hover:text-red-600 p-1 rounded transition-colors"
                      title="Remove variant"
                      aria-label="Remove variant"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Add Variant Form */}
            <div className="pt-4 border-t border-outline/10 space-y-3">
              <h4 className="text-[14px] font-semibold text-on-surface">Add new variant</h4>
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                <input
                  type="text"
                  placeholder="Variant name (e.g. Red / XL)"
                  value={newVariantName}
                  onChange={(e) => setNewVariantName(e.target.value)}
                  className="sm:col-span-2 h-10 px-3 bg-surface-container-low text-on-surface rounded-lg text-[14px] border border-outline/20 focus:outline-none focus:ring-1 focus:ring-primary"
                />
                <input
                  type="number"
                  placeholder="Stock"
                  value={newVariantStock}
                  onChange={(e) => setNewVariantStock(e.target.value)}
                  className="h-10 px-3 bg-surface-container-low text-on-surface rounded-lg text-[14px] border border-outline/20 focus:outline-none focus:ring-1 focus:ring-primary"
                />
                <Button variant="secondary" onClick={handleAddVariant} icon={Plus}>
                  Add variant
                </Button>
              </div>
            </div>
          </FormSection>
        )}

        {/* Tab 5: Specifications */}
        {activeTab === 'specs' && (
          <FormSection
            title="Technical specifications"
            description="Provide detailed product attributes such as materials, origin, and care instructions."
          >
            <div className="space-y-3">
              {formData.specifications.map((spec, idx) => (
                <div
                  key={idx}
                  className="p-3.5 rounded-lg border border-outline/15 bg-surface-container-lowest flex items-center justify-between gap-4"
                >
                  <div className="grid grid-cols-2 gap-4 flex-1 text-[14px]">
                    <span className="font-medium text-on-surface">{spec.key}</span>
                    <span className="text-on-surface-variant">{spec.value}</span>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleRemoveSpecification(idx)}
                    className="text-on-surface-variant hover:text-red-600 p-1 transition-colors"
                    title="Remove specification"
                    aria-label="Remove specification"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>

            {/* Add Spec Row */}
            <div className="pt-4 border-t border-outline/10 space-y-3">
              <h4 className="text-[14px] font-semibold text-on-surface">Add attribute</h4>
              <div className="grid grid-cols-1 sm:grid-cols-5 gap-3">
                <input
                  type="text"
                  placeholder="Attribute name (e.g. Fabric)"
                  value={newSpecKey}
                  onChange={(e) => setNewSpecKey(e.target.value)}
                  className="sm:col-span-2 h-10 px-3 bg-surface-container-low text-on-surface rounded-lg text-[14px] border border-outline/20 focus:outline-none"
                />
                <input
                  type="text"
                  placeholder="Value (e.g. 100% Handloom Cotton)"
                  value={newSpecValue}
                  onChange={(e) => setNewSpecValue(e.target.value)}
                  className="sm:col-span-2 h-10 px-3 bg-surface-container-low text-on-surface rounded-lg text-[14px] border border-outline/20 focus:outline-none"
                />
                <Button variant="secondary" onClick={handleAddSpecification} icon={Plus}>
                  Add
                </Button>
              </div>
            </div>
          </FormSection>
        )}

        {/* Tab 6: SEO */}
        {activeTab === 'seo' && (
          <FormSection
            title="Search engine optimization (SEO)"
            description="Customize how this product appears on Google and WhatsApp shared links."
          >
            <FormField label="Page meta title" name="metaTitle" helpText="Ideal length: 50-60 characters.">
              <input
                id="metaTitle"
                name="metaTitle"
                type="text"
                value={formData.seo.metaTitle}
                onChange={handleSeoChange}
                placeholder="e.g. Buy Kanjeevaram Silk Saree Online - BharatEcommerce"
                className="w-full h-11 px-3.5 bg-surface-container-low text-on-surface rounded-lg text-[14px] border border-outline/20 focus:outline-none"
              />
            </FormField>

            <FormField label="Meta description" name="metaDescription" helpText="Ideal length: 140-160 characters.">
              <textarea
                id="metaDescription"
                name="metaDescription"
                rows={3}
                value={formData.seo.metaDescription}
                onChange={handleSeoChange}
                placeholder="Enter summary for search engines..."
                className="w-full p-3.5 bg-surface-container-low text-on-surface rounded-lg text-[14px] border border-outline/20 focus:outline-none"
              />
            </FormField>

            <FormField label="Custom URL slug" name="slug" helpText="Unique web path (e.g. kanjeevaram-pure-silk-saree).">
              <input
                id="slug"
                name="slug"
                type="text"
                value={formData.seo.slug}
                onChange={handleSeoChange}
                placeholder="e.g. kanjeevaram-pure-zari-silk-saree"
                className="w-full h-11 px-3.5 bg-surface-container-low text-on-surface rounded-lg text-[14px] border border-outline/20 focus:outline-none font-mono"
              />
            </FormField>
          </FormSection>
        )}
      </div>

      {/* Sticky Bottom Actions Bar */}
      <div className="fixed bottom-0 left-0 lg:left-64 right-0 bg-white/95 backdrop-blur-md border-t border-outline/20 p-4 z-20 flex items-center justify-between gap-4 shadow-lg">
        <Link href="/products">
          <Button variant="secondary">
            Cancel
          </Button>
        </Link>

        <div className="flex items-center gap-3">
          <Button
            variant="secondary"
            onClick={() => handleSave('Draft')}
            disabled={isSubmitting}
          >
            Save as draft
          </Button>

          <Button
            variant="primary"
            onClick={() => handleSave('Active')}
            isLoading={isSubmitting}
          >
            Save & Publish Product
          </Button>
        </div>
      </div>
    </div>
  );
}
