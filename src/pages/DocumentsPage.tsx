import React, { useMemo, useState } from 'react';
import {
  FileText,
  Upload,
  Eye,
  Download,
  Trash2,
  CheckCircle2,
  XCircle,
  Search,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { DocumentCategory, DocumentRecord } from '../types';
import { StatusBadge } from '../components/StatusBadge';
import { Modal } from '../components/Modal';
import { ConfirmDialog } from '../components/ConfirmDialog';

const CATEGORIES: ('ALL' | DocumentCategory)[] = [
  'ALL',
  'Identity Documents',
  'Academic Certificates',
  'Mark Sheets',
  'Admission Documents',
  'Transfer Certificates',
];

export const DocumentsPage: React.FC = () => {
  const {
    documents,
    students,
    addDocument,
    updateDocumentStatus,
    deleteDocument,
    showToast,
  } = useApp();

  const [categoryFilter, setCategoryFilter] = useState<'ALL' | DocumentCategory>('ALL');
  const [query, setQuery] = useState('');
  const [uploadOpen, setUploadOpen] = useState(false);
  const [previewDoc, setPreviewDoc] = useState<DocumentRecord | null>(null);
  const [deletingDoc, setDeletingDoc] = useState<DocumentRecord | null>(null);

  const [uploadForm, setUploadForm] = useState({
    studentId: students[0]?.studentId || '',
    title: '',
    category: 'Identity Documents' as DocumentCategory,
    fileName: '',
    fileSize: '',
    fileType: '',
    previewUrl: '',
  });

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return documents.filter((d) => {
      const catMatch = categoryFilter === 'ALL' || d.category === categoryFilter;
      const qMatch =
        !q ||
        d.title.toLowerCase().includes(q) ||
        d.studentName.toLowerCase().includes(q) ||
        d.fileName.toLowerCase().includes(q);
      return catMatch && qMatch;
    });
  }, [documents, categoryFilter, query]);

  const handleFilePick = (file: File | null) => {
    if (!file) return;
    const previewUrl = URL.createObjectURL(file);
    setUploadForm((prev) => ({
      ...prev,
      title: prev.title || file.name.replace(/\.[^/.]+$/, ''),
      fileName: file.name,
      fileSize: `${Math.max(1, Math.round(file.size / 1024))} KB`,
      fileType: file.type || 'application/pdf',
      previewUrl,
    }));
  };

  const handleUploadSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const stu = students.find((s) => s.studentId === uploadForm.studentId);
    if (!stu || !uploadForm.fileName) {
      showToast('Please select a student and attach a file.', 'error');
      return;
    }
    addDocument({
      studentId: stu.studentId,
      studentName: stu.fullName,
      title: uploadForm.title,
      category: uploadForm.category,
      fileName: uploadForm.fileName,
      fileSize: uploadForm.fileSize,
      fileType: uploadForm.fileType,
      status: 'PENDING',
      previewUrl: uploadForm.previewUrl,
    });
    setUploadOpen(false);
    setUploadForm({
      studentId: students[0]?.studentId || '',
      title: '',
      category: 'Identity Documents',
      fileName: '',
      fileSize: '',
      fileType: '',
      previewUrl: '',
    });
  };

  const handleDownloadDoc = (doc: DocumentRecord) => {
    if (doc.previewUrl) {
      const a = document.createElement('a');
      a.href = doc.previewUrl;
      a.download = doc.fileName;
      a.click();
    } else {
      const summary = `APAAR CONNECT DOCUMENT RECEIPT\nTitle: ${doc.title}\nStudent: ${doc.studentName} (${doc.studentId})\nCategory: ${doc.category}\nFile: ${doc.fileName}\nStatus: ${doc.status}`;
      const blob = new Blob([summary], { type: 'text/plain;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${doc.fileName}.txt`;
      a.click();
      URL.revokeObjectURL(url);
    }
    showToast(`Downloaded "${doc.fileName}".`, 'success');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#142B4A] tracking-tight">
            Document Management
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Review, preview, approve, and archive student identity and academic credentials.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setUploadOpen(true)}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#2563EB] hover:bg-blue-700 text-white text-xs font-semibold self-start sm:self-auto"
        >
          <Upload className="w-4 h-4" />
          Upload Document
        </button>
      </div>

      {/* Category Filter Tabs & Search */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="inline-flex flex-wrap items-center gap-1 p-1 bg-white border border-slate-200 rounded-xl">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategoryFilter(cat)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                categoryFilter === cat
                  ? 'bg-[#142B4A] text-white'
                  : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
              }`}
            >
              {cat === 'ALL' ? 'All Categories' : cat}
            </button>
          ))}
        </div>
        <div className="relative w-full lg:w-72">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search document or student..."
            className="w-full pl-9 pr-3 py-2 text-xs bg-white border border-slate-200 rounded-xl focus:border-[#2563EB] focus:outline-none"
          />
        </div>
      </div>

      {/* Documents Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-[0_1px_2px_rgba(15,23,42,0.04)] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-semibold text-slate-500">
                <th className="py-3 px-4">Document Title</th>
                <th className="py-3 px-4">Category</th>
                <th className="py-3 px-4">Student</th>
                <th className="py-3 px-4">File</th>
                <th className="py-3 px-4">Upload Date</th>
                <th className="py-3 px-4">Verification</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {filtered.map((doc) => (
                <tr key={doc.id} className="hover:bg-slate-50/70">
                  <td className="py-3.5 px-4">
                    <div className="flex items-center gap-2 font-semibold text-[#142B4A]">
                      <FileText className="w-4 h-4 text-[#2563EB] shrink-0" />
                      <span>{doc.title}</span>
                    </div>
                    {doc.remarks && (
                      <div className="text-[11px] text-slate-500 mt-0.5 pl-6">{doc.remarks}</div>
                    )}
                  </td>
                  <td className="py-3.5 px-4 text-slate-600 whitespace-nowrap">{doc.category}</td>
                  <td className="py-3.5 px-4 whitespace-nowrap">
                    <div className="font-medium text-slate-900">{doc.studentName}</div>
                    <div className="text-[11px] font-mono-tabular text-slate-400">
                      {doc.studentId}
                    </div>
                  </td>
                  <td className="py-3.5 px-4 text-slate-600 whitespace-nowrap">
                    {doc.fileName} <span className="text-slate-400">({doc.fileSize})</span>
                  </td>
                  <td className="py-3.5 px-4 text-slate-500 tabular-nums whitespace-nowrap">
                    {doc.uploadDate}
                  </td>
                  <td className="py-3.5 px-4">
                    <StatusBadge status={doc.status} />
                  </td>
                  <td className="py-3.5 px-4 text-right whitespace-nowrap">
                    <div className="inline-flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => setPreviewDoc(doc)}
                        title="Preview Document"
                        className="p-1.5 rounded-lg text-slate-500 hover:text-[#2563EB] hover:bg-blue-50"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDownloadDoc(doc)}
                        title="Download Document"
                        className="p-1.5 rounded-lg text-slate-500 hover:text-[#142B4A] hover:bg-slate-100"
                      >
                        <Download className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => updateDocumentStatus(doc.id, 'VERIFIED', 'Approved on review')}
                        title="Approve Document"
                        className="p-1.5 rounded-lg text-slate-500 hover:text-[#16A34A] hover:bg-emerald-50"
                      >
                        <CheckCircle2 className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          updateDocumentStatus(doc.id, 'REJECTED', 'Requires clearer scan')
                        }
                        title="Reject Document"
                        className="p-1.5 rounded-lg text-slate-500 hover:text-[#DC2626] hover:bg-red-50"
                      >
                        <XCircle className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeletingDoc(doc)}
                        title="Delete Document"
                        className="p-1.5 rounded-lg text-slate-500 hover:text-[#DC2626] hover:bg-red-50"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Upload Document Modal */}
      <Modal
        isOpen={uploadOpen}
        onClose={() => setUploadOpen(false)}
        title="Upload Student Document"
        subtitle="Attach PDF, PNG, or JPG document with instant browser preview"
        maxWidth="md"
      >
        <form onSubmit={handleUploadSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Student *</label>
            <select
              value={uploadForm.studentId}
              onChange={(e) => setUploadForm({ ...uploadForm, studentId: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white focus:border-[#2563EB] focus:outline-none"
            >
              {students.map((s) => (
                <option key={s.id} value={s.studentId}>
                  {s.fullName} ({s.studentId})
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Document Category *
            </label>
            <select
              value={uploadForm.category}
              onChange={(e) =>
                setUploadForm({ ...uploadForm, category: e.target.value as DocumentCategory })
              }
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white focus:border-[#2563EB] focus:outline-none"
            >
              {CATEGORIES.filter((c) => c !== 'ALL').map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Document Title *
            </label>
            <input
              type="text"
              required
              value={uploadForm.title}
              onChange={(e) => setUploadForm({ ...uploadForm, title: e.target.value })}
              placeholder="e.g. Semester 6 Marksheet"
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:border-[#2563EB] focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Select File *
            </label>
            <label className="flex flex-col items-center justify-center p-5 border-2 border-dashed border-slate-300 rounded-xl bg-slate-50 hover:border-[#2563EB] cursor-pointer text-center">
              <Upload className="w-6 h-6 text-[#2563EB] mb-2" />
              <span className="text-xs font-semibold text-slate-700">
                {uploadForm.fileName || 'Click to choose PDF, JPG, or PNG file'}
              </span>
              {uploadForm.fileSize && (
                <span className="text-[11px] text-slate-400 mt-1">{uploadForm.fileSize}</span>
              )}
              <input
                type="file"
                accept=".pdf,.jpg,.jpeg,.png"
                className="hidden"
                onChange={(e) => handleFilePick(e.target.files?.[0] || null)}
              />
            </label>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setUploadOpen(false)}
              className="px-4 py-2 rounded-lg text-xs font-medium border border-slate-300 text-slate-700"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-lg text-xs font-semibold bg-[#2563EB] text-white hover:bg-blue-700"
            >
              Upload &amp; Save
            </button>
          </div>
        </form>
      </Modal>

      {/* Preview Modal */}
      <Modal
        isOpen={Boolean(previewDoc)}
        onClose={() => setPreviewDoc(null)}
        title={previewDoc?.title || 'Document Preview'}
        subtitle={`${previewDoc?.category} · ${previewDoc?.studentName} (${previewDoc?.fileName})`}
        maxWidth="lg"
      >
        {previewDoc && (
          <div className="space-y-4">
            <div className="flex items-center justify-between text-xs bg-slate-50 p-3 rounded-lg border border-slate-200">
              <span>
                Uploaded: <strong className="tabular-nums">{previewDoc.uploadDate}</strong> · Size:{' '}
                <strong>{previewDoc.fileSize}</strong>
              </span>
              <StatusBadge status={previewDoc.status} />
            </div>

            {previewDoc.previewUrl && previewDoc.fileType.startsWith('image/') ? (
              <div className="rounded-xl border border-slate-200 overflow-hidden bg-slate-100 flex justify-center p-2">
                <img
                  src={previewDoc.previewUrl}
                  alt={previewDoc.title}
                  className="max-h-96 object-contain rounded-lg"
                />
              </div>
            ) : previewDoc.previewUrl && previewDoc.fileType === 'application/pdf' ? (
              <iframe
                src={previewDoc.previewUrl}
                title={previewDoc.title}
                className="w-full h-96 rounded-xl border border-slate-200"
              />
            ) : (
              <div className="p-8 rounded-xl border border-slate-200 bg-slate-50 text-center space-y-2">
                <FileText className="w-10 h-10 text-[#2563EB] mx-auto" />
                <div className="text-sm font-semibold text-[#142B4A]">{previewDoc.fileName}</div>
                <p className="text-xs text-slate-500 max-w-md mx-auto">
                  Sample seeded document record. Upload a local PDF or image file to render a live
                  embedded preview directly in the browser.
                </p>
              </div>
            )}

            <div className="flex items-center justify-between pt-2 border-t border-slate-200">
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => {
                    updateDocumentStatus(previewDoc.id, 'VERIFIED', 'Verified via preview');
                    setPreviewDoc(null);
                  }}
                  className="px-3.5 py-2 rounded-lg bg-[#16A34A] text-white text-xs font-semibold hover:bg-emerald-700"
                >
                  Approve
                </button>
                <button
                  type="button"
                  onClick={() => {
                    updateDocumentStatus(previewDoc.id, 'REJECTED', 'Rejected via preview');
                    setPreviewDoc(null);
                  }}
                  className="px-3.5 py-2 rounded-lg border border-red-200 text-[#DC2626] text-xs font-semibold hover:bg-red-50"
                >
                  Reject
                </button>
              </div>
              <button
                type="button"
                onClick={() => handleDownloadDoc(previewDoc)}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#142B4A] text-white text-xs font-semibold"
              >
                <Download className="w-3.5 h-3.5" />
                Download
              </button>
            </div>
          </div>
        )}
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(deletingDoc)}
        onClose={() => setDeletingDoc(null)}
        onConfirm={() => {
          if (deletingDoc) deleteDocument(deletingDoc.id);
        }}
        title="Delete Document"
        message={`Are you sure you want to delete "${deletingDoc?.title}"?`}
        confirmLabel="Delete"
        variant="danger"
      />
    </div>
  );
};
