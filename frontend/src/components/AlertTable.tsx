import React, { useState, useMemo } from 'react';
import {
  useReactTable,
  getCoreRowModel,
  getSortedRowModel,
  getPaginationRowModel,
  SortingState,
  flexRender,
  createColumnHelper
} from '@tanstack/react-table';
import { useAlerts } from '../contexts/AlertsContext';
import { Alert, Severity, AlertStatus } from '../lib/types';
import { CheckCircle2, AlertTriangle, Eye, ArrowUpDown, ChevronLeft, ChevronRight, Search, Filter, Download } from 'lucide-react';

interface AlertTableProps {
  onOpenAlert: (alert: Alert) => void;
}

const severityOrder: Record<Severity, number> = {
  low: 0,
  medium: 1,
  high: 2,
  critical: 3
};

const statusOrder: Record<AlertStatus, number> = {
  open: 0,
  acknowledged: 1,
  resolved: 2
};

export const AlertTable: React.FC<AlertTableProps> = ({ onOpenAlert }) => {
  const { alerts, acknowledgeAlert } = useAlerts();

  // States for Sorting, Pagination, and Filters
  const [sorting, setSorting] = useState<SortingState>([
    { id: 'alertTriggeredAt', desc: true }
  ]);
  const [pagination, setPagination] = useState({ pageIndex: 0, pageSize: 10 }); // default to 10 rows
  const [statusFilter, setStatusFilter] = useState<'all' | AlertStatus>('all');
  const [severityFilter, setSeverityFilter] = useState<'all' | Severity>('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Apply Search and Filters to Alerts Data
  const filteredAlerts = useMemo(() => {
    return alerts.filter((alert) => {
      // Status filter check
      if (statusFilter !== 'all' && alert.status !== statusFilter) {
        return false;
      }
      // Severity filter check
      if (severityFilter !== 'all' && alert.severity !== severityFilter) {
        return false;
      }
      // Search text query check (matches rule name or source name case-insensitively)
      if (searchQuery.trim() !== '') {
        const query = searchQuery.toLowerCase();
        const nameMatch = alert.ruleName.toLowerCase().includes(query);
        const sourceMatch = alert.source?.toLowerCase().includes(query) || false;
        if (!nameMatch && !sourceMatch) {
          return false;
        }
      }
      return true;
    });
  }, [alerts, statusFilter, severityFilter, searchQuery]);

  const columnHelper = createColumnHelper<Alert>();

  const columns = useMemo(
    () => [
      // Status
      columnHelper.accessor('status', {
        header: ({ column }) => (
          <button
            onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
            className="flex items-center gap-1 hover:text-slate-700 dark:hover:text-slate-200 transition-colors"
          >
            Status
            <ArrowUpDown className="w-3 h-3" />
          </button>
        ),
        sortingFn: (rowA, rowB, columnId) => {
          const a = statusOrder[rowA.getValue(columnId) as AlertStatus];
          const b = statusOrder[rowB.getValue(columnId) as AlertStatus];
          return a - b;
        },
        cell: (info) => {
          const status = info.getValue();
          switch (status) {
            case 'open':
              return (
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-rose-500/10 text-rose-500 dark:text-rose-400 border border-rose-500/20">
                  <span className="w-1.5 h-1.5 rounded-full bg-rose-500 animate-pulse"></span>
                  Open
                </span>
              );
            case 'acknowledged':
              return (
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20">
                  <span className="w-1.5 h-1.5 rounded-full bg-amber-500"></span>
                  Acked
                </span>
              );
            case 'resolved':
              return (
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  Resolved
                </span>
              );
          }
        }
      }),
      // Severity
      columnHelper.accessor('severity', {
        header: ({ column }) => (
          <button
            onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
            className="flex items-center gap-1 hover:text-slate-700 dark:hover:text-slate-200 transition-colors"
          >
            Severity
            <ArrowUpDown className="w-3 h-3" />
          </button>
        ),
        sortingFn: (rowA, rowB, columnId) => {
          const a = severityOrder[rowA.getValue(columnId) as Severity];
          const b = severityOrder[rowB.getValue(columnId) as Severity];
          return a - b;
        },
        cell: (info) => {
          const severity = info.getValue();
          switch (severity) {
            case 'critical':
              return (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-rose-500/15 text-rose-500 border border-rose-500/20 tracking-wider">
                  Critical
                </span>
              );
            case 'high':
              return (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-orange-500/15 text-orange-500 dark:text-orange-400 border border-orange-500/20 tracking-wider">
                  High
                </span>
              );
            case 'medium':
              return (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-sky-500/15 text-sky-500 dark:text-sky-400 border border-sky-500/20 tracking-wider">
                  Medium
                </span>
              );
            case 'low':
            default:
              return (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-slate-200 dark:bg-slate-800 text-slate-550 dark:text-slate-400 border border-slate-300 dark:border-slate-700 tracking-wider">
                  Low
                </span>
              );
          }
        }
      }),
      // Rule Name as Alert Title
      columnHelper.accessor('ruleName', {
        header: 'Alert Title',
        cell: (info) => <span className="font-semibold text-slate-800 dark:text-slate-200">{info.getValue()}</span>
      }),
      // Source as Affected Component
      columnHelper.accessor('source', {
        header: 'Affected Component',
        cell: (info) => {
          const val = info.getValue();
          return (
            <span className="text-xs text-slate-600 dark:text-slate-300 font-semibold">
              {val ? `${val} Node` : 'All Nodes'}
            </span>
          );
        }
      }),
      // Triggered At (Latest)
      columnHelper.accessor('alertTriggeredAt', {
        id: 'alertTriggeredAt',
        header: ({ column }) => (
          <button
            onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
            className="flex items-center gap-1 hover:text-slate-700 dark:hover:text-slate-200 transition-colors"
          >
            Time Detected
            <ArrowUpDown className="w-3 h-3" />
          </button>
        ),
        cell: (info) => (
          <span className="text-xs text-slate-500 dark:text-slate-400 font-mono">
            {new Date(info.getValue()).toLocaleTimeString()}
          </span>
        )
      }),
      // Actions
      columnHelper.display({
        id: 'actions',
        header: () => <span className="text-right block pr-4">Actions</span>,
        cell: (info) => {
          const alert = info.row.original;
          return (
            <div className="flex items-center justify-end gap-2 pr-2">
              {alert.status === 'open' && (
                <button
                  onClick={() => acknowledgeAlert(alert.id)}
                  className="px-2.5 py-1 bg-amber-600/10 hover:bg-amber-600/20 active:bg-amber-600/30 text-amber-600 dark:text-amber-400 text-[11px] font-bold rounded-lg border border-amber-600/30 hover:border-amber-600 transition-all"
                >
                  Ack
                </button>
              )}
              <button
                onClick={() => onOpenAlert(alert)}
                className="p-1.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 active:bg-slate-200 dark:active:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-600 dark:text-slate-300 transition-all"
                title="View Details"
              >
                <Eye className="w-3.5 h-3.5" />
              </button>
            </div>
          );
        }
      })
    ],
    [onOpenAlert, acknowledgeAlert]
  );

  const table = useReactTable({
    data: filteredAlerts,
    columns,
    state: {
      sorting,
      pagination
    },
    onSortingChange: setSorting,
    onPaginationChange: setPagination,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getPaginationRowModel: getPaginationRowModel()
  });

  const exportToCsv = () => {
    const formatDuration = (startStr: string, endStr?: string): string => {
      if (!endStr) return 'N/A';
      const start = new Date(startStr).getTime();
      const end = new Date(endStr).getTime();
      const diffMs = end - start;
      if (diffMs <= 0) return '0s';

      const diffSec = Math.floor(diffMs / 1000);
      if (diffSec < 60) return `${diffSec}s`;

      const diffMin = Math.floor(diffSec / 60);
      const remSec = diffSec % 60;
      if (diffMin < 60) return `${diffMin}m ${remSec}s`;

      const diffHrs = Math.floor(diffMin / 60);
      const remMin = diffMin % 60;
      return `${diffHrs}h ${remMin}m`;
    };

    const headers = [
      'Alert ID',
      'Alert Title',
      'Severity',
      'Status',
      'Affected Component',
      'Metric Name',
      'Trigger Value',
      'Threshold Condition',
      'Resolution Note',
      'Time Detected',
      'Acknowledged At',
      'Resolved At',
      'Time Elapsed Till Ack',
      'Time Elapsed Till Resolution'
    ];

    const rows = filteredAlerts.map(alert => [
      alert.id,
      alert.ruleName,
      alert.severity,
      alert.status,
      alert.source ? `${alert.source} Node` : 'All System Nodes',
      alert.metric,
      alert.actualValue.toString(),
      alert.thresholdCondition,
      alert.resolutionNote || '',
      new Date(alert.alertTriggeredAt).toLocaleString(),
      alert.acknowledgedAt ? new Date(alert.acknowledgedAt).toLocaleString() : '',
      alert.resolvedAt ? new Date(alert.resolvedAt).toLocaleString() : '',
      formatDuration(alert.alertTriggeredAt, alert.acknowledgedAt),
      formatDuration(alert.alertTriggeredAt, alert.resolvedAt)
    ]);

    const csvContent = [
      headers.join(','),
      ...rows.map(row =>
        row.map(val => {
          const escaped = val.replace(/"/g, '""');
          return `"${escaped}"`;
        }).join(',')
      )
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `alert_management_monitor_alerts_export_${Date.now()}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-4">
      {/* Filters & Search Toolbar */}
      <div className="glass-panel p-4 rounded-2xl flex flex-col md:flex-row md:items-center justify-between gap-4 border border-slate-200 dark:border-slate-800">

        {/* Search */}
        <div className="relative flex-grow max-w-md">
          <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400 dark:text-slate-500">
            <Search className="w-4 h-4" />
          </span>
          <input
            id="alert-search-input"
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search alerts by rule or affected node..."
            className="w-full h-10 pl-9 pr-4 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-800 rounded-xl text-sm font-medium text-slate-800 dark:text-slate-200 placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-colors"
          />
        </div>

        {/* Dropdown filters & Export */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2">
            <Filter className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500" />
            <label htmlFor="alert-status-filter" className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Status:</label>
            <select
              id="alert-status-filter"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as any)}
              className="h-9 px-2 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-800 rounded-xl text-xs font-medium text-slate-700 dark:text-slate-200 focus:outline-none focus:border-indigo-500 transition-colors"
            >
              <option value="all">All States</option>
              <option value="open">Open Alerts</option>
              <option value="acknowledged">Acknowledged</option>
              <option value="resolved">Resolved</option>
            </select>
          </div>

          <div className="flex items-center gap-2">
            <label htmlFor="alert-severity-filter" className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Severity:</label>
            <select
              id="alert-severity-filter"
              value={severityFilter}
              onChange={(e) => setSeverityFilter(e.target.value as any)}
              className="h-9 px-2 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-800 rounded-xl text-xs font-medium text-slate-700 dark:text-slate-200 focus:outline-none focus:border-indigo-500 transition-colors"
            >
              <option value="all">All Severities</option>
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
              <option value="critical">Critical</option>
            </select>
          </div>

          <button
            id="alert-export-csv-btn"
            type="button"
            onClick={exportToCsv}
            disabled={filteredAlerts.length === 0}
            className="h-9 px-3.5 flex items-center justify-center gap-1.5 bg-slate-900 dark:bg-slate-800 hover:bg-slate-800 dark:hover:bg-slate-700 disabled:opacity-40 disabled:pointer-events-none text-slate-300 hover:text-white text-xs font-semibold rounded-xl border border-slate-700 dark:border-slate-600 transition-all"
            title="Export alerts table data to CSV (Excel compatible)"
          >
            <Download className="w-3.5 h-3.5" />
            Export CSV
          </button>
        </div>
      </div>

      {/* Alert table container */}
      <div className="glass-panel rounded-2xl overflow-hidden flex flex-col border border-slate-200 dark:border-slate-800">
        <div className="overflow-x-auto flex-grow min-h-[300px]">
          {filteredAlerts.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full min-h-[350px] text-slate-500 gap-2">
              <AlertTriangle className="w-8 h-8 text-slate-400 dark:text-slate-600 animate-pulse" />
              <span className="font-semibold text-slate-600 dark:text-slate-400 text-sm">No matching alerts found</span>
              <span className="text-xs text-slate-400 dark:text-slate-500 max-w-xs text-center leading-normal">
                Try refining your status or severity filter tags, or clear your search term.
              </span>
            </div>
          ) : (
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                {table.getHeaderGroups().map((headerGroup) => (
                  <tr key={headerGroup.id} className="bg-slate-100 dark:bg-slate-900/60 border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
                    {headerGroup.headers.map((header) => (
                      <th key={header.id} className="p-3.5 font-semibold first:pl-5">
                        {header.isPlaceholder
                          ? null
                          : flexRender(header.column.columnDef.header, header.getContext())}
                      </th>
                    ))}
                  </tr>
                ))}
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800/60 bg-white/25 dark:bg-slate-950/20">
                {table.getRowModel().rows.map((row) => (
                  <tr
                    key={row.id}
                    className="hover:bg-slate-100 dark:hover:bg-slate-900/40 transition-colors border-b border-slate-200/50 dark:border-slate-800"
                  >
                    {row.getVisibleCells().map((cell) => (
                      <th key={cell.id} className="p-3.5 font-normal text-slate-700 dark:text-slate-300 first:pl-5">
                        {flexRender(cell.column.columnDef.cell, cell.getContext())}
                      </th>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        {/* Pagination Footer */}
        {filteredAlerts.length > 0 && (
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 px-5 py-3.5 bg-slate-50 dark:bg-slate-900/50 border-t border-slate-200 dark:border-slate-800/85 text-xs font-semibold text-slate-650 dark:text-slate-400">

            {/* Range and size selector */}
            <div className="flex flex-wrap items-center gap-4">
              <div className="flex items-center gap-1.5">
                <label htmlFor="alert-page-size-select" className="text-slate-400 dark:text-slate-500 font-normal">Show</label>
                <select
                  id="alert-page-size-select"
                  value={table.getState().pagination.pageSize}
                  onChange={(e) => {
                    table.setPageSize(Number(e.target.value));
                  }}
                  className="h-7 px-2 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-800 rounded-lg text-slate-700 dark:text-slate-200 focus:outline-none focus:border-indigo-500"
                >
                  {[5, 10, 20, 50, 100].map((size) => (
                    <option key={size} value={size}>
                      {size} alerts
                    </option>
                  ))}
                </select>
              </div>

              <div className="h-4 w-px bg-slate-300 dark:bg-slate-800 hidden sm:block" />

              <div>
                <span>Page </span>
                <span className="text-slate-700 dark:text-slate-200">
                  {table.getState().pagination.pageIndex + 1} of {table.getPageCount()}
                </span>
                <span className="text-slate-400 dark:text-slate-500 font-normal">
                  {' '}({filteredAlerts.length} filtered, {alerts.length} total)
                </span>
              </div>
            </div>

            {/* Next / Prev Chevrons */}
            <div className="flex items-center gap-2">
              <button
                onClick={() => table.previousPage()}
                disabled={!table.getCanPreviousPage()}
                className="p-1 rounded-lg bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 disabled:opacity-40 disabled:pointer-events-none hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-200 transition-colors"
              >
                <ChevronLeft className="w-4.5 h-4.5" />
              </button>
              <button
                onClick={() => table.nextPage()}
                disabled={!table.getCanNextPage()}
                className="p-1 rounded-lg bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 disabled:opacity-40 disabled:pointer-events-none hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-200 transition-colors"
              >
                <ChevronRight className="w-4.5 h-4.5" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
