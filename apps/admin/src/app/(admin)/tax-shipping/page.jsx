'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  Percent,
  Truck,
  IndianRupee,
  MapPin,
  CheckCircle2,
  AlertCircle,
  Plus,
  Trash2,
  Edit2,
  Search,
  Save,
  ShieldCheck,
  Zap,
  Clock,
  Layers,
  ArrowRight,
} from 'lucide-react';
import { useAdmin } from '../../../store/adminContext';
import { formatINR } from '../../../lib/formatters';
import { GST_DISCLAIMER } from '../../../lib/gst';

/**
 * Screen: Delivery and Tax Settings
 * Note: No reference screen in Stitch; built from existing admin patterns (/payments, /coupons, /delivery-partners).
 */
export default function TaxShippingPage() {
  const {
    gstSlabs,
    updateGstSlab,
    deliveryRules,
    updateDeliveryRules,
    codSettings,
    updateCodSettings,
    deliveryZones,
    addDeliveryZone,
    updateDeliveryZone,
    deleteDeliveryZone,
  } = useAdmin();

  // Active section view
  const [activeTab, setActiveTab] = useState('gst'); // 'gst', 'delivery', 'cod', 'zones', 'pin-checker'

  // Delivery Rules local state
  const [flatFeeInput, setFlatFeeInput] = useState(deliveryRules.flatFee);
  const [freeThresholdInput, setFreeThresholdInput] = useState(deliveryRules.freeDeliveryThreshold);
  const [expressFeeInput, setExpressFeeInput] = useState(deliveryRules.expressDeliveryFee);
  const [expressEnabledInput, setExpressEnabledInput] = useState(deliveryRules.expressDeliveryEnabled);

  // COD Settings local state
  const [codEnabledInput, setCodEnabledInput] = useState(codSettings.enabled);
  const [codMaxOrderInput, setCodMaxOrderInput] = useState(codSettings.maxOrderValue);
  const [codFeeInput, setCodFeeInput] = useState(codSettings.handlingFee);

  // Serviceable PIN Checker State
  const [checkPinInput, setCheckPinInput] = useState('');
  const [checkResult, setCheckResult] = useState(null);

  // Add/Edit Zone Modal
  const [showZoneModal, setShowZoneModal] = useState(false);
  const [editingZoneId, setEditingZoneId] = useState(null);
  const [zoneNameInput, setZoneNameInput] = useState('');
  const [zoneCodeInput, setZoneCodeInput] = useState('');
  const [zoneTimeInput, setZoneTimeInput] = useState('2-3 Days');
  const [zoneFeeInput, setZoneFeeInput] = useState(49);
  const [zonePincodesInput, setZonePincodesInput] = useState('');

  // GST Slab Edit Modal
  const [showGstModal, setShowGstModal] = useState(false);
  const [selectedGstSlab, setSelectedGstSlab] = useState(null);
  const [hsnInput, setHsnInput] = useState('');

  // Save Delivery Rules
  const handleSaveDeliveryRules = () => {
    updateDeliveryRules({
      flatFee: Number(flatFeeInput),
      freeDeliveryThreshold: Number(freeThresholdInput),
      expressDeliveryFee: Number(expressFeeInput),
      expressDeliveryEnabled: expressEnabledInput,
      returnPickupFee: 0,
    });
  };

  // Save COD Settings
  const handleSaveCodSettings = () => {
    updateCodSettings({
      enabled: codEnabledInput,
      maxOrderValue: Number(codMaxOrderInput),
      handlingFee: Number(codFeeInput),
      minOrderValue: codSettings.minOrderValue || 199,
      verificationOtpRequired: true,
    });
  };

  // Serviceable PIN code query logic
  const handleCheckPincode = (e) => {
    e.preventDefault();
    const pin = checkPinInput.trim();
    if (!pin || pin.length !== 6) {
      setCheckResult({ error: 'Please enter a valid 6-digit Indian Postal PIN code.' });
      return;
    }

    // Check specific zones first
    let matchedZone = deliveryZones.find((z) => z.pincodes.includes(pin));
    // If not found, match wildcard zone
    if (!matchedZone) {
      matchedZone = deliveryZones.find((z) => z.pincodes.includes('*'));
    }

    if (matchedZone) {
      setCheckResult({
        pin,
        serviceable: true,
        zoneName: matchedZone.name,
        deliveryTime: matchedZone.deliveryTime,
        baseFee: matchedZone.baseFee,
        freeAbove: matchedZone.freeAbove,
        codAvailable: codEnabledInput,
        carriers: matchedZone.carriers.join(', '),
      });
    } else {
      setCheckResult({
        pin,
        serviceable: false,
        message: 'This PIN code is currently outside our 3PL serviceable courier network.',
      });
    }
  };

  // Zone CRUD
  const handleOpenAddZone = () => {
    setEditingZoneId(null);
    setZoneNameInput('');
    setZoneCodeInput('');
    setZoneTimeInput('2-3 Days');
    setZoneFeeInput(49);
    setZonePincodesInput('');
    setShowZoneModal(true);
  };

  const handleOpenEditZone = (zone) => {
    setEditingZoneId(zone.id);
    setZoneNameInput(zone.name);
    setZoneCodeInput(zone.code);
    setZoneTimeInput(zone.deliveryTime);
    setZoneFeeInput(zone.baseFee);
    setZonePincodesInput(zone.pincodes.join(', '));
    setShowZoneModal(true);
  };

  const handleSaveZone = () => {
    const pins = zonePincodesInput
      .split(',')
      .map((p) => p.trim())
      .filter(Boolean);
    const zoneData = {
      name: zoneNameInput,
      code: zoneCodeInput || 'CUSTOM_ZONE',
      deliveryTime: zoneTimeInput,
      baseFee: Number(zoneFeeInput),
      freeAbove: 499,
      pincodes: pins.length > 0 ? pins : ['*'],
      carriers: ['Delhivery Express', 'BlueDart Apex'],
    };

    if (editingZoneId) {
      updateDeliveryZone(editingZoneId, zoneData);
    } else {
      addDeliveryZone(zoneData);
    }
    setShowZoneModal(false);
  };

  // GST HSN Edit
  const handleOpenEditGst = (slab) => {
    setSelectedGstSlab(slab);
    setHsnInput(slab.defaultHsn);
    setShowGstModal(true);
  };

  const handleSaveGst = () => {
    if (!selectedGstSlab) return;
    updateGstSlab(selectedGstSlab.id, { defaultHsn: hsnInput });
    setShowGstModal(false);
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
            <span className="text-primary font-semibold">Delivery & Tax Settings</span>
          </div>
          <h1 className="text-2xl font-bold text-on-surface tracking-tight">
            Delivery, Tax & Logistics Policy Settings
          </h1>
          <p className="text-sm text-on-surface-variant mt-0.5">
            Configure Indian GST slabs (0%, 5%, 18%, 40% & special rates), pan-India shipping fees, free delivery thresholds, COD caps, and regional delivery zones.
          </p>
        </div>
      </div>

      {/* Navigation Sub-Tabs */}
      <div className="bg-surface-container-lowest p-2 rounded-xl border border-outline-variant shadow-sm flex flex-wrap gap-2">
        <button
          onClick={() => setActiveTab('gst')}
          className={`px-4 py-2 rounded-lg text-xs font-bold transition-colors flex items-center gap-2 ${
            activeTab === 'gst'
              ? 'bg-primary text-white shadow-sm'
              : 'text-on-surface-variant hover:bg-surface-container-low'
          }`}
        >
          <Percent className="w-4 h-4" />
          <span>GST Slabs & HSN Codes</span>
        </button>
        <button
          onClick={() => setActiveTab('delivery')}
          className={`px-4 py-2 rounded-lg text-xs font-bold transition-colors flex items-center gap-2 ${
            activeTab === 'delivery'
              ? 'bg-primary text-white shadow-sm'
              : 'text-on-surface-variant hover:bg-surface-container-low'
          }`}
        >
          <Truck className="w-4 h-4" />
          <span>Delivery Fees & Thresholds</span>
        </button>
        <button
          onClick={() => setActiveTab('cod')}
          className={`px-4 py-2 rounded-lg text-xs font-bold transition-colors flex items-center gap-2 ${
            activeTab === 'cod'
              ? 'bg-primary text-white shadow-sm'
              : 'text-on-surface-variant hover:bg-surface-container-low'
          }`}
        >
          <IndianRupee className="w-4 h-4" />
          <span>Cash on Delivery (COD) Rules</span>
        </button>
        <button
          onClick={() => setActiveTab('zones')}
          className={`px-4 py-2 rounded-lg text-xs font-bold transition-colors flex items-center gap-2 ${
            activeTab === 'zones'
              ? 'bg-primary text-white shadow-sm'
              : 'text-on-surface-variant hover:bg-surface-container-low'
          }`}
        >
          <MapPin className="w-4 h-4" />
          <span>Delivery Zones Matrix</span>
        </button>
        <button
          onClick={() => setActiveTab('pin-checker')}
          className={`px-4 py-2 rounded-lg text-xs font-bold transition-colors flex items-center gap-2 ${
            activeTab === 'pin-checker'
              ? 'bg-primary text-white shadow-sm'
              : 'text-on-surface-variant hover:bg-surface-container-low'
          }`}
        >
          <Search className="w-4 h-4" />
          <span>Serviceable PIN Checker</span>
        </button>
      </div>

      {/* SECTION 1: GST Slabs Management */}
      {activeTab === 'gst' && (
        <div className="bg-surface-container-lowest rounded-xl border border-outline-variant shadow-sm p-6 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between pb-4 border-b border-outline-variant gap-2">
            <div>
              <h3 className="text-lg font-bold text-on-surface flex items-center gap-2">
                <Percent className="w-5 h-5 text-primary" />
                <span>Statutory Goods & Services Tax (GST) Slabs</span>
              </h3>
              <p className="text-xs text-outline mt-0.5">
                Indian tax rate schedule used for automated CGST, SGST, and IGST tax invoice line calculations.
              </p>
            </div>
          </div>

          <div className="p-3.5 bg-amber-50/70 border border-amber-200 rounded-xl text-xs text-amber-950 font-medium flex items-center gap-2.5">
            <AlertCircle className="w-4 h-4 text-amber-600 shrink-0" />
            <span><strong>Statutory Notice:</strong> {GST_DISCLAIMER}</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {gstSlabs.map((slab) => (
              <div
                key={slab.id}
                className="p-5 bg-surface-container-low rounded-xl border border-outline-variant flex flex-col justify-between hover:border-primary/40 transition-colors"
              >
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-2xl font-black text-primary">{slab.rate}%</span>
                    <span className="text-xs font-mono font-bold bg-white px-2 py-0.5 rounded border border-outline-variant">
                      HSN {slab.defaultHsn}
                    </span>
                  </div>
                  <h4 className="font-bold text-sm text-on-surface mb-1">{slab.label}</h4>
                  <p className="text-xs text-on-surface-variant leading-relaxed">
                    {slab.description}
                  </p>
                </div>

                <div className="pt-4 mt-4 border-t border-outline-variant/60 flex items-center justify-between">
                  <span className="text-[11px] text-outline font-medium">
                    Applied to {slab.skuCount || 10}+ active SKUs
                  </span>
                  <button
                    onClick={() => handleOpenEditGst(slab)}
                    className="px-2.5 py-1 text-xs font-semibold text-primary hover:bg-primary/10 rounded-lg transition-colors flex items-center gap-1"
                  >
                    <Edit2 className="w-3 h-3" />
                    <span>Edit HSN</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* SECTION 2: Delivery Fees & Thresholds */}
      {activeTab === 'delivery' && (
        <div className="bg-surface-container-lowest rounded-xl border border-outline-variant shadow-sm p-6 space-y-6">
          <div className="flex items-center justify-between pb-4 border-b border-outline-variant">
            <div>
              <h3 className="text-lg font-bold text-on-surface flex items-center gap-2">
                <Truck className="w-5 h-5 text-primary" />
                <span>Pan-India Delivery Fee Rules</span>
              </h3>
              <p className="text-xs text-outline mt-0.5">
                Cart delivery charges applied automatically during storefront checkout.
              </p>
            </div>
            <button
              onClick={handleSaveDeliveryRules}
              className="px-4 py-2 text-xs font-semibold text-white bg-primary hover:bg-primary-dark rounded-lg shadow-sm transition-colors flex items-center gap-2"
            >
              <Save className="w-4 h-4" />
              <span>Save Delivery Rules</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="p-4 bg-surface-container-low rounded-xl border border-outline-variant space-y-3">
              <label className="block text-xs font-bold text-on-surface uppercase tracking-wider">
                Standard Flat Delivery Fee (₹)
              </label>
              <input
                type="number"
                value={flatFeeInput}
                onChange={(e) => setFlatFeeInput(e.target.value)}
                className="w-full p-2.5 bg-surface-container-lowest border border-outline-variant rounded-lg text-lg font-bold text-on-surface focus:outline-none focus:border-primary"
              />
              <p className="text-xs text-outline">
                Standard surface charge applied when cart total is below the free shipping threshold.
              </p>
            </div>

            <div className="p-4 bg-surface-container-low rounded-xl border border-outline-variant space-y-3">
              <label className="block text-xs font-bold text-on-surface uppercase tracking-wider">
                Free Delivery Cart Threshold (₹)
              </label>
              <input
                type="number"
                value={freeThresholdInput}
                onChange={(e) => setFreeThresholdInput(e.target.value)}
                className="w-full p-2.5 bg-surface-container-lowest border border-outline-variant rounded-lg text-lg font-bold text-emerald-600 focus:outline-none focus:border-primary"
              />
              <p className="text-xs text-outline">
                Orders with subtotal at or above this value qualify for free pan-India doorstep delivery.
              </p>
            </div>

            <div className="p-4 bg-surface-container-low rounded-xl border border-outline-variant space-y-3">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold text-on-surface uppercase tracking-wider">
                  Express Delivery Surcharge (₹)
                </label>
                <input
                  type="checkbox"
                  checked={expressEnabledInput}
                  onChange={(e) => setExpressEnabledInput(e.target.checked)}
                  className="w-4 h-4 text-primary rounded"
                />
              </div>
              <input
                type="number"
                value={expressFeeInput}
                onChange={(e) => setExpressFeeInput(e.target.value)}
                disabled={!expressEnabledInput}
                className="w-full p-2.5 bg-surface-container-lowest border border-outline-variant rounded-lg text-lg font-bold text-on-surface focus:outline-none focus:border-primary disabled:opacity-50"
              />
              <p className="text-xs text-outline">
                Same-day / next-day expedited courier dispatch charge for metro hubs.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* SECTION 3: Cash On Delivery Rules */}
      {activeTab === 'cod' && (
        <div className="bg-surface-container-lowest rounded-xl border border-outline-variant shadow-sm p-6 space-y-6">
          <div className="flex items-center justify-between pb-4 border-b border-outline-variant">
            <div>
              <h3 className="text-lg font-bold text-on-surface flex items-center gap-2">
                <IndianRupee className="w-5 h-5 text-primary" />
                <span>Cash On Delivery (COD) Safeguards & Limits</span>
              </h3>
              <p className="text-xs text-outline mt-0.5">
                Manage Return-To-Origin (RTO) risks with order value caps and courier handling fees.
              </p>
            </div>
            <button
              onClick={handleSaveCodSettings}
              className="px-4 py-2 text-xs font-semibold text-white bg-primary hover:bg-primary-dark rounded-lg shadow-sm transition-colors flex items-center gap-2"
            >
              <Save className="w-4 h-4" />
              <span>Save COD Settings</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="p-4 bg-surface-container-low rounded-xl border border-outline-variant space-y-3">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold text-on-surface uppercase tracking-wider">
                  Enable COD Payment Option
                </label>
                <input
                  type="checkbox"
                  checked={codEnabledInput}
                  onChange={(e) => setCodEnabledInput(e.target.checked)}
                  className="w-4 h-4 text-primary rounded"
                />
              </div>
              <p className="text-xs text-on-surface-variant">
                When disabled, storefront checkout requires prepaid UPI or card payment.
              </p>
            </div>

            <div className="p-4 bg-surface-container-low rounded-xl border border-outline-variant space-y-3">
              <label className="block text-xs font-bold text-on-surface uppercase tracking-wider">
                Maximum COD Order Cap (₹)
              </label>
              <input
                type="number"
                value={codMaxOrderInput}
                onChange={(e) => setCodMaxOrderInput(e.target.value)}
                className="w-full p-2.5 bg-surface-container-lowest border border-outline-variant rounded-lg text-lg font-bold text-on-surface focus:outline-none focus:border-primary"
              />
              <p className="text-xs text-outline">
                Orders exceeding this limit require mandatory prepaid checkout to prevent courier fraud.
              </p>
            </div>

            <div className="p-4 bg-surface-container-low rounded-xl border border-outline-variant space-y-3">
              <label className="block text-xs font-bold text-on-surface uppercase tracking-wider">
                COD Collection Handling Surcharge (₹)
              </label>
              <input
                type="number"
                value={codFeeInput}
                onChange={(e) => setCodFeeInput(e.target.value)}
                className="w-full p-2.5 bg-surface-container-lowest border border-outline-variant rounded-lg text-lg font-bold text-on-surface focus:outline-none focus:border-primary"
              />
              <p className="text-xs text-outline">
                Nominal cash handling fee levied by logistics partners on physical doorstep cash remittance.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* SECTION 4: Delivery Zones Matrix */}
      {activeTab === 'zones' && (
        <div className="bg-surface-container-lowest rounded-xl border border-outline-variant shadow-sm p-6 space-y-6">
          <div className="flex items-center justify-between pb-4 border-b border-outline-variant">
            <div>
              <h3 className="text-lg font-bold text-on-surface flex items-center gap-2">
                <MapPin className="w-5 h-5 text-primary" />
                <span>Regional Logistics Delivery Zones</span>
              </h3>
              <p className="text-xs text-outline mt-0.5">
                Define geographic tiers, PIN code routing, transit SLAs, and carrier assignments.
              </p>
            </div>
            <button
              onClick={handleOpenAddZone}
              className="px-4 py-2 text-xs font-semibold text-white bg-primary hover:bg-primary-dark rounded-lg shadow-sm transition-colors flex items-center gap-1.5"
            >
              <Plus className="w-4 h-4" />
              <span>Add New Zone</span>
            </button>
          </div>

          <div className="space-y-4">
            {deliveryZones.map((zone) => (
              <div
                key={zone.id}
                className="p-5 bg-surface-container-low rounded-xl border border-outline-variant flex flex-col md:flex-row md:items-center justify-between gap-4"
              >
                <div className="space-y-1.5 flex-1">
                  <div className="flex items-center gap-2">
                    <h4 className="font-bold text-base text-on-surface">{zone.name}</h4>
                    <span className="text-xs font-mono font-semibold text-primary bg-primary/10 px-2 py-0.5 rounded">
                      {zone.code}
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center gap-4 text-xs text-on-surface-variant">
                    <span className="flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5 text-outline" />
                      <span>Transit SLA: <strong>{zone.deliveryTime}</strong></span>
                    </span>
                    <span>•</span>
                    <span className="flex items-center gap-1">
                      <IndianRupee className="w-3.5 h-3.5 text-outline" />
                      <span>Base Shipping: <strong>₹{zone.baseFee}</strong></span>
                    </span>
                    <span>•</span>
                    <span className="text-emerald-700 font-semibold">
                      Free Above: ₹{zone.freeAbove}
                    </span>
                  </div>
                  <div className="text-xs text-outline truncate pt-1">
                    PIN Codes ({zone.pincodes.length}): {zone.pincodes.join(', ')}
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    onClick={() => handleOpenEditZone(zone)}
                    className="p-2 text-on-surface-variant hover:bg-surface-container-high rounded-lg text-xs font-semibold flex items-center gap-1 border border-outline-variant"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                    <span>Edit</span>
                  </button>
                  <button
                    onClick={() => deleteDeliveryZone(zone.id)}
                    className="p-2 text-rose-600 hover:bg-rose-50 rounded-lg text-xs font-semibold flex items-center gap-1 border border-rose-200"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* SECTION 5: Serviceable PIN Checker */}
      {activeTab === 'pin-checker' && (
        <div className="bg-surface-container-lowest rounded-xl border border-outline-variant shadow-sm p-6 space-y-6 max-w-2xl">
          <div>
            <h3 className="text-lg font-bold text-on-surface flex items-center gap-2">
              <Search className="w-5 h-5 text-primary" />
              <span>Serviceable PIN Code Diagnostics</span>
            </h3>
            <p className="text-xs text-outline mt-0.5">
              Enter any 6-digit Indian PIN code to test delivery zone matching, transit SLA, and COD availability.
            </p>
          </div>

          <form onSubmit={handleCheckPincode} className="flex gap-3">
            <input
              type="text"
              maxLength={6}
              placeholder="e.g. 560034 (Koramangala, Bengaluru)"
              value={checkPinInput}
              onChange={(e) => setCheckPinInput(e.target.value.replace(/\D/g, ''))}
              className="flex-1 p-3 bg-surface-container-low border border-outline-variant rounded-xl text-base font-mono font-bold text-on-surface focus:outline-none focus:border-primary"
            />
            <button
              type="submit"
              className="px-6 py-3 bg-primary hover:bg-primary-dark text-white font-semibold text-sm rounded-xl shadow-sm transition-colors flex items-center gap-2"
            >
              <span>Check PIN</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          {checkResult && (
            <div
              className={`p-5 rounded-xl border ${
                checkResult.serviceable
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-950'
                  : 'bg-rose-50 border-rose-200 text-rose-950'
              } space-y-3`}
            >
              <div className="flex items-center gap-2 font-bold text-base">
                {checkResult.serviceable ? (
                  <>
                    <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                    <span>PIN {checkResult.pin} is Fully Serviceable!</span>
                  </>
                ) : (
                  <>
                    <AlertCircle className="w-5 h-5 text-rose-600" />
                    <span>PIN {checkResult.pin} is Not Serviceable</span>
                  </>
                )}
              </div>

              {checkResult.serviceable && (
                <div className="grid grid-cols-2 gap-3 text-xs pt-2 border-t border-emerald-200">
                  <div>
                    <span className="text-emerald-800 uppercase font-semibold block">Matched Zone:</span>
                    <strong className="text-sm">{checkResult.zoneName}</strong>
                  </div>
                  <div>
                    <span className="text-emerald-800 uppercase font-semibold block">Delivery SLA:</span>
                    <strong className="text-sm">{checkResult.deliveryTime}</strong>
                  </div>
                  <div>
                    <span className="text-emerald-800 uppercase font-semibold block">Standard Fee:</span>
                    <strong className="text-sm">₹{checkResult.baseFee} (Free above ₹{checkResult.freeAbove})</strong>
                  </div>
                  <div>
                    <span className="text-emerald-800 uppercase font-semibold block">COD Payment:</span>
                    <strong className="text-sm">
                      {checkResult.codAvailable ? 'Available (Up to ₹10,000)' : 'Prepaid Only'}
                    </strong>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* Add / Edit Zone Modal */}
      {showZoneModal && (
        <div className="fixed inset-0 z-60 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4">
          <div className="bg-surface-container-lowest max-w-lg w-full rounded-2xl p-6 shadow-2xl border border-outline-variant space-y-4 animate-scale-up">
            <h3 className="font-bold text-lg text-on-surface">
              {editingZoneId ? 'Edit Delivery Zone' : 'Add New Regional Delivery Zone'}
            </h3>
            <div className="space-y-3 text-sm">
              <div>
                <label className="block text-xs font-semibold text-on-surface mb-1">
                  Zone Display Name
                </label>
                <input
                  type="text"
                  placeholder="e.g. Northern Hill Stations"
                  value={zoneNameInput}
                  onChange={(e) => setZoneNameInput(e.target.value)}
                  className="w-full p-2.5 bg-surface-container-low border border-outline-variant rounded-lg text-on-surface focus:outline-none focus:border-primary"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-on-surface mb-1">
                    Zone Identifier Code
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. ZONE_NORTH"
                    value={zoneCodeInput}
                    onChange={(e) => setZoneCodeInput(e.target.value)}
                    className="w-full p-2.5 bg-surface-container-low border border-outline-variant rounded-lg font-mono text-on-surface focus:outline-none focus:border-primary"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-on-surface mb-1">
                    Transit SLA (Days)
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. 3-4 Days"
                    value={zoneTimeInput}
                    onChange={(e) => setZoneTimeInput(e.target.value)}
                    className="w-full p-2.5 bg-surface-container-low border border-outline-variant rounded-lg text-on-surface focus:outline-none focus:border-primary"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-on-surface mb-1">
                  Base Delivery Charge (₹)
                </label>
                <input
                  type="number"
                  value={zoneFeeInput}
                  onChange={(e) => setZoneFeeInput(e.target.value)}
                  className="w-full p-2.5 bg-surface-container-low border border-outline-variant rounded-lg font-bold text-on-surface focus:outline-none focus:border-primary"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-on-surface mb-1">
                  Target PIN Codes (Comma-separated or * for wildcard)
                </label>
                <textarea
                  rows={3}
                  placeholder="e.g. 110001, 110020, 201301"
                  value={zonePincodesInput}
                  onChange={(e) => setZonePincodesInput(e.target.value)}
                  className="w-full p-2.5 bg-surface-container-low border border-outline-variant rounded-lg font-mono text-xs text-on-surface focus:outline-none focus:border-primary"
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                onClick={() => setShowZoneModal(false)}
                className="px-4 py-2 text-sm font-semibold text-on-surface-variant hover:bg-surface-container-high rounded-lg"
              >
                Cancel
              </button>
              <button
                disabled={!zoneNameInput.trim()}
                onClick={handleSaveZone}
                className="px-4 py-2 text-sm font-semibold text-white bg-primary hover:bg-primary-dark rounded-lg shadow-sm disabled:opacity-50"
              >
                Save Delivery Zone
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Edit GST HSN Modal */}
      {showGstModal && selectedGstSlab && (
        <div className="fixed inset-0 z-60 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4">
          <div className="bg-surface-container-lowest max-w-sm w-full rounded-2xl p-6 shadow-2xl border border-outline-variant space-y-4 animate-scale-up">
            <h3 className="font-bold text-lg text-on-surface">
              Edit HSN Code for {selectedGstSlab.label}
            </h3>
            <div>
              <label className="block text-xs font-semibold text-on-surface mb-1">
                Harmonized System of Nomenclature (HSN) Default
              </label>
              <input
                type="text"
                value={hsnInput}
                onChange={(e) => setHsnInput(e.target.value)}
                className="w-full p-2.5 bg-surface-container-low border border-outline-variant rounded-lg font-mono font-bold text-sm text-on-surface focus:outline-none focus:border-primary"
              />
            </div>
            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                onClick={() => setShowGstModal(false)}
                className="px-3 py-1.5 text-xs font-semibold text-on-surface-variant hover:bg-surface-container-high rounded-lg"
              >
                Cancel
              </button>
              <button
                onClick={handleSaveGst}
                className="px-4 py-1.5 text-xs font-semibold text-white bg-primary hover:bg-primary-dark rounded-lg shadow-sm"
              >
                Update HSN
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
