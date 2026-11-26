import React, { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Search,
  Plus,
  Edit3,
  FileText,
  Printer,
  Upload,
  Download,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { AcademicRecord } from '../types';
import { StatusBadge } from '../components/StatusBadge';
import { Modal } from '../components/Modal';

export const AcademicRecordsPage: React.FC = () => {
  const { students, academicRecords, addAcademicRecord, updateAcademicRecord, addDocument, showToast } =
    useApp();
  const [searchParams] = useSearchParams();

  const [studentQuery, setStudentQuery] = useState('');
  const [selectedStudentId, setSelectedStudentId] = useState<string>(
    searchParams.get('studentId') || students[0]?.studentId || ''
  );

  const [formOpen, setFormOpen] = useState(false);
  const [editingRecord, setEditingRecord] = useState<AcademicRecord | null>(null);
  const [transcriptOpen, setTranscriptOpen] = useState(false);

  const [recForm, setRecForm] = useState({
    academicYear: '2025-26',
    semester: 6,
    subjectName: '',
    subjectCode: '',
    maxMarks: 100,
    obtainedMarks: 85,
    sgpa: 8.6,
    cgpa: 8.75,
    attendancePct: 92,
    resultStatus: 'Distinction' as AcademicRecord['resultStatus'],
    marksheetFile: '',
  });

  useEffect(() => {
    const paramId = searchParams.get('studentId');
    if (paramId) setSelectedStudentId(paramId);
  }, [searchParams]);

  const matchingStudents = useMemo(() => {
    const q = studentQuery.trim().toLowerCase();
    return students.filter(
      (s) =>
        !q ||
        s.fullName.toLowerCase().includes(q) ||
        s.studentId.toLowerCase().includes(q) ||
        s.maskedApaarId.toLowerCase().includes(q)
    );
  }, [students, studentQuery]);

  const selectedStudent = useMemo(
    () => students.find((s) => s.studentId === selectedStudentId) || students[0],
    [students, selectedStudentId]
  );

  const studentRecords = useMemo(
    () =>
      academicRecords
        .filter((r) => r.studentId === selectedStudent?.studentId)
        .sort((a, b) => b.semester - a.semester),
    [academicRecords, selectedStudent]
  );

  const openAddModal = () => {
    setEditingRecord(null);
    setRecForm({
      academicYear: '2025-26',
      semester: selectedStudent?.currentSemester || 6,
      subjectName: '',
      subjectCode: '',
      maxMarks: 100,
      obtainedMarks: 84,
      sgpa: 8.5,
      cgpa: selectedStudent?.cgpa || 8.5,
      attendancePct: 90,
      resultStatus: 'Distinction',
      marksheetFile: '',
    });
    setFormOpen(true);
  };

  const openEditModal = (rec: AcademicRecord) => {
    setEditingRecord(rec);
    setRecForm({
      academicYear: rec.academicYear,
      semester: rec.semester,
      subjectName: rec.subjectName,
      subjectCode: rec.subjectCode,
      maxMarks: rec.maxMarks,
      obtainedMarks: rec.obtainedMarks,
      sgpa: rec.sgpa,
      cgpa: rec.cgpa,
      attendancePct: rec.attendancePct,
      resultStatus: rec.resultStatus,
      marksheetFile: rec.marksheetFile || '',
    });
    setFormOpen(true);
  };

  const handleMarksheetUpload = (file: File | null) => {
    if (!file || !selectedStudent) return;
    const previewUrl = URL.createObjectURL(file);
    setRecForm((prev) => ({ ...prev, marksheetFile: file.name }));
    addDocument({
      studentId: selectedStudent.studentId,
      studentName: selectedStudent.fullName,
      title: `Sem ${recForm.semester} Marksheet (${file.name})`,
      category: 'Mark Sheets',
      fileName: file.name,
      fileSize: `${Math.max(1, Math.round(file.size / 1024))} KB`,
      fileType: file.type || 'application/pdf',
      status: 'PENDING',
      previewUrl,
    });
  };

  const handleSaveRecord = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedStudent) return;
    if (editingRecord) {
      updateAcademicRecord(editingRecord.id, {
        ...recForm,
        semester: Number(recForm.semester),
        maxMarks: Number(recForm.maxMarks),
        obtainedMarks: Number(recForm.obtainedMarks),
        sgpa: Number(recForm.sgpa),
        cgpa: Number(recForm.cgpa),
        attendancePct: Number(recForm.attendancePct),
      });
    } else {
      addAcademicRecord({
        studentId: selectedStudent.studentId,
        ...recForm,
        semester: Number(recForm.semester),
        maxMarks: Number(recForm.maxMarks),
        obtainedMarks: Number(recForm.obtainedMarks),
        sgpa: Number(recForm.sgpa),
        cgpa: Number(recForm.cgpa),
        attendancePct: Number(recForm.attendancePct),
      });
    }
    setFormOpen(false);
  };

  const handleDownloadTranscript = () => {
    if (!selectedStudent) return;
    const lines = [
      'APAAR CONNECT — ACADEMIC TRANSCRIPT (PROTOTYPE)',
      '==================================================',
      `Student Name   : ${selectedStudent.fullName}`,
      `Student ID     : ${selectedStudent.studentId}`,
      `Masked APAAR   : ${selectedStudent.maskedApaarId}`,
      `Institution    : ${selectedStudent.institutionName}`,
      `Program        : ${selectedStudent.course}`,
      '',
      'Semester Records:',
      ...studentRecords.map(
        (r) =>
          `Sem ${r.semester} (${r.academicYear}) | ${r.subjectCode} - ${r.subjectName} | Marks: ${r.obtainedMarks}/${r.maxMarks} | SGPA: ${r.sgpa} | CGPA: ${r.cgpa} | Attendance: ${r.attendancePct}% | ${r.resultStatus}`
      ),
    ];
    const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${selectedStudent.studentId}_transcript.txt`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Academic transcript downloaded.', 'success');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#142B4A] tracking-tight">
            Academic Record Management
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Manage semester marks, SGPA/CGPA progression, attendance, and academic transcripts.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => setTranscriptOpen(true)}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 text-xs font-semibold"
          >
            <FileText className="w-4 h-4" />
            Academic Transcript Preview
          </button>
          <button
            type="button"
            onClick={openAddModal}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#2563EB] hover:bg-blue-700 text-white text-xs font-semibold"
          >
            <Plus className="w-4 h-4" />
            Add Semester Record
          </button>
        </div>
      </div>

      {/* Student Selector Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="bg-white rounded-xl border border-slate-200 p-4 space-y-3 h-fit">
          <div className="text-sm font-semibold text-[#142B4A]">Select Student</div>
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={studentQuery}
              onChange={(e) => setStudentQuery(e.target.value)}
              placeholder="Search name, ID, or APAAR..."
              className="w-full pl-9 pr-3 py-2 text-xs border border-slate-200 rounded-lg focus:border-[#2563EB] focus:outline-none"
            />
          </div>
          <div className="divide-y divide-slate-100 max-h-96 overflow-y-auto">
            {matchingStudents.map((stu) => {
              const active = stu.studentId === selectedStudent?.studentId;
              return (
                <button
                  key={stu.id}
                  type="button"
                  onClick={() => setSelectedStudentId(stu.studentId)}
                  className={`w-full text-left px-3 py-2.5 rounded-lg transition-colors ${
                    active ? 'bg-blue-50 text-[#142B4A]' : 'hover:bg-slate-50'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold truncate">{stu.fullName}</span>
                    <span className="text-[11px] font-mono-tabular text-slate-500 shrink-0">
                      {stu.studentId}
                    </span>
                  </div>
                  <div className="text-[11px] text-slate-500 truncate mt-0.5">
                    {stu.maskedApaarId} · {stu.course}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Selected Student Academic History */}
        <div className="lg:col-span-2 space-y-4">
          {selectedStudent && (
            <div className="bg-white rounded-xl border border-slate-200 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2.5">
                  <h2 className="text-lg font-bold text-[#142B4A]">
                    {selectedStudent.fullName}
                  </h2>
                  <StatusBadge status={selectedStudent.verificationStatus} />
                </div>
                <div className="text-xs text-slate-500 mt-1">
                  <span className="font-mono-tabular">{selectedStudent.studentId}</span> ·{' '}
                  <span className="font-mono-tabular">{selectedStudent.maskedApaarId}</span> ·{' '}
                  {selectedStudent.institutionName}
                </div>
                <div className="text-xs text-slate-500 mt-0.5">
                  {selectedStudent.course} · Current Semester {selectedStudent.currentSemester}
                </div>
              </div>
              <div className="text-left sm:text-right shrink-0">
                <div className="text-[11px] text-slate-400">Overall CGPA</div>
                <div className="text-2xl font-bold text-[#2563EB] tabular-nums">
                  {selectedStudent.cgpa.toFixed(2)}
                </div>
              </div>
            </div>
          )}

          <div className="bg-white rounded-xl border border-slate-200 shadow-[0_1px_2px_rgba(15,23,42,0.04)] overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
              <h3 className="text-sm font-semibold text-[#142B4A]">
                Semester Academic History ({studentRecords.length})
              </h3>
            </div>
            {studentRecords.length === 0 ? (
              <div className="p-10 text-center text-sm text-slate-500">
                No semester records found for {selectedStudent?.fullName}. Click{' '}
                <strong>Add Semester Record</strong> to log subjects and grades.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-semibold text-slate-500">
                      <th className="py-3 px-4">Year / Sem</th>
                      <th className="py-3 px-4">Subject</th>
                      <th className="py-3 px-4 text-right">Marks</th>
                      <th className="py-3 px-4 text-right">SGPA</th>
                      <th className="py-3 px-4 text-right">CGPA</th>
                      <th className="py-3 px-4 text-right">Attendance</th>
                      <th className="py-3 px-4">Result</th>
                      <th className="py-3 px-4 text-right">Edit</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-xs">
                    {studentRecords.map((rec) => (
                      <tr key={rec.id} className="hover:bg-slate-50/70">
                        <td className="py-3 px-4 tabular-nums whitespace-nowrap">
                          <div className="font-semibold text-[#142B4A]">Sem {rec.semester}</div>
                          <div className="text-[11px] text-slate-400">{rec.academicYear}</div>
                        </td>
                        <td className="py-3 px-4">
                          <div className="font-medium text-slate-900">{rec.subjectName}</div>
                          <div className="text-[11px] font-mono-tabular text-slate-400">
                            {rec.subjectCode}
                            {rec.marksheetFile ? ` · ${rec.marksheetFile}` : ''}
                          </div>
                        </td>
                        <td className="py-3 px-4 text-right tabular-nums whitespace-nowrap">
                          <span className="font-semibold text-slate-900">{rec.obtainedMarks}</span>{' '}
                          / {rec.maxMarks}
                        </td>
                        <td className="py-3 px-4 text-right font-semibold tabular-nums">
                          {rec.sgpa.toFixed(2)}
                        </td>
                        <td className="py-3 px-4 text-right font-semibold tabular-nums text-[#2563EB]">
                          {rec.cgpa.toFixed(2)}
                        </td>
                        <td className="py-3 px-4 text-right tabular-nums">
                          {rec.attendancePct}%
                        </td>
                        <td className="py-3 px-4">
                          <StatusBadge status={rec.resultStatus} />
                        </td>
                        <td className="py-3 px-4 text-right">
                          <button
                            type="button"
                            onClick={() => openEditModal(rec)}
                            className="p-1.5 rounded-lg text-slate-500 hover:text-[#142B4A] hover:bg-slate-100"
                            title="Edit academic record"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Add / Edit Semester Record Modal */}
      <Modal
        isOpen={formOpen}
        onClose={() => setFormOpen(false)}
        title={editingRecord ? 'Edit Academic Record' : 'Add Semester Record'}
        subtitle={selectedStudent ? `${selectedStudent.fullName} (${selectedStudent.studentId})` : ''}
        maxWidth="lg"
      >
        <form onSubmit={handleSaveRecord} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Academic Year *
              </label>
              <input
                type="text"
                required
                value={recForm.academicYear}
                onChange={(e) => setRecForm({ ...recForm, academicYear: e.target.value })}
                placeholder="2025-26"
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:border-[#2563EB] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Semester *
              </label>
              <select
                value={recForm.semester}
                onChange={(e) => setRecForm({ ...recForm, semester: Number(e.target.value) })}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white focus:border-[#2563EB] focus:outline-none"
              >
                {[1, 2, 3, 4, 5, 6, 7, 8].map((s) => (
                  <option key={s} value={s}>
                    Semester {s}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Subject Name *
              </label>
              <input
                type="text"
                required
                value={recForm.subjectName}
                onChange={(e) => setRecForm({ ...recForm, subjectName: e.target.value })}
                placeholder="e.g. Cloud Computing Architecture"
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:border-[#2563EB] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Subject Code *
              </label>
              <input
                type="text"
                required
                value={recForm.subjectCode}
                onChange={(e) => setRecForm({ ...recForm, subjectCode: e.target.value })}
                placeholder="e.g. CS602"
                className="w-full px-3 py-2 text-sm font-mono-tabular border border-slate-300 rounded-lg focus:border-[#2563EB] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Maximum Marks *
              </label>
              <input
                type="number"
                required
                min={1}
                value={recForm.maxMarks}
                onChange={(e) => setRecForm({ ...recForm, maxMarks: Number(e.target.value) })}
                className="w-full px-3 py-2 text-sm tabular-nums border border-slate-300 rounded-lg focus:border-[#2563EB] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Obtained Marks *
              </label>
              <input
                type="number"
                required
                min={0}
                max={recForm.maxMarks}
                value={recForm.obtainedMarks}
                onChange={(e) =>
                  setRecForm({ ...recForm, obtainedMarks: Number(e.target.value) })
                }
                className="w-full px-3 py-2 text-sm tabular-nums border border-slate-300 rounded-lg focus:border-[#2563EB] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">SGPA *</label>
              <input
                type="number"
                step="0.01"
                min={0}
                max={10}
                required
                value={recForm.sgpa}
                onChange={(e) => setRecForm({ ...recForm, sgpa: Number(e.target.value) })}
                className="w-full px-3 py-2 text-sm tabular-nums border border-slate-300 rounded-lg focus:border-[#2563EB] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">CGPA *</label>
              <input
                type="number"
                step="0.01"
                min={0}
                max={10}
                required
                value={recForm.cgpa}
                onChange={(e) => setRecForm({ ...recForm, cgpa: Number(e.target.value) })}
                className="w-full px-3 py-2 text-sm tabular-nums border border-slate-300 rounded-lg focus:border-[#2563EB] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Attendance Percentage *
              </label>
              <input
                type="number"
                min={0}
                max={100}
                required
                value={recForm.attendancePct}
                onChange={(e) =>
                  setRecForm({ ...recForm, attendancePct: Number(e.target.value) })
                }
                className="w-full px-3 py-2 text-sm tabular-nums border border-slate-300 rounded-lg focus:border-[#2563EB] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Result Status *
              </label>
              <select
                value={recForm.resultStatus}
                onChange={(e) =>
                  setRecForm({
                    ...recForm,
                    resultStatus: e.target.value as AcademicRecord['resultStatus'],
                  })
                }
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white focus:border-[#2563EB] focus:outline-none"
              >
                <option value="Distinction">Distinction</option>
                <option value="Pass">Pass</option>
                <option value="Backlog">Backlog</option>
              </select>
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Upload Marksheet (Optional)
              </label>
              <label className="flex items-center justify-between gap-3 px-3.5 py-2.5 border border-dashed border-slate-300 rounded-lg bg-slate-50 cursor-pointer hover:border-[#2563EB] text-xs">
                <span className="inline-flex items-center gap-2 text-slate-700">
                  <Upload className="w-4 h-4 text-[#2563EB]" />
                  {recForm.marksheetFile || 'Attach semester marksheet (PDF/Image)'}
                </span>
                <input
                  type="file"
                  accept=".pdf,.jpg,.jpeg,.png"
                  className="hidden"
                  onChange={(e) => handleMarksheetUpload(e.target.files?.[0] || null)}
                />
              </label>
            </div>
          </div>

          <div className="pt-3 border-t border-slate-200 flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setFormOpen(false)}
              className="px-4 py-2 rounded-lg text-xs font-medium border border-slate-300 text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-lg text-xs font-semibold bg-[#2563EB] text-white hover:bg-blue-700"
            >
              {editingRecord ? 'Save Changes' : 'Save Record'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Clean Academic Transcript Preview Modal */}
      <Modal
        isOpen={transcriptOpen}
        onClose={() => setTranscriptOpen(false)}
        title="Academic Transcript Preview"
        subtitle="Consolidated institutional grade statement (prototype view)"
        maxWidth="xl"
      >
        {selectedStudent && (
          <div className="space-y-5">
            <div className="p-5 rounded-xl border border-slate-200 bg-slate-50/80">
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 border-b border-slate-200 pb-4">
                <div>
                  <div className="text-xs font-bold text-[#2563EB]">APAAR CONNECT TRANSCRIPT</div>
                  <h3 className="text-lg font-bold text-[#142B4A] mt-0.5">
                    {selectedStudent.institutionName}
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">{selectedStudent.course}</p>
                </div>
                <StatusBadge status={selectedStudent.verificationStatus} />
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-4 text-xs">
                <div>
                  <span className="text-slate-400">Student Name</span>
                  <div className="font-semibold text-slate-900 mt-0.5">
                    {selectedStudent.fullName}
                  </div>
                </div>
                <div>
                  <span className="text-slate-400">Student ID</span>
                  <div className="font-mono-tabular font-semibold text-slate-900 mt-0.5">
                    {selectedStudent.studentId}
                  </div>
                </div>
                <div>
                  <span className="text-slate-400">Masked APAAR ID</span>
                  <div className="font-mono-tabular font-semibold text-[#142B4A] mt-0.5">
                    {selectedStudent.maskedApaarId}
                  </div>
                </div>
                <div>
                  <span className="text-slate-400">Cumulative CGPA</span>
                  <div className="font-bold text-[#2563EB] tabular-nums mt-0.5">
                    {selectedStudent.cgpa.toFixed(2)} / 10.00
                  </div>
                </div>
              </div>
            </div>

            <div className="border border-slate-200 rounded-xl overflow-hidden">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-semibold text-slate-500">
                    <th className="py-2.5 px-3">Sem</th>
                    <th className="py-2.5 px-3">Code</th>
                    <th className="py-2.5 px-3">Subject</th>
                    <th className="py-2.5 px-3 text-right">Marks</th>
                    <th className="py-2.5 px-3 text-right">SGPA</th>
                    <th className="py-2.5 px-3 text-right">Attendance</th>
                    <th className="py-2.5 px-3">Result</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {studentRecords.map((r) => (
                    <tr key={r.id}>
                      <td className="py-2.5 px-3 tabular-nums">Sem {r.semester}</td>
                      <td className="py-2.5 px-3 font-mono-tabular font-semibold">
                        {r.subjectCode}
                      </td>
                      <td className="py-2.5 px-3">{r.subjectName}</td>
                      <td className="py-2.5 px-3 text-right tabular-nums">
                        {r.obtainedMarks}/{r.maxMarks}
                      </td>
                      <td className="py-2.5 px-3 text-right font-semibold tabular-nums">
                        {r.sgpa.toFixed(2)}
                      </td>
                      <td className="py-2.5 px-3 text-right tabular-nums">{r.attendancePct}%</td>
                      <td className="py-2.5 px-3">{r.resultStatus}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                <Printer className="w-3.5 h-3.5" />
                Print Transcript
              </button>
              <button
                type="button"
                onClick={handleDownloadTranscript}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#2563EB] text-white text-xs font-semibold hover:bg-blue-700"
              >
                <Download className="w-3.5 h-3.5" />
                Download Transcript
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};
