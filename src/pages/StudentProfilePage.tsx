import React, { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Download,
  ShieldCheck,
  Mail,
  Phone,
  MapPin,
  Calendar,
  Building2,
  Printer,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { StatusBadge } from '../components/StatusBadge';
import { Modal } from '../components/Modal';

type ProfileTab = 'Overview' | 'Academic Records' | 'Documents' | 'Verification History';

export const StudentProfilePage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { students, academicRecords, documents, verificationHistory, showToast } = useApp();

  const [activeTab, setActiveTab] = useState<ProfileTab>('Overview');
  const [reportModalOpen, setReportModalOpen] = useState(false);

  const student =
    students.find((s) => s.id === id || s.studentId === id) || students[0];

  if (!student) {
    return (
      <div className="bg-white rounded-xl border border-slate-200 p-10 text-center">
        <p className="text-sm text-slate-600">Student record not found.</p>
        <button
          type="button"
          onClick={() => navigate('/students')}
          className="mt-4 px-4 py-2 rounded-lg bg-[#2563EB] text-white text-xs font-semibold"
        >
          Back to Students
        </button>
      </div>
    );
  }

  const studentAcademics = academicRecords.filter((r) => r.studentId === student.studentId);
  const studentDocs = documents.filter((d) => d.studentId === student.studentId);
  const studentHistory = verificationHistory.filter((v) => v.studentId === student.studentId);

  const initials = student.fullName
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const handleDownloadTextReport = () => {
    const lines = [
      'APAAR CONNECT — STUDENT PROFILE REPORT (PROTOTYPE)',
      '====================================================',
      `Student Name       : ${student.fullName}`,
      `Student ID         : ${student.studentId}`,
      `Masked APAAR ID    : ${student.maskedApaarId}`,
      `Enrollment No.     : ${student.enrollmentNumber}`,
      `Verification Status: ${student.verificationStatus}`,
      `Institution        : ${student.institutionName}`,
      `Department         : ${student.department}`,
      `Course             : ${student.course}`,
      `Admission Year     : ${student.admissionYear} (Sem ${student.currentSemester})`,
      `CGPA               : ${student.cgpa.toFixed(2)}`,
      `Email / Mobile     : ${student.email} | ${student.mobile}`,
      `Location           : ${student.address}, ${student.district}, ${student.state}`,
      '',
      `Academic Records (${studentAcademics.length}):`,
      ...studentAcademics.map(
        (r) =>
          `- Sem ${r.semester} (${r.academicYear}) | ${r.subjectCode} ${r.subjectName}: ${r.obtainedMarks}/${r.maxMarks} | SGPA ${r.sgpa} | ${r.resultStatus}`
      ),
    ];
    const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${student.studentId}_profile_report.txt`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Student profile report downloaded.', 'success');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 no-print">
        <button
          type="button"
          onClick={() => navigate('/students')}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-[#142B4A]"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Student Directory
        </button>
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() =>
              navigate(`/apaar-verification?apaar=${encodeURIComponent(student.apaarIdRaw)}`)
            }
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-300 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            <ShieldCheck className="w-4 h-4 text-[#16A34A]" />
            Verify APAAR ID
          </button>
          <button
            type="button"
            onClick={() => setReportModalOpen(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#142B4A] hover:bg-[#1E3B63] text-white text-xs font-semibold"
          >
            <Download className="w-4 h-4" />
            Profile Report Preview
          </button>
        </div>
      </div>

      {/* Header Profile Card */}
      <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex items-start sm:items-center gap-4">
            <div className="w-16 h-16 rounded-xl bg-[#142B4A] text-white text-xl font-bold flex items-center justify-center shrink-0">
              {initials}
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-3">
                <h1 className="text-xl font-bold text-[#142B4A]">{student.fullName}</h1>
                <StatusBadge status={student.verificationStatus} />
              </div>
              <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500">
                <span className="font-mono-tabular font-semibold text-slate-700">
                  {student.studentId}
                </span>
                <span>·</span>
                <span>
                  APAAR ID:{' '}
                  <strong className="font-mono-tabular text-[#142B4A]">
                    {student.maskedApaarId}
                  </strong>
                </span>
                <span>·</span>
                <span>Enrollment: {student.enrollmentNumber}</span>
              </div>
              <div className="mt-1 text-xs text-slate-500">
                {student.institutionName} · {student.department} · {student.course}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4 border-t md:border-t-0 md:border-l border-slate-200 pt-4 md:pt-0 md:pl-6 shrink-0">
            <div>
              <div className="text-[11px] text-slate-400">Admission Year</div>
              <div className="text-sm font-bold text-[#142B4A] tabular-nums mt-0.5">
                {student.admissionYear}
              </div>
            </div>
            <div>
              <div className="text-[11px] text-slate-400">Semester</div>
              <div className="text-sm font-bold text-[#142B4A] tabular-nums mt-0.5">
                Sem {student.currentSemester}
              </div>
            </div>
            <div>
              <div className="text-[11px] text-slate-400">CGPA</div>
              <div className="text-sm font-bold text-[#2563EB] tabular-nums mt-0.5">
                {student.cgpa.toFixed(2)}
              </div>
            </div>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="mt-6 pt-4 border-t border-slate-200 flex flex-wrap items-center gap-1">
          {(['Overview', 'Academic Records', 'Documents', 'Verification History'] as ProfileTab[]).map(
            (tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setActiveTab(tab)}
                className={`px-4 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                  activeTab === tab
                    ? 'bg-[#142B4A] text-white'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                {tab}
              </button>
            )
          )}
        </div>
      </div>

      {/* Tab Content */}
      {activeTab === 'Overview' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white rounded-xl border border-slate-200 p-6 space-y-4">
            <h2 className="text-base font-semibold text-[#142B4A]">
              Personal &amp; Contact Information
            </h2>
            <div className="space-y-3 text-sm">
              <div className="flex items-center gap-3 text-slate-700">
                <Mail className="w-4 h-4 text-slate-400 shrink-0" />
                <span>{student.email}</span>
              </div>
              <div className="flex items-center gap-3 text-slate-700">
                <Phone className="w-4 h-4 text-slate-400 shrink-0" />
                <span className="tabular-nums">{student.mobile}</span>
              </div>
              <div className="flex items-center gap-3 text-slate-700">
                <Calendar className="w-4 h-4 text-slate-400 shrink-0" />
                <span>
                  DOB: <span className="tabular-nums">{student.dob}</span> · Gender: {student.gender}
                </span>
              </div>
              <div className="flex items-start gap-3 text-slate-700">
                <MapPin className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                <span>
                  {student.address}, {student.district}, {student.state}
                </span>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl border border-slate-200 p-6 space-y-4">
            <h2 className="text-base font-semibold text-[#142B4A]">
              Institutional &amp; APAAR Metadata
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div>
                <div className="text-slate-400">Institution</div>
                <div className="font-semibold text-slate-900 mt-1 flex items-center gap-1.5">
                  <Building2 className="w-3.5 h-3.5 text-[#2563EB] shrink-0" />
                  <span>{student.institutionName}</span>
                </div>
              </div>
              <div>
                <div className="text-slate-400">Academic Session</div>
                <div className="font-semibold text-slate-900 mt-1 tabular-nums">
                  {student.academicSession}
                </div>
              </div>
              <div>
                <div className="text-slate-400">Registration Date</div>
                <div className="font-semibold text-slate-900 mt-1 tabular-nums">
                  {student.registrationDate}
                </div>
              </div>
              <div>
                <div className="text-slate-400">Verification Reference</div>
                <div className="font-mono-tabular font-semibold text-slate-900 mt-1">
                  {student.verificationRef || 'Not assigned yet'}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'Academic Records' && (
        <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
            <h2 className="text-base font-semibold text-[#142B4A]">Semester Academic Records</h2>
            <button
              type="button"
              onClick={() =>
                navigate(`/academic-records?studentId=${encodeURIComponent(student.studentId)}`)
              }
              className="text-xs font-semibold text-[#2563EB] hover:underline"
            >
              Manage in Academic Module
            </button>
          </div>
          {studentAcademics.length === 0 ? (
            <div className="p-8 text-center text-sm text-slate-500">
              No semester subject records recorded yet for this student.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-semibold text-slate-500">
                    <th className="py-3 px-4">Year</th>
                    <th className="py-3 px-4">Sem</th>
                    <th className="py-3 px-4">Subject Code</th>
                    <th className="py-3 px-4">Subject Name</th>
                    <th className="py-3 px-4">Marks</th>
                    <th className="py-3 px-4">SGPA</th>
                    <th className="py-3 px-4">Attendance</th>
                    <th className="py-3 px-4">Result</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm">
                  {studentAcademics.map((rec) => (
                    <tr key={rec.id}>
                      <td className="py-3 px-4 text-xs tabular-nums">{rec.academicYear}</td>
                      <td className="py-3 px-4 text-xs tabular-nums">Sem {rec.semester}</td>
                      <td className="py-3 px-4 font-mono-tabular text-xs font-semibold">
                        {rec.subjectCode}
                      </td>
                      <td className="py-3 px-4 text-xs font-medium text-slate-900">
                        {rec.subjectName}
                      </td>
                      <td className="py-3 px-4 text-xs tabular-nums">
                        {rec.obtainedMarks} / {rec.maxMarks}
                      </td>
                      <td className="py-3 px-4 text-xs font-semibold tabular-nums">{rec.sgpa}</td>
                      <td className="py-3 px-4 text-xs tabular-nums">{rec.attendancePct}%</td>
                      <td className="py-3 px-4">
                        <StatusBadge status={rec.resultStatus} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {activeTab === 'Documents' && (
        <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
            <h2 className="text-base font-semibold text-[#142B4A]">Submitted Documents</h2>
            <button
              type="button"
              onClick={() => navigate('/documents')}
              className="text-xs font-semibold text-[#2563EB] hover:underline"
            >
              Open Document Manager
            </button>
          </div>
          {studentDocs.length === 0 ? (
            <div className="p-8 text-center text-sm text-slate-500">
              No uploaded documents found for {student.fullName}.
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {studentDocs.map((doc) => (
                <div
                  key={doc.id}
                  className="px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div>
                    <div className="text-sm font-medium text-slate-900">{doc.title}</div>
                    <div className="text-xs text-slate-500 mt-0.5">
                      {doc.category} · {doc.fileName} ({doc.fileSize}) · Uploaded {doc.uploadDate}
                    </div>
                  </div>
                  <StatusBadge status={doc.status} />
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {activeTab === 'Verification History' && (
        <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-200">
            <h2 className="text-base font-semibold text-[#142B4A]">
              APAAR Verification History
            </h2>
          </div>
          {studentHistory.length === 0 ? (
            <div className="p-8 text-center text-sm text-slate-500">
              No verification log entries recorded yet for this student.
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {studentHistory.map((h) => (
                <div
                  key={h.id}
                  className="px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div>
                    <div className="text-xs font-mono-tabular font-semibold text-[#142B4A]">
                      {h.referenceId}
                    </div>
                    <div className="text-xs text-slate-600 mt-1">{h.notes}</div>
                    <div className="text-[11px] text-slate-400 mt-0.5">
                      Checked by {h.checkedBy} · {h.checkedAt}
                    </div>
                  </div>
                  <StatusBadge status={h.outcome} />
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Downloadable Profile Report Preview Modal */}
      <Modal
        isOpen={reportModalOpen}
        onClose={() => setReportModalOpen(false)}
        title="Student Profile Report Preview"
        subtitle="Printable institutional academic & APAAR summary"
        maxWidth="lg"
      >
        <div className="space-y-5 text-sm">
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between">
            <div>
              <div className="text-xs font-semibold text-[#2563EB]">APAAR CONNECT</div>
              <div className="text-lg font-bold text-[#142B4A] mt-0.5">{student.fullName}</div>
              <div className="text-xs text-slate-500">
                {student.studentId} · {student.maskedApaarId}
              </div>
            </div>
            <StatusBadge status={student.verificationStatus} />
          </div>

          <div className="grid grid-cols-2 gap-3 text-xs">
            <div className="p-3 rounded-lg border border-slate-200">
              <div className="text-slate-400">Institution</div>
              <div className="font-semibold text-slate-900 mt-0.5">{student.institutionName}</div>
            </div>
            <div className="p-3 rounded-lg border border-slate-200">
              <div className="text-slate-400">Program &amp; Department</div>
              <div className="font-semibold text-slate-900 mt-0.5">
                {student.course} ({student.department})
              </div>
            </div>
            <div className="p-3 rounded-lg border border-slate-200">
              <div className="text-slate-400">Enrollment Number</div>
              <div className="font-mono-tabular font-semibold text-slate-900 mt-0.5">
                {student.enrollmentNumber}
              </div>
            </div>
            <div className="p-3 rounded-lg border border-slate-200">
              <div className="text-slate-400">Cumulative GPA</div>
              <div className="font-bold text-[#142B4A] mt-0.5 tabular-nums">
                {student.cgpa.toFixed(2)}
              </div>
            </div>
          </div>

          <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-200">
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              <Printer className="w-3.5 h-3.5" />
              Print View
            </button>
            <button
              type="button"
              onClick={handleDownloadTextReport}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#2563EB] text-white text-xs font-semibold hover:bg-blue-700"
            >
              <Download className="w-3.5 h-3.5" />
              Download Report
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
};
