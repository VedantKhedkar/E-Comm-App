'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  History,
  Search,
  Filter,
  Download,
  Eye,
  X,
  Calendar,
  User,
  Shield,
  Activity,
  ArrowRight,
  Clock,
  Layers,
  FileCode,
} from 'lucide-react';
import { useAdmin } from '../../../store/adminContext';

/**
 * Screen: System Security and Audit Logs
 * Note: No reference screen in Stitch; built from existing admin patterns (/orders, /customers, /reports).
 */
export default function AuditLogsPage() {
  const { auditLogs } = useAdmin();

  // Filters & State
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedStaff, setSelectedStaff] = useState('All');
  const [selectedModule, setSelectedModule] = useState('All');
  const [selectedAction, setSelectedAction] = useState('All');
  const [selectedLog, setSelectedLog] = useState(null);

  // Extract distinct staff, modules, actions
  const staffList = ['All', ...new Set(auditLogs.map((l) => l.staffName))];
  const modulesList = ['All', ...new Set(auditLogs.map((l) => l.module))];
  const actionsList = ['All', 'CREATE', 'UPDATE', 'DELETE', 'STATUS_CHANGE'];

  // Filtered logs
  const filteredLogs = auditLogs.filter((log) => {
    const matchesStaff = selectedStaff === 'All' || log.staffName === selectedStaff;
    const matchesModule = selectedModule === 'All' || log.module === selectedModule;
    const matchesAction = selectedAction === 'All' || log.action === selectedAction;
    const q = searchQuery.toLowerCase().trim();
    const matchesSearch =
      !q ||
      log.summary.toLowerCase().includes(q) ||
      log.entityId.toLowerCase().includes(q) ||
      log.staffName.toLowerCase().includes(q) ||
      log.ipAddress.includes(q);
    return matchesStaff && matchesModule && matchesAction && matchesSearch;
  });

  const getActionBadge = (action) => {
    switch (action) {
      case 'CREATE':
        return 'bg-emerald-50 text-emerald-700 border-emerald-200';
      case 'UPDATE':
        return 'bg-blue-50 text-blue-700 border-blue-200';
      case 'DELETE':
        return 'bg-rose-50 text-rose-700 border-rose-200';
      case 'STATUS_CHANGE':
        return 'bg-purple-50 text-purple-700 border-purple-200';
      default:
        return 'bg-slate-50 text-slate-700 border-slate-200';
    }
  };

  const handleExportCsv = () => {
    const headers = ['Log ID,Timestamp,Staff Name,Staff Role,Action,Module,Entity,Entity ID,Summary,IP Address'];
    const rows = filteredLogs.map(
      (l) =>
        `"${l.id}","${l.timestamp}","${l.staffName}","${l.staffRole}","${l.action}","${l.module}","${l.entity}","${l.entityId}","${l.summary.replace(/"/g, '""')}","${l.ipAddress}"`
    );
    const blob = new Blob([[...headers, ...rows].join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `audit-logs-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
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
            <span className="text-primary font-semibold">Audit Logs</span>
          </div>
          <h1 className="text-2xl font-bold text-on-surface tracking-tight">
            System Security & Administrative Audit Logs
          </h1>
          <p className="text-sm text-on-surface-variant mt-0.5">
            Immutable audit record of administrative mutations across catalog, inventory, orders, returns, and security policies.
          </p>
        </div>

        <button
          onClick={handleExportCsv}
          className="px-4 py-2 text-xs font-bold text-primary bg-primary/10 hover:bg-primary/20 rounded-xl transition-colors flex items-center gap-2 self-start sm:self-auto"
        >
          <Download className="w-4 h-4" />
          <span>Export Audit CSV</span>
        </button>
      </div>

      {/* Filter Toolbar */}
      <div className="bg-surface-container-lowest p-4 rounded-xl border border-outline-variant shadow-sm space-y-3">
        <div className="flex flex-col md:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-outline" />
            <input
              type="text"
              placeholder="Search audit trail by summary, entity ID, staff name, or IP..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-2 bg-surface-container-low border border-outline-variant rounded-lg text-xs text-on-surface focus:outline-none focus:border-primary"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-1.5">
              <span className="text-xs text-outline font-semibold">Staff:</span>
              <select
                value={selectedStaff}
                onChange={(e) => setSelectedStaff(e.target.value)}
                className="p-2 bg-surface-container-low border border-outline-variant rounded-lg text-xs text-on-surface focus:outline-none"
              >
                {staffList.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-center gap-1.5">
              <span className="text-xs text-outline font-semibold">Module:</span>
              <select
                value={selectedModule}
                onChange={(e) => setSelectedModule(e.target.value)}
                className="p-2 bg-surface-container-low border border-outline-variant rounded-lg text-xs text-on-surface focus:outline-none"
              >
                {modulesList.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-center gap-1.5">
              <span className="text-xs text-outline font-semibold">Action:</span>
              <select
                value={selectedAction}
                onChange={(e) => setSelectedAction(e.target.value)}
                className="p-2 bg-surface-container-low border border-outline-variant rounded-lg text-xs text-on-surface focus:outline-none"
              >
                {actionsList.map((a) => (
                  <option key={a} value={a}>
                    {a}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Audit Log Table */}
      <div className="bg-surface-container-lowest rounded-xl border border-outline-variant shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-on-surface">
            <thead className="bg-surface-container-low text-xs font-semibold text-on-surface-variant uppercase tracking-wider border-b border-outline-variant">
              <tr>
                <th className="px-4 py-3.5">Timestamp (IST)</th>
                <th className="px-4 py-3.5">Staff & Role</th>
                <th className="px-4 py-3.5">Action</th>
                <th className="px-4 py-3.5">Entity / ID</th>
                <th className="px-4 py-3.5">Action Summary</th>
                <th className="px-4 py-3.5">Client IP</th>
                <th className="px-4 py-3.5 text-right">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant text-xs">
              {filteredLogs.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-12 text-center text-on-surface-variant">
                    No matching audit entries found.
                  </td>
                </tr>
              ) : (
                filteredLogs.map((log) => (
                  <tr
                    key={log.id}
                    onClick={() => setSelectedLog(log)}
                    className="hover:bg-surface-container-low/60 transition-colors cursor-pointer"
                  >
                    <td className="px-4 py-3 font-mono text-outline whitespace-nowrap">
                      {new Date(log.timestamp).toLocaleString('en-IN', {
                        month: 'short',
                        day: '2-digit',
                        hour: '2-digit',
                        minute: '2-digit',
                        second: '2-digit',
                      })}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <div className="font-bold text-on-surface">{log.staffName}</div>
                      <div className="text-[11px] text-outline">{log.staffRole}</div>
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <span
                        className={`inline-flex items-center px-2 py-0.5 rounded-full font-bold uppercase tracking-wider text-[10px] border ${getActionBadge(
                          log.action
                        )}`}
                      >
                        {log.action}
                      </span>
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <span className="font-semibold text-on-surface">{log.entity}</span>
                      <span className="block font-mono text-[11px] text-primary">{log.entityId}</span>
                    </td>
                    <td className="px-4 py-3 text-on-surface font-medium max-w-md">
                      {log.summary}
                    </td>
                    <td className="px-4 py-3 font-mono text-outline whitespace-nowrap">
                      {log.ipAddress}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedLog(log);
                        }}
                        className="px-2.5 py-1 text-xs font-semibold text-primary hover:bg-primary/10 rounded-lg transition-colors flex items-center gap-1 ml-auto"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>Diff</span>
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Audit Detail Drawer (Before vs After Diff) */}
      {selectedLog && (
        <div className="fixed inset-0 z-50 flex justify-end bg-slate-900/50 backdrop-blur-xs animate-fade-in">
          <div
            className="w-full max-w-xl bg-surface-container-lowest h-full shadow-2xl flex flex-col border-l border-outline-variant overflow-y-auto animate-slide-left"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Drawer Header */}
            <div className="p-5 border-b border-outline-variant flex items-center justify-between sticky top-0 bg-surface-container-lowest z-10">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-primary/10 text-primary flex items-center justify-center font-bold">
                  <History className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-lg text-on-surface flex items-center gap-2">
                    {selectedLog.id}
                    <span
                      className={`text-[10px] px-2 py-0.5 rounded-full font-bold uppercase tracking-wider border ${getActionBadge(
                        selectedLog.action
                      )}`}
                    >
                      {selectedLog.action}
                    </span>
                  </h3>
                  <p className="text-xs text-outline">
                    {new Date(selectedLog.timestamp).toLocaleString('en-IN')}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setSelectedLog(null)}
                className="p-1.5 rounded-lg hover:bg-surface-container-high text-on-surface-variant"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Drawer Content */}
            <div className="p-5 space-y-6 flex-1 text-sm">
              {/* Event Metadata */}
              <div className="p-4 bg-surface-container-low rounded-xl border border-outline-variant space-y-2">
                <h4 className="text-xs font-bold uppercase tracking-wider text-outline mb-1">
                  Event Telemetry
                </h4>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div>
                    <span className="text-outline block">Operator Staff:</span>
                    <strong className="text-on-surface">{selectedLog.staffName}</strong> (
                    {selectedLog.staffRole})
                  </div>
                  <div>
                    <span className="text-outline block">Client IP Address:</span>
                    <strong className="font-mono text-on-surface">{selectedLog.ipAddress}</strong>
                  </div>
                  <div>
                    <span className="text-outline block">Module / Entity:</span>
                    <strong>
                      {selectedLog.module} / {selectedLog.entity}
                    </strong>
                  </div>
                  <div>
                    <span className="text-outline block">Entity Identifier:</span>
                    <strong className="font-mono text-primary">{selectedLog.entityId}</strong>
                  </div>
                </div>
              </div>

              {/* Summary Description */}
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-outline mb-1">
                  Action Summary
                </h4>
                <p className="p-3 bg-surface-container-low rounded-xl text-on-surface font-medium border border-outline-variant">
                  {selectedLog.summary}
                </p>
              </div>

              {/* Before vs After Diff View */}
              <div className="space-y-4">
                <h4 className="text-xs font-bold uppercase tracking-wider text-outline flex items-center gap-2">
                  <FileCode className="w-4 h-4 text-primary" />
                  <span>State Mutation JSON Payload Diff</span>
                </h4>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Before State */}
                  <div className="space-y-1">
                    <span className="text-xs font-bold text-rose-700 uppercase tracking-wide block">
                      Prior State (Before)
                    </span>
                    <pre className="p-3 bg-rose-50/50 border border-rose-200 rounded-xl text-xs font-mono text-rose-950 overflow-x-auto max-h-60">
                      {selectedLog.before
                        ? JSON.stringify(selectedLog.before, null, 2)
                        : '// Initial creation (null)'}
                    </pre>
                  </div>

                  {/* After State */}
                  <div className="space-y-1">
                    <span className="text-xs font-bold text-emerald-700 uppercase tracking-wide block">
                      Mutated State (After)
                    </span>
                    <pre className="p-3 bg-emerald-50/50 border border-emerald-200 rounded-xl text-xs font-mono text-emerald-950 overflow-x-auto max-h-60">
                      {selectedLog.after
                        ? JSON.stringify(selectedLog.after, null, 2)
                        : '// Entity deleted (null)'}
                    </pre>
                  </div>
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="p-4 border-t border-outline-variant bg-surface-container-low flex justify-end">
              <button
                onClick={() => setSelectedLog(null)}
                className="px-4 py-2 text-xs font-semibold text-on-surface-variant hover:bg-surface-container-high rounded-lg"
              >
                Close Inspector
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
