import React, { useState } from 'react';
import { RotateCcw, Save } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { ConfirmDialog } from '../components/ConfirmDialog';

export const SettingsPage: React.FC = () => {
  const { currentUser, resetDemoData, showToast } = useApp();

  const [portalTitle, setPortalTitle] = useState('APAAR CONNECT — AICTE Directorate Portal');
  const [maskApaarByDefault, setMaskApaarByDefault] = useState(true);
  const [emailAlerts, setEmailAlerts] = useState(true);
  const [auditRetentionDays, setAuditRetentionDays] = useState('365');
  const [resetConfirmOpen, setResetConfirmOpen] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    showToast('Portal preferences saved locally.', 'success');
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="text-2xl font-bold text-[#142B4A] tracking-tight">Settings</h1>
        <p className="text-sm text-slate-500 mt-1">
          Configure privacy masking, notification alerts, and demo workspace persistence.
        </p>
      </div>

      <form
        onSubmit={handleSave}
        className="bg-white rounded-xl border border-slate-200 p-6 space-y-5 shadow-[0_1px_2px_rgba(15,23,42,0.04)]"
      >
        <div>
          <h2 className="text-base font-semibold text-[#142B4A]">Portal Configuration</h2>
          <p className="text-xs text-slate-500">
            Signed in as <strong>{currentUser?.name}</strong> ({currentUser?.role})
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Portal Display Title
            </label>
            <input
              type="text"
              value={portalTitle}
              onChange={(e) => setPortalTitle(e.target.value)}
              className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg focus:border-[#2563EB] focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Audit Log Retention (Days)
            </label>
            <select
              value={auditRetentionDays}
              onChange={(e) => setAuditRetentionDays(e.target.value)}
              className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg bg-white focus:border-[#2563EB] focus:outline-none"
            >
              <option value="90">90 Days</option>
              <option value="180">180 Days</option>
              <option value="365">365 Days</option>
            </select>
          </div>
        </div>

        <div className="space-y-3 pt-2 border-t border-slate-100">
          <label className="flex items-center justify-between gap-4 p-3 rounded-xl border border-slate-200 cursor-pointer">
            <div>
              <div className="text-xs font-semibold text-[#142B4A]">
                Mask APAAR IDs in Directory Tables
              </div>
              <div className="text-[11px] text-slate-500">
                Displays identifiers as XXXX-XXXX-1234 across administrative tables
              </div>
            </div>
            <input
              type="checkbox"
              checked={maskApaarByDefault}
              onChange={(e) => setMaskApaarByDefault(e.target.checked)}
              className="rounded border-slate-300 text-[#2563EB]"
            />
          </label>

          <label className="flex items-center justify-between gap-4 p-3 rounded-xl border border-slate-200 cursor-pointer">
            <div>
              <div className="text-xs font-semibold text-[#142B4A]">
                Verification Queue Notifications
              </div>
              <div className="text-[11px] text-slate-500">
                Receive header alerts when institutions submit APAAR verification requests
              </div>
            </div>
            <input
              type="checkbox"
              checked={emailAlerts}
              onChange={(e) => setEmailAlerts(e.target.checked)}
              className="rounded border-slate-300 text-[#2563EB]"
            />
          </label>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#2563EB] hover:bg-blue-700 text-white text-xs font-semibold"
          >
            <Save className="w-4 h-4" />
            Save Preferences
          </button>
        </div>
      </form>

      {/* Demo Data Reset Card */}
      <div className="bg-white rounded-xl border border-slate-200 p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-base font-semibold text-[#142B4A]">Local Storage Demo Persistence</h2>
          <p className="text-xs text-slate-500 mt-1 max-w-xl leading-relaxed">
            All student registrations, verification updates, documents, and audit logs are persisted
            in browser <code className="font-mono-tabular">localStorage</code>. Resetting restores the
            original 22 sample students and 6 institutions.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setResetConfirmOpen(true)}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-red-200 text-[#DC2626] hover:bg-red-50 text-xs font-semibold whitespace-nowrap shrink-0"
        >
          <RotateCcw className="w-4 h-4" />
          Reset Demo Data
        </button>
      </div>

      <ConfirmDialog
        isOpen={resetConfirmOpen}
        onClose={() => setResetConfirmOpen(false)}
        onConfirm={resetDemoData}
        title="Reset Prototype Data"
        message="This will clear your local modifications and restore the initial sample students, institutions, documents, and audit logs."
        confirmLabel="Reset Data"
        variant="danger"
      />
    </div>
  );
};
