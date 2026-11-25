'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  Settings,
  Building2,
  Clock,
  Phone,
  FileCheck,
  Bell,
  AlertTriangle,
  Upload,
  Save,
  ShieldCheck,
  Image as ImageIcon,
  CheckCircle2,
} from 'lucide-react';
import { useAdmin } from '../../../store/adminContext';
import { APP_CONFIG } from '../../../lib/config';

/**
 * Screen: Store Configuration & Administration Settings
 * Note: No reference screen in Stitch; built from existing admin patterns (/dashboard, /products/new).
 */
export default function SettingsPage() {
  const { storeSettings, updateStoreSettings } = useAdmin();

  const [activeTab, setActiveTab] = useState('profile'); // profile, operations, orders, notifications, maintenance

  // Profile Form State
  const [storeName, setStoreName] = useState(storeSettings.storeName || APP_CONFIG.brand.name);
  const [legalName, setLegalName] = useState(storeSettings.legalName || '');
  const [gstin, setGstin] = useState(storeSettings.gstin || '');
  const [pan, setPan] = useState(storeSettings.pan || '');
  const [cin, setCin] = useState(storeSettings.cin || '');
  const [address, setAddress] = useState(storeSettings.registeredAddress || '');
  const [contactPhone, setContactPhone] = useState(storeSettings.contactPhone || '');
  const [contactEmail, setContactEmail] = useState(storeSettings.contactEmail || '');

  // Operations & Support
  const [businessHours, setBusinessHours] = useState(storeSettings.businessHours || '');
  const [customerCare, setCustomerCare] = useState(storeSettings.customerCareNumber || '');
  const [whatsapp, setWhatsapp] = useState(storeSettings.whatsappSupportNumber || '');
  const [grievanceEmail, setGrievanceEmail] = useState(storeSettings.grievanceEmail || '');

  // Order Policies
  const [orderPrefix, setOrderPrefix] = useState(storeSettings.orderIdPrefix || 'ORD-');
  const [autoCancelMinutes, setAutoCancelMinutes] = useState(storeSettings.autoCancelUnpaidMinutes || 30);
  const [returnWindowDays, setReturnWindowDays] = useState(storeSettings.returnWindowDays || 7);

  // Notifications
  const [notifications, setNotifications] = useState(storeSettings.notifications || {});

  // Maintenance
  const [maintenanceMode, setMaintenanceMode] = useState(storeSettings.maintenanceMode || false);
  const [maintenanceMessage, setMaintenanceMessage] = useState(storeSettings.maintenanceMessage || '');

  const handleSaveAll = () => {
    updateStoreSettings({
      storeName,
      legalName,
      gstin,
      pan,
      cin,
      registeredAddress: address,
      contactPhone,
      contactEmail,
      businessHours,
      customerCareNumber: customerCare,
      whatsappSupportNumber: whatsapp,
      grievanceEmail,
      orderIdPrefix: orderPrefix,
      autoCancelUnpaidMinutes: Number(autoCancelMinutes),
      returnWindowDays: Number(returnWindowDays),
      notifications,
      maintenanceMode,
      maintenanceMessage,
    });
  };

  const handleToggleNotification = (key) => {
    setNotifications((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  return (
    <div className="space-y-6">
      {/* Breadcrumb & Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs text-outline mb-1 font-medium">
            <Link href="/dashboard" className="hover:text-primary transition-colors">
              Console
            </Link>
            <span>/</span>
            <span className="text-on-surface">Store Configuration</span>
            <span>/</span>
            <span className="text-primary font-semibold">Store Settings</span>
          </div>
          <h1 className="text-2xl font-bold text-on-surface tracking-tight">
            Store Identity & Operational Configuration
          </h1>
          <p className="text-sm text-on-surface-variant mt-0.5">
            Configure entity legal identity, GSTIN registration, customer escalation helplines, order policies, and notification rails.
          </p>
        </div>

        <button
          onClick={handleSaveAll}
          className="px-5 py-2.5 text-xs font-bold text-white bg-primary hover:bg-primary-dark rounded-xl shadow-sm transition-colors flex items-center gap-2 self-start sm:self-auto"
        >
          <Save className="w-4 h-4" />
          <span>Save Changes</span>
        </button>
      </div>

      {/* Settings Navigation Tabs */}
      <div className="bg-surface-container-lowest p-2 rounded-xl border border-outline-variant shadow-sm flex flex-wrap gap-2">
        <button
          onClick={() => setActiveTab('profile')}
          className={`px-4 py-2 rounded-lg text-xs font-bold transition-colors flex items-center gap-2 ${
            activeTab === 'profile'
              ? 'bg-primary text-white shadow-sm'
              : 'text-on-surface-variant hover:bg-surface-container-low'
          }`}
        >
          <Building2 className="w-4 h-4" />
          <span>Store Profile & Legal</span>
        </button>
        <button
          onClick={() => setActiveTab('operations')}
          className={`px-4 py-2 rounded-lg text-xs font-bold transition-colors flex items-center gap-2 ${
            activeTab === 'operations'
              ? 'bg-primary text-white shadow-sm'
              : 'text-on-surface-variant hover:bg-surface-container-low'
          }`}
        >
          <Clock className="w-4 h-4" />
          <span>Operations & Helpline</span>
        </button>
        <button
          onClick={() => setActiveTab('orders')}
          className={`px-4 py-2 rounded-lg text-xs font-bold transition-colors flex items-center gap-2 ${
            activeTab === 'orders'
              ? 'bg-primary text-white shadow-sm'
              : 'text-on-surface-variant hover:bg-surface-container-low'
          }`}
        >
          <FileCheck className="w-4 h-4" />
          <span>Order & Return Policies</span>
        </button>
        <button
          onClick={() => setActiveTab('notifications')}
          className={`px-4 py-2 rounded-lg text-xs font-bold transition-colors flex items-center gap-2 ${
            activeTab === 'notifications'
              ? 'bg-primary text-white shadow-sm'
              : 'text-on-surface-variant hover:bg-surface-container-low'
          }`}
        >
          <Bell className="w-4 h-4" />
          <span>Automated Notifications</span>
        </button>
        <button
          onClick={() => setActiveTab('maintenance')}
          className={`px-4 py-2 rounded-lg text-xs font-bold transition-colors flex items-center gap-2 ${
            activeTab === 'maintenance'
              ? 'bg-primary text-white shadow-sm'
              : 'text-on-surface-variant hover:bg-surface-container-low'
          }`}
        >
          <AlertTriangle className="w-4 h-4" />
          <span>Maintenance Mode</span>
        </button>
      </div>

      {/* TAB 1: Store Profile & Legal Entity */}
      {activeTab === 'profile' && (
        <div className="bg-surface-container-lowest rounded-xl border border-outline-variant shadow-sm p-6 space-y-6">
          <div className="pb-4 border-b border-outline-variant">
            <h3 className="text-base font-bold text-on-surface">Legal Registration & Brand Identity</h3>
            <p className="text-xs text-outline mt-0.5">
              These details are printed on computer-generated tax invoices and displayed on the storefront footer.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-on-surface mb-1">
                Storefront Brand Display Name
              </label>
              <input
                type="text"
                value={storeName}
                onChange={(e) => setStoreName(e.target.value)}
                className="w-full p-2.5 bg-surface-container-low border border-outline-variant rounded-lg text-sm font-semibold text-on-surface focus:outline-none focus:border-primary"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-on-surface mb-1">
                Registered Legal Company Name
              </label>
              <input
                type="text"
                value={legalName}
                onChange={(e) => setLegalName(e.target.value)}
                className="w-full p-2.5 bg-surface-container-low border border-outline-variant rounded-lg text-sm text-on-surface focus:outline-none focus:border-primary"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-on-surface mb-1">
                Goods and Services Tax Identification Number (GSTIN)
              </label>
              <input
                type="text"
                value={gstin}
                onChange={(e) => setGstin(e.target.value)}
                className="w-full p-2.5 bg-surface-container-low border border-outline-variant rounded-lg text-sm font-mono font-bold text-on-surface focus:outline-none focus:border-primary"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-on-surface mb-1">
                Permanent Account Number (PAN)
              </label>
              <input
                type="text"
                value={pan}
                onChange={(e) => setPan(e.target.value)}
                className="w-full p-2.5 bg-surface-container-low border border-outline-variant rounded-lg text-sm font-mono text-on-surface focus:outline-none focus:border-primary"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-on-surface mb-1">
                Corporate Identification Number (CIN)
              </label>
              <input
                type="text"
                value={cin}
                onChange={(e) => setCin(e.target.value)}
                className="w-full p-2.5 bg-surface-container-low border border-outline-variant rounded-lg text-sm font-mono text-on-surface focus:outline-none focus:border-primary"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-on-surface mb-1">
                Official Business Email
              </label>
              <input
                type="email"
                value={contactEmail}
                onChange={(e) => setContactEmail(e.target.value)}
                className="w-full p-2.5 bg-surface-container-low border border-outline-variant rounded-lg text-sm text-on-surface focus:outline-none focus:border-primary"
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-xs font-semibold text-on-surface mb-1">
                Registered Principal Place of Business Address
              </label>
              <textarea
                rows={2}
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="w-full p-2.5 bg-surface-container-low border border-outline-variant rounded-lg text-sm text-on-surface focus:outline-none focus:border-primary"
              />
            </div>
          </div>

          {/* Logo & Favicon Placeholders */}
          <div className="pt-4 border-t border-outline-variant grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-4 bg-surface-container-low rounded-xl border border-outline-variant flex items-center gap-4">
              <div className="w-16 h-16 rounded-xl bg-surface-container-lowest border border-outline-variant flex items-center justify-center text-outline shrink-0">
                <ImageIcon className="w-6 h-6" />
              </div>
              <div className="space-y-1">
                <h4 className="font-semibold text-xs text-on-surface">Storefront Primary Logo</h4>
                <p className="text-[11px] text-outline">
                  Recommended size: 240x80px SVG or high-res transparent PNG.
                </p>
                <button
                  type="button"
                  onClick={() => alert('Logo asset upload pipeline will connect to S3/CDN during backend integration.')}
                  className="px-2.5 py-1 text-xs font-semibold text-primary bg-primary/10 rounded-lg hover:bg-primary/20 flex items-center gap-1"
                >
                  <Upload className="w-3 h-3" />
                  <span>Upload Logo (Planned for Backend)</span>
                </button>
              </div>
            </div>

            <div className="p-4 bg-surface-container-low rounded-xl border border-outline-variant flex items-center gap-4">
              <div className="w-16 h-16 rounded-xl bg-surface-container-lowest border border-outline-variant flex items-center justify-center text-outline shrink-0">
                <ImageIcon className="w-5 h-5" />
              </div>
              <div className="space-y-1">
                <h4 className="font-semibold text-xs text-on-surface">Store Favicon Icon</h4>
                <p className="text-[11px] text-outline">
                  Square 64x64px or 32x32px .ico or .png file.
                </p>
                <button
                  type="button"
                  onClick={() => alert('Favicon asset upload pipeline will connect to S3/CDN during backend integration.')}
                  className="px-2.5 py-1 text-xs font-semibold text-primary bg-primary/10 rounded-lg hover:bg-primary/20 flex items-center gap-1"
                >
                  <Upload className="w-3 h-3" />
                  <span>Upload Favicon (Planned for Backend)</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: Operations & Helplines */}
      {activeTab === 'operations' && (
        <div className="bg-surface-container-lowest rounded-xl border border-outline-variant shadow-sm p-6 space-y-6">
          <div className="pb-4 border-b border-outline-variant">
            <h3 className="text-base font-bold text-on-surface">Business Hours & Customer Escalation Rails</h3>
            <p className="text-xs text-outline mt-0.5">
              Operating hours and support channels displayed to patrons on the app and web.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-on-surface mb-1">
                Standard Support Business Hours
              </label>
              <input
                type="text"
                value={businessHours}
                onChange={(e) => setBusinessHours(e.target.value)}
                className="w-full p-2.5 bg-surface-container-low border border-outline-variant rounded-lg text-sm text-on-surface focus:outline-none focus:border-primary"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-on-surface mb-1">
                Customer Care Toll-Free Helpline
              </label>
              <input
                type="text"
                value={customerCare}
                onChange={(e) => setCustomerCare(e.target.value)}
                className="w-full p-2.5 bg-surface-container-low border border-outline-variant rounded-lg text-sm font-semibold text-on-surface focus:outline-none focus:border-primary"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-on-surface mb-1">
                WhatsApp Business Support Number
              </label>
              <input
                type="text"
                value={whatsapp}
                onChange={(e) => setWhatsapp(e.target.value)}
                className="w-full p-2.5 bg-surface-container-low border border-outline-variant rounded-lg text-sm font-semibold text-on-surface focus:outline-none focus:border-primary"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-on-surface mb-1">
                Statutory Grievance Officer Escalation Email
              </label>
              <input
                type="email"
                value={grievanceEmail}
                onChange={(e) => setGrievanceEmail(e.target.value)}
                className="w-full p-2.5 bg-surface-container-low border border-outline-variant rounded-lg text-sm text-on-surface focus:outline-none focus:border-primary"
              />
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: Order & Return Policies */}
      {activeTab === 'orders' && (
        <div className="bg-surface-container-lowest rounded-xl border border-outline-variant shadow-sm p-6 space-y-6">
          <div className="pb-4 border-b border-outline-variant">
            <h3 className="text-base font-bold text-on-surface">Order Lifecycle & Return Parameters</h3>
            <p className="text-xs text-outline mt-0.5">
              Control order numbering, unpaid payment hold timers, and reverse logistics return windows.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-4 bg-surface-container-low rounded-xl border border-outline-variant space-y-2">
              <label className="block text-xs font-bold text-on-surface uppercase tracking-wider">
                Order ID Identifier Prefix
              </label>
              <input
                type="text"
                value={orderPrefix}
                onChange={(e) => setOrderPrefix(e.target.value)}
                className="w-full p-2.5 bg-surface-container-lowest border border-outline-variant rounded-lg font-mono font-bold text-base text-primary focus:outline-none"
              />
              <p className="text-xs text-outline">Example: {orderPrefix}7829</p>
            </div>

            <div className="p-4 bg-surface-container-low rounded-xl border border-outline-variant space-y-2">
              <label className="block text-xs font-bold text-on-surface uppercase tracking-wider">
                Auto-Cancel Unpaid Orders (Minutes)
              </label>
              <input
                type="number"
                value={autoCancelMinutes}
                onChange={(e) => setAutoCancelMinutes(e.target.value)}
                className="w-full p-2.5 bg-surface-container-lowest border border-outline-variant rounded-lg font-bold text-base text-on-surface focus:outline-none"
              />
              <p className="text-xs text-outline">Releases reserved stock if payment fails or expires.</p>
            </div>

            <div className="p-4 bg-surface-container-low rounded-xl border border-outline-variant space-y-2">
              <label className="block text-xs font-bold text-on-surface uppercase tracking-wider">
                Customer Return Window (Days)
              </label>
              <input
                type="number"
                value={returnWindowDays}
                onChange={(e) => setReturnWindowDays(e.target.value)}
                className="w-full p-2.5 bg-surface-container-lowest border border-outline-variant rounded-lg font-bold text-base text-on-surface focus:outline-none"
              />
              <p className="text-xs text-outline">
                Days allowed from doorstep delivery for customers to request exchange/refund.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: Automated Notifications */}
      {activeTab === 'notifications' && (
        <div className="bg-surface-container-lowest rounded-xl border border-outline-variant shadow-sm p-6 space-y-6">
          <div className="pb-4 border-b border-outline-variant">
            <h3 className="text-base font-bold text-on-surface">Automated Customer & Admin Alerts</h3>
            <p className="text-xs text-outline mt-0.5">
              Toggle transactional SMS, WhatsApp DLT dispatches, and administrator inventory emails.
            </p>
          </div>

          <div className="space-y-3">
            {[
              {
                key: 'orderConfirmationSms',
                label: 'Order Confirmation SMS',
                desc: 'Send transactional SMS via DLT telemarketer gateway upon successful payment capture.',
              },
              {
                key: 'orderConfirmationWhatsApp',
                label: 'WhatsApp Order & Live Tracking Update',
                desc: 'Send interactive WhatsApp card with order receipt and live courier map link.',
              },
              {
                key: 'dispatchAlerts',
                label: 'Out For Delivery (OFD) Courier Rider OTP',
                desc: 'Send 4-digit security delivery handover OTP to customer when rider reaches doorstep.',
              },
              {
                key: 'refundInitiatedSms',
                label: 'Refund UTR Settlement Alert',
                desc: 'Notify customer immediately with banking reference UTR number when refund is disbursed.',
              },
              {
                key: 'lowStockAdminEmail',
                label: 'Low Inventory Stock Alert to Store Managers',
                desc: 'Send automated email digest when active SKU stock drops below 10 units.',
              },
            ].map((item) => (
              <div
                key={item.key}
                className="p-4 bg-surface-container-low rounded-xl border border-outline-variant flex items-center justify-between gap-4"
              >
                <div>
                  <h4 className="text-sm font-bold text-on-surface">{item.label}</h4>
                  <p className="text-xs text-on-surface-variant mt-0.5">{item.desc}</p>
                </div>
                <input
                  type="checkbox"
                  checked={!!notifications[item.key]}
                  onChange={() => handleToggleNotification(item.key)}
                  className="w-5 h-5 text-primary rounded cursor-pointer"
                />
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 5: Maintenance Mode */}
      {activeTab === 'maintenance' && (
        <div className="bg-surface-container-lowest rounded-xl border border-outline-variant shadow-sm p-6 space-y-6 max-w-2xl">
          <div className="pb-4 border-b border-outline-variant">
            <h3 className="text-base font-bold text-rose-700 flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-rose-600" />
              <span>Storefront Maintenance Mode</span>
            </h3>
            <p className="text-xs text-outline mt-0.5">
              Temporarily take the mobile and web customer storefront offline for database indexing or price updates.
            </p>
          </div>

          <div className="p-4 bg-rose-50 rounded-xl border border-rose-200 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="font-bold text-sm text-rose-950">Enable Maintenance Mode</h4>
                <p className="text-xs text-rose-800">
                  When enabled, storefront shows maintenance banner and pauses new checkouts.
                </p>
              </div>
              <input
                type="checkbox"
                checked={maintenanceMode}
                onChange={(e) => setMaintenanceMode(e.target.checked)}
                className="w-5 h-5 text-rose-600 rounded cursor-pointer"
              />
            </div>

            {maintenanceMode && (
              <div className="space-y-1 pt-2 border-t border-rose-200">
                <label className="block text-xs font-semibold text-rose-900">
                  Customer Announcement Message
                </label>
                <textarea
                  rows={3}
                  value={maintenanceMessage}
                  onChange={(e) => setMaintenanceMessage(e.target.value)}
                  className="w-full p-2.5 bg-white border border-rose-300 rounded-lg text-xs text-rose-950 focus:outline-none"
                />
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
