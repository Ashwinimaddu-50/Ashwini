import React, { useMemo, useState } from 'react';
import { Search, Download, FilterX } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { StatusBadge } from '../components/StatusBadge';
import { DataTablePagination } from '../components/DataTablePagination';
import { exportToCsv } from '../utils/csvExport';

const PAGE_SIZE = 10;

export const AuditLogsPage: React.FC = () => {
  const { auditLogs, showToast } = useApp();

  const [query, setQuery] = useState('');
  const [dateFilter, setDateFilter] = useState('');
  const [userFilter, setUserFilter] = useState('ALL');
  const [moduleFilter, setModuleFilter] = useState('ALL');
  const [currentPage, setCurrentPage] = useState(1);

  const uniqueUsers = useMemo(
    () => Array.from(new Set(auditLogs.map((l) => l.userName))),
    [auditLogs]
  );

  const uniqueModules = useMemo(
    () => Array.from(new Set(auditLogs.map((l) => l.module))),
    [auditLogs]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return auditLogs.filter((l) => {
      const qMatch =
        !q ||
        l.logId.toLowerCase().includes(q) ||
        l.action.toLowerCase().includes(q) ||
        l.userName.toLowerCase().includes(q) ||
        l.ipAddress.toLowerCase().includes(q);
      const dateMatch = !dateFilter || l.date === dateFilter;
      const userMatch = userFilter === 'ALL' || l.userName === userFilter;
      const modMatch = moduleFilter === 'ALL' || l.module === moduleFilter;
      return qMatch && dateMatch && userMatch && modMatch;
    });
  }, [auditLogs, query, dateFilter, userFilter, moduleFilter]);

  const paginated = useMemo(() => {
    const start = (currentPage - 1) * PAGE_SIZE;
    return filtered.slice(start, start + PAGE_SIZE);
  }, [filtered, currentPage]);

  const handleExport = () => {
    exportToCsv(
      `apaar_audit_logs_${new Date().toISOString().split('T')[0]}.csv`,
      ['Log ID', 'User Name', 'User Role', 'Action', 'Module', 'Date', 'Time', 'IP Address', 'Status'],
      filtered.map((l) => [
        l.logId,
        l.userName,
        l.userRole,
        l.action,
        l.module,
        l.date,
        l.time,
        l.ipAddress,
        l.activityStatus,
      ])
    );
    showToast(`Exported ${filtered.length} audit log entries.`, 'success');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#142B4A] tracking-tight">Audit Logs</h1>
          <p className="text-sm text-slate-500 mt-1">
            Chronological record of administrative actions, verifications, and security events.
          </p>
        </div>
        <button
          type="button"
          onClick={handleExport}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 text-xs font-semibold self-start sm:self-auto"
        >
          <Download className="w-4 h-4" />
          Export CSV
        </button>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl border border-slate-200 p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setCurrentPage(1);
            }}
            placeholder="Search action, log ID, IP..."
            className="w-full pl-9 pr-3 py-2 text-xs border border-slate-200 rounded-lg focus:border-[#2563EB] focus:outline-none"
          />
        </div>

        <input
          type="date"
          value={dateFilter}
          onChange={(e) => {
            setDateFilter(e.target.value);
            setCurrentPage(1);
          }}
          aria-label="Filter by date"
          className="px-3 py-2 text-xs border border-slate-200 rounded-lg bg-white text-slate-700"
        />

        <select
          value={userFilter}
          onChange={(e) => {
            setUserFilter(e.target.value);
            setCurrentPage(1);
          }}
          aria-label="Filter by user"
          className="px-3 py-2 text-xs border border-slate-200 rounded-lg bg-white text-slate-700"
        >
          <option value="ALL">All Users</option>
          {uniqueUsers.map((u) => (
            <option key={u} value={u}>
              {u}
            </option>
          ))}
        </select>

        <select
          value={moduleFilter}
          onChange={(e) => {
            setModuleFilter(e.target.value);
            setCurrentPage(1);
          }}
          aria-label="Filter by module"
          className="px-3 py-2 text-xs border border-slate-200 rounded-lg bg-white text-slate-700"
        >
          <option value="ALL">All Modules</option>
          {uniqueModules.map((m) => (
            <option key={m} value={m}>
              {m}
            </option>
          ))}
        </select>

        <button
          type="button"
          onClick={() => {
            setQuery('');
            setDateFilter('');
            setUserFilter('ALL');
            setModuleFilter('ALL');
            setCurrentPage(1);
          }}
          className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 text-xs font-medium text-slate-600 hover:bg-slate-50"
        >
          <FilterX className="w-3.5 h-3.5" />
          Clear Filters
        </button>
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-[0_1px_2px_rgba(15,23,42,0.04)] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-semibold text-slate-500">
                <th className="py-3 px-4">Log ID</th>
                <th className="py-3 px-4">User Name</th>
                <th className="py-3 px-4">User Role</th>
                <th className="py-3 px-4">Action</th>
                <th className="py-3 px-4">Module</th>
                <th className="py-3 px-4">Date</th>
                <th className="py-3 px-4">Time</th>
                <th className="py-3 px-4">IP Address (Mock)</th>
                <th className="py-3 px-4">Activity Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {paginated.map((l) => (
                <tr key={l.id} className="hover:bg-slate-50/70">
                  <td className="py-3 px-4 font-mono-tabular font-semibold text-[#142B4A] whitespace-nowrap">
                    {l.logId}
                  </td>
                  <td className="py-3 px-4 font-medium text-slate-900 whitespace-nowrap">
                    {l.userName}
                  </td>
                  <td className="py-3 px-4 text-slate-600 whitespace-nowrap">{l.userRole}</td>
                  <td className="py-3 px-4 text-slate-700 min-w-[240px]">{l.action}</td>
                  <td className="py-3 px-4 text-slate-600 whitespace-nowrap">{l.module}</td>
                  <td className="py-3 px-4 tabular-nums text-slate-500 whitespace-nowrap">
                    {l.date}
                  </td>
                  <td className="py-3 px-4 font-mono-tabular text-slate-500 whitespace-nowrap">
                    {l.time}
                  </td>
                  <td className="py-3 px-4 font-mono-tabular text-slate-500 whitespace-nowrap">
                    {l.ipAddress}
                  </td>
                  <td className="py-3 px-4">
                    <StatusBadge status={l.activityStatus} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <DataTablePagination
          currentPage={currentPage}
          totalItems={filtered.length}
          pageSize={PAGE_SIZE}
          onPageChange={setCurrentPage}
        />
      </div>
    </div>
  );
};
