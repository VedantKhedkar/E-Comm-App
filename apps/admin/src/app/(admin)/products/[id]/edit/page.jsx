'use client';

import React, { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import ProductForm from '../../../../../components/forms/ProductForm';
import Link from 'next/link';
import { productService } from '../../../../../lib/api';
import { RefreshCw } from 'lucide-react';

export default function EditProductPage() {
  const params = useParams();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!params.id) return;
    let mounted = true;
    productService
      .getProduct(params.id)
      .then((p) => {
        if (mounted) setProduct(p);
      })
      .catch((err) => {
        if (mounted) setError(err.message || 'Product not found');
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });

    return () => {
      mounted = false;
    };
  }, [params.id]);

  if (loading) {
    return (
      <div className="p-16 flex flex-col items-center justify-center text-center">
        <RefreshCw className="w-8 h-8 animate-spin text-primary mb-2" />
        <p className="text-sm font-medium text-on-surface-variant">Loading product details from catalog...</p>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="p-12 text-center bg-white rounded-xl border border-slate-200 m-8">
        <h2 className="text-base font-bold text-slate-800">Product Not Found</h2>
        <p className="text-xs text-slate-500 mt-1 mb-4">
          {error || `Could not locate SKU or product with ID "${params.id}".`}
        </p>
        <Link
          href="/products"
          className="px-4 py-2 bg-primary text-white rounded-lg text-xs font-semibold"
        >
          Return to Products Catalog
        </Link>
      </div>
    );
  }

  return <ProductForm initialData={product} isEdit={true} />;
}
