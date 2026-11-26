import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  User,
  ShieldCheck,
  GraduationCap,
  FileUp,
  CheckCircle2,
  RotateCcw,
  Save,
  X,
  FileText,
  Trash2,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { COURSES, DEPARTMENTS, INDIAN_STATES } from '../data/mockData';
import { DocumentCategory, Student, VerificationStatus } from '../types';
import { maskApaarId } from '../utils/csvExport';

interface UploadedDocSlot {
  category: DocumentCategory;
  label: string;
  fileName?: string;
  fileSize?: string;
  fileType?: string;
  previewUrl?: string;
}

const INITIAL_DOC_SLOTS: UploadedDocSlot[] = [
  { category: 'Identity Documents', label: 'Student Identity Document' },
  { category: 'Academic Certificates', label: 'Academic Certificates' },
  { category: 'Admission Documents', label: 'Admission Documents' },
  { category: 'Mark Sheets', label: 'Mark Sheets' },
];

export const StudentRegistrationPage: React.FC = () => {
  const { institutions, addStudent, addDocument, showToast } = useApp();
  const navigate = useNavigate();

  const [fullName, setFullName] = useState('');
  const [dob, setDob] = useState('');
  const [gender, setGender] = useState<Student['gender']>('Male');
  const [email, setEmail] = useState('');
  const [mobile, setMobile] = useState('');
  const [address, setAddress] = useState('');
  const [state, setState] = useState('Maharashtra');
  const [district, setDistrict] = useState('');

  const [apaarInput, setApaarInput] = useState('');
  const [enrollmentNumber, setEnrollmentNumber] = useState('');
  const [verificationStatus, setVerificationStatus] = useState<VerificationStatus>('PENDING');

  const [institutionId, setInstitutionId] = useState(institutions[0]?.id || '');
  const [department, setDepartment] = useState(DEPARTMENTS[0]);
  const [course, setCourse] = useState(COURSES[0]);
  const [admissionYear, setAdmissionYear] = useState('2025');
  const [currentSemester, setCurrentSemester] = useState(2);
  const [academicSession, setAcademicSession] = useState('2025-26');

  const [docSlots, setDocSlots] = useState<UploadedDocSlot[]>(INITIAL_DOC_SLOTS);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const handleFileChange = (index: number, file: File | null) => {
    if (!file) return;
    const previewUrl = URL.createObjectURL(file);
    const sizeKb = Math.max(1, Math.round(file.size / 1024));
    setDocSlots((prev) =>
      prev.map((slot, i) =>
        i === index
          ? {
              ...slot,
              fileName: file.name,
              fileSize: `${sizeKb} KB`,
              fileType: file.type || 'application/pdf',
              previewUrl,
            }
          : slot
      )
    );
  };

  const clearDocSlot = (index: number) => {
    setDocSlots((prev) =>
      prev.map((slot, i) =>
        i === index ? { category: slot.category, label: slot.label } : slot
      )
    );
  };

  const validate = (): boolean => {
    const nextErrors: Record<string, string> = {};
    if (!fullName.trim()) nextErrors.fullName = 'Full name is required.';
    if (!dob) nextErrors.dob = 'Date of birth is required.';
    if (!email.trim() || !email.includes('@')) nextErrors.email = 'Valid email address is required.';
    if (!mobile.trim() || mobile.replace(/\D/g, '').length < 10)
      nextErrors.mobile = 'Valid 10-digit mobile number is required.';
    if (!address.trim()) nextErrors.address = 'Address is required.';
    if (!district.trim()) nextErrors.district = 'District is required.';
    if (!apaarInput.trim() || apaarInput.replace(/\D/g, '').length !== 12)
      nextErrors.apaarInput = 'Enter a 12-digit APAAR ID (e.g. 482911048392).';
    if (!enrollmentNumber.trim()) nextErrors.enrollmentNumber = 'Enrollment number is required.';
    if (!institutionId) nextErrors.institutionId = 'Select an institution.';
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleReset = () => {
    setFullName('');
    setDob('');
    setGender('Male');
    setEmail('');
    setMobile('');
    setAddress('');
    setState('Maharashtra');
    setDistrict('');
    setApaarInput('');
    setEnrollmentNumber('');
    setVerificationStatus('PENDING');
    setInstitutionId(institutions[0]?.id || '');
    setDepartment(DEPARTMENTS[0]);
    setCourse(COURSES[0]);
    setAdmissionYear('2025');
    setCurrentSemester(2);
    setAcademicSession('2025-26');
    setDocSlots(INITIAL_DOC_SLOTS);
    setErrors({});
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) {
      showToast('Please correct the highlighted required fields.', 'error');
      return;
    }

    const inst = institutions.find((i) => i.id === institutionId) || institutions[0];
    const { raw, masked } = maskApaarId(apaarInput);

    const created = addStudent({
      fullName: fullName.trim(),
      dob,
      gender,
      email: email.trim(),
      mobile: mobile.trim(),
      address: address.trim(),
      state,
      district: district.trim(),
      apaarIdRaw: raw,
      maskedApaarId: masked,
      enrollmentNumber: enrollmentNumber.trim().toUpperCase(),
      verificationStatus,
      institutionId: inst?.id || '',
      institutionName: inst?.name || '',
      department,
      course,
      admissionYear,
      currentSemester: Number(currentSemester),
      academicSession,
      cgpa: 8.0,
    });

    docSlots.forEach((slot) => {
      if (slot.fileName) {
        addDocument({
          studentId: created.studentId,
          studentName: created.fullName,
          title: `${slot.label} — ${created.fullName}`,
          category: slot.category,
          fileName: slot.fileName,
          fileSize: slot.fileSize || '250 KB',
          fileType: slot.fileType || 'application/pdf',
          status: 'PENDING',
          previewUrl: slot.previewUrl,
        });
      }
    });

    navigate('/students');
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#142B4A] tracking-tight">
            Student Registration
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Enroll a student and link their APAAR academic identity with supporting documents.
          </p>
        </div>
        <button
          type="button"
          onClick={() => navigate('/students')}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-300 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50 self-start sm:self-auto"
        >
          <X className="w-4 h-4" />
          Back to Directory
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6" noValidate>
        {/* SECTION A: Personal Information */}
        <section className="bg-white rounded-xl border border-slate-200 p-6 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
          <div className="flex items-center gap-2.5 pb-4 mb-5 border-b border-slate-100">
            <div className="w-8 h-8 rounded-lg bg-blue-50 text-[#2563EB] flex items-center justify-center">
              <User className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-base font-semibold text-[#142B4A]">
                Section A. Personal Information
              </h2>
              <p className="text-xs text-slate-500">
                Demographic identity details matching student enrollment records
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div className="sm:col-span-2 lg:col-span-1">
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Full Name <span className="text-[#DC2626]">*</span>
              </label>
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="e.g. Aarav Deshmukh"
                className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg focus:border-[#2563EB] focus:outline-none"
              />
              {errors.fullName && (
                <p className="text-xs text-[#DC2626] mt-1">{errors.fullName}</p>
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Date of Birth <span className="text-[#DC2626]">*</span>
              </label>
              <input
                type="date"
                value={dob}
                onChange={(e) => setDob(e.target.value)}
                className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg focus:border-[#2563EB] focus:outline-none"
              />
              {errors.dob && <p className="text-xs text-[#DC2626] mt-1">{errors.dob}</p>}
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Gender <span className="text-[#DC2626]">*</span>
              </label>
              <select
                value={gender}
                onChange={(e) => setGender(e.target.value as Student['gender'])}
                className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg bg-white focus:border-[#2563EB] focus:outline-none"
              >
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Other">Other</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Email Address <span className="text-[#DC2626]">*</span>
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="student@institution.edu.in"
                className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg focus:border-[#2563EB] focus:outline-none"
              />
              {errors.email && <p className="text-xs text-[#DC2626] mt-1">{errors.email}</p>}
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Mobile Number <span className="text-[#DC2626]">*</span>
              </label>
              <input
                type="tel"
                value={mobile}
                onChange={(e) => setMobile(e.target.value)}
                placeholder="+91 98230 00000"
                className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg focus:border-[#2563EB] focus:outline-none"
              />
              {errors.mobile && <p className="text-xs text-[#DC2626] mt-1">{errors.mobile}</p>}
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                State <span className="text-[#DC2626]">*</span>
              </label>
              <select
                value={state}
                onChange={(e) => setState(e.target.value)}
                className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg bg-white focus:border-[#2563EB] focus:outline-none"
              >
                {INDIAN_STATES.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                District <span className="text-[#DC2626]">*</span>
              </label>
              <input
                type="text"
                value={district}
                onChange={(e) => setDistrict(e.target.value)}
                placeholder="e.g. Pune"
                className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg focus:border-[#2563EB] focus:outline-none"
              />
              {errors.district && (
                <p className="text-xs text-[#DC2626] mt-1">{errors.district}</p>
              )}
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Residential Address <span className="text-[#DC2626]">*</span>
              </label>
              <input
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="House / Flat No., Street, Locality, PIN Code"
                className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg focus:border-[#2563EB] focus:outline-none"
              />
              {errors.address && (
                <p className="text-xs text-[#DC2626] mt-1">{errors.address}</p>
              )}
            </div>
          </div>
        </section>

        {/* SECTION B: APAAR Information */}
        <section className="bg-white rounded-xl border border-slate-200 p-6 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
          <div className="flex items-center gap-2.5 pb-4 mb-5 border-b border-slate-100">
            <div className="w-8 h-8 rounded-lg bg-emerald-50 text-[#16A34A] flex items-center justify-center">
              <ShieldCheck className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-base font-semibold text-[#142B4A]">
                Section B. APAAR Information
              </h2>
              <p className="text-xs text-slate-500">
                12-digit Academic Bank of Credits / APAAR linkage identifier (stored masked)
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                APAAR ID (12 Digits) <span className="text-[#DC2626]">*</span>
              </label>
              <input
                type="text"
                value={apaarInput}
                onChange={(e) => setApaarInput(e.target.value)}
                placeholder="XXXX-XXXX-XXXX"
                className="w-full px-3.5 py-2 text-sm font-mono-tabular border border-slate-300 rounded-lg focus:border-[#2563EB] focus:outline-none"
              />
              {errors.apaarInput && (
                <p className="text-xs text-[#DC2626] mt-1">{errors.apaarInput}</p>
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Enrollment Number <span className="text-[#DC2626]">*</span>
              </label>
              <input
                type="text"
                value={enrollmentNumber}
                onChange={(e) => setEnrollmentNumber(e.target.value)}
                placeholder="e.g. PIET25CS044"
                className="w-full px-3.5 py-2 text-sm font-mono-tabular border border-slate-300 rounded-lg focus:border-[#2563EB] focus:outline-none"
              />
              {errors.enrollmentNumber && (
                <p className="text-xs text-[#DC2626] mt-1">{errors.enrollmentNumber}</p>
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                APAAR Verification Status
              </label>
              <select
                value={verificationStatus}
                onChange={(e) => setVerificationStatus(e.target.value as VerificationStatus)}
                className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg bg-white focus:border-[#2563EB] focus:outline-none"
              >
                <option value="PENDING">PENDING</option>
                <option value="VERIFIED">VERIFIED</option>
                <option value="REJECTED">REJECTED</option>
              </select>
            </div>
          </div>
        </section>

        {/* SECTION C: Academic Information */}
        <section className="bg-white rounded-xl border border-slate-200 p-6 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
          <div className="flex items-center gap-2.5 pb-4 mb-5 border-b border-slate-100">
            <div className="w-8 h-8 rounded-lg bg-slate-100 text-[#142B4A] flex items-center justify-center">
              <GraduationCap className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-base font-semibold text-[#142B4A]">
                Section C. Academic Information
              </h2>
              <p className="text-xs text-slate-500">
                Institution, engineering program, and current semester registration
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div className="sm:col-span-2 lg:col-span-1">
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Institution <span className="text-[#DC2626]">*</span>
              </label>
              <select
                value={institutionId}
                onChange={(e) => setInstitutionId(e.target.value)}
                className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg bg-white focus:border-[#2563EB] focus:outline-none"
              >
                {institutions.map((i) => (
                  <option key={i.id} value={i.id}>
                    {i.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Department <span className="text-[#DC2626]">*</span>
              </label>
              <select
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg bg-white focus:border-[#2563EB] focus:outline-none"
              >
                {DEPARTMENTS.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Course <span className="text-[#DC2626]">*</span>
              </label>
              <select
                value={course}
                onChange={(e) => setCourse(e.target.value)}
                className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg bg-white focus:border-[#2563EB] focus:outline-none"
              >
                {COURSES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Admission Year <span className="text-[#DC2626]">*</span>
              </label>
              <select
                value={admissionYear}
                onChange={(e) => setAdmissionYear(e.target.value)}
                className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg bg-white focus:border-[#2563EB] focus:outline-none"
              >
                <option value="2026">2026</option>
                <option value="2025">2025</option>
                <option value="2024">2024</option>
                <option value="2023">2023</option>
                <option value="2022">2022</option>
                <option value="2021">2021</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Current Semester <span className="text-[#DC2626]">*</span>
              </label>
              <select
                value={currentSemester}
                onChange={(e) => setCurrentSemester(Number(e.target.value))}
                className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg bg-white focus:border-[#2563EB] focus:outline-none"
              >
                {[1, 2, 3, 4, 5, 6, 7, 8].map((sem) => (
                  <option key={sem} value={sem}>
                    Semester {sem}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Academic Session <span className="text-[#DC2626]">*</span>
              </label>
              <select
                value={academicSession}
                onChange={(e) => setAcademicSession(e.target.value)}
                className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg bg-white focus:border-[#2563EB] focus:outline-none"
              >
                <option value="2025-26">2025-26</option>
                <option value="2024-25">2024-25</option>
                <option value="2026-27">2026-27</option>
              </select>
            </div>
          </div>
        </section>

        {/* SECTION D: Documents */}
        <section className="bg-white rounded-xl border border-slate-200 p-6 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
          <div className="flex items-center gap-2.5 pb-4 mb-5 border-b border-slate-100">
            <div className="w-8 h-8 rounded-lg bg-amber-50 text-[#F59E0B] flex items-center justify-center">
              <FileUp className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-base font-semibold text-[#142B4A]">Section D. Documents</h2>
              <p className="text-xs text-slate-500">
                Attach PDF or image scans for verification review (local browser preview)
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {docSlots.map((slot, idx) => (
              <div
                key={slot.category}
                className="p-4 rounded-xl border border-dashed border-slate-300 bg-slate-50/60 flex flex-col justify-between gap-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="text-xs font-semibold text-[#142B4A]">{slot.label}</div>
                    <div className="text-[11px] text-slate-500 mt-0.5">{slot.category}</div>
                  </div>
                  {slot.fileName && (
                    <CheckCircle2 className="w-4 h-4 text-[#16A34A] shrink-0" />
                  )}
                </div>

                {slot.fileName ? (
                  <div className="flex items-center justify-between gap-2 px-3 py-2 bg-white rounded-lg border border-slate-200 text-xs">
                    <div className="flex items-center gap-2 min-w-0">
                      <FileText className="w-4 h-4 text-[#2563EB] shrink-0" />
                      <span className="truncate font-medium text-slate-800">{slot.fileName}</span>
                      <span className="text-slate-400 shrink-0">{slot.fileSize}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => clearDocSlot(idx)}
                      className="text-slate-400 hover:text-[#DC2626] p-1"
                      aria-label="Remove uploaded file"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ) : (
                  <label className="inline-flex items-center justify-center gap-2 px-3 py-2 rounded-lg bg-white border border-slate-200 hover:border-[#2563EB] text-xs font-medium text-slate-700 cursor-pointer transition-colors">
                    <FileUp className="w-3.5 h-3.5 text-[#2563EB]" />
                    <span>Select File (PDF, JPG, PNG)</span>
                    <input
                      type="file"
                      accept=".pdf,.jpg,.jpeg,.png"
                      className="hidden"
                      onChange={(e) => handleFileChange(idx, e.target.files?.[0] || null)}
                    />
                  </label>
                )}
              </div>
            ))}
          </div>
        </section>

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center justify-end gap-3 pt-2">
          <button
            type="button"
            onClick={() => navigate('/students')}
            className="px-4 py-2.5 rounded-xl border border-slate-300 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-slate-300 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset Form
          </button>
          <button
            type="submit"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#2563EB] hover:bg-blue-700 text-white text-xs font-semibold transition-colors shadow-sm"
          >
            <Save className="w-4 h-4" />
            Save Student
          </button>
        </div>
      </form>
    </div>
  );
};
