'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { Search, Download, ChevronRight, Package, RefreshCw, X, ChevronDown } from 'lucide-react';
import Link from 'next/link';
import { useAdmin } from '../../../store/adminContext';
import { client } from '../../../lib/api/client';
import { formatINR, formatDateTime } from '../../../lib/formatters';
import { deliveryAdminService } from '../../../lib/api/services/operationalServices';

const STATUS_LABELS = {
  PLACED: 'Placed', CONFIRMED: 'Confirmed', PACKED: 'Packed', DISPATCHED: 'Dispatched',
  OUT_FOR_DELIVERY: 'Out for Delivery', DELIVERED: 'Delivered', CANCELLED: 'Cancelled',
  DELIVERY_FAILED: 'Delivery Failed', PROCESSING: 'Processing', SHIPPED: 'Shipped',
};
const STATUS_TRANSITIONS = {
  PLACED: ['CONFIRMED', 'CANCELLED'],
  CONFIRMED: ['PACKED', 'CANCELLED'],
  PACKED: ['DISPATCHED', 'CANCELLED'],
  DISPATCHED: ['OUT_FOR_DELIVERY'],
};

export default function OrdersPage() {
  const { showToast } = useAdmin();
  const [orders, setOrders] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [orderDetail, setOrderDetail] = useState(null);
  const [transitioning, setTransitioning] = useState(false);
  const [partners, setPartners] = useState([]);
  const [selectedPartnerId, setSelectedPartnerId] = useState('');
  const [assigning, setAssigning] = useState(false);
  const LIMIT = 20;

  const loadOrders = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ page, limit: LIMIT });
      if (search) params.set('search', search);
      if (statusFilter) params.set('status', statusFilter);
      const data = await client.get(`/admin/orders?${params}`);
      setOrders(data.data?.orders || []);
      setTotal(data.data?.total || 0);
    } catch (err) {
      showToast(err.message || 'Failed to load orders', 'error');
    } finally {
      setLoading(false);
    }
  }, [page, search, statusFilter]);

  useEffect(() => { loadOrders(); }, [loadOrders]);

  useEffect(() => {
    deliveryAdminService.getPartners({ status: 'active' })
      .then((res) => setPartners(res.data?.data?.partners || res.data?.partners || []))
      .catch(() => {});
  }, []);

  const handleAssignPartner = async () => {
    if (!selectedPartnerId || !orderDetail) return;
    setAssigning(true);
    try {
      await deliveryAdminService.assignPartner(orderDetail.id, selectedPartnerId);
      showToast('Delivery partner assigned successfully', 'success');
      loadOrders();
      openDetail({ id: orderDetail.id });
    } catch (err) {
      showToast(err.response?.data?.message || err.message || 'Failed to assign partner', 'error');
    } finally {
      setAssigning(false);
    }
  };

  const openDetail = async (order) => {
    setSelectedOrder(order);
    setDetailLoading(true);
    try {
      const data = await client.get(`/admin/orders/${order.id}`);
      setOrderDetail(data.data);
    } catch (err) {
      showToast('Failed to load order detail', 'error');
    } finally {
      setDetailLoading(false);
    }
  };

  const handleStatusChange = async (orderId, newStatus) => {
    setTransitioning(true);
    try {
      await client.patch(`/admin/orders/${orderId}/status`, { status: newStatus });
      showToast(`Order status updated to ${STATUS_LABELS[newStatus]}`, 'success');
      loadOrders();
      if (selectedOrder?.id === orderId) openDetail({ id: orderId });
    } catch (err) {
      showToast(err.message || 'Status update failed', 'error');
    } finally {
      setTransitioning(false);
    }
  };

  const handleCancel = async (orderId) => {
    const reason = window.prompt('Cancellation reason:');
    if (!reason) return;
    try {
      await client.post(`/admin/orders/${orderId}/cancel`, { reason });
      showToast('Order cancelled and inventory restocked', 'success');
      setSelectedOrder(null);
      loadOrders();
    } catch (err) {
      showToast(err.message || 'Cancel failed', 'error');
    }
  };

  const handleExport = () => {
    const params = new URLSearchParams();
    if (statusFilter) params.set('status', statusFilter);
    window.open(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api/v1'}/admin/orders/export/csv?${params}`, '_blank');
  };

  return (
    <div className="flex flex-col w-full p-6 gap-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <div className="flex items-center gap-2 text-sm text-gray-500 mb-1">
            <Link href="/">Admin</Link><ChevronRight className="w-3 h-3" /><span>Orders</span>
          </div>
          <h1 className="text-2xl font-bold text-gray-900">Orders</h1>
          <p className="text-sm text-gray-500">{total} total orders</p>
        </div>
        <button onClick={handleExport} className="flex items-center gap-2 px-4 py-2 bg-gray-100 rounded-lg text-sm font-medium hover:bg-gray-200">
          <Download className="w-4 h-4" /> Export CSV
        </button>
      </div>

      {/* Filters */}
      <div className="flex gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            className="w-full pl-9 pr-4 py-2 border rounded-lg text-sm"
            placeholder="Search order number, customer..."
            value={search}
            onChange={e => { setSearch(e.target.value); setPage(1); }}
          />
        </div>
        <select
          className="px-3 py-2 border rounded-lg text-sm"
          value={statusFilter}
          onChange={e => { setStatusFilter(e.target.value); setPage(1); }}
        >
          <option value="">All Statuses</option>
          {Object.entries(STATUS_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
        </select>
        <button onClick={loadOrders} className="p-2 border rounded-lg hover:bg-gray-50">
          <RefreshCw className="w-4 h-4" />
        </button>
      </div>

      {/* Table */}
      <div className="bg-white border rounded-xl overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center h-40 text-gray-400">Loading orders...</div>
        ) : orders.length === 0 ? (
          <div className="flex items-center justify-center h-40 text-gray-400"><Package className="w-5 h-5 mr-2" />No orders found</div>
        ) : (
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b">
              <tr>
                {['Order', 'Customer', 'Status', 'Total', 'Date', 'Actions'].map(h => (
                  <th key={h} className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y">
              {orders.map(order => (
                <tr key={order.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3 font-mono text-xs">{order.orderNumber}</td>
                  <td className="px-4 py-3">{order.customer?.name || '—'}<div className="text-xs text-gray-400">{order.customer?.phone}</div></td>
                  <td className="px-4 py-3"><span className="px-2 py-1 rounded-full text-xs font-medium bg-blue-50 text-blue-700">{STATUS_LABELS[order.status] || order.status}</span></td>
                  <td className="px-4 py-3 font-medium">{formatINR(order.totalPaise / 100)}</td>
                  <td className="px-4 py-3 text-xs text-gray-500">{formatDateTime(order.createdAt)}</td>
                  <td className="px-4 py-3">
                    <button onClick={() => openDetail(order)} className="text-blue-600 text-xs hover:underline">View</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Pagination */}
      {total > LIMIT && (
        <div className="flex items-center gap-2 justify-end text-sm">
          <button disabled={page === 1} onClick={() => setPage(p => p - 1)} className="px-3 py-1 border rounded disabled:opacity-40">Prev</button>
          <span>Page {page} of {Math.ceil(total / LIMIT)}</span>
          <button disabled={page >= Math.ceil(total / LIMIT)} onClick={() => setPage(p => p + 1)} className="px-3 py-1 border rounded disabled:opacity-40">Next</button>
        </div>
      )}

      {/* Detail Drawer */}
      {selectedOrder && (
        <div className="fixed inset-0 bg-black/40 z-50 flex justify-end">
          <div className="w-full max-w-lg bg-white h-full overflow-y-auto shadow-xl">
            <div className="flex items-center justify-between p-4 border-b">
              <h2 className="font-bold text-lg">Order Detail</h2>
              <button onClick={() => setSelectedOrder(null)}><X className="w-5 h-5" /></button>
            </div>
            {detailLoading ? (
              <div className="flex items-center justify-center h-40 text-gray-400">Loading...</div>
            ) : orderDetail ? (
              <div className="p-4 space-y-4">
                <div className="grid grid-cols-2 gap-3 text-sm">
                  <div><span className="text-gray-500">Order #</span><div className="font-mono font-bold">{orderDetail.orderNumber}</div></div>
                  <div><span className="text-gray-500">Status</span><div className="font-semibold">{STATUS_LABELS[orderDetail.status]}</div></div>
                  <div><span className="text-gray-500">Customer</span><div>{orderDetail.customer?.name}</div><div className="text-xs text-gray-400">{orderDetail.customer?.phone}</div></div>
                  <div><span className="text-gray-500">Total</span><div className="font-bold text-lg">{formatINR(orderDetail.totalPaise / 100)}</div></div>
                </div>

                {/* Items */}
                <div>
                  <h3 className="font-semibold text-sm mb-2">Items</h3>
                  {orderDetail.items?.map(item => (
                    <div key={item.id} className="flex justify-between text-sm py-2 border-b">
                      <div>{item.titleSnapshot}<div className="text-xs text-gray-400">Qty: {item.quantity} × {formatINR(item.unitPricePaise / 100)}</div></div>
                      <div className="font-medium">{formatINR(item.totalPaise / 100)}</div>
                    </div>
                  ))}
                </div>

                {/* Address */}
                {orderDetail.shippingAddressSnapshot && (
                  <div>
                    <h3 className="font-semibold text-sm mb-1">Delivery Address</h3>
                    <p className="text-sm text-gray-600">{[orderDetail.shippingAddressSnapshot.line1, orderDetail.shippingAddressSnapshot.city, orderDetail.shippingAddressSnapshot.state, orderDetail.shippingAddressSnapshot.pincode].filter(Boolean).join(', ')}</p>
                  </div>
                )}

                {/* Delivery Partner Assignment */}
                {['PLACED', 'CONFIRMED', 'PROCESSING', 'PACKED', 'DISPATCHED'].includes(orderDetail.status) && (
                  <div className="p-3 bg-gray-50 rounded-lg border border-gray-200">
                    <h3 className="font-semibold text-sm mb-1.5">Assign Delivery Partner</h3>
                    <div className="flex gap-2">
                      <select
                        value={selectedPartnerId || orderDetail.deliveryPartnerId || ''}
                        onChange={(e) => setSelectedPartnerId(e.target.value)}
                        className="flex-1 px-2.5 py-1.5 border border-gray-300 rounded-lg text-xs bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                      >
                        <option value="">Select a partner...</option>
                        {partners.map((p) => (
                          <option key={p.id} value={p.id}>
                            {p.name} ({p.code}) — {p.zone}
                          </option>
                        ))}
                      </select>
                      <button
                        type="button"
                        disabled={assigning || !selectedPartnerId}
                        onClick={handleAssignPartner}
                        className="px-3 py-1.5 bg-blue-600 text-white rounded-lg text-xs font-medium hover:bg-blue-700 disabled:opacity-40"
                      >
                        {assigning ? 'Assigning...' : 'Assign'}
                      </button>
                    </div>
                  </div>
                )}

                {/* Status Transitions */}
                {STATUS_TRANSITIONS[orderDetail.status] && (
                  <div>
                    <h3 className="font-semibold text-sm mb-2">Update Status</h3>
                    <div className="flex flex-wrap gap-2">
                      {STATUS_TRANSITIONS[orderDetail.status].map(s => (
                        <button
                          key={s}
                          disabled={transitioning}
                          onClick={() => handleStatusChange(orderDetail.id, s)}
                          className={`px-3 py-1 rounded-lg text-xs font-medium border ${s === 'CANCELLED' ? 'border-red-300 text-red-600 hover:bg-red-50' : 'border-blue-300 text-blue-700 hover:bg-blue-50'} disabled:opacity-40`}
                        >
                          → {STATUS_LABELS[s]}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {['PLACED', 'CONFIRMED', 'PACKED'].includes(orderDetail.status) && (
                  <button
                    onClick={() => handleCancel(orderDetail.id)}
                    className="w-full py-2 border border-red-300 text-red-600 rounded-lg text-sm font-medium hover:bg-red-50"
                  >
                    Cancel Order & Restock
                  </button>
                )}
              </div>
            ) : null}
          </div>
        </div>
      )}
    </div>
  );
}
