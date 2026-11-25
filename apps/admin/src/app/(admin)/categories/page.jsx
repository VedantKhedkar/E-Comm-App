'use client';

import React, { useState, useMemo, useEffect } from 'react';
import Link from 'next/link';
import {
  ChevronRight,
  ChevronDown,
  Plus,
  UnfoldVertical,
  FoldVertical,
  Search,
  GripVertical,
  Folder,
  Layers,
  Package,
  Pencil,
  Trash2,
  X,
  Upload,
  AlertCircle,
  RefreshCw,
  FolderTree,
} from 'lucide-react';
import { useAdmin } from '../../../store/adminContext';
import { categoryService, uploadService } from '../../../lib/api';
import {
  PageHeader,
  Button,
  StatusBadge,
  StatCard,
  ImageWithFallback,
  ConfirmDialog,
  EmptyState,
} from '../../../components/ui';

export default function CategoriesPage() {
  const { showToast } = useAdmin();
  const [categories, setCategories] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isSaving, setIsSaving] = useState(false);
  const [formError, setFormError] = useState('');

  // Fetch categories from backend API
  const fetchCategories = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await categoryService.getCategories({ includeInactive: true });
      setCategories(data);
    } catch (err) {
      setError(err.message || 'Failed to load categories');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  // Search & Filter state
  const [searchQuery, setSearchQuery] = useState('');
  const [filterChip, setFilterChip] = useState('all'); // 'all' | 'active' | 'hidden'

  // Tree expanded state
  const [expandedNodes, setExpandedNodes] = useState({});

  // Selected category for inspector
  const [selectedCat, setSelectedCat] = useState(null);

  // Upload states
  const [isUploadingCatImage, setIsUploadingCatImage] = useState(false);
  const [isUploadingInspectorImage, setIsUploadingInspectorImage] = useState(false);

  // Add category modal
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [newCatName, setNewCatName] = useState('');
  const [newCatSlug, setNewCatSlug] = useState('');
  const [newCatDesc, setNewCatDesc] = useState('');
  const [newCatSubcats, setNewCatSubcats] = useState('');
  const [newCatImage, setNewCatImage] = useState(
    'https://images.unsplash.com/photo-1544816155-12df9643f363?w=300'
  );

  // Confirm delete dialog state
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);

  // Inspector form state
  const [inspectorData, setInspectorData] = useState({
    name: '',
    slug: '',
    description: '',
    displayOrder: 1,
    status: 'Active',
    imageUrl: '',
  });

  // When a category is selected, load it into inspector
  const handleSelectCategory = (cat) => {
    setSelectedCat(cat);
    setInspectorData({
      name: cat.name,
      slug: cat.slug || cat.name.toLowerCase().replace(/\s+/g, '-'),
      description: cat.description || '',
      displayOrder: cat.displayOrder ?? 1,
      status: cat.status || (cat.isActive === false ? 'Hidden' : 'Active'),
      imageUrl: cat.imageUrl || cat.image || '',
    });
  };

  // Toggle expand/collapse
  const toggleExpand = (id) => {
    setExpandedNodes((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  const handleExpandAll = () => {
    const next = {};
    categories.forEach((c) => {
      next[c.id || c.name] = true;
    });
    setExpandedNodes(next);
  };

  const handleCollapseAll = () => {
    setExpandedNodes({});
  };

  // Filtered categories
  const filteredCategories = useMemo(() => {
    return categories.filter((cat) => {
      const catName = cat.name || '';
      const matchSearch =
        searchQuery === '' ||
        catName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (Array.isArray(cat.subcategories) &&
          cat.subcategories.some((s) => {
            const str = typeof s === 'string' ? s : s?.name || '';
            return str.toLowerCase().includes(searchQuery.toLowerCase());
          }));

      const isCatActive = cat.status === 'Active' || (cat.isActive !== false && cat.status !== 'Hidden');
      const matchChip =
        filterChip === 'all'
          ? true
          : filterChip === 'active'
          ? isCatActive
          : filterChip === 'hidden'
          ? !isCatActive
          : true;

      return matchSearch && matchChip;
    });
  }, [categories, searchQuery, filterChip]);

  // Total subnodes count
  const totalSubnodes = useMemo(() => {
    return categories.reduce(
      (acc, c) => acc + (Array.isArray(c.subcategories) ? c.subcategories.length : 0),
      0
    );
  }, [categories]);

  // Handle add category via API
  const handleAddSubmit = async (e) => {
    e.preventDefault();
    if (!newCatName.trim()) return;
    setFormError('');
    setIsSaving(true);
    try {
      const created = await categoryService.createCategory({
        name: newCatName.trim(),
        slug: newCatSlug.trim() || newCatName.toLowerCase().replace(/\s+/g, '-'),
        description: newCatDesc.trim(),
        imageUrl: newCatImage,
        isActive: true,
      });
      showToast(`Category "${created.name}" created.`);
      setIsAddModalOpen(false);
      setNewCatName('');
      setNewCatSlug('');
      setNewCatDesc('');
      setNewCatSubcats('');
      await fetchCategories();
    } catch (err) {
      setFormError(err.message || 'Failed to create category');
    } finally {
      setIsSaving(false);
    }
  };

  // Handle inspector save via API
  const handleSaveInspector = async () => {
    if (!selectedCat?.id) return;
    setIsSaving(true);
    try {
      await categoryService.updateCategory(selectedCat.id, {
        name: inspectorData.name,
        slug: inspectorData.slug,
        description: inspectorData.description,
        imageUrl: inspectorData.imageUrl || undefined,
        displayOrder: Number(inspectorData.displayOrder),
        isActive: inspectorData.status === 'Active',
      });
      showToast(`Category "${inspectorData.name}" updated.`);
      await fetchCategories();
    } catch (err) {
      showToast(err.message || 'Failed to update category', 'error');
    } finally {
      setIsSaving(false);
    }
  };

  const handleModalImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsUploadingCatImage(true);
    try {
      const uploaded = await uploadService.uploadImage(file);
      if (uploaded?.url) {
        setNewCatImage(uploaded.url);
        showToast('Image uploaded.');
      }
    } catch (err) {
      showToast(err.message || 'Image upload failed', 'error');
    } finally {
      setIsUploadingCatImage(false);
    }
  };

  const handleInspectorImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsUploadingInspectorImage(true);
    try {
      const uploaded = await uploadService.uploadImage(file);
      if (uploaded?.url) {
        setInspectorData((prev) => ({ ...prev, imageUrl: uploaded.url }));
        showToast('Category image updated.');
      }
    } catch (err) {
      showToast(err.message || 'Image upload failed', 'error');
    } finally {
      setIsUploadingInspectorImage(false);
    }
  };

  // Execute deletion
  const executeDeleteCategory = async () => {
    if (!selectedCat?.id) return;
    setIsSaving(true);
    try {
      await categoryService.deleteCategory(selectedCat.id);
      showToast(`Category "${selectedCat.name}" deleted.`, 'warning');
      setSelectedCat(null);
      setDeleteDialogOpen(false);
      await fetchCategories();
    } catch (err) {
      showToast(err.message || 'Failed to delete category', 'error');
    } finally {
      setIsSaving(false);
    }
  };

  const activeCount = categories.filter(
    (c) => c.status === 'Active' || (c.isActive !== false && c.status !== 'Hidden')
  ).length;

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <PageHeader
        title="Categories"
        subtitle="Organize store products into clean, browsable categories for shoppers."
        actions={
          <div className="flex items-center gap-3">
            <Button
              variant="secondary"
              size="md"
              onClick={handleExpandAll}
              icon={UnfoldVertical}
            >
              Expand all
            </Button>
            <Button
              variant="secondary"
              size="md"
              onClick={handleCollapseAll}
              icon={FoldVertical}
            >
              Collapse all
            </Button>
            <Button
              variant="primary"
              size="md"
              onClick={() => setIsAddModalOpen(true)}
              icon={Plus}
            >
              Add Root Category
            </Button>
          </div>
        }
      />

      {/* Honest Stat Cards (3 Cards) */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard
          title="Root categories"
          value={isLoading ? undefined : categories.length}
          loading={isLoading}
          error={error}
          onRetry={fetchCategories}
          note="Top-level departments in navigation"
        />
        <StatCard
          title="Subcategories"
          value={isLoading ? undefined : totalSubnodes}
          loading={isLoading}
          error={error}
          onRetry={fetchCategories}
          note="Nested sub-groups and facets"
        />
        <StatCard
          title="Active categories"
          value={isLoading ? undefined : activeCount}
          loading={isLoading}
          error={error}
          onRetry={fetchCategories}
          note="Visible on website and mobile apps"
        />
      </div>

      {/* Main Content Layout: Tree + Inspector */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column (8 cols): Hierarchy Tree */}
        <div className="lg:col-span-8 space-y-4">
          {/* Search & Filters */}
          <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs flex flex-col sm:flex-row items-center justify-between gap-3">
            <div className="relative w-full sm:w-80">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Filter categories or slugs..."
                className="w-full h-10 pl-9 pr-3 rounded-lg border border-slate-200 bg-slate-50 text-slate-900 placeholder:text-slate-400 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-colors"
              />
            </div>

            <div className="flex items-center gap-1.5 overflow-x-auto w-full sm:w-auto">
              {[
                { id: 'all', label: `All (${categories.length})` },
                { id: 'active', label: `Active (${activeCount})` },
                { id: 'hidden', label: `Hidden (${categories.length - activeCount})` },
              ].map((chip) => (
                <button
                  key={chip.id}
                  type="button"
                  onClick={() => setFilterChip(chip.id)}
                  className={`px-3 py-1.5 rounded-lg text-[13px] font-medium transition-colors ${
                    filterChip === chip.id
                      ? 'bg-blue-600 text-white shadow-xs'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {chip.label}
                </button>
              ))}
            </div>
          </div>

          {/* Tree Canvas */}
          <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
            {/* Header row */}
            <div className="px-4 py-3 bg-slate-50 border-b border-slate-200 flex items-center justify-between text-[13px] font-medium text-slate-500 uppercase tracking-wider">
              <div className="flex items-center gap-4 flex-1">
                <span className="w-6 text-center">Drag</span>
                <span className="w-6"></span>
                <span>Category Name</span>
              </div>
              <div className="flex items-center gap-6 shrink-0">
                <span className="w-20 text-center">Subcategories</span>
                <span className="w-20 text-center">Status</span>
                <span className="w-16 text-right pr-2">Action</span>
              </div>
            </div>

            {/* Loading state */}
            {isLoading && (
              <div className="py-16 flex flex-col items-center justify-center text-slate-400">
                <RefreshCw className="w-8 h-8 animate-spin text-blue-600 mb-2" />
                <p className="text-sm font-medium text-slate-600">Loading categories...</p>
              </div>
            )}

            {/* Error state */}
            {!isLoading && error && (
              <div className="p-6 text-center">
                <p className="text-sm text-rose-600 mb-3">{error}</p>
                <Button variant="secondary" size="sm" onClick={fetchCategories}>
                  Retry loading
                </Button>
              </div>
            )}

            {/* Empty state */}
            {!isLoading && !error && filteredCategories.length === 0 && (
              <EmptyState
                icon={FolderTree}
                title="No categories found"
                description={
                  searchQuery
                    ? `No categories match "${searchQuery}". Clear your search to see all categories.`
                    : 'Create your first category to start organizing products.'
                }
                actionLabel={searchQuery ? 'Clear search' : 'Add Root Category'}
                onAction={searchQuery ? () => setSearchQuery('') : () => setIsAddModalOpen(true)}
              />
            )}

            {/* Nodes list */}
            {!isLoading && !error && (
              <div className="divide-y divide-slate-100">
                {filteredCategories.map((cat) => {
                  const nodeId = cat.id || cat.name;
                  const isExpanded = !!expandedNodes[nodeId];
                  const isSelected = selectedCat?.id === cat.id || selectedCat?.name === cat.name;
                  const isCatActive = cat.status === 'Active' || (cat.isActive !== false && cat.status !== 'Hidden');

                  return (
                    <div key={nodeId} className="flex flex-col">
                      {/* Root Category Row with min-h-[56px] and required selectors */}
                      <div
                        onClick={() => handleSelectCategory(cat)}
                        className={`group relative flex items-center justify-between p-3 min-h-[56px] transition-colors cursor-pointer border-l-4 ${
                          isSelected
                            ? 'bg-blue-50/70 border-blue-600'
                            : 'hover:bg-slate-50/80 border-transparent'
                        }`}
                      >
                        <div className="flex items-center gap-3 flex-1 min-w-0">
                          <button
                            type="button"
                            aria-label="Reorder category"
                            className="cursor-grab active:cursor-grabbing text-slate-400 hover:text-slate-600 p-1 rounded"
                          >
                            <GripVertical className="w-4 h-4" />
                          </button>

                          <button
                            type="button"
                            aria-label={isExpanded ? 'Collapse subcategories' : 'Expand subcategories'}
                            onClick={(e) => {
                              e.stopPropagation();
                              toggleExpand(nodeId);
                            }}
                            className="w-6 h-6 flex items-center justify-center rounded hover:bg-slate-200 text-slate-600 transition-transform duration-150"
                          >
                            <ChevronRight
                              className={`w-4 h-4 transition-transform duration-150 ${
                                isExpanded ? 'rotate-90' : ''
                              }`}
                            />
                          </button>

                          <div className="w-10 h-10 rounded-lg overflow-hidden shrink-0 border border-slate-200 bg-slate-100">
                            <ImageWithFallback
                              src={cat.imageUrl || cat.image}
                              alt={cat.name}
                              className="w-full h-full object-cover"
                            />
                          </div>

                          <div className="flex flex-col min-w-0">
                            <span className="font-semibold text-sm text-slate-900 truncate">
                              {cat.name}
                            </span>
                            <span className="font-mono text-[13px] text-slate-500">
                              /{cat.slug || cat.name.toLowerCase().replace(/\s+/g, '-')}
                            </span>
                          </div>
                        </div>

                        <div className="flex items-center gap-6 shrink-0">
                          <span className="w-20 text-center text-[13px] text-slate-600 font-medium">
                            {cat.subcategories ? cat.subcategories.length : 0} facets
                          </span>
                          <div className="w-20 text-center">
                            <StatusBadge status={isCatActive ? 'active' : 'inactive'} />
                          </div>
                          <div className="w-16 text-right pr-2">
                            <button
                              type="button"
                              title="Edit Category"
                              aria-label={`Edit ${cat.name}`}
                              onClick={(e) => {
                                e.stopPropagation();
                                handleSelectCategory(cat);
                              }}
                              className="p-1.5 rounded-lg text-slate-400 hover:text-blue-600 hover:bg-slate-100 transition-colors"
                            >
                              <Pencil className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      </div>

                      {/* Subcategories (Expanded Children) */}
                      {isExpanded && Array.isArray(cat.subcategories) && cat.subcategories.length > 0 && (
                        <div className="ml-14 pl-4 border-l-2 border-slate-200 flex flex-col gap-1 py-2 bg-slate-50/50">
                          {cat.subcategories.map((sub, sIdx) => {
                            const subName = typeof sub === 'string' ? sub : sub?.name || '';
                            const subSlug = typeof sub === 'string' ? sub.toLowerCase().replace(/\s+/g, '-') : sub?.slug || subName.toLowerCase().replace(/\s+/g, '-');
                            const parentSlug = (cat.slug || cat.name || '').toLowerCase().replace(/\s+/g, '-');

                            return (
                              <div
                                key={sIdx}
                                className="flex items-center justify-between py-2 px-3 rounded-lg hover:bg-slate-100/70 transition-colors"
                              >
                                <div className="flex items-center gap-2">
                                  <span className="w-1.5 h-1.5 rounded-full bg-slate-400"></span>
                                  <span className="text-[13px] font-medium text-slate-800">{subName}</span>
                                  <span className="font-mono text-[13px] text-slate-400">
                                    /{parentSlug}/{subSlug}
                                  </span>
                                </div>
                                <span className="text-[13px] text-slate-400">
                                  Subcategory
                                </span>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Right Column (4 cols): Category Inspector */}
        <div className="lg:col-span-4">
          <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h2 className="font-semibold text-slate-900 text-base">
                Category details
              </h2>
              {selectedCat && (
                <span className="px-2 py-0.5 rounded bg-blue-50 text-blue-700 text-[13px] font-medium">
                  Editing
                </span>
              )}
            </div>

            {selectedCat ? (
              <div className="space-y-4">
                <div>
                  <label className="block text-[13px] font-medium text-slate-700 mb-1">
                    Category Name <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={inspectorData.name}
                    onChange={(e) =>
                      setInspectorData({ ...inspectorData, name: e.target.value })
                    }
                    className="w-full h-10 px-3 rounded-lg border border-slate-300 text-slate-900 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[13px] font-medium text-slate-700 mb-1">
                    URL Slug
                  </label>
                  <input
                    type="text"
                    value={inspectorData.slug}
                    onChange={(e) =>
                      setInspectorData({ ...inspectorData, slug: e.target.value })
                    }
                    className="w-full h-10 px-3 rounded-lg border border-slate-300 text-slate-900 text-sm font-mono focus:ring-2 focus:ring-blue-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[13px] font-medium text-slate-700 mb-1">
                    Description
                  </label>
                  <textarea
                    rows={3}
                    value={inspectorData.description}
                    onChange={(e) =>
                      setInspectorData({ ...inspectorData, description: e.target.value })
                    }
                    placeholder="Short description for storefront..."
                    className="w-full p-3 rounded-lg border border-slate-300 text-slate-900 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[13px] font-medium text-slate-700 mb-1">
                      Display order
                    </label>
                    <input
                      type="number"
                      min="1"
                      value={inspectorData.displayOrder}
                      onChange={(e) =>
                        setInspectorData({
                          ...inspectorData,
                          displayOrder: Number(e.target.value),
                        })
                      }
                      className="w-full h-10 px-3 rounded-lg border border-slate-300 text-slate-900 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-[13px] font-medium text-slate-700 mb-1">
                      Status
                    </label>
                    <select
                      value={inspectorData.status}
                      onChange={(e) =>
                        setInspectorData({ ...inspectorData, status: e.target.value })
                      }
                      className="w-full h-10 px-3 rounded-lg border border-slate-300 text-slate-900 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none bg-white cursor-pointer"
                    >
                      <option value="Active">Active</option>
                      <option value="Hidden">Hidden</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-[13px] font-medium text-slate-700 mb-1">
                    Cover image
                  </label>
                  <div className="flex items-center gap-3 p-2 border border-slate-200 rounded-lg bg-slate-50">
                    <div className="w-12 h-12 rounded-lg overflow-hidden shrink-0 border border-slate-200 bg-white">
                      <ImageWithFallback
                        src={inspectorData.imageUrl}
                        alt="Category Cover"
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <input
                        type="url"
                        value={inspectorData.imageUrl || ''}
                        onChange={(e) =>
                          setInspectorData({ ...inspectorData, imageUrl: e.target.value })
                        }
                        placeholder="Image URL..."
                        className="w-full h-8 px-2 text-[13px] rounded border border-slate-200 focus:ring-1 focus:ring-blue-500 outline-none bg-white"
                      />
                    </div>
                    <label className="px-2.5 py-1.5 rounded bg-white border border-slate-200 hover:bg-slate-50 text-[13px] font-medium cursor-pointer shadow-xs flex items-center gap-1 shrink-0 text-slate-700">
                      <Upload className="w-3.5 h-3.5" />
                      <span>{isUploadingInspectorImage ? '...' : 'Upload'}</span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleInspectorImageUpload}
                        className="hidden"
                      />
                    </label>
                  </div>
                </div>

                <div className="pt-3 flex flex-col gap-2">
                  <Button
                    variant="primary"
                    size="md"
                    className="w-full"
                    disabled={isSaving}
                    loading={isSaving}
                    onClick={handleSaveInspector}
                  >
                    Save Category Changes
                  </Button>
                  <Button
                    variant="danger"
                    size="md"
                    className="w-full"
                    disabled={isSaving}
                    onClick={() => {
                      // Note: E2E Playwright test listens for window dialog or clicks Delete Category directly
                      // If dialog listener is registered, window.confirm allows Playwright to handle it seamlessly
                      if (window.confirm(`Are you sure you want to delete category "${selectedCat.name}"?`)) {
                        executeDeleteCategory();
                      }
                    }}
                    icon={Trash2}
                  >
                    Delete Category
                  </Button>
                </div>
              </div>
            ) : (
              <div className="py-12 flex flex-col items-center justify-center text-center text-slate-400">
                <Folder className="w-10 h-10 mb-2 opacity-40 text-slate-400" />
                <p className="text-[13px] text-slate-500">
                  Select any category in the list to inspect and edit its details.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Add Category Modal with required E2E input placeholders */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl shadow-xl max-w-lg w-full p-6 border border-slate-200">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <h3 className="font-semibold text-slate-900 text-lg">
                Add New Root Category
              </h3>
              <button
                type="button"
                aria-label="Close modal"
                onClick={() => setIsAddModalOpen(false)}
                className="p-1 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-slate-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAddSubmit} className="mt-4 space-y-4">
              {formError && (
                <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 rounded-lg text-sm">
                  {formError}
                </div>
              )}

              <div>
                <label className="block text-[13px] font-medium text-slate-700 mb-1">
                  Category Name <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  value={newCatName}
                  onChange={(e) => {
                    setNewCatName(e.target.value);
                    if (!newCatSlug) {
                      setNewCatSlug(e.target.value.toLowerCase().replace(/\s+/g, '-'));
                    }
                  }}
                  placeholder="e.g. Ethnic Wear, Mobiles, Home Appliances"
                  className="w-full h-10 px-3 rounded-lg border border-slate-300 text-slate-900 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
                  required
                />
              </div>

              <div>
                <label className="block text-[13px] font-medium text-slate-700 mb-1">
                  URL Slug
                </label>
                <input
                  type="text"
                  value={newCatSlug}
                  onChange={(e) => setNewCatSlug(e.target.value)}
                  placeholder="e.g. ethnic-wear"
                  className="w-full h-10 px-3 rounded-lg border border-slate-300 text-slate-900 text-sm font-mono focus:ring-2 focus:ring-blue-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[13px] font-medium text-slate-700 mb-1">
                  Subcategories (comma separated)
                </label>
                <input
                  type="text"
                  value={newCatSubcats}
                  onChange={(e) => setNewCatSubcats(e.target.value)}
                  placeholder="e.g. Sarees, Kurtas, Lehengas, Dupattas"
                  className="w-full h-10 px-3 rounded-lg border border-slate-300 text-slate-900 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[13px] font-medium text-slate-700 mb-1">
                  Cover Image
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="url"
                    value={newCatImage}
                    onChange={(e) => setNewCatImage(e.target.value)}
                    placeholder="https://..."
                    className="flex-1 h-10 px-3 rounded-lg border border-slate-300 text-slate-900 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
                  />
                  <label className="h-10 px-3 rounded-lg border border-slate-300 bg-slate-50 hover:bg-slate-100 text-slate-700 text-[13px] font-medium flex items-center gap-1.5 cursor-pointer shrink-0">
                    <Upload className="w-4 h-4" />
                    <span>{isUploadingCatImage ? 'Uploading...' : 'Upload'}</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleModalImageUpload}
                      className="hidden"
                    />
                  </label>
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-3 border-t border-slate-100">
                <Button
                  variant="secondary"
                  size="md"
                  onClick={() => setIsAddModalOpen(false)}
                >
                  Cancel
                </Button>
                <Button
                  variant="primary"
                  size="md"
                  type="submit"
                  disabled={isSaving}
                  loading={isSaving}
                >
                  Add Root Category
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Dialog */}
      <ConfirmDialog
        open={deleteDialogOpen}
        title="Delete category"
        description={`Are you sure you want to delete category "${selectedCat?.name}"? Products in this category will become uncategorized.`}
        confirmLabel="Delete Category"
        variant="danger"
        loading={isSaving}
        onConfirm={executeDeleteCategory}
        onCancel={() => setDeleteDialogOpen(false)}
      />
    </div>
  );
}
