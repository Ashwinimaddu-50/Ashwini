import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  Search,
  ShieldCheck,
  X,
  CheckCircle2,
  XCircle,
  Clock,
  Info,
  Eye,
  RefreshCw,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { ApaarSimulationResult, verifyApaarRecord } from '../services/apaarVerificationService';
import { StatusBadge } from '../components/StatusBadge';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { VerificationStatus } from '../types';

export const ApaarVerificationPage: React.FC = () => {
  const {
    students,
    verificationHistory,
    verificationRequests,
    verifyStudentStatus,
    addVerificationHistory,
    currentUser,
  } = useApp();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const [apaarQuery, setApaarQuery] = useState(searchParams.get('apaar') || '');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<ApaarSimulationResult | null>(null);
  const [historyFilter, setHistoryFilter] = useState<'ALL' | VerificationStatus>('ALL');
  const [pendingAction, setPendingAction] = useState<{
    studentId: string;
    studentName: string;
    targetStatus: VerificationStatus;
  } | null>(null);

  const runVerification = async (queryText: string) => {
    if (!queryText.trim()) return;
    setLoading(true);
    const simResult = await verifyApaarRecord(queryText, students);
    setResult(simResult);
    setLoading(false);

    if (simResult.found && simResult.student) {
      addVerificationHistory({
        referenceId: simResult.verificationRef,
        studentId: simResult.student.studentId,
        studentName: simResult.student.fullName,
        maskedApaarId: simResult.student.maskedApaarId,
        institutionName: simResult.student.institutionName,
        checkedAt: new Date().toISOString().replace('T', ' ').slice(0, 16),
        checkedBy: currentUser?.name || 'Administrator',
        outcome: simResult.student.verificationStatus,
        notes: 'Simulated verification lookup executed from Verification Center.',
      });
    }
  };

  useEffect(() => {
    const initial = searchParams.get('apaar');
    if (initial) {
      setApaarQuery(initial);
      void runVerification(initial);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void runVerification(apaarQuery);
  };

  const handleClear = () => {
    setApaarQuery('');
    setResult(null);
  };

  const stats = useMemo(() => {
    const verified = students.filter((s) => s.verificationStatus === 'VERIFIED').length;
    const pending = students.filter((s) => s.verificationStatus === 'PENDING').length;
    const rejected = students.filter((s) => s.verificationStatus === 'REJECTED').length;
    return {
      total: students.length,
      verified,
      pending,
      rejected,
      rate: students.length ? Math.round((verified / students.length) * 100) : 0,
    };
  }, [students]);

  const filteredHistory = useMemo(() => {
    if (historyFilter === 'ALL') return verificationHistory;
    return verificationHistory.filter((h) => h.outcome === historyFilter);
  }, [verificationHistory, historyFilter]);

  const filteredRequests = useMemo(() => {
    if (historyFilter === 'ALL') return verificationRequests.slice(0, 6);
    return verificationRequests.filter((r) => r.status === historyFilter).slice(0, 6);
  }, [verificationRequests, historyFilter]);

  const handleConfirmStatusUpdate = () => {
    if (!pendingAction) return;
    verifyStudentStatus(
      pendingAction.studentId,
      pendingAction.targetStatus,
      `Status updated via APAAR ID Verification Center to ${pendingAction.targetStatus}.`
    );
    // Refresh the active result card cleanly
    setResult((prev) =>
      prev && prev.student
        ? {
            ...prev,
            status: pendingAction.targetStatus,
            student: {
              ...prev.student,
              verificationStatus: pendingAction.targetStatus,
              verificationDate: new Date().toISOString().split('T')[0],
            },
          }
        : prev
    );
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-[#142B4A] tracking-tight">
          APAAR ID Verification Center
        </h1>
        <p className="text-sm text-slate-500 mt-1">
          Verify student identity and manage academic identity records.
        </p>
      </div>

      {/* Prototype / Simulation Disclaimer */}
      <div className="flex items-start gap-3 p-4 rounded-xl bg-blue-50/70 border border-blue-200 text-xs text-[#142B4A] leading-relaxed">
        <Info className="w-4 h-4 text-[#2563EB] shrink-0 mt-0.5" />
        <div>
          <strong>Simulated Verification Environment:</strong> This prototype runs verification
          workflows against local mock student records via a modular adapter service (
          <code className="font-mono-tabular">apaarVerificationService.ts</code>). It is not
          connected to the official APAAR registry or government verification APIs.
        </div>
      </div>

      {/* Large Verification Search Card */}
      <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-semibold text-[#142B4A]">
                Simulated APAAR Identifier Lookup
              </h2>
              <p className="text-xs text-slate-500">
                Enter a 12-digit test APAAR ID, masked ID (e.g. XXXX-XXXX-8392), or Student ID
              </p>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <ShieldCheck className="w-5 h-5 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={apaarQuery}
                onChange={(e) => setApaarQuery(e.target.value)}
                placeholder="Enter APAAR ID (e.g., 4829-1104-8392 or XXXX-XXXX-5520)"
                className="w-full pl-11 pr-4 py-3 text-sm font-mono-tabular bg-slate-50 border border-slate-300 rounded-xl focus:bg-white focus:border-[#2563EB] focus:outline-none"
              />
            </div>
            <button
              type="submit"
              disabled={loading || !apaarQuery.trim()}
              className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-[#2563EB] hover:bg-blue-700 disabled:opacity-50 text-white text-sm font-semibold transition-colors whitespace-nowrap"
            >
              {loading ? (
                <RefreshCw className="w-4 h-4 animate-spin" />
              ) : (
                <Search className="w-4 h-4" />
              )}
              {loading ? 'Verifying...' : 'Search & Verify'}
            </button>
            <button
              type="button"
              onClick={handleClear}
              className="inline-flex items-center justify-center gap-1.5 px-4 py-3 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-sm font-semibold transition-colors whitespace-nowrap"
            >
              <X className="w-4 h-4" />
              Clear
            </button>
          </div>

          {/* Sample Test IDs for quick evaluation */}
          <div className="flex flex-wrap items-center gap-2 pt-1 text-xs">
            <span className="text-slate-500 font-medium">Sample Test IDs:</span>
            {[
              { label: '4829-1104-8392 (Verified)', val: '4829-1104-8392' },
              { label: '7342-8891-5520 (Pending)', val: '7342-8891-5520' },
              { label: '3381-9402-7741 (Rejected)', val: '3381-9402-7741' },
            ].map((sample) => (
              <button
                key={sample.val}
                type="button"
                onClick={() => {
                  setApaarQuery(sample.val);
                  void runVerification(sample.val);
                }}
                className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-blue-50 text-slate-700 hover:text-[#2563EB] font-mono-tabular transition-colors"
              >
                {sample.label}
              </button>
            ))}
          </div>
        </form>
      </div>

      {/* Verification Result Card */}
      {result && (
        <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
          {!result.found || !result.student ? (
            <div className="p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-start gap-3">
                <div className="p-2.5 rounded-xl bg-red-50 text-[#DC2626]">
                  <XCircle className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-base font-semibold text-[#142B4A]">
                    No Matching Record Found
                  </h3>
                  <p className="text-xs text-slate-500 mt-1">
                    No student in the local prototype registry matches "{apaarQuery}". Reference:{' '}
                    <span className="font-mono-tabular">{result.verificationRef}</span>
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={handleClear}
                className="px-4 py-2 rounded-lg border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                Try Another ID
              </button>
            </div>
          ) : (
            <div>
              {/* Result Top Banner */}
              <div
                className={`px-6 py-4 border-b flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                  result.status === 'VERIFIED'
                    ? 'bg-emerald-50/70 border-emerald-200'
                    : result.status === 'PENDING'
                    ? 'bg-amber-50/70 border-amber-200'
                    : 'bg-red-50/70 border-red-200'
                }`}
              >
                <div className="flex items-center gap-3">
                  {result.status === 'VERIFIED' ? (
                    <CheckCircle2 className="w-6 h-6 text-[#16A34A] shrink-0" />
                  ) : result.status === 'PENDING' ? (
                    <Clock className="w-6 h-6 text-[#F59E0B] shrink-0" />
                  ) : (
                    <XCircle className="w-6 h-6 text-[#DC2626] shrink-0" />
                  )}
                  <div>
                    <div className="text-xs font-semibold text-slate-500">
                      Simulated Verification Result
                    </div>
                    <div className="text-lg font-bold text-[#142B4A]">
                      {result.student.fullName}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <StatusBadge status={result.status} />
                  <button
                    type="button"
                    onClick={() => navigate(`/students/${result.student!.id}`)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-slate-200 text-xs font-semibold text-[#142B4A] hover:bg-slate-50"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    Full Profile
                  </button>
                </div>
              </div>

              {/* Result Details Grid */}
              <div className="p-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 text-xs">
                <div>
                  <div className="text-slate-400">Student Name</div>
                  <div className="font-semibold text-sm text-slate-900 mt-1">
                    {result.student.fullName}
                  </div>
                </div>
                <div>
                  <div className="text-slate-400">Masked APAAR ID</div>
                  <div className="font-mono-tabular font-semibold text-sm text-[#142B4A] mt-1">
                    {result.student.maskedApaarId}
                  </div>
                </div>
                <div>
                  <div className="text-slate-400">Student ID</div>
                  <div className="font-mono-tabular font-semibold text-sm text-slate-900 mt-1">
                    {result.student.studentId}
                  </div>
                </div>
                <div>
                  <div className="text-slate-400">Enrollment Number</div>
                  <div className="font-mono-tabular font-semibold text-sm text-slate-900 mt-1">
                    {result.student.enrollmentNumber}
                  </div>
                </div>
                <div className="sm:col-span-2">
                  <div className="text-slate-400">Institution Name</div>
                  <div className="font-semibold text-sm text-slate-900 mt-1">
                    {result.student.institutionName}
                  </div>
                </div>
                <div>
                  <div className="text-slate-400">Course</div>
                  <div className="font-semibold text-sm text-slate-900 mt-1">
                    {result.student.course}
                  </div>
                </div>
                <div>
                  <div className="text-slate-400">Verification Date</div>
                  <div className="font-semibold text-sm text-slate-900 tabular-nums mt-1">
                    {result.verificationDate}
                  </div>
                </div>
                <div className="sm:col-span-2">
                  <div className="text-slate-400">Verification Reference</div>
                  <div className="font-mono-tabular font-semibold text-sm text-[#2563EB] mt-1">
                    {result.verificationRef}
                  </div>
                </div>
                <div className="sm:col-span-2 flex items-end justify-start lg:justify-end gap-2">
                  {result.status !== 'VERIFIED' && (
                    <button
                      type="button"
                      onClick={() =>
                        setPendingAction({
                          studentId: result.student!.studentId,
                          studentName: result.student!.fullName,
                          targetStatus: 'VERIFIED',
                        })
                      }
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#16A34A] hover:bg-emerald-700 text-white text-xs font-semibold transition-colors"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Approve Verification
                    </button>
                  )}
                  {result.status !== 'REJECTED' && (
                    <button
                      type="button"
                      onClick={() =>
                        setPendingAction({
                          studentId: result.student!.studentId,
                          studentName: result.student!.fullName,
                          targetStatus: 'REJECTED',
                        })
                      }
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-white border border-red-200 text-[#DC2626] hover:bg-red-50 text-xs font-semibold transition-colors"
                    >
                      <XCircle className="w-3.5 h-3.5" />
                      Reject Record
                    </button>
                  )}
                </div>
              </div>

              {/* 3-Stage Verification Breakdown */}
              <div className="px-6 pb-6 pt-2 border-t border-slate-100">
                <div className="text-xs font-semibold text-[#142B4A] mb-3">
                  Simulated Workflow Checks
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  {result.checks.map((chk) => (
                    <div
                      key={chk.label}
                      className="p-3 rounded-lg bg-slate-50 border border-slate-200 text-xs"
                    >
                      <div className="flex items-center gap-2 font-semibold text-slate-900">
                        {chk.passed ? (
                          <CheckCircle2 className="w-4 h-4 text-[#16A34A] shrink-0" />
                        ) : (
                          <Clock className="w-4 h-4 text-[#F59E0B] shrink-0" />
                        )}
                        <span>{chk.label}</span>
                      </div>
                      <p className="text-slate-500 mt-1 leading-relaxed">{chk.detail}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Verification Statistics Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl border border-slate-200 p-4">
          <div className="text-xs text-slate-500">Total Registry Sample</div>
          <div className="text-2xl font-bold text-[#142B4A] tabular-nums mt-1">{stats.total}</div>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-4">
          <div className="text-xs text-slate-500">Verified Records</div>
          <div className="text-2xl font-bold text-[#16A34A] tabular-nums mt-1">
            {stats.verified}{' '}
            <span className="text-xs font-medium text-slate-400">({stats.rate}%)</span>
          </div>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-4">
          <div className="text-xs text-slate-500">Pending Review</div>
          <div className="text-2xl font-bold text-[#F59E0B] tabular-nums mt-1">
            {stats.pending}
          </div>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-4">
          <div className="text-xs text-slate-500">Rejected / Discrepancy</div>
          <div className="text-2xl font-bold text-[#DC2626] tabular-nums mt-1">
            {stats.rejected}
          </div>
        </div>
      </div>

      {/* Status Filter Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex items-center gap-1 p-1 bg-white border border-slate-200 rounded-xl">
          {(['ALL', 'VERIFIED', 'PENDING', 'REJECTED'] as const).map((status) => (
            <button
              key={status}
              type="button"
              onClick={() => setHistoryFilter(status)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                historyFilter === status
                  ? 'bg-[#142B4A] text-white'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
              }`}
            >
              {status === 'ALL' ? 'All Statuses' : status}
            </button>
          ))}
        </div>
      </div>

      {/* Verification History Table & Recent Verification Requests */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <div className="xl:col-span-2 bg-white rounded-xl border border-slate-200 shadow-[0_1px_2px_rgba(15,23,42,0.04)] overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-200">
            <h2 className="text-base font-semibold text-[#142B4A]">Verification History</h2>
            <p className="text-xs text-slate-500">
              Audit trail of simulated APAAR checks and status updates
            </p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-semibold text-slate-500">
                  <th className="py-3 px-4">Reference ID</th>
                  <th className="py-3 px-4">Student</th>
                  <th className="py-3 px-4">Masked APAAR</th>
                  <th className="py-3 px-4">Checked At</th>
                  <th className="py-3 px-4">Verified By</th>
                  <th className="py-3 px-4">Outcome</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {filteredHistory.slice(0, 8).map((entry) => (
                  <tr key={entry.id} className="hover:bg-slate-50/70">
                    <td className="py-3 px-4 font-mono-tabular font-semibold text-[#142B4A] whitespace-nowrap">
                      {entry.referenceId}
                    </td>
                    <td className="py-3 px-4 font-medium text-slate-900 whitespace-nowrap">
                      {entry.studentName}
                    </td>
                    <td className="py-3 px-4 font-mono-tabular text-slate-600 whitespace-nowrap">
                      {entry.maskedApaarId}
                    </td>
                    <td className="py-3 px-4 text-slate-500 tabular-nums whitespace-nowrap">
                      {entry.checkedAt}
                    </td>
                    <td className="py-3 px-4 text-slate-600 whitespace-nowrap">
                      {entry.checkedBy}
                    </td>
                    <td className="py-3 px-4">
                      <StatusBadge status={entry.outcome} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 shadow-[0_1px_2px_rgba(15,23,42,0.04)] overflow-hidden">
          <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200">
            <h2 className="text-base font-semibold text-[#142B4A]">
              Recent Verification Requests
            </h2>
            <button
              type="button"
              onClick={() => navigate('/verification-requests')}
              className="text-xs font-semibold text-[#2563EB] hover:underline"
            >
              Open Queue
            </button>
          </div>
          <div className="divide-y divide-slate-100">
            {filteredRequests.map((req) => (
              <div key={req.id} className="px-5 py-3.5 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <div className="text-xs font-semibold text-slate-900 truncate">
                    {req.studentName}
                  </div>
                  <div className="text-[11px] font-mono-tabular text-slate-500 mt-0.5">
                    {req.maskedApaarId} · {req.requestType}
                  </div>
                  <div className="text-[11px] text-slate-400 truncate mt-0.5">
                    {req.institutionName}
                  </div>
                </div>
                <StatusBadge status={req.status} />
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Confirmation Dialog */}
      <ConfirmDialog
        isOpen={Boolean(pendingAction)}
        onClose={() => setPendingAction(null)}
        onConfirm={handleConfirmStatusUpdate}
        title={
          pendingAction?.targetStatus === 'VERIFIED'
            ? 'Approve Simulated APAAR Verification'
            : 'Reject Simulated APAAR Verification'
        }
        message={`Confirm updating ${pendingAction?.studentName}'s APAAR record to ${pendingAction?.targetStatus} in the local prototype registry?`}
        confirmLabel={
          pendingAction?.targetStatus === 'VERIFIED' ? 'Approve Record' : 'Reject Record'
        }
        variant={pendingAction?.targetStatus === 'VERIFIED' ? 'success' : 'danger'}
      />
    </div>
  );
};
