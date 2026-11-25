'use client';

import React, { useState, useMemo } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  ArrowUpDown,
  Search,
  PackageOpen,
  AlertCircle,
  RefreshCw,
} from 'lucide-react';
import Button from './Button';

/**
 * Standard Admin DataTable (Design System v2)
 * Standards:
 * - At most 6 visible columns
 * - Min row height: 56px (min-h-[56px])
 * - Sticky header (sticky top-0 bg-surface-container-lowest z-10)
 * - Typography: table header 13px font-semibold sentence case; cells 14px; secondary 13px
 * - Zero text smaller than 13px anywhere
 * - Dedicated Loading skeleton, EmptyState, and Error Retry state
 * - Paging: 10 rows per page by default
 */
export default function DataTable({
  columns = [],
  data = [],
  searchPlaceholder = 'Search records...',
  searchKeys = [],
  initialSortKey = null,
  initialSortDir = 'asc',
  pageSizeOptions = [10, 20, 50],
  defaultPageSize = 10,
  filterNode = null,
  actionsNode = null,
  emptyTitle = 'No records found',
  emptyMessage = 'No matching records found in this view.',
  emptyActionLabel,
  onEmptyAction,
  isLoading = false,
  error = null,
  onRetry,
  className = '',
}) {
  const [searchTerm, setSearchTerm] = useState('');
  const [sortKey, setSortKey] = useState(initialSortKey);
  const [sortDir, setSortDir] = useState(initialSortDir);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(defaultPageSize);

  // Filter
  const filteredData = useMemo(() => {
    if (!searchTerm.trim()) return data;
    const lower = searchTerm.toLowerCase();

    return data.filter((item) => {
      if (searchKeys.length > 0) {
        return searchKeys.some((k) => {
          const val = item[k];
          return val !== undefined && val !== null && String(val).toLowerCase().includes(lower);
        });
      }
      return Object.values(item).some(
        (v) => v !== undefined && v !== null && String(v).toLowerCase().includes(lower)
      );
    });
  }, [data, searchTerm, searchKeys]);

  // Sort
  const sortedData = useMemo(() => {
    if (!sortKey) return filteredData;
    return [...filteredData].sort((a, b) => {
      let aVal = a[sortKey];
      let bVal = b[sortKey];

      if (aVal === undefined || aVal === null) aVal = '';
      if (bVal === undefined || bVal === null) bVal = '';

      if (typeof aVal === 'number' && typeof bVal === 'number') {
        return sortDir === 'asc' ? aVal - bVal : bVal - aVal;
      }

      const strA = String(aVal).toLowerCase();
      const strB = String(bVal).toLowerCase();
      if (strA < strB) return sortDir === 'asc' ? -1 : 1;
      if (strA > strB) return sortDir === 'asc' ? 1 : -1;
      return 0;
    });
  }, [filteredData, sortKey, sortDir]);

  // Pagination
  const totalItems = sortedData.length;
  const totalPages = Math.ceil(totalItems / pageSize) || 1;
  const safeCurrentPage = Math.min(currentPage, totalPages);

  const paginatedData = useMemo(() => {
    const start = (safeCurrentPage - 1) * pageSize;
    return sortedData.slice(start, start + pageSize);
  }, [sortedData, safeCurrentPage, pageSize]);

  const handleSort = (key) => {
    if (sortKey === key) {
      setSortDir((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortKey(key);
      setSortDir('asc');
    }
  };

  return (
    <div className={`bg-white rounded-xl border border-outline/20 shadow-xs overflow-hidden ${className}`}>
      {/* Controls / Filter Toolbar */}
      <div className="p-4 border-b border-outline/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-surface-container-lowest">
        <div className="flex items-center gap-2 flex-1 max-w-sm">
          <div className="relative w-full">
            <Search className="w-4 h-4 text-on-surface-variant/70 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              placeholder={searchPlaceholder}
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                setCurrentPage(1);
              }}
              className="w-full pl-9 pr-3 h-10 bg-surface-container-low border border-outline/20 rounded-lg text-[14px] text-on-surface placeholder:text-on-surface-variant/60 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
            />
          </div>
        </div>

        <div className="flex items-center gap-2.5 flex-wrap">
          {filterNode}
          {actionsNode}
        </div>
      </div>

      {/* Table Container with Horizontal Scroll Isolation */}
      <div className="overflow-x-auto relative min-h-[300px]">
        <table className="w-full text-left text-[14px] text-on-surface border-collapse">
          <thead className="sticky top-0 z-10 bg-surface-container-lowest shadow-[0_1px_0_0_#e5e2e1]">
            <tr className="border-b border-outline/15 text-on-surface-variant font-semibold text-[13px]">
              {columns.map((col) => (
                <th
                  key={col.key || col.header}
                  onClick={() => col.sortable !== false && col.key && handleSort(col.key)}
                  className={`px-4 py-3.5 select-none ${
                    col.sortable !== false && col.key ? 'cursor-pointer hover:bg-surface-container/60' : ''
                  } ${col.className || ''}`}
                >
                  <div className="flex items-center gap-1.5">
                    <span>{col.header}</span>
                    {col.sortable !== false && col.key && (
                      <ArrowUpDown className="w-3.5 h-3.5 text-on-surface-variant/60 shrink-0" />
                    )}
                  </div>
                </th>
              ))}
            </tr>
          </thead>

          <tbody className="divide-y divide-outline/10 bg-white">
            {isLoading ? (
              // Loading Skeleton
              Array.from({ length: 5 }).map((_, rIdx) => (
                <tr key={`skel-${rIdx}`} className="min-h-[56px] animate-pulse">
                  {columns.map((col, cIdx) => (
                    <td key={`skel-c-${cIdx}`} className="px-4 py-4 min-h-[56px]">
                      <div className="h-4 bg-surface-container rounded w-3/4" />
                    </td>
                  ))}
                </tr>
              ))
            ) : error ? (
              // Error State
              <tr>
                <td colSpan={columns.length} className="px-4 py-16 text-center">
                  <div className="flex flex-col items-center justify-center max-w-sm mx-auto space-y-3">
                    <div className="w-12 h-12 rounded-xl bg-red-50 text-red-600 flex items-center justify-center">
                      <AlertCircle className="w-6 h-6" />
                    </div>
                    <p className="text-[16px] font-semibold text-on-surface">Failed to load data</p>
                    <p className="text-[14px] text-on-surface-variant">{error}</p>
                    {onRetry && (
                      <Button variant="secondary" size="default" onClick={onRetry} icon={RefreshCw}>
                        Try again
                      </Button>
                    )}
                  </div>
                </td>
              </tr>
            ) : paginatedData.length === 0 ? (
              // Empty State
              <tr>
                <td colSpan={columns.length} className="px-4 py-16 text-center">
                  <div className="flex flex-col items-center justify-center max-w-sm mx-auto space-y-3">
                    <div className="w-12 h-12 rounded-xl bg-surface-container flex items-center justify-center text-on-surface-variant/70">
                      <PackageOpen className="w-6 h-6" />
                    </div>
                    <p className="text-[16px] font-semibold text-on-surface">{emptyTitle}</p>
                    <p className="text-[14px] text-on-surface-variant">{emptyMessage}</p>
                    {emptyActionLabel && onEmptyAction && (
                      <Button variant="primary" size="default" onClick={onEmptyAction}>
                        {emptyActionLabel}
                      </Button>
                    )}
                  </div>
                </td>
              </tr>
            ) : (
              // Rows with min-h-[56px]
              paginatedData.map((row, idx) => (
                <tr
                  key={row.id || idx}
                  className="hover:bg-surface-container-lowest/80 transition-colors min-h-[56px] group"
                >
                  {columns.map((col) => (
                    <td
                      key={col.key || col.header}
                      className={`px-4 py-3.5 align-middle min-h-[56px] text-[14px] ${col.cellClassName || ''}`}
                    >
                      {col.render ? col.render(row, idx) : row[col.key]}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination Footer */}
      <div className="p-4 bg-surface-container-lowest border-t border-outline/10 flex flex-col sm:flex-row items-center justify-between gap-3 text-[13px] text-on-surface-variant">
        <div className="flex items-center gap-2">
          <span>Show</span>
          <select
            value={pageSize}
            onChange={(e) => {
              setPageSize(Number(e.target.value));
              setCurrentPage(1);
            }}
            className="px-2.5 py-1 bg-white border border-outline/20 rounded-md text-[13px] text-on-surface focus:outline-none focus:ring-1 focus:ring-primary cursor-pointer"
          >
            {pageSizeOptions.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>
          <span>per page (Showing {totalItems === 0 ? 0 : (safeCurrentPage - 1) * pageSize + 1} to {Math.min(safeCurrentPage * pageSize, totalItems)} of {totalItems})</span>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
            disabled={safeCurrentPage <= 1}
            className="h-8 px-2.5 rounded-md border border-outline/20 bg-white hover:bg-surface-container disabled:opacity-40 disabled:cursor-not-allowed transition-colors text-[13px] inline-flex items-center gap-1"
          >
            <ChevronLeft className="w-4 h-4" />
            <span>Previous</span>
          </button>

          <span className="px-3 py-1 font-medium text-on-surface">
            Page {safeCurrentPage} of {totalPages}
          </span>

          <button
            type="button"
            onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
            disabled={safeCurrentPage >= totalPages}
            className="h-8 px-2.5 rounded-md border border-outline/20 bg-white hover:bg-surface-container disabled:opacity-40 disabled:cursor-not-allowed transition-colors text-[13px] inline-flex items-center gap-1"
          >
            <span>Next</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
