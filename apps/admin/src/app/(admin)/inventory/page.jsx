'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { Search, Download, ChevronRight, Package, RefreshCw, Plus, AlertTriangle } from 'lucide-react';
import Link from 'next/link';
import { useAdmin } from '../../../store/adminContext';
import { client } from '../../../lib/api/client';
import { formatINR } from '../../../lib/formatters';

const ADJUST_TYPES = ['INBOUND_RESTOCK', 'AUDIT_CORRECTION', 'WRITE_OFF'];

export default function InventoryPage() {
  const { showToast } = useAdmin();
  const [variants, setVariants] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [stockFilter, setStockFilter] = useState('');
  const [adjustModal, setAdjustModal] = useState(null);
  const [adjustType, setAdjustType] = useState('INBOUND_RESTOCK');
  const [adjustQty, setAdjustQty] = useState(1);
  const [adjustNotes, setAdjustNotes] = useState('');
  const [adjusting, setAdjusting] = useState(false);
  const LIMIT = 20;

  const loadInventory = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ page, limit: LIMIT });
      if (search) params.set('search', search);
      if (stockFilter) params.set('stockFilter', stockFilter);
      const data = await client.get(`/admin/inventory?${params}`);
      setVariants(data.data?.variants || []);
      setTotal(data.data?.total || 0);
    } catch (err) {
      showToast(err.message || 'Failed to load inventory', 'error');
    } finally {
      setLoading(false);
    }
  }, [page, search, stockFilter]);

  useEffect(() => { loadInventory(); }, [loadInventory]);

  const handleAdjust = async () => {
    if (!adjustModal) return;
    setAdjusting(true);
    try {
      await client.post('/admin/inventory/adjust', {
        variantId: adjustModal.id,
        type: adjustType,
        quantity: Number(adjustQty),
        notes: adjustNotes || undefined,
      });
      showToast('Stock adjusted successfully', 'success');
      setAdjustModal(null);
      setAdjustQty(1);
      setAdjustNotes('');
      loadInventory();
    } catch (err) {
      showToast(err.message || 'Adjustment failed', 'error');
    } finally {
      setAdjusting(false);
    }
  };

  const handleExport = () => {
    window.open(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api/v1'}/admin/inventory/export/csv`, '_blank');
  };

  const stockBadge = (stock) => {
    if (stock <= 0) return <span className="px-2 py-0.5 rounded-full text-xs font-medium bg-red-50 text-red-700">Out of Stock</span>;
    if (stock <= 10) return <span className="px-2 py-0.5 rounded-full text-xs font-medium bg-yellow-50 text-yellow-700">Low ({stock})</span>;
    return <span className="px-2 py-0.5 rounded-full text-xs font-medium bg-green-50 text-green-700">{stock} in stock</span>;
  };

  return (
    <div className="flex flex-col w-full p-6 gap-6">
      <div className="flex items-center justify-between">
        <div>
          <div className="flex items-center gap-2 text-sm text-gray-500 mb-1">
            <Link href="/">Admin</Link><ChevronRight className="w-3 h-3" /><span>Inventory</span>
          </div>
          <h1 className="text-2xl font-bold text-gray-900">Inventory</h1>
          <p className="text-sm text-gray-500">{total} variants</p>
        </div>
        <button onClick={handleExport} className="flex items-center gap-2 px-4 py-2 bg-gray-100 rounded-lg text-sm font-medium hover:bg-gray-200">
          <Download className="w-4 h-4" /> Export CSV
        </button>
      </div>

      <div className="flex gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            className="w-full pl-9 pr-4 py-2 border rounded-lg text-sm"
            placeholder="Search SKU, product, variant..."
            value={search}
            onChange={e => { setSearch(e.target.value); setPage(1); }}
          />
        </div>
        <select
          className="px-3 py-2 border rounded-lg text-sm"
          value={stockFilter}
          onChange={e => { setStockFilter(e.target.value); setPage(1); }}
        >
          <option value="">All Stock</option>
          <option value="low">Low Stock (≤10)</option>
          <option value="out">Out of Stock</option>
        </select>
        <button onClick={loadInventory} className="p-2 border rounded-lg hover:bg-gray-50"><RefreshCw className="w-4 h-4" /></button>
      </div>

      <div className="bg-white border rounded-xl overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center h-40 text-gray-400">Loading inventory...</div>
        ) : variants.length === 0 ? (
          <div className="flex items-center justify-center h-40 text-gray-400"><Package className="w-5 h-5 mr-2" />No variants found</div>
        ) : (
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b">
              <tr>
                {['SKU', 'Product', 'Variant', 'Category', 'Stock', 'Price', 'Actions'].map(h => (
                  <th key={h} className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y">
              {variants.map(v => (
                <tr key={v.id} className={`hover:bg-gray-50 ${v.stock <= 0 ? 'bg-red-50/30' : v.stock <= 10 ? 'bg-yellow-50/30' : ''}`}>
                  <td className="px-4 py-3 font-mono text-xs">{v.sku}</td>
                  <td className="px-4 py-3">{v.product?.name || '—'}</td>
                  <td className="px-4 py-3 text-gray-600">{v.name || '—'}</td>
                  <td className="px-4 py-3 text-xs text-gray-500">{v.product?.category?.name || '—'}</td>
                  <td className="px-4 py-3">{stockBadge(v.stock)}</td>
                  <td className="px-4 py-3 font-medium">{formatINR(v.pricePaise / 100)}</td>
                  <td className="px-4 py-3">
                    <button
                      onClick={() => { setAdjustModal(v); setAdjustType('INBOUND_RESTOCK'); setAdjustQty(1); setAdjustNotes(''); }}
                      className="flex items-center gap-1 text-blue-600 text-xs hover:underline"
                    >
                      <Plus className="w-3 h-3" /> Adjust
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {total > LIMIT && (
        <div className="flex items-center gap-2 justify-end text-sm">
          <button disabled={page === 1} onClick={() => setPage(p => p - 1)} className="px-3 py-1 border rounded disabled:opacity-40">Prev</button>
          <span>Page {page} of {Math.ceil(total / LIMIT)}</span>
          <button disabled={page >= Math.ceil(total / LIMIT)} onClick={() => setPage(p => p + 1)} className="px-3 py-1 border rounded disabled:opacity-40">Next</button>
        </div>
      )}

      {adjustModal && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-md p-6">
            <h2 className="font-bold text-lg mb-4">Adjust Stock</h2>
            <p className="text-sm text-gray-600 mb-4">
              <span className="font-medium">{adjustModal.product?.name}</span> — {adjustModal.name}<br />
              <span className="text-xs text-gray-400">Current stock: {adjustModal.stock}</span>
            </p>

            {adjustType === 'WRITE_OFF' && (
              <div className="flex items-center gap-2 mb-3 p-2 bg-red-50 rounded-lg text-xs text-red-700">
                <AlertTriangle className="w-4 h-4" /> WRITE_OFF will deduct stock. Enter positive quantity.
              </div>
            )}

            <div className="space-y-3">
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">Adjustment Type</label>
                <select className="w-full px-3 py-2 border rounded-lg text-sm" value={adjustType} onChange={e => setAdjustType(e.target.value)}>
                  {ADJUST_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">Quantity</label>
                <input type="number" min={1} className="w-full px-3 py-2 border rounded-lg text-sm" value={adjustQty} onChange={e => setAdjustQty(Number(e.target.value))} />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">Notes (optional)</label>
                <input className="w-full px-3 py-2 border rounded-lg text-sm" value={adjustNotes} onChange={e => setAdjustNotes(e.target.value)} placeholder="Reason for adjustment..." />
              </div>
            </div>

            <div className="flex gap-3 mt-6">
              <button onClick={() => setAdjustModal(null)} className="flex-1 py-2 border rounded-lg text-sm font-medium">Cancel</button>
              <button disabled={adjusting || !adjustQty} onClick={handleAdjust} className="flex-1 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium disabled:opacity-40 hover:bg-blue-700">
                {adjusting ? 'Adjusting...' : 'Apply Adjustment'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
