'use client';

import React, { useState, useEffect, useCallback } from 'react';
import {
  Truck,
  PlusCircle,
  Phone,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  IndianRupee,
  RotateCcw,
  Search,
  Check,
  X,
} from 'lucide-react';
import {
  PageHeader,
  StatCard,
  DataTable,
  Button,
  StatusBadge,
  FormField,
  ConfirmDialog,
  EmptyState,
} from '../../../components/ui';
import { deliveryAdminService } from '../../../lib/api/services/operationalServices';

export default function DeliveryPartnersPage() {
  const [partners, setPartners] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  // Modals state
  const [showAddModal, setShowAddModal] = useState(false);
  const [showRemitModal, setShowRemitModal] = useState(false);
  const [selectedPartner, setSelectedPartner] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  // Form State for Add Partner
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    pin: '4829',
    vehicleType: '2-Wheeler',
    vehicleNumber: '',
    zone: 'Mumbai Central',
    kycStatus: 'VERIFIED',
  });

  // Form State for Remittance
  const [remitAmountRupees, setRemitAmountRupees] = useState('');
  const [remitReference, setRemitReference] = useState('');
  const [remitNotes, setRemitNotes] = useState('');

  const loadPartners = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const params = {};
      if (search) params.search = search;
      if (statusFilter !== 'all') params.status = statusFilter;

      const res = await deliveryAdminService.getPartners(params);
      const data = res.data?.data || res.data || {};
      setPartners(data.partners || []);
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to load delivery partners');
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter]);

  useEffect(() => {
    loadPartners();
  }, [loadPartners]);

  // KPIs
  const activeCount = partners.filter((p) => p.isActive).length;
  const onDutyCount = partners.filter((p) => p.isActive && p.isOnline).length;
  const totalCashInHandPaise = partners.reduce((sum, p) => sum + (p.cashInHandPaise || 0), 0);
  const totalDeliveries = partners.reduce((sum, p) => sum + (p.completedDeliveries || 0), 0);

  const handleCreatePartner = async (e) => {
    e.preventDefault();
    try {
      setSubmitting(true);
      await deliveryAdminService.createPartner(formData);
      setShowAddModal(false);
      setFormData({
        name: '',
        phone: '',
        pin: '4829',
        vehicleType: '2-Wheeler',
        vehicleNumber: '',
        zone: 'Mumbai Central',
        kycStatus: 'VERIFIED',
      });
      await loadPartners();
    } catch (err) {
      alert(err.response?.data?.message || err.message || 'Failed to create partner');
    } finally {
      setSubmitting(false);
    }
  };

  const handleRecordRemittance = async (e) => {
    e.preventDefault();
    if (!selectedPartner) return;
    try {
      setSubmitting(true);
      const amountPaise = Math.round(parseFloat(remitAmountRupees || '0') * 100);
      if (amountPaise <= 0) {
        alert('Please enter a valid amount');
        return;
      }
      await deliveryAdminService.recordRemittance(selectedPartner.id, {
        amountPaise,
        reference: remitReference || undefined,
        notes: remitNotes || undefined,
      });
      setShowRemitModal(false);
      setSelectedPartner(null);
      setRemitAmountRupees('');
      setRemitReference('');
      setRemitNotes('');
      await loadPartners();
    } catch (err) {
      alert(err.response?.data?.message || err.message || 'Failed to record remittance');
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggleStatus = async (partner) => {
    try {
      await deliveryAdminService.updatePartner(partner.id, {
        isActive: !partner.isActive,
      });
      await loadPartners();
    } catch (err) {
      alert(err.response?.data?.message || err.message || 'Failed to update partner status');
    }
  };

  const columns = [
    {
      header: 'Partner',
      cell: (row) => (
        <div>
          <div className="font-semibold text-gray-900 flex items-center gap-1.5">
            {row.name}
            <span className="text-xs bg-gray-100 text-gray-600 px-1.5 py-0.5 rounded font-mono">
              {row.code}
            </span>
          </div>
          <div className="text-xs text-gray-500 flex items-center gap-1 mt-0.5">
            <Phone className="w-3 h-3" />
            {row.phone}
          </div>
        </div>
      ),
    },
    {
      header: 'Vehicle & Zone',
      cell: (row) => (
        <div>
          <div className="text-sm text-gray-900 font-medium">
            {row.vehicleType || '2-Wheeler'}
            {row.vehicleNumber ? ` (${row.vehicleNumber})` : ''}
          </div>
          <div className="text-xs text-gray-500">{row.zone || 'Mumbai Central'}</div>
        </div>
      ),
    },
    {
      header: 'KYC & Duty',
      cell: (row) => (
        <div className="flex flex-col gap-1 items-start">
          <StatusBadge
            status={row.kycStatus === 'VERIFIED' ? 'active' : 'pending'}
            label={row.kycStatus || 'VERIFIED'}
          />
          <span
            className={`text-[10px] font-semibold px-1.5 py-0.5 rounded-full ${
              row.isOnline
                ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                : 'bg-gray-100 text-gray-500'
            }`}
          >
            {row.isOnline ? '● On Duty' : '○ Offline'}
          </span>
        </div>
      ),
    },
    {
      header: 'Cash in Hand',
      cell: (row) => {
        const cash = row.cashInHandPaise || 0;
        return (
          <div>
            <div className={`font-semibold text-sm ${cash > 2000000 ? 'text-amber-600' : 'text-gray-900'}`}>
              ₹{(cash / 100).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
            </div>
            {cash > 0 && (
              <button
                onClick={() => {
                  setSelectedPartner(row);
                  setRemitAmountRupees((cash / 100).toString());
                  setShowRemitModal(true);
                }}
                className="text-[11px] text-indigo-600 hover:text-indigo-800 font-medium mt-0.5 hover:underline"
              >
                Remit cash
              </button>
            )}
          </div>
        );
      },
    },
    {
      header: 'Deliveries',
      cell: (row) => (
        <div className="text-sm text-gray-700 font-medium">
          {row.completedDeliveries || 0} completed
        </div>
      ),
    },
    {
      header: 'Status',
      cell: (row) => (
        <StatusBadge
          status={row.isActive ? 'active' : 'inactive'}
          label={row.isActive ? 'Active' : 'Deactivated'}
        />
      ),
    },
    {
      header: 'Actions',
      cell: (row) => (
        <div className="flex items-center gap-2">
          <Button
            size="sm"
            variant="outline"
            onClick={() => handleToggleStatus(row)}
          >
            {row.isActive ? 'Deactivate' : 'Activate'}
          </Button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Delivery Fleet"
        description="Manage in-house delivery partners, track live cash in hand, and record COD remittances."
        breadcrumbs={[
          { label: 'Admin', href: '/dashboard' },
          { label: 'Delivery Fleet' },
        ]}
        action={
          <Button onClick={() => setShowAddModal(true)}>
            <PlusCircle className="w-4 h-4 mr-1.5" />
            Add Delivery Partner
          </Button>
        }
      />

      {/* KPI Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          label="Active Fleet"
          value={activeCount}
          icon={Truck}
          color="blue"
        />
        <StatCard
          label="On-Duty Riders"
          value={onDutyCount}
          icon={ShieldCheck}
          color="emerald"
        />
        <StatCard
          label="Total Cash in Hand"
          value={`₹${(totalCashInHandPaise / 100).toLocaleString('en-IN', { maximumFractionDigits: 0 })}`}
          icon={IndianRupee}
          color="amber"
        />
        <StatCard
          label="Completed Deliveries"
          value={totalDeliveries}
          icon={CheckCircle2}
          color="indigo"
        />
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm flex flex-col sm:flex-row gap-3 items-center justify-between">
        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-gray-400 absolute left-3 top-3" />
          <input
            type="text"
            placeholder="Search by name, phone, code..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>
        <div className="flex gap-2 w-full sm:w-auto">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
          >
            <option value="all">All Partners</option>
            <option value="active">Active Only</option>
            <option value="inactive">Inactive Only</option>
          </select>
          <Button variant="outline" onClick={loadPartners} title="Refresh">
            <RotateCcw className="w-4 h-4" />
          </Button>
        </div>
      </div>

      {/* Partners DataTable */}
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
        {loading ? (
          <div className="p-8 text-center text-sm text-gray-500">Loading delivery partners...</div>
        ) : error ? (
          <div className="p-8 text-center text-sm text-rose-600">{error}</div>
        ) : partners.length === 0 ? (
          <EmptyState
            icon={Truck}
            title="No delivery partners found"
            description="Add your first delivery executive to start assigning orders."
            action={
              <Button onClick={() => setShowAddModal(true)}>
                <PlusCircle className="w-4 h-4 mr-1.5" />
                Add Delivery Partner
              </Button>
            }
          />
        ) : (
          <DataTable
            columns={columns}
            data={partners}
            keyExtractor={(row) => row.id}
          />
        )}
      </div>

      {/* Add Partner Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="bg-white rounded-xl max-w-md w-full shadow-xl border border-gray-200 overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
              <h3 className="text-base font-semibold text-gray-900">Add Delivery Partner</h3>
              <button
                onClick={() => setShowAddModal(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleCreatePartner} className="p-6 space-y-4">
              <FormField label="Full Name" required>
                <input
                  type="text"
                  required
                  placeholder="e.g. Ramesh Verma"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                />
              </FormField>

              <FormField label="Phone Number (+91)" required>
                <input
                  type="tel"
                  required
                  placeholder="+919876543210"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                />
              </FormField>

              <div className="grid grid-cols-2 gap-3">
                <FormField label="4-Digit App PIN" required>
                  <input
                    type="password"
                    maxLength={4}
                    required
                    value={formData.pin}
                    onChange={(e) => setFormData({ ...formData, pin: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                  />
                </FormField>
                <FormField label="Vehicle Type">
                  <select
                    value={formData.vehicleType}
                    onChange={(e) => setFormData({ ...formData, vehicleType: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                  >
                    <option value="2-Wheeler">2-Wheeler (Bike)</option>
                    <option value="EV 2-Wheeler">EV 2-Wheeler</option>
                    <option value="3-Wheeler">3-Wheeler</option>
                    <option value="Van">Delivery Van</option>
                  </select>
                </FormField>
              </div>

              <FormField label="Vehicle Number Plate">
                <input
                  type="text"
                  placeholder="e.g. MH-02-EQ-8812"
                  value={formData.vehicleNumber}
                  onChange={(e) => setFormData({ ...formData, vehicleNumber: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                />
              </FormField>

              <div className="grid grid-cols-2 gap-3">
                <FormField label="Assigned Zone">
                  <input
                    type="text"
                    value={formData.zone}
                    onChange={(e) => setFormData({ ...formData, zone: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                  />
                </FormField>
                <FormField label="KYC Status">
                  <select
                    value={formData.kycStatus}
                    onChange={(e) => setFormData({ ...formData, kycStatus: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                  >
                    <option value="VERIFIED">Verified</option>
                    <option value="PENDING">Pending Review</option>
                  </select>
                </FormField>
              </div>

              <div className="pt-3 flex gap-2 justify-end">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setShowAddModal(false)}
                >
                  Cancel
                </Button>
                <Button type="submit" disabled={submitting}>
                  {submitting ? 'Creating...' : 'Create Partner'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Record Remittance Modal */}
      {showRemitModal && selectedPartner && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="bg-white rounded-xl max-w-md w-full shadow-xl border border-gray-200 overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
              <h3 className="text-base font-semibold text-gray-900">Record Cash Remittance</h3>
              <button
                onClick={() => setShowRemitModal(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleRecordRemittance} className="p-6 space-y-4">
              <div className="p-3 bg-amber-50 rounded-lg border border-amber-200 text-xs text-amber-800">
                <div className="font-semibold">{selectedPartner.name} ({selectedPartner.code})</div>
                <div>Current Cash in Hand: ₹{((selectedPartner.cashInHandPaise || 0) / 100).toFixed(2)}</div>
              </div>

              <FormField label="Remitted Amount (₹)" required>
                <input
                  type="number"
                  step="0.01"
                  required
                  placeholder="0.00"
                  value={remitAmountRupees}
                  onChange={(e) => setRemitAmountRupees(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                />
              </FormField>

              <FormField label="Bank / Handover Reference">
                <input
                  type="text"
                  placeholder="e.g. CASH-REC-01 or IMPS reference"
                  value={remitReference}
                  onChange={(e) => setRemitReference(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                />
              </FormField>

              <FormField label="Notes / Shift Handover Details">
                <textarea
                  rows={2}
                  placeholder="e.g. End of evening shift settlement at Hub counter"
                  value={remitNotes}
                  onChange={(e) => setRemitNotes(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                />
              </FormField>

              <div className="pt-3 flex gap-2 justify-end">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setShowRemitModal(false)}
                >
                  Cancel
                </Button>
                <Button type="submit" disabled={submitting}>
                  {submitting ? 'Recording...' : 'Record Remittance'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
