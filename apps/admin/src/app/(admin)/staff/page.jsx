'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  Shield,
  Users,
  Plus,
  Search,
  CheckCircle2,
  XCircle,
  Key,
  Lock,
  Edit2,
  Check,
  X,
  AlertCircle,
  UserCheck,
  Save,
  ShieldAlert,
} from 'lucide-react';
import { useAdmin } from '../../../store/adminContext';

/**
 * Screen: Staff Accounts and Role-Based Permissions (RBAC)
 * Note: No reference screen in Stitch; built from existing admin patterns (/customers, /delivery-partners).
 */
export default function StaffPage() {
  const {
    staff,
    addStaff,
    updateStaff,
    toggleStaffStatus,
    rolesList,
    modulesList,
    actionsList,
    rolePermissions,
    updateRolePermissions,
  } = useAdmin();

  // Active view tab
  const [activeTab, setActiveTab] = useState('directory'); // 'directory' or 'permissions'

  // Search in staff directory
  const [searchQuery, setSearchQuery] = useState('');

  // Selected role for permission matrix
  const [selectedRole, setSelectedRole] = useState(rolesList[0] || 'Owner');
  const [localPermissions, setLocalPermissions] = useState(rolePermissions);

  // Add / Edit Staff Modal
  const [showStaffModal, setShowStaffModal] = useState(false);
  const [editingStaffId, setEditingStaffId] = useState(null);
  const [nameInput, setNameInput] = useState('');
  const [emailInput, setEmailInput] = useState('');
  const [phoneInput, setPhoneInput] = useState('');
  const [roleInput, setRoleInput] = useState('Catalog Manager');
  const [deptInput, setDeptInput] = useState('Operations');

  // Filter staff
  const filteredStaff = staff.filter((s) => {
    const q = searchQuery.toLowerCase().trim();
    return (
      !q ||
      s.name.toLowerCase().includes(q) ||
      s.email.toLowerCase().includes(q) ||
      s.role.toLowerCase().includes(q) ||
      s.department.toLowerCase().includes(q)
    );
  });

  // KPI telemetry
  const totalStaff = staff.length;
  const activeStaffCount = staff.filter((s) => s.status === 'Active').length;
  const mfaEnforcedCount = staff.filter((s) => s.mfaEnabled).length;

  const handleOpenAddStaff = () => {
    setEditingStaffId(null);
    setNameInput('');
    setEmailInput('');
    setPhoneInput('');
    setRoleInput('Catalog Manager');
    setDeptInput('Merchandising');
    setShowStaffModal(true);
  };

  const handleOpenEditStaff = (stf) => {
    setEditingStaffId(stf.id);
    setNameInput(stf.name);
    setEmailInput(stf.email);
    setPhoneInput(stf.phone || '');
    setRoleInput(stf.role);
    setDeptInput(stf.department || 'Operations');
    setShowStaffModal(true);
  };

  const handleSaveStaff = () => {
    if (editingStaffId) {
      updateStaff(editingStaffId, {
        name: nameInput,
        email: emailInput,
        phone: phoneInput,
        role: roleInput,
        department: deptInput,
      });
    } else {
      addStaff({
        name: nameInput,
        email: emailInput,
        phone: phoneInput,
        role: roleInput,
        department: deptInput,
        mfaEnabled: true,
      });
    }
    setShowStaffModal(false);
  };

  // Toggle permission in local state
  const handleTogglePermission = (moduleId, action) => {
    setLocalPermissions((prev) => {
      const rolePerms = prev[selectedRole] || {};
      const modPerms = rolePerms[moduleId] || {};
      const updatedMod = { ...modPerms, [action]: !modPerms[action] };
      return {
        ...prev,
        [selectedRole]: {
          ...rolePerms,
          [moduleId]: updatedMod,
        },
      };
    });
  };

  const handleSavePermissions = () => {
    updateRolePermissions(selectedRole, localPermissions[selectedRole]);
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
            <span className="text-primary font-semibold">Staff & Permissions</span>
          </div>
          <h1 className="text-2xl font-bold text-on-surface tracking-tight">
            Staff Directory & Role-Based Access Control (RBAC)
          </h1>
          <p className="text-sm text-on-surface-variant mt-0.5">
            Manage administrative team members, assign operational roles, and enforce module permission policies.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleOpenAddStaff}
            className="px-4 py-2 text-xs font-bold text-white bg-primary hover:bg-primary-dark rounded-xl shadow-sm transition-colors flex items-center gap-1.5"
          >
            <Plus className="w-4 h-4" />
            <span>Add Staff Member</span>
          </button>
        </div>
      </div>

      {/* 4 Telemetry Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-surface-container-lowest p-5 rounded-xl border border-outline-variant shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-on-surface-variant uppercase tracking-wider">
              Total Staff Accounts
            </p>
            <h3 className="text-2xl font-bold text-on-surface mt-1">{totalStaff}</h3>
            <p className="text-xs text-outline mt-1 font-medium">Pan-India Admin Team</p>
          </div>
          <div className="w-12 h-12 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
            <Users className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-surface-container-lowest p-5 rounded-xl border border-outline-variant shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-on-surface-variant uppercase tracking-wider">
              Active Members
            </p>
            <h3 className="text-2xl font-bold text-on-surface mt-1">{activeStaffCount}</h3>
            <p className="text-xs text-emerald-600 mt-1 font-medium">Verified Credentials</p>
          </div>
          <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
            <UserCheck className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-surface-container-lowest p-5 rounded-xl border border-outline-variant shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-on-surface-variant uppercase tracking-wider">
              Roles Defined
            </p>
            <h3 className="text-2xl font-bold text-on-surface mt-1">{rolesList.length}</h3>
            <p className="text-xs text-purple-600 mt-1 font-medium">Owner, Ops, Dispatch, Support</p>
          </div>
          <div className="w-12 h-12 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center shrink-0">
            <Shield className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-surface-container-lowest p-5 rounded-xl border border-outline-variant shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-on-surface-variant uppercase tracking-wider">
              MFA Security Enforced
            </p>
            <h3 className="text-2xl font-bold text-on-surface mt-1">
              {Math.round((mfaEnforcedCount / (totalStaff || 1)) * 100)}%
            </h3>
            <p className="text-xs text-outline mt-1 font-medium">OTP Authenticator</p>
          </div>
          <div className="w-12 h-12 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
            <Lock className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="bg-surface-container-lowest p-2 rounded-xl border border-outline-variant shadow-sm flex gap-2">
        <button
          onClick={() => setActiveTab('directory')}
          className={`px-4 py-2 rounded-lg text-xs font-bold transition-colors flex items-center gap-2 ${
            activeTab === 'directory'
              ? 'bg-primary text-white shadow-sm'
              : 'text-on-surface-variant hover:bg-surface-container-low'
          }`}
        >
          <Users className="w-4 h-4" />
          <span>Staff Accounts Directory</span>
        </button>
        <button
          onClick={() => setActiveTab('permissions')}
          className={`px-4 py-2 rounded-lg text-xs font-bold transition-colors flex items-center gap-2 ${
            activeTab === 'permissions'
              ? 'bg-primary text-white shadow-sm'
              : 'text-on-surface-variant hover:bg-surface-container-low'
          }`}
        >
          <Key className="w-4 h-4" />
          <span>Role Permission Matrix</span>
        </button>
      </div>

      {/* TAB 1: Staff Directory Table */}
      {activeTab === 'directory' && (
        <div className="space-y-4">
          <div className="bg-surface-container-lowest p-4 rounded-xl border border-outline-variant shadow-sm">
            <div className="relative w-full max-w-md">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-outline" />
              <input
                type="text"
                placeholder="Search staff by name, email, department, or role..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-4 py-2 bg-surface-container-low border border-outline-variant rounded-lg text-xs text-on-surface focus:outline-none focus:border-primary"
              />
            </div>
          </div>

          <div className="bg-surface-container-lowest rounded-xl border border-outline-variant shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm text-on-surface">
                <thead className="bg-surface-container-low text-xs font-semibold text-on-surface-variant uppercase tracking-wider border-b border-outline-variant">
                  <tr>
                    <th className="px-4 py-3.5">Staff Member</th>
                    <th className="px-4 py-3.5">Role</th>
                    <th className="px-4 py-3.5">Department</th>
                    <th className="px-4 py-3.5">Status</th>
                    <th className="px-4 py-3.5">Last Login (IST)</th>
                    <th className="px-4 py-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-outline-variant">
                  {filteredStaff.map((stf) => (
                    <tr key={stf.id} className="hover:bg-surface-container-low/60 transition-colors">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <img
                            src={stf.avatar}
                            alt={stf.name}
                            className="w-9 h-9 rounded-full object-cover border border-outline-variant"
                          />
                          <div>
                            <div className="font-bold text-sm text-on-surface">{stf.name}</div>
                            <div className="text-xs text-outline">{stf.email}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`text-xs px-2.5 py-0.5 rounded-full font-bold uppercase tracking-wider ${
                            stf.role === 'Owner'
                              ? 'bg-purple-100 text-purple-800'
                              : stf.role === 'Manager'
                              ? 'bg-blue-100 text-blue-800'
                              : 'bg-slate-100 text-slate-800'
                          }`}
                        >
                          {stf.role}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-xs text-on-surface-variant font-medium">
                        {stf.department}
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-xs font-semibold ${
                            stf.status === 'Active'
                              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                              : 'bg-slate-100 text-slate-600 border border-slate-200'
                          }`}
                        >
                          <span
                            className={`w-1.5 h-1.5 rounded-full ${
                              stf.status === 'Active' ? 'bg-emerald-600' : 'bg-slate-400'
                            }`}
                          />
                          {stf.status}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <div className="text-xs font-medium text-on-surface">{stf.lastLogin}</div>
                        <div className="text-[11px] text-outline font-mono">{stf.lastLoginIp}</div>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            onClick={() => handleOpenEditStaff(stf)}
                            className="p-1.5 text-on-surface-variant hover:text-primary rounded-lg transition-colors"
                            title="Edit Staff Member"
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>
                          {stf.role !== 'Owner' && (
                            <button
                              onClick={() => toggleStaffStatus(stf.id)}
                              className={`px-2 py-1 text-xs font-semibold rounded-lg transition-colors ${
                                stf.status === 'Active'
                                  ? 'text-rose-600 hover:bg-rose-50'
                                  : 'text-emerald-600 hover:bg-emerald-50'
                              }`}
                            >
                              {stf.status === 'Active' ? 'Deactivate' : 'Activate'}
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: Role Permission Matrix */}
      {activeTab === 'permissions' && (
        <div className="bg-surface-container-lowest rounded-xl border border-outline-variant shadow-sm p-6 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between pb-4 border-b border-outline-variant gap-3">
            <div>
              <h3 className="text-base font-bold text-on-surface flex items-center gap-2">
                <Key className="w-5 h-5 text-primary" />
                <span>Module Granular Permission Matrix</span>
              </h3>
              <p className="text-xs text-outline mt-0.5">
                Configure View, Create, Edit, Delete, and Export capabilities per administrative role.
              </p>
            </div>

            <div className="flex items-center gap-3">
              <label className="text-xs font-bold text-on-surface uppercase tracking-wider">
                Select Role:
              </label>
              <select
                value={selectedRole}
                onChange={(e) => setSelectedRole(e.target.value)}
                className="p-2 bg-surface-container-low border border-outline-variant rounded-lg text-xs font-bold text-primary focus:outline-none"
              >
                {rolesList.map((r) => (
                  <option key={r} value={r}>
                    {r}
                  </option>
                ))}
              </select>
              <button
                onClick={handleSavePermissions}
                className="px-4 py-2 text-xs font-bold text-white bg-primary hover:bg-primary-dark rounded-lg shadow-sm transition-colors flex items-center gap-1.5"
              >
                <Save className="w-3.5 h-3.5" />
                <span>Save Permissions</span>
              </button>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-surface-container-low font-semibold text-on-surface-variant uppercase tracking-wider border-b border-outline-variant">
                <tr>
                  <th className="px-4 py-3">Module</th>
                  {actionsList.map((action) => (
                    <th key={action} className="px-4 py-3 text-center capitalize">
                      {action}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant/60">
                {modulesList.map((mod) => {
                  const rolePerm = localPermissions[selectedRole]?.[mod.id] || {};
                  const isOwner = selectedRole === 'Owner';
                  return (
                    <tr key={mod.id} className="hover:bg-surface-container-low/40">
                      <td className="px-4 py-3 font-semibold text-on-surface">{mod.name}</td>
                      {actionsList.map((action) => {
                        const allowed = !!rolePerm[action];
                        return (
                          <td key={action} className="px-4 py-3 text-center">
                            <input
                              type="checkbox"
                              disabled={isOwner} // Owner has full immutable access
                              checked={isOwner ? true : allowed}
                              onChange={() => handleTogglePermission(mod.id, action)}
                              className="w-4 h-4 text-primary rounded cursor-pointer disabled:cursor-not-allowed"
                            />
                          </td>
                        );
                      })}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Add / Edit Staff Modal */}
      {showStaffModal && (
        <div className="fixed inset-0 z-60 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4">
          <div className="bg-surface-container-lowest max-w-md w-full rounded-2xl p-6 shadow-2xl border border-outline-variant space-y-4 animate-scale-up">
            <h3 className="font-bold text-lg text-on-surface">
              {editingStaffId ? 'Edit Staff Profile' : 'Add New Staff Member'}
            </h3>
            <div className="space-y-3 text-sm">
              <div>
                <label className="block text-xs font-semibold text-on-surface mb-1">
                  Full Name
                </label>
                <input
                  type="text"
                  placeholder="e.g. Ramesh Narayan"
                  value={nameInput}
                  onChange={(e) => setNameInput(e.target.value)}
                  className="w-full p-2.5 bg-surface-container-low border border-outline-variant rounded-lg text-on-surface focus:outline-none focus:border-primary"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-on-surface mb-1">
                  Official Email Address
                </label>
                <input
                  type="email"
                  placeholder="e.g. ramesh@bharatecommerce.in"
                  value={emailInput}
                  onChange={(e) => setEmailInput(e.target.value)}
                  className="w-full p-2.5 bg-surface-container-low border border-outline-variant rounded-lg text-on-surface focus:outline-none focus:border-primary"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-on-surface mb-1">Role</label>
                  <select
                    value={roleInput}
                    onChange={(e) => setRoleInput(e.target.value)}
                    className="w-full p-2.5 bg-surface-container-low border border-outline-variant rounded-lg text-on-surface focus:outline-none focus:border-primary"
                  >
                    {rolesList.map((r) => (
                      <option key={r} value={r}>
                        {r}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-on-surface mb-1">
                    Department
                  </label>
                  <input
                    type="text"
                    value={deptInput}
                    onChange={(e) => setDeptInput(e.target.value)}
                    className="w-full p-2.5 bg-surface-container-low border border-outline-variant rounded-lg text-on-surface focus:outline-none focus:border-primary"
                  />
                </div>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                onClick={() => setShowStaffModal(false)}
                className="px-4 py-2 text-sm font-semibold text-on-surface-variant hover:bg-surface-container-high rounded-lg"
              >
                Cancel
              </button>
              <button
                disabled={!nameInput.trim() || !emailInput.trim()}
                onClick={handleSaveStaff}
                className="px-4 py-2 text-sm font-semibold text-white bg-primary hover:bg-primary-dark rounded-lg shadow-sm disabled:opacity-50"
              >
                Save Member
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
