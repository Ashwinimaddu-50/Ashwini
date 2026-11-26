import React, { useMemo, useState } from 'react';
import {
  Search,
  Building2,
  Plus,
  Eye,
  Edit3,
  MapPin,
  Mail,
  Phone,
  BookOpen,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { COURSES, DEPARTMENTS, INDIAN_STATES } from '../data/mockData';
import { Institution } from '../types';
import { StatusBadge } from '../components/StatusBadge';
import { Modal } from '../components/Modal';

export const InstitutionsPage: React.FC = () => {
  const { institutions, addInstitution, updateInstitution, showToast } = useApp();

  const [query, setQuery] = useState('');
  const [formOpen, setFormOpen] = useState(false);
  const [editingInst, setEditingInst] = useState<Institution | null>(null);
  const [viewingInst, setViewingInst] = useState<Institution | null>(null);
  const [newDeptInput, setNewDeptInput] = useState('');
  const [newCourseInput, setNewCourseInput] = useState('');

  const [formState, setFormState] = useState({
    name: '',
    aicteRef: '',
    institutionCode: '',
    type: 'Private Autonomous' as Institution['type'],
    state: 'Maharashtra',
    district: '',
    city: '',
    address: '',
    contactEmail: '',
    contactNumber: '',
    courses: [COURSES[0], COURSES[1]],
    departments: [DEPARTMENTS[0], DEPARTMENTS[1]],
    status: 'Pending Review' as Institution['status'],
  });

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return institutions.filter(
      (i) =>
        !q ||
        i.name.toLowerCase().includes(q) ||
        i.institutionCode.toLowerCase().includes(q) ||
        i.city.toLowerCase().includes(q) ||
        i.state.toLowerCase().includes(q)
    );
  }, [institutions, query]);

  const openAdd = () => {
    setEditingInst(null);
    setFormState({
      name: '',
      aicteRef: 'AICTE/DEMO/2026/1-00000000',
      institutionCode: `AICTE-IN-${Math.floor(1000 + Math.random() * 9000)}`,
      type: 'Private Autonomous',
      state: 'Maharashtra',
      district: '',
      city: '',
      address: '',
      contactEmail: '',
      contactNumber: '',
      courses: [COURSES[0], COURSES[1]],
      departments: [DEPARTMENTS[0], DEPARTMENTS[1]],
      status: 'Pending Review',
    });
    setFormOpen(true);
  };

  const openEdit = (inst: Institution) => {
    setEditingInst(inst);
    setFormState({
      name: inst.name,
      aicteRef: inst.aicteRef,
      institutionCode: inst.institutionCode,
      type: inst.type,
      state: inst.state,
      district: inst.district,
      city: inst.city,
      address: inst.address,
      contactEmail: inst.contactEmail,
      contactNumber: inst.contactNumber,
      courses: inst.courses,
      departments: inst.departments,
      status: inst.status,
    });
    setFormOpen(true);
  };

  const toggleCourse = (course: string) => {
    setFormState((prev) => ({
      ...prev,
      courses: prev.courses.includes(course)
        ? prev.courses.filter((c) => c !== course)
        : [...prev.courses, course],
    }));
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingInst) {
      updateInstitution(editingInst.id, formState);
    } else {
      addInstitution({
        ...formState,
        totalStudents: 0,
        verifiedStudents: 0,
      });
    }
    setFormOpen(false);
  };

  const activeViewing = viewingInst
    ? institutions.find((i) => i.id === viewingInst.id) || viewingInst
    : null;

  const handleAddDepartmentToInst = () => {
    if (!activeViewing || !newDeptInput.trim()) return;
    if (activeViewing.departments.includes(newDeptInput.trim())) return;
    updateInstitution(activeViewing.id, {
      departments: [...activeViewing.departments, newDeptInput.trim()],
    });
    setNewDeptInput('');
    showToast('Department added to institution.', 'success');
  };

  const handleRemoveDepartmentFromInst = (dept: string) => {
    if (!activeViewing) return;
    updateInstitution(activeViewing.id, {
      departments: activeViewing.departments.filter((d) => d !== dept),
    });
  };

  const handleAddCourseToInst = () => {
    if (!activeViewing || !newCourseInput.trim()) return;
    if (activeViewing.courses.includes(newCourseInput.trim())) return;
    updateInstitution(activeViewing.id, {
      courses: [...activeViewing.courses, newCourseInput.trim()],
    });
    setNewCourseInput('');
    showToast('Course added to institution.', 'success');
  };

  const handleRemoveCourseFromInst = (course: string) => {
    if (!activeViewing) return;
    updateInstitution(activeViewing.id, {
      courses: activeViewing.courses.filter((c) => c !== course),
    });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#142B4A] tracking-tight">
            Institution Management
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Register institutions, track AICTE reference status, and configure departments and courses.
          </p>
        </div>
        <button
          type="button"
          onClick={openAdd}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#2563EB] hover:bg-blue-700 text-white text-xs font-semibold transition-colors whitespace-nowrap self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          Register Institution
        </button>
      </div>

      {/* Search Bar */}
      <div className="bg-white rounded-xl border border-slate-200 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by institution name, code, city, or state..."
            className="w-full pl-9 pr-4 py-2 text-sm border border-slate-200 rounded-lg focus:border-[#2563EB] focus:outline-none"
          />
        </div>
        <div className="text-xs text-slate-500">
          Note: Sample institutions marked <strong>Pending Review</strong> or{' '}
          <strong>Provisional</strong> are unverified demo entries.
        </div>
      </div>

      {/* Institution Listing Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-[0_1px_2px_rgba(15,23,42,0.04)] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-semibold text-slate-500">
                <th className="py-3 px-4">Institution ID</th>
                <th className="py-3 px-4">Institution Name</th>
                <th className="py-3 px-4">Institution Code</th>
                <th className="py-3 px-4">Location</th>
                <th className="py-3 px-4 text-right">Total Students</th>
                <th className="py-3 px-4 text-right">Verified Students</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {filtered.map((inst) => (
                <tr key={inst.id} className="hover:bg-slate-50/70 transition-colors">
                  <td className="py-3.5 px-4 font-mono-tabular text-xs font-semibold text-slate-600 uppercase whitespace-nowrap">
                    {inst.id}
                  </td>
                  <td className="py-3.5 px-4">
                    <div className="font-semibold text-[#142B4A]">{inst.name}</div>
                    <div className="text-[11px] text-slate-400">
                      {inst.type} · Ref: {inst.aicteRef}
                    </div>
                  </td>
                  <td className="py-3.5 px-4 font-mono-tabular text-xs text-slate-700 whitespace-nowrap">
                    {inst.institutionCode}
                  </td>
                  <td className="py-3.5 px-4 text-xs text-slate-600 whitespace-nowrap">
                    {inst.city}, {inst.state}
                  </td>
                  <td className="py-3.5 px-4 text-xs font-semibold text-slate-900 tabular-nums text-right">
                    {inst.totalStudents.toLocaleString('en-IN')}
                  </td>
                  <td className="py-3.5 px-4 text-xs font-semibold text-[#16A34A] tabular-nums text-right">
                    {inst.verifiedStudents.toLocaleString('en-IN')}
                  </td>
                  <td className="py-3.5 px-4">
                    <StatusBadge status={inst.status} />
                  </td>
                  <td className="py-3.5 px-4 text-right whitespace-nowrap">
                    <div className="inline-flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => setViewingInst(inst)}
                        title="View Details & Manage Departments"
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium text-[#2563EB] hover:bg-blue-50"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        Details
                      </button>
                      <button
                        type="button"
                        onClick={() => openEdit(inst)}
                        title="Edit Institution"
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium text-slate-700 hover:bg-slate-100"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                        Edit
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Register / Edit Institution Modal */}
      <Modal
        isOpen={formOpen}
        onClose={() => setFormOpen(false)}
        title={editingInst ? `Edit Institution — ${editingInst.institutionCode}` : 'Register Institution'}
        subtitle="Provide institutional details and AICTE reference metadata"
        maxWidth="lg"
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Institution Name *
              </label>
              <input
                type="text"
                required
                value={formState.name}
                onChange={(e) => setFormState({ ...formState, name: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:border-[#2563EB] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                AICTE Approval Reference *
              </label>
              <input
                type="text"
                required
                value={formState.aicteRef}
                onChange={(e) => setFormState({ ...formState, aicteRef: e.target.value })}
                className="w-full px-3 py-2 text-sm font-mono-tabular border border-slate-300 rounded-lg focus:border-[#2563EB] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Institution Code *
              </label>
              <input
                type="text"
                required
                value={formState.institutionCode}
                onChange={(e) => setFormState({ ...formState, institutionCode: e.target.value })}
                className="w-full px-3 py-2 text-sm font-mono-tabular border border-slate-300 rounded-lg focus:border-[#2563EB] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Institution Type *
              </label>
              <select
                value={formState.type}
                onChange={(e) =>
                  setFormState({ ...formState, type: e.target.value as Institution['type'] })
                }
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white focus:border-[#2563EB] focus:outline-none"
              >
                <option value="Government">Government</option>
                <option value="Government Aided">Government Aided</option>
                <option value="Private Autonomous">Private Autonomous</option>
                <option value="Deemed University">Deemed University</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Approval Status
              </label>
              <select
                value={formState.status}
                onChange={(e) =>
                  setFormState({ ...formState, status: e.target.value as Institution['status'] })
                }
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white focus:border-[#2563EB] focus:outline-none"
              >
                <option value="Pending Review">Pending Review</option>
                <option value="Provisional">Provisional</option>
                <option value="Approval Verified">Approval Verified</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">State *</label>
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
              <label className="block text-xs font-semibold text-slate-700 mb-1">District *</label>
              <input
                type="text"
                required
                value={formState.district}
                onChange={(e) => setFormState({ ...formState, district: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:border-[#2563EB] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">City *</label>
              <input
                type="text"
                required
                value={formState.city}
                onChange={(e) => setFormState({ ...formState, city: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:border-[#2563EB] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Contact Email *
              </label>
              <input
                type="email"
                required
                value={formState.contactEmail}
                onChange={(e) => setFormState({ ...formState, contactEmail: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:border-[#2563EB] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Contact Number *
              </label>
              <input
                type="text"
                required
                value={formState.contactNumber}
                onChange={(e) => setFormState({ ...formState, contactNumber: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:border-[#2563EB] focus:outline-none"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 mb-1">Address *</label>
              <input
                type="text"
                required
                value={formState.address}
                onChange={(e) => setFormState({ ...formState, address: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:border-[#2563EB] focus:outline-none"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 mb-2">
                Courses Offered
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {COURSES.map((c) => (
                  <label key={c} className="inline-flex items-center gap-2 text-xs text-slate-700">
                    <input
                      type="checkbox"
                      checked={formState.courses.includes(c)}
                      onChange={() => toggleCourse(c)}
                      className="rounded border-slate-300 text-[#2563EB]"
                    />
                    <span>{c}</span>
                  </label>
                ))}
              </div>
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
              {editingInst ? 'Save Changes' : 'Register Institution'}
            </button>
          </div>
        </form>
      </Modal>

      {/* View Institution Details + Manage Departments & Courses Modal */}
      <Modal
        isOpen={Boolean(activeViewing)}
        onClose={() => setViewingInst(null)}
        title={activeViewing?.name || 'Institution Details'}
        subtitle={`${activeViewing?.institutionCode} · ${activeViewing?.aicteRef}`}
        maxWidth="xl"
      >
        {activeViewing && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3 p-4 rounded-xl bg-slate-50 border border-slate-200">
              <div className="space-y-1 text-xs text-slate-600">
                <div className="flex items-center gap-2">
                  <MapPin className="w-3.5 h-3.5 text-slate-400" />
                  <span>{activeViewing.address}</span>
                </div>
                <div className="flex items-center gap-4">
                  <span className="inline-flex items-center gap-1.5">
                    <Mail className="w-3.5 h-3.5 text-slate-400" />
                    {activeViewing.contactEmail}
                  </span>
                  <span className="inline-flex items-center gap-1.5 tabular-nums">
                    <Phone className="w-3.5 h-3.5 text-slate-400" />
                    {activeViewing.contactNumber}
                  </span>
                </div>
              </div>
              <StatusBadge status={activeViewing.status} />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Manage Departments */}
              <div className="border border-slate-200 rounded-xl p-4 space-y-3">
                <div className="flex items-center gap-2 text-sm font-semibold text-[#142B4A]">
                  <Building2 className="w-4 h-4 text-[#2563EB]" />
                  <span>Manage Departments ({activeViewing.departments.length})</span>
                </div>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={newDeptInput}
                    onChange={(e) => setNewDeptInput(e.target.value)}
                    placeholder="Add department name..."
                    className="flex-1 px-3 py-1.5 text-xs border border-slate-300 rounded-lg focus:border-[#2563EB] focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={handleAddDepartmentToInst}
                    className="px-3 py-1.5 rounded-lg bg-[#142B4A] text-white text-xs font-semibold hover:bg-[#1E3B63]"
                  >
                    Add
                  </button>
                </div>
                <div className="divide-y divide-slate-100 max-h-48 overflow-y-auto">
                  {activeViewing.departments.map((dept) => (
                    <div
                      key={dept}
                      className="py-2 flex items-center justify-between gap-2 text-xs text-slate-700"
                    >
                      <span>{dept}</span>
                      <button
                        type="button"
                        onClick={() => handleRemoveDepartmentFromInst(dept)}
                        className="text-slate-400 hover:text-[#DC2626] p-1"
                        title="Remove department"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Manage Courses */}
              <div className="border border-slate-200 rounded-xl p-4 space-y-3">
                <div className="flex items-center gap-2 text-sm font-semibold text-[#142B4A]">
                  <BookOpen className="w-4 h-4 text-[#2563EB]" />
                  <span>Manage Courses ({activeViewing.courses.length})</span>
                </div>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={newCourseInput}
                    onChange={(e) => setNewCourseInput(e.target.value)}
                    placeholder="Add course title..."
                    className="flex-1 px-3 py-1.5 text-xs border border-slate-300 rounded-lg focus:border-[#2563EB] focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={handleAddCourseToInst}
                    className="px-3 py-1.5 rounded-lg bg-[#142B4A] text-white text-xs font-semibold hover:bg-[#1E3B63]"
                  >
                    Add
                  </button>
                </div>
                <div className="divide-y divide-slate-100 max-h-48 overflow-y-auto">
                  {activeViewing.courses.map((c) => (
                    <div
                      key={c}
                      className="py-2 flex items-center justify-between gap-2 text-xs text-slate-700"
                    >
                      <span>{c}</span>
                      <button
                        type="button"
                        onClick={() => handleRemoveCourseFromInst(c)}
                        className="text-slate-400 hover:text-[#DC2626] p-1"
                        title="Remove course"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};
