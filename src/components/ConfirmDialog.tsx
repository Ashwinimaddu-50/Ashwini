import React from 'react';
import { AlertTriangle, CheckCircle2 } from 'lucide-react';
import { Modal } from './Modal';

interface ConfirmDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  variant?: 'danger' | 'primary' | 'success';
  children?: React.ReactNode;
}

export const ConfirmDialog: React.FC<ConfirmDialogProps> = ({
  isOpen,
  onClose,
  onConfirm,
  title,
  message,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  variant = 'danger',
  children,
}) => {
  const buttonStyle =
    variant === 'danger'
      ? 'bg-[#DC2626] hover:bg-red-700 text-white'
      : variant === 'success'
      ? 'bg-[#16A34A] hover:bg-emerald-700 text-white'
      : 'bg-[#2563EB] hover:bg-blue-700 text-white';

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={title} maxWidth="sm">
      <div className="flex items-start gap-3">
        <div
          className={`p-2 rounded-lg shrink-0 ${
            variant === 'danger'
              ? 'bg-red-50 text-[#DC2626]'
              : variant === 'success'
              ? 'bg-emerald-50 text-[#16A34A]'
              : 'bg-blue-50 text-[#2563EB]'
          }`}
        >
          {variant === 'success' ? (
            <CheckCircle2 className="w-5 h-5" />
          ) : (
            <AlertTriangle className="w-5 h-5" />
          )}
        </div>
        <div className="text-sm text-slate-600 leading-relaxed">{message}</div>
      </div>
      {children && <div className="mt-4">{children}</div>}
      <div className="mt-6 flex items-center justify-end gap-3">
        <button
          type="button"
          onClick={onClose}
          className="px-4 py-2 rounded-lg text-sm font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 transition-colors whitespace-nowrap"
        >
          {cancelLabel}
        </button>
        <button
          type="button"
          onClick={() => {
            onConfirm();
            onClose();
          }}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${buttonStyle}`}
        >
          {confirmLabel}
        </button>
      </div>
    </Modal>
  );
};
