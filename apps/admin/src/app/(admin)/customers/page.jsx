'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { Search, Download, ChevronRight, Users, RefreshCw, X } from 'lucide-react';
import Link from 'next/link';
import { useAdmin } from '../../../store/adminContext';
import { client } from '../../../lib/api/client';
import { formatINR, formatDateTime } from '../../../lib/formatters';

export default function CustomersPage() {
  const { showToast } = useAdmin();
  const [customers, setCustomers] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [isActiveFilter, setIsActiveFilter] = useState('');
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [customerDetail, setCustomerDetail] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const LIMIT = 20;

  const loadCustomers = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ page, limit: LIMIT });
      if (search) params.set('search', search);
      if (isActiveFilter !== '') params.set('isActive', isActiveFilter);
      const data = await client.get(`/admin/customers?${params}`);
      setCustomers(data.data?.customers || []);
      setTotal(data.data?.total || 0);
    } catch (err) {
      showToast(err.message || 'Failed to load customers', 'error');
    } finally {
      setLoading(false);
    }
  }, [page, search, isActiveFilter]);

  useEffect(() => { loadCustomers(); }, [loadCustomers]);

  const openDetail = async (customer) => {
    setSelectedCustomer(customer);
    setDetailLoading(true);
    try {
      const data = await client.get(`/admin/customers/${customer.id}`);
      setCustomerDetail(data.data);
    } catch (err) {
      showToast('Failed to load customer detail', 'error');
    } finally {
      setDetailLoading(false);
    }
  };

  const handleToggleStatus = async (customer) => {
    const isActive = !customer.isActive;
    const reason = isActive ? 'Admin unblock' : window.prompt('Reason for blocking:') || 'Admin block';
    try {
      await client.patch(`/admin/customers/${customer.id}/status`, { isActive, reason });
      showToast(isActive ? 'Customer unblocked' : 'Customer blocked and sessions revoked', 'success');
      loadCustomers();
      if (selectedCustomer?.id === customer.id) {
        setCustomerDetail(prev => prev ? { ...prev, isActive } : null);
      }
    } catch (err) {
      showToast(err.message || 'Status update failed', 'error');
    }
  };

  const handleExport = () => {
    window.open(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api/v1'}/admin/customers/export/csv`, '_blank');
  };

  return (
    <div className="flex flex-col w-full p-6 gap-6">
      <div className="flex items-center justify-between">
        <div>
          <div className="flex items-center gap-2 text-sm text-gray-500 mb-1">
            <Link href="/">Admin</Link><ChevronRight className="w-3 h-3" /><span>Customers</span>
          </div>
          <h1 className="text-2xl font-bold text-gray-900">Customers</h1>
          <p className="text-sm text-gray-500">{total} total customers</p>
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
            placeholder="Search name, phone, email..."
            value={search}
            onChange={e => { setSearch(e.target.value); setPage(1); }}
          />
        </div>
        <select
          className="px-3 py-2 border rounded-lg text-sm"
          value={isActiveFilter}
          onChange={e => { setIsActiveFilter(e.target.value); setPage(1); }}
        >
          <option value="">All</option>
          <option value="true">Active</option>
          <option value="false">Blocked</option>
        </select>
        <button onClick={loadCustomers} className="p-2 border rounded-lg hover:bg-gray-50"><RefreshCw className="w-4 h-4" /></button>
      </div>

      <div className="bg-white border rounded-xl overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center h-40 text-gray-400">Loading customers...</div>
        ) : customers.length === 0 ? (
          <div className="flex items-center justify-center h-40 text-gray-400"><Users className="w-5 h-5 mr-2" />No customers found</div>
        ) : (
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b">
              <tr>
                {['Name', 'Phone', 'Email', 'Tier', 'Orders', 'Status', 'Actions'].map(h => (
                  <th key={h} className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y">
              {customers.map(c => (
                <tr key={c.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3 font-medium">{c.name || '—'}</td>
                  <td className="px-4 py-3 text-xs">{c.phone}</td>
                  <td className="px-4 py-3 text-xs text-gray-500">{c.email || '—'}</td>
                  <td className="px-4 py-3 text-xs">{c.membershipTier}</td>
                  <td className="px-4 py-3 text-center">{c._count?.orders || 0}</td>
                  <td className="px-4 py-3">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${c.isActive ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'}`}>
                      {c.isActive ? 'Active' : 'Blocked'}
                    </span>
                  </td>
                  <td className="px-4 py-3 flex gap-2">
                    <button onClick={() => openDetail(c)} className="text-blue-600 text-xs hover:underline">View</button>
                    <button onClick={() => handleToggleStatus(c)} className={`text-xs hover:underline ${c.isActive ? 'text-red-500' : 'text-green-600'}`}>
                      {c.isActive ? 'Block' : 'Unblock'}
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

      {selectedCustomer && (
        <div className="fixed inset-0 bg-black/40 z-50 flex justify-end">
          <div className="w-full max-w-lg bg-white h-full overflow-y-auto shadow-xl">
            <div className="flex items-center justify-between p-4 border-b">
              <h2 className="font-bold text-lg">Customer Profile</h2>
              <button onClick={() => setSelectedCustomer(null)}><X className="w-5 h-5" /></button>
            </div>
            {detailLoading ? (
              <div className="flex items-center justify-center h-40 text-gray-400">Loading...</div>
            ) : customerDetail ? (
              <div className="p-4 space-y-4">
                <div className="grid grid-cols-2 gap-3 text-sm">
                  <div><span className="text-gray-500">Name</span><div className="font-semibold">{customerDetail.name || '—'}</div></div>
                  <div><span className="text-gray-500">Phone</span><div>{customerDetail.phone}</div></div>
                  <div><span className="text-gray-500">Email</span><div>{customerDetail.email || '—'}</div></div>
                  <div><span className="text-gray-500">Tier</span><div>{customerDetail.membershipTier}</div></div>
                  <div><span className="text-gray-500">Total Orders</span><div className="font-bold">{customerDetail._count?.orders || 0}</div></div>
                  <div><span className="text-gray-500">Status</span>
                    <div className={customerDetail.isActive ? 'text-green-600 font-medium' : 'text-red-600 font-medium'}>
                      {customerDetail.isActive ? 'Active' : 'Blocked'}
                    </div>
                  </div>
                </div>

                {/* Addresses */}
                {customerDetail.addresses?.length > 0 && (
                  <div>
                    <h3 className="font-semibold text-sm mb-2">Addresses</h3>
                    {customerDetail.addresses.map(addr => (
                      <div key={addr.id} className="text-xs text-gray-600 py-1 border-b">
                        {addr.fullName} — {addr.line1}, {addr.city}, {addr.pincode}
                      </div>
                    ))}
                  </div>
                )}

                {/* Recent Orders */}
                {customerDetail.orders?.length > 0 && (
                  <div>
                    <h3 className="font-semibold text-sm mb-2">Recent Orders</h3>
                    {customerDetail.orders.map(o => (
                      <div key={o.id} className="flex justify-between text-xs py-1 border-b">
                        <span className="font-mono">{o.orderNumber}</span>
                        <span>{o.status}</span>
                        <span>{formatINR(o.totalPaise / 100)}</span>
                      </div>
                    ))}
                  </div>
                )}

                <button
                  onClick={() => handleToggleStatus(customerDetail)}
                  className={`w-full py-2 rounded-lg text-sm font-medium border ${customerDetail.isActive ? 'border-red-300 text-red-600 hover:bg-red-50' : 'border-green-300 text-green-600 hover:bg-green-50'}`}
                >
                  {customerDetail.isActive ? 'Block Customer & Revoke Sessions' : 'Unblock Customer'}
                </button>
              </div>
            ) : null}
          </div>
        </div>
      )}
    </div>
  );
}
