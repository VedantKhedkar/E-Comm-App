'use client';

import React, { useState, useEffect } from 'react';
import { ChevronRight, Download, TrendingUp, RefreshCw } from 'lucide-react';
import Link from 'next/link';
import { useAdmin } from '../../../store/adminContext';
import { client } from '../../../lib/api/client';
import { formatINR } from '../../../lib/formatters';

export default function ReportsPage() {
  const { showToast } = useAdmin();
  const [activeTab, setActiveTab] = useState('sales');
  const [salesData, setSalesData] = useState([]);
  const [categoryData, setCategoryData] = useState([]);
  const [inventoryData, setInventoryData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [groupBy, setGroupBy] = useState('day');
  const [from, setFrom] = useState(() => {
    const d = new Date(); d.setDate(d.getDate() - 30);
    return d.toISOString().slice(0, 10);
  });
  const [to, setTo] = useState(() => new Date().toISOString().slice(0, 10));

  const loadSales = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ from, to, groupBy });
      const data = await client.get(`/admin/reports/sales?${params}`);
      setSalesData(data.data?.rows || []);
    } catch (err) {
      showToast(err.message || 'Failed to load sales report', 'error');
    } finally { setLoading(false); }
  };

  const loadCategory = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ from, to });
      const data = await client.get(`/admin/reports/by-category?${params}`);
      setCategoryData(data.data || []);
    } catch (err) {
      showToast(err.message || 'Failed to load category report', 'error');
    } finally { setLoading(false); }
  };

  const loadInventory = async () => {
    setLoading(true);
    try {
      const data = await client.get('/admin/reports/inventory-valuation');
      setInventoryData(data.data || []);
    } catch (err) {
      showToast(err.message || 'Failed to load inventory valuation', 'error');
    } finally { setLoading(false); }
  };

  useEffect(() => {
    if (activeTab === 'sales') loadSales();
    else if (activeTab === 'category') loadCategory();
    else if (activeTab === 'inventory') loadInventory();
  }, [activeTab]);

  const handleRefresh = () => {
    if (activeTab === 'sales') loadSales();
    else if (activeTab === 'category') loadCategory();
    else loadInventory();
  };

  const totalRevenue = salesData.reduce((acc, row) => acc + Number(row.revenuePaise || 0), 0);
  const totalOrders = salesData.reduce((acc, row) => acc + Number(row.orderCount || 0), 0);

  return (
    <div className="flex flex-col w-full p-6 gap-6">
      <div className="flex items-center justify-between">
        <div>
          <div className="flex items-center gap-2 text-sm text-gray-500 mb-1">
            <Link href="/">Admin</Link><ChevronRight className="w-3 h-3" /><span>Reports</span>
          </div>
          <h1 className="text-2xl font-bold text-gray-900">Reports & Analytics</h1>
        </div>
        <button onClick={handleRefresh} className="p-2 border rounded-lg hover:bg-gray-50"><RefreshCw className="w-4 h-4" /></button>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 p-1 bg-gray-100 rounded-lg w-fit">
        {[['sales', 'Sales'], ['category', 'By Category'], ['inventory', 'Inventory Valuation']].map(([id, label]) => (
          <button
            key={id}
            onClick={() => setActiveTab(id)}
            className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${activeTab === id ? 'bg-white shadow text-gray-900' : 'text-gray-500 hover:text-gray-700'}`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Date Filters (sales & category) */}
      {activeTab !== 'inventory' && (
        <div className="flex gap-3 items-end flex-wrap">
          <div>
            <label className="block text-xs text-gray-500 mb-1">From</label>
            <input type="date" className="px-3 py-2 border rounded-lg text-sm" value={from} onChange={e => setFrom(e.target.value)} />
          </div>
          <div>
            <label className="block text-xs text-gray-500 mb-1">To</label>
            <input type="date" className="px-3 py-2 border rounded-lg text-sm" value={to} onChange={e => setTo(e.target.value)} />
          </div>
          {activeTab === 'sales' && (
            <div>
              <label className="block text-xs text-gray-500 mb-1">Group By</label>
              <select className="px-3 py-2 border rounded-lg text-sm" value={groupBy} onChange={e => setGroupBy(e.target.value)}>
                <option value="day">Day</option>
                <option value="month">Month</option>
              </select>
            </div>
          )}
          <button onClick={handleRefresh} className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700">Apply</button>
        </div>
      )}

      {/* Sales Tab */}
      {activeTab === 'sales' && (
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-white border rounded-xl p-4">
              <div className="text-sm text-gray-500">Total Revenue</div>
              <div className="text-2xl font-bold">{formatINR(totalRevenue / 100)}</div>
            </div>
            <div className="bg-white border rounded-xl p-4">
              <div className="text-sm text-gray-500">Total Orders</div>
              <div className="text-2xl font-bold">{totalOrders}</div>
            </div>
          </div>
          <div className="bg-white border rounded-xl overflow-hidden">
            {loading ? (
              <div className="flex items-center justify-center h-32 text-gray-400">Loading...</div>
            ) : salesData.length === 0 ? (
              <div className="flex items-center justify-center h-32 text-gray-400">No data for selected range</div>
            ) : (
              <table className="w-full text-sm">
                <thead className="bg-gray-50 border-b">
                  <tr>
                    {['Period', 'Orders', 'Revenue', 'Discounts'].map(h => (
                      <th key={h} className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {salesData.map((row, i) => (
                    <tr key={i} className="hover:bg-gray-50">
                      <td className="px-4 py-3 font-mono text-xs">{String(row.period).slice(0, 10)}</td>
                      <td className="px-4 py-3">{row.orderCount}</td>
                      <td className="px-4 py-3 font-medium">{formatINR(Number(row.revenuePaise) / 100)}</td>
                      <td className="px-4 py-3 text-gray-500">{formatINR(Number(row.discountPaise || 0) / 100)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      )}

      {/* Category Tab */}
      {activeTab === 'category' && (
        <div className="bg-white border rounded-xl overflow-hidden">
          {loading ? (
            <div className="flex items-center justify-center h-32 text-gray-400">Loading...</div>
          ) : categoryData.length === 0 ? (
            <div className="flex items-center justify-center h-32 text-gray-400">No data for selected range</div>
          ) : (
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-b">
                <tr>
                  {['Category', 'Orders', 'Units Sold', 'Revenue'].map(h => (
                    <th key={h} className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y">
                {categoryData.map((row, i) => (
                  <tr key={i} className="hover:bg-gray-50">
                    <td className="px-4 py-3 font-medium">{row.category}</td>
                    <td className="px-4 py-3">{row.orderCount}</td>
                    <td className="px-4 py-3">{row.unitsSold}</td>
                    <td className="px-4 py-3 font-bold">{formatINR(Number(row.revenuePaise) / 100)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}

      {/* Inventory Valuation Tab */}
      {activeTab === 'inventory' && (
        <div className="bg-white border rounded-xl overflow-hidden">
          {loading ? (
            <div className="flex items-center justify-center h-32 text-gray-400">Loading...</div>
          ) : inventoryData.length === 0 ? (
            <div className="flex items-center justify-center h-32 text-gray-400">No inventory data</div>
          ) : (
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-b">
                <tr>
                  {['Category', 'Variants', 'Units', 'Value', 'Out of Stock', 'Low Stock'].map(h => (
                    <th key={h} className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y">
                {inventoryData.map((row, i) => (
                  <tr key={i} className="hover:bg-gray-50">
                    <td className="px-4 py-3 font-medium">{row.category}</td>
                    <td className="px-4 py-3">{row.variantCount}</td>
                    <td className="px-4 py-3">{Number(row.totalUnits)}</td>
                    <td className="px-4 py-3 font-bold">{formatINR(Number(row.valuePaise) / 100)}</td>
                    <td className="px-4 py-3 text-red-600">{row.outOfStock}</td>
                    <td className="px-4 py-3 text-yellow-600">{row.lowStock}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}
    </div>
  );
}
