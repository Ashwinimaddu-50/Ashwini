import React, { useMemo, useState } from 'react';
import { Eye, CheckCircle2, XCircle, MessageSquare } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { VerificationRequest, VerificationStatus } from '../types';
import { StatusBadge } from '../components/StatusBadge';
import { Modal } from '../components/Modal';
import { ConfirmDialog } from '../components/ConfirmDialog';

type TabFilter = 'ALL' | 'PENDING' | 'VERIFIED' | 'REJECTED';

export const VerificationRequestsPage: React.FC = () => {
  const { verificationRequests, processVerificationRequest } = useApp();

  const [activeTab, setActiveTab] = useState<TabFilter>('ALL');
  const [viewingReq, setViewingReq] = useState<VerificationRequest | null>(null);
  const [confirmState, setConfirmState] = useState<{
    req: VerificationRequest;
    targetStatus: VerificationStatus;
  } | null>(null);
  const [remarksInput, setRemarksInput] = useState('');

  const counts = useMemo(
    () => ({
      ALL: verificationRequests.length,
      PENDING: verificationRequests.filter((r) => r.status === 'PENDING').length,
      VERIFIED: verificationRequests.filter((r) => r.status === 'VERIFIED').length,
      REJECTED: verificationRequests.filter((r) => r.status === 'REJECTED').length,
    }),
    [verificationRequests]
  );

  const filtered = useMemo(() => {
    if (activeTab === 'ALL') return verificationRequests;
    return verificationRequests.filter((r) => r.status === activeTab);
  }, [verificationRequests, activeTab]);

  const openActionDialog = (req: VerificationRequest, targetStatus: VerificationStatus) => {
    setRemarksInput(
      req.remarks ||
        (targetStatus === 'VERIFIED'
          ? 'Institutional enrollment and APAAR metadata verified.'
          : 'Discrepancy detected in student identity or enrollment details.')
    );
    setConfirmState({ req, targetStatus });
  };

  const handleConfirm = () => {
    if (!confirmState) return;
    processVerificationRequest(
      confirmState.req.id,
      confirmState.targetStatus,
      remarksInput.trim() || `Processed as ${confirmState.targetStatus}`
    );
    setConfirmState(null);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#142B4A] tracking-tight">
          Verification Requests
        </h1>
        <p className="text-sm text-slate-500 mt-1">
          Review pending APAAR linkage submissions, verify credentials, and record audit remarks.
        </p>
      </div>

      {/* Filter Tabs */}
      <div className="inline-flex flex-wrap items-center gap-1 p-1 bg-white border border-slate-200 rounded-xl">
        {(
          [
            { key: 'ALL', label: `All Requests (${counts.ALL})` },
            { key: 'PENDING', label: `Pending Requests (${counts.PENDING})` },
            { key: 'VERIFIED', label: `Verified Requests (${counts.VERIFIED})` },
            { key: 'REJECTED', label: `Rejected Requests (${counts.REJECTED})` },
          ] as { key: TabFilter; label: string }[]
        ).map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => setActiveTab(tab.key)}
            className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
              activeTab === tab.key
                ? 'bg-[#142B4A] text-white'
                : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Requests Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-[0_1px_2px_rgba(15,23,42,0.04)] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-semibold text-slate-500">
                <th className="py-3 px-4">Request ID</th>
                <th className="py-3 px-4">Student Name</th>
                <th className="py-3 px-4">Masked APAAR ID</th>
                <th className="py-3 px-4">Institution</th>
                <th className="py-3 px-4">Request Date</th>
                <th className="py-3 px-4">Request Type</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {filtered.map((req) => (
                <tr key={req.id} className="hover:bg-slate-50/70 transition-colors">
                  <td className="py-3.5 px-4 font-mono-tabular text-xs font-semibold text-[#142B4A] whitespace-nowrap">
                    {req.requestId}
                  </td>
                  <td className="py-3.5 px-4 font-medium text-slate-900 whitespace-nowrap">
                    {req.studentName}
                    <div className="text-[11px] font-mono-tabular text-slate-400">
                      {req.studentId}
                    </div>
                  </td>
                  <td className="py-3.5 px-4 font-mono-tabular text-xs text-slate-700 whitespace-nowrap">
                    {req.maskedApaarId}
                  </td>
                  <td className="py-3.5 px-4 text-xs text-slate-600 max-w-[210px] truncate">
                    {req.institutionName}
                  </td>
                  <td className="py-3.5 px-4 text-xs text-slate-500 tabular-nums whitespace-nowrap">
                    {req.requestDate}
                  </td>
                  <td className="py-3.5 px-4 text-xs text-slate-700 whitespace-nowrap">
                    {req.requestType}
                  </td>
                  <td className="py-3.5 px-4">
                    <StatusBadge status={req.status} />
                  </td>
                  <td className="py-3.5 px-4 text-right whitespace-nowrap">
                    <div className="inline-flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => setViewingReq(req)}
                        title="View Details"
                        className="p-1.5 rounded-lg text-slate-500 hover:text-[#2563EB] hover:bg-blue-50"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => openActionDialog(req, 'VERIFIED')}
                        title="Approve & Add Remarks"
                        className="p-1.5 rounded-lg text-slate-500 hover:text-[#16A34A] hover:bg-emerald-50"
                      >
                        <CheckCircle2 className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => openActionDialog(req, 'REJECTED')}
                        title="Reject & Add Remarks"
                        className="p-1.5 rounded-lg text-slate-500 hover:text-[#DC2626] hover:bg-red-50"
                      >
                        <XCircle className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* View Details Modal */}
      <Modal
        isOpen={Boolean(viewingReq)}
        onClose={() => setViewingReq(null)}
        title={`Verification Request — ${viewingReq?.requestId}`}
        subtitle={viewingReq?.requestType}
        maxWidth="md"
      >
        {viewingReq && (
          <div className="space-y-4 text-xs">
            <div className="grid grid-cols-2 gap-3 p-4 rounded-xl bg-slate-50 border border-slate-200">
              <div>
                <div className="text-slate-400">Student Name</div>
                <div className="font-semibold text-slate-900 mt-0.5">{viewingReq.studentName}</div>
              </div>
              <div>
                <div className="text-slate-400">Masked APAAR ID</div>
                <div className="font-mono-tabular font-semibold text-[#142B4A] mt-0.5">
                  {viewingReq.maskedApaarId}
                </div>
              </div>
              <div>
                <div className="text-slate-400">Institution</div>
                <div className="font-semibold text-slate-900 mt-0.5">
                  {viewingReq.institutionName}
                </div>
              </div>
              <div>
                <div className="text-slate-400">Status</div>
                <div className="mt-0.5">
                  <StatusBadge status={viewingReq.status} />
                </div>
              </div>
            </div>

            <div>
              <div className="flex items-center gap-1.5 font-semibold text-slate-700 mb-1">
                <MessageSquare className="w-3.5 h-3.5 text-slate-400" />
                <span>Reviewer Remarks</span>
              </div>
              <p className="p-3 rounded-lg border border-slate-200 bg-white text-slate-600">
                {viewingReq.remarks || 'No reviewer remarks recorded yet.'}
              </p>
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-slate-200">
              <button
                type="button"
                onClick={() => {
                  const target = viewingReq;
                  setViewingReq(null);
                  openActionDialog(target, 'REJECTED');
                }}
                className="px-3.5 py-2 rounded-lg border border-red-200 text-[#DC2626] font-semibold hover:bg-red-50"
              >
                Reject
              </button>
              <button
                type="button"
                onClick={() => {
                  const target = viewingReq;
                  setViewingReq(null);
                  openActionDialog(target, 'VERIFIED');
                }}
                className="px-3.5 py-2 rounded-lg bg-[#16A34A] text-white font-semibold hover:bg-emerald-700"
              >
                Approve Request
              </button>
            </div>
          </div>
        )}
      </Modal>

      {/* Confirmation Dialog with Remarks */}
      <ConfirmDialog
        isOpen={Boolean(confirmState)}
        onClose={() => setConfirmState(null)}
        onConfirm={handleConfirm}
        title={
          confirmState?.targetStatus === 'VERIFIED'
            ? 'Confirm Verification Approval'
            : 'Confirm Verification Rejection'
        }
        message={`Confirm marking request ${confirmState?.req.requestId} for ${confirmState?.req.studentName} as ${confirmState?.targetStatus}?`}
        confirmLabel={
          confirmState?.targetStatus === 'VERIFIED' ? 'Approve Request' : 'Reject Request'
        }
        variant={confirmState?.targetStatus === 'VERIFIED' ? 'success' : 'danger'}
      >
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            Add Remarks
          </label>
          <textarea
            rows={3}
            value={remarksInput}
            onChange={(e) => setRemarksInput(e.target.value)}
            placeholder="Enter institutional verification remarks..."
            className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:border-[#2563EB] focus:outline-none"
          />
        </div>
      </ConfirmDialog>
    </div>
  );
};
