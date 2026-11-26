import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Search,
  Download,
  UserPlus,
  Eye,
  Edit3,
  ShieldCheck,
  BookOpen,
  Trash2,
  FilterX,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { COURSES, DEPARTMENTS, INDIAN_STATES } from '../data/mockData';
import { Student, VerificationStatus } from '../types';
import { StatusBadge } from '../components/StatusBadge';
import { DataTablePagination } from '../components/DataTablePagination';
import { Modal } from '../components/Modal';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { exportToCsv, maskApaarId } from '../utils/csvExport';

const PAGE_SIZE = 8;

export const StudentsPage: React.FC = () => {
  const { students, institutions, addStudent, updateStudent, deleteStudent, showToast } = useApp();
  const navigate = useNavigate();

  const [query, setQuery] = useState('');
  const [institutionFilter, setInstitutionFilter] = useState('ALL');
  const [departmentFilter, setDepartmentFilter] = useState('ALL');
  const [courseFilter, setCourseFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [currentPage, setCurrentPage] = useState(1);

  const [addOpen, setAddOpen] = useState(false);
  const [editingStudent, setEditingStudent] = useState<Student | null>(null);
  const [deletingStudent, setDeletingStudent] = useState<Student | null>(null);

  const [formState, setFormState] = useState({
    fullName: '',
    dob: '2004-06-15',
    gender: 'Male' as Student['gender'],
    email: '',
    mobile: '',
    address: '',
    state: 'Maharashtra',
    district: 'Pune',
    apaarInput: '',
    enrollmentNumber: '',
    verificationStatus: 'PENDING' as VerificationStatus,
    institutionId: institutions[0]?.id || '',
    department: DEPARTMENTS[0],
    course: COURSES[0],
    admissionYear: '2024',
    currentSemester: 4,
    academicSession: '2025-26',
    cgpa: 8.2,
  });

  const filteredStudents = useMemo(() => {
    const q = query.trim().toLowerCase();
    return students.filter((s) => {
      const matchesQuery =
        !q ||
        s.fullName.toLowerCase().includes(q) ||
        s.studentId.toLowerCase().includes(q) ||
        s.maskedApaarId.toLowerCase().includes(q) ||
        s.apaarIdRaw.toLowerCase().includes(q) ||
        s.enrollmentNumber.toLowerCase().includes(q);
      const matchesInst = institutionFilter === 'ALL' || s.institutionName === institutionFilter;
      const matchesDept = departmentFilter === 'ALL' || s.department === departmentFilter;
      const matchesCourse = courseFilter === 'ALL' || s.course === courseFilter;
      const matchesStatus = statusFilter === 'ALL' || s.verificationStatus === statusFilter;
      return matchesQuery && matchesInst && matchesDept && matchesCourse && matchesStatus;
    });
  }, [students, query, institutionFilter, departmentFilter, courseFilter, statusFilter]);

  const paginatedStudents = useMemo(() => {
    const start = (currentPage - 1) * PAGE_SIZE;
    return filteredStudents.slice(start, start + PAGE_SIZE);
  }, [filteredStudents, currentPage]);

  const resetFilters = () => {
    setQuery('');
    setInstitutionFilter('ALL');
    setDepartmentFilter('ALL');
    setCourseFilter('ALL');
    setStatusFilter('ALL');
    setCurrentPage(1);
  };

  const handleExportCsv = () => {
    exportToCsv(
      `apaar_connect_students_${new Date().toISOString().split('T')[0]}.csv`,
      [
        'Student ID',
        'Student Name',
        'Masked APAAR ID',
        'Enrollment No',
        'Institution',
        'Department',
        'Course',
        'Admission Year',
        'Verification Status',
      ],
      filteredStudents.map((s) => [
        s.studentId,
        s.fullName,
        s.maskedApaarId,
        s.enrollmentNumber,
        s.institutionName,
        s.department,
        s.course,
        s.admissionYear,
        s.verificationStatus,
      ])
    );
    showToast(`Exported ${filteredStudents.length} student records to CSV.`, 'success');
  };

  const openAddModal = () => {
    setFormState({
      fullName: '',
      dob: '2004-06-15',
      gender: 'Male',
      email: '',
      mobile: '',
      address: '',
      state: 'Maharashtra',
      district: 'Pune',
      apaarInput: '',
      enrollmentNumber: '',
      verificationStatus: 'PENDING',
      institutionId: institutions[0]?.id || '',
      department: DEPARTMENTS[0],
      course: COURSES[0],
      admissionYear: '2024',
      currentSemester: 4,
      academicSession: '2025-26',
      cgpa: 8.2,
    });
    setAddOpen(true);
  };

  const openEditModal = (stu: Student) => {
    setEditingStudent(stu);
    setFormState({
      fullName: stu.fullName,
      dob: stu.dob,
      gender: stu.gender,
      email: stu.email,
      mobile: stu.mobile,
      address: stu.address,
      state: stu.state,
      district: stu.district,
      apaarInput: stu.apaarIdRaw,
      enrollmentNumber: stu.enrollmentNumber,
      verificationStatus: stu.verificationStatus,
      institutionId: stu.institutionId,
      department: stu.department,
      course: stu.course,
      admissionYear: stu.admissionYear,
      currentSemester: stu.currentSemester,
      academicSession: stu.academicSession,
      cgpa: stu.cgpa,
    });
  };

  const handleSaveStudent = (e: React.FormEvent) => {
    e.preventDefault();
    const inst = institutions.find((i) => i.id === formState.institutionId) || institutions[0];
    const { raw, masked } = maskApaarId(formState.apaarInput || String(Math.floor(100000000000 + Math.random() * 899999999999)));

    if (editingStudent) {
      updateStudent(editingStudent.id, {
        fullName: formState.fullName,
        dob: formState.dob,
        gender: formState.gender,
        email: formState.email,
        mobile: formState.mobile,
        address: formState.address,
        state: formState.state,
        district: formState.district,
        apaarIdRaw: raw,
        maskedApaarId: masked,
        enrollmentNumber: formState.enrollmentNumber,
        verificationStatus: formState.verificationStatus,
        institutionId: inst?.id || '',
        institutionName: inst?.name || '',
        department: formState.department,
        course: formState.course,
        admissionYear: formState.admissionYear,
        currentSemester: Number(formState.currentSemester),
        academicSession: formState.academicSession,
        cgpa: Number(formState.cgpa),
      });
      setEditingStudent(null);
    } else {
      addStudent({
        fullName: formState.fullName,
        dob: formState.dob,
        gender: formState.gender,
        email: formState.email,
        mobile: formState.mobile,
        address: formState.address || 'Academic Campus Hostel',
        state: formState.state,
        district: formState.district,
        apaarIdRaw: raw,
        maskedApaarId: masked,
        enrollmentNumber: formState.enrollmentNumber,
        verificationStatus: formState.verificationStatus,
        institutionId: inst?.id || '',
        institutionName: inst?.name || '',
        department: formState.department,
        course: formState.course,
        admissionYear: formState.admissionYear,
        currentSemester: Number(formState.currentSemester),
        academicSession: formState.academicSession,
        cgpa: Number(formState.cgpa),
      });
      setAddOpen(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#142B4A] tracking-tight">Student Management</h1>
          <p className="text-sm text-slate-500 mt-1">
            Search, filter, update, and verify student academic records across institutions.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 text-xs font-semibold transition-colors whitespace-nowrap"
          >
            <Download className="w-4 h-4" />
            Export CSV
          </button>
          <button
            type="button"
            onClick={openAddModal}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#2563EB] hover:bg-blue-700 text-white text-xs font-semibold transition-colors whitespace-nowrap"
          >
            <UserPlus className="w-4 h-4" />
            Add New Student
          </button>
        </div>
      </div>

      {/* Filters Card */}
      <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-[0_1px_2px_rgba(15,23,42,0.04)] space-y-3">
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-5 gap-3">
          <div className="relative xl:col-span-2">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setCurrentPage(1);
              }}
              placeholder="Search by Student Name, Student ID, or APAAR ID..."
              className="w-full pl-9 pr-3 py-2 text-sm border border-slate-200 rounded-lg focus:border-[#2563EB] focus:outline-none"
            />
          </div>

          <select
            value={institutionFilter}
            onChange={(e) => {
              setInstitutionFilter(e.target.value);
              setCurrentPage(1);
            }}
            aria-label="Filter by institution"
            className="px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white text-slate-700 focus:border-[#2563EB] focus:outline-none"
          >
            <option value="ALL">All Institutions</option>
            {institutions.map((inst) => (
              <option key={inst.id} value={inst.name}>
                {inst.name}
              </option>
            ))}
          </select>

          <select
            value={departmentFilter}
            onChange={(e) => {
              setDepartmentFilter(e.target.value);
              setCurrentPage(1);
            }}
            aria-label="Filter by department"
            className="px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white text-slate-700 focus:border-[#2563EB] focus:outline-none"
          >
            <option value="ALL">All Departments</option>
            {DEPARTMENTS.map((dept) => (
              <option key={dept} value={dept}>
                {dept}
              </option>
            ))}
          </select>

          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setCurrentPage(1);
            }}
            aria-label="Filter by verification status"
            className="px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white text-slate-700 focus:border-[#2563EB] focus:outline-none"
          >
            <option value="ALL">All Statuses</option>
            <option value="VERIFIED">VERIFIED</option>
            <option value="PENDING">PENDING</option>
            <option value="REJECTED">REJECTED</option>
          </select>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <div className="flex items-center gap-3">
            <select
              value={courseFilter}
              onChange={(e) => {
                setCourseFilter(e.target.value);
                setCurrentPage(1);
              }}
              aria-label="Filter by course"
              className="px-3 py-1.5 text-xs border border-slate-200 rounded-lg bg-white text-slate-700 focus:border-[#2563EB] focus:outline-none"
            >
              <option value="ALL">All Courses</option>
              {COURSES.map((course) => (
                <option key={course} value={course}>
                  {course}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-[#142B4A]"
            >
              <FilterX className="w-3.5 h-3.5" />
              Clear Filters
            </button>
          </div>
          <div className="text-xs text-slate-500 tabular-nums">
            {filteredStudents.length} matching students
          </div>
        </div>
      </div>

      {/* Students Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-[0_1px_2px_rgba(15,23,42,0.04)] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/80 border-b border-slate-200 text-[11px] font-semibold text-slate-500">
                <th className="py-3 px-4">Student ID</th>
                <th className="py-3 px-4">Student Name</th>
                <th className="py-3 px-4">Masked APAAR ID</th>
                <th className="py-3 px-4">Institution</th>
                <th className="py-3 px-4">Department</th>
                <th className="py-3 px-4">Course</th>
                <th className="py-3 px-4">Admission Year</th>
                <th className="py-3 px-4">Verification Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {paginatedStudents.length === 0 ? (
                <tr>
                  <td colSpan={9} className="py-12 text-center">
                    <div className="text-sm font-medium text-slate-700">
                      No student records match your current search or filter criteria.
                    </div>
                    <button
                      type="button"
                      onClick={resetFilters}
                      className="mt-3 px-4 py-2 rounded-lg text-xs font-semibold bg-[#2563EB] text-white hover:bg-blue-700"
                    >
                      Reset Filters
                    </button>
                  </td>
                </tr>
              ) : (
                paginatedStudents.map((stu) => (
                  <tr key={stu.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="py-3 px-4 font-mono-tabular text-xs font-semibold text-[#142B4A] whitespace-nowrap">
                      {stu.studentId}
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => navigate(`/students/${stu.id}`)}
                        className="font-medium text-slate-900 hover:text-[#2563EB] text-left"
                      >
                        {stu.fullName}
                      </button>
                      <div className="text-[11px] text-slate-400">{stu.email}</div>
                    </td>
                    <td className="py-3 px-4 font-mono-tabular text-xs text-slate-700 whitespace-nowrap">
                      {stu.maskedApaarId}
                    </td>
                    <td className="py-3 px-4 text-xs text-slate-600 max-w-[190px] truncate">
                      {stu.institutionName}
                    </td>
                    <td className="py-3 px-4 text-xs text-slate-600 max-w-[150px] truncate">
                      {stu.department}
                    </td>
                    <td className="py-3 px-4 text-xs text-slate-600 max-w-[160px] truncate">
                      {stu.course}
                    </td>
                    <td className="py-3 px-4 text-xs text-slate-600 tabular-nums whitespace-nowrap">
                      {stu.admissionYear}
                    </td>
                    <td className="py-3 px-4">
                      <StatusBadge status={stu.verificationStatus} />
                    </td>
                    <td className="py-3 px-4 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => navigate(`/students/${stu.id}`)}
                          title="View Profile"
                          className="p-1.5 rounded-lg text-slate-500 hover:text-[#2563EB] hover:bg-blue-50 transition-colors"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => openEditModal(stu)}
                          title="Edit Student"
                          className="p-1.5 rounded-lg text-slate-500 hover:text-[#142B4A] hover:bg-slate-100 transition-colors"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            navigate(`/apaar-verification?apaar=${encodeURIComponent(stu.apaarIdRaw)}`)
                          }
                          title="Verify APAAR ID"
                          className="p-1.5 rounded-lg text-slate-500 hover:text-[#16A34A] hover:bg-emerald-50 transition-colors"
                        >
                          <ShieldCheck className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            navigate(`/academic-records?studentId=${encodeURIComponent(stu.studentId)}`)
                          }
                          title="View Academic Records"
                          className="p-1.5 rounded-lg text-slate-500 hover:text-[#2563EB] hover:bg-blue-50 transition-colors"
                        >
                          <BookOpen className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeletingStudent(stu)}
                          title="Delete Student"
                          className="p-1.5 rounded-lg text-slate-500 hover:text-[#DC2626] hover:bg-red-50 transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <DataTablePagination
          currentPage={currentPage}
          totalItems={filteredStudents.length}
          pageSize={PAGE_SIZE}
          onPageChange={setCurrentPage}
        />
      </div>

      {/* Add / Edit Student Modal */}
      <Modal
        isOpen={addOpen || Boolean(editingStudent)}
        onClose={() => {
          setAddOpen(false);
          setEditingStudent(null);
        }}
        title={editingStudent ? `Edit Student — ${editingStudent.studentId}` : 'Add New Student'}
        subtitle={
          editingStudent
            ? 'Update institutional, demographic, or APAAR linkage fields.'
            : 'Quick-register a student or use the full 4-section Registration Form.'
        }
        maxWidth="lg"
      >
        <form onSubmit={handleSaveStudent} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Full Name *
              </label>
              <input
                type="text"
                required
                value={formState.fullName}
                onChange={(e) => setFormState({ ...formState, fullName: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:border-[#2563EB] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Email Address *
              </label>
              <input
                type="email"
                required
                value={formState.email}
                onChange={(e) => setFormState({ ...formState, email: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:border-[#2563EB] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Mobile Number *
              </label>
              <input
                type="text"
                required
                value={formState.mobile}
                onChange={(e) => setFormState({ ...formState, mobile: e.target.value })}
                placeholder="+91 98XXXXXXXX"
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:border-[#2563EB] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                APAAR ID (12 digits) *
              </label>
              <input
                type="text"
                required
                value={formState.apaarInput}
                onChange={(e) => setFormState({ ...formState, apaarInput: e.target.value })}
                placeholder="e.g. 4829-1104-8392"
                className="w-full px-3 py-2 text-sm font-mono-tabular border border-slate-300 rounded-lg focus:border-[#2563EB] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Enrollment Number *
              </label>
              <input
                type="text"
                required
                value={formState.enrollmentNumber}
                onChange={(e) => setFormState({ ...formState, enrollmentNumber: e.target.value })}
                placeholder="e.g. PIET24CS019"
                className="w-full px-3 py-2 text-sm font-mono-tabular border border-slate-300 rounded-lg focus:border-[#2563EB] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Institution *
              </label>
              <select
                value={formState.institutionId}
                onChange={(e) => setFormState({ ...formState, institutionId: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white focus:border-[#2563EB] focus:outline-none"
              >
                {institutions.map((i) => (
                  <option key={i.id} value={i.id}>
                    {i.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Department *
              </label>
              <select
                value={formState.department}
                onChange={(e) => setFormState({ ...formState, department: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white focus:border-[#2563EB] focus:outline-none"
              >
                {DEPARTMENTS.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Course *
              </label>
              <select
                value={formState.course}
                onChange={(e) => setFormState({ ...formState, course: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white focus:border-[#2563EB] focus:outline-none"
              >
                {COURSES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                State *
              </label>
              <select
                value={formState.state}
                onChange={(e) => setFormState({ ...formState, state: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white focus:border-[#2563EB] focus:outline-none"
              >
                {INDIAN_STATES.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Admission Year *
              </label>
              <input
                type="text"
                required
                value={formState.admissionYear}
                onChange={(e) => setFormState({ ...formState, admissionYear: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:border-[#2563EB] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Verification Status
              </label>
              <select
                value={formState.verificationStatus}
                onChange={(e) =>
                  setFormState({
                    ...formState,
                    verificationStatus: e.target.value as VerificationStatus,
                  })
                }
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white focus:border-[#2563EB] focus:outline-none"
              >
                <option value="VERIFIED">VERIFIED</option>
                <option value="PENDING">PENDING</option>
                <option value="REJECTED">REJECTED</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                District
              </label>
              <input
                type="text"
                value={formState.district}
                onChange={(e) => setFormState({ ...formState, district: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:border-[#2563EB] focus:outline-none"
              />
            </div>
          </div>

          <div className="pt-3 border-t border-slate-200 flex items-center justify-between">
            {!editingStudent ? (
              <button
                type="button"
                onClick={() => {
                  setAddOpen(false);
                  navigate('/register-student');
                }}
                className="text-xs font-medium text-[#2563EB] hover:underline"
              >
                Open Full 4-Section Registration Form
              </button>
            ) : (
              <span />
            )}
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setAddOpen(false);
                  setEditingStudent(null);
                }}
                className="px-4 py-2 rounded-lg text-xs font-medium border border-slate-300 text-slate-700 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-lg text-xs font-semibold bg-[#2563EB] text-white hover:bg-blue-700"
              >
                {editingStudent ? 'Save Changes' : 'Save Student'}
              </button>
            </div>
          </div>
        </form>
      </Modal>

      {/* Delete Confirmation */}
      <ConfirmDialog
        isOpen={Boolean(deletingStudent)}
        onClose={() => setDeletingStudent(null)}
        onConfirm={() => {
          if (deletingStudent) deleteStudent(deletingStudent.id);
        }}
        title="Delete Student Record"
        message={`Are you sure you want to delete ${deletingStudent?.fullName} (${deletingStudent?.studentId})? This removes the student from the local prototype registry.`}
        confirmLabel="Delete Student"
        variant="danger"
      />
    </div>
  );
};
