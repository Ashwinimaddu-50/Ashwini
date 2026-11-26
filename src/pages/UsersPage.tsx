import React, { useState } from 'react';
import {
  UserPlus,
  Edit3,
  KeyRound,
  Shield,
  Power,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { SystemUser, UserRole } from '../types';
import { StatusBadge } from '../components/StatusBadge';
import { Modal } from '../components/Modal';

const ALL_ROLES: UserRole[] = [
  'Super Admin',
  'Institution Admin',
  'Faculty',
  'Student',
  'Authorized Verifier',
];

const ALL_PERMISSIONS = [
  'Manage Institutions',
  'Manage Students',
  'Verify APAAR IDs',
  'Process Verification Requests',
  'Manage Academic Records',
  'Upload Marksheets',
  'Review Documents',
  'Manage Users & Roles',
  'Export Reports',
  'View Audit Logs',
];

export const UsersPage: React.FC = () => {
  const { users, institutions, addUser, updateUser, showToast, addAuditLog } = useApp();

  const [formOpen, setFormOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<SystemUser | null>(null);
  const [permUser, setPermUser] = useState<SystemUser | null>(null);
  const [resetPwdUser, setResetPwdUser] = useState<SystemUser | null>(null);
  const [newPassword, setNewPassword] = useState('');

  const [userForm, setUserForm] = useState({
    name: '',
    email: '',
    role: 'Institution Admin' as UserRole,
    institutionName: institutions[0]?.name || '',
    status: 'Active' as SystemUser['status'],
    permissions: ['Manage Students', 'Verify APAAR IDs'],
  });

  const openAdd = () => {
    setEditingUser(null);
    setUserForm({
      name: '',
      email: '',
      role: 'Institution Admin',
      institutionName: institutions[0]?.name || '',
      status: 'Active',
      permissions: ['Manage Students', 'Verify APAAR IDs'],
    });
    setFormOpen(true);
  };

  const openEdit = (u: SystemUser) => {
    setEditingUser(u);
    setUserForm({
      name: u.name,
      email: u.email,
      role: u.role,
      institutionName: u.institutionName,
      status: u.status,
      permissions: u.permissions,
    });
    setFormOpen(true);
  };

  const handleSaveUser = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingUser) {
      updateUser(editingUser.id, userForm);
    } else {
      addUser(userForm);
    }
    setFormOpen(false);
  };

  const toggleStatus = (u: SystemUser) => {
    const next = u.status === 'Active' ? 'Inactive' : 'Active';
    updateUser(u.id, { status: next });
  };

  const handleTogglePermission = (perm: string) => {
    if (!permUser) return;
    const updatedPerms = permUser.permissions.includes(perm)
      ? permUser.permissions.filter((p) => p !== perm)
      : [...permUser.permissions, perm];
    setPermUser({ ...permUser, permissions: updatedPerms });
    updateUser(permUser.id, { permissions: updatedPerms });
  };

  const handleResetPassword = (e: React.FormEvent) => {
    e.preventDefault();
    if (!resetPwdUser || newPassword.length < 4) return;
    addAuditLog(`Reset demo password for ${resetPwdUser.name} (${resetPwdUser.role})`, 'User Management');
    showToast(`Password reset completed for ${resetPwdUser.name}.`, 'success');
    setResetPwdUser(null);
    setNewPassword('');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#142B4A] tracking-tight">User Management</h1>
          <p className="text-sm text-slate-500 mt-1">
            Assign institutional roles, manage permissions, and control portal access.
          </p>
        </div>
        <button
          type="button"
          onClick={openAdd}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#2563EB] hover:bg-blue-700 text-white text-xs font-semibold self-start sm:self-auto"
        >
          <UserPlus className="w-4 h-4" />
          Add User
        </button>
      </div>

      {/* Role Summary Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
        {ALL_ROLES.map((role) => (
          <div key={role} className="bg-white rounded-xl border border-slate-200 p-4">
            <div className="text-xs text-slate-500 truncate">{role}</div>
            <div className="text-xl font-bold text-[#142B4A] tabular-nums mt-1">
              {users.filter((u) => u.role === role).length}
            </div>
          </div>
        ))}
      </div>

      {/* Users Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-[0_1px_2px_rgba(15,23,42,0.04)] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-semibold text-slate-500">
                <th className="py-3 px-4">User</th>
                <th className="py-3 px-4">Role</th>
                <th className="py-3 px-4">Institution</th>
                <th className="py-3 px-4">Permissions</th>
                <th className="py-3 px-4">Last Login</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {users.map((u) => (
                <tr key={u.id} className="hover:bg-slate-50/70">
                  <td className="py-3.5 px-4 whitespace-nowrap">
                    <div className="font-semibold text-[#142B4A]">{u.name}</div>
                    <div className="text-[11px] text-slate-500">{u.email}</div>
                  </td>
                  <td className="py-3.5 px-4 font-semibold text-slate-700 whitespace-nowrap">
                    {u.role}
                  </td>
                  <td className="py-3.5 px-4 text-slate-600 max-w-[210px] truncate">
                    {u.institutionName}
                  </td>
                  <td className="py-3.5 px-4 text-slate-500 tabular-nums whitespace-nowrap">
                    {u.permissions.length} assigned
                  </td>
                  <td className="py-3.5 px-4 text-slate-500 tabular-nums whitespace-nowrap">
                    {u.lastLogin}
                  </td>
                  <td className="py-3.5 px-4">
                    <StatusBadge status={u.status} />
                  </td>
                  <td className="py-3.5 px-4 text-right whitespace-nowrap">
                    <div className="inline-flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => openEdit(u)}
                        title="Edit User & Role"
                        className="p-1.5 rounded-lg text-slate-500 hover:text-[#142B4A] hover:bg-slate-100"
                      >
                        <Edit3 className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setPermUser(u)}
                        title="Manage Permissions"
                        className="p-1.5 rounded-lg text-slate-500 hover:text-[#2563EB] hover:bg-blue-50"
                      >
                        <Shield className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setResetPwdUser(u)}
                        title="Reset Password"
                        className="p-1.5 rounded-lg text-slate-500 hover:text-[#F59E0B] hover:bg-amber-50"
                      >
                        <KeyRound className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => toggleStatus(u)}
                        title={u.status === 'Active' ? 'Deactivate Account' : 'Activate Account'}
                        className={`p-1.5 rounded-lg ${
                          u.status === 'Active'
                            ? 'text-slate-500 hover:text-[#DC2626] hover:bg-red-50'
                            : 'text-slate-500 hover:text-[#16A34A] hover:bg-emerald-50'
                        }`}
                      >
                        <Power className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add / Edit User Modal */}
      <Modal
        isOpen={formOpen}
        onClose={() => setFormOpen(false)}
        title={editingUser ? `Edit User — ${editingUser.name}` : 'Add Portal User'}
        subtitle="Configure account identity and role assignment"
        maxWidth="md"
      >
        <form onSubmit={handleSaveUser} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Full Name *</label>
            <input
              type="text"
              required
              value={userForm.name}
              onChange={(e) => setUserForm({ ...userForm, name: e.target.value })}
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
              value={userForm.email}
              onChange={(e) => setUserForm({ ...userForm, email: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:border-[#2563EB] focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Assign Role *</label>
            <select
              value={userForm.role}
              onChange={(e) => setUserForm({ ...userForm, role: e.target.value as UserRole })}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white focus:border-[#2563EB] focus:outline-none"
            >
              {ALL_ROLES.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Institution *
            </label>
            <select
              value={userForm.institutionName}
              onChange={(e) => setUserForm({ ...userForm, institutionName: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white focus:border-[#2563EB] focus:outline-none"
            >
              <option value="AICTE Central Verification Directorate">
                AICTE Central Verification Directorate
              </option>
              {institutions.map((i) => (
                <option key={i.id} value={i.name}>
                  {i.name}
                </option>
              ))}
            </select>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setFormOpen(false)}
              className="px-4 py-2 rounded-lg text-xs font-medium border border-slate-300 text-slate-700"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-lg text-xs font-semibold bg-[#2563EB] text-white hover:bg-blue-700"
            >
              {editingUser ? 'Save Changes' : 'Create User'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Manage Permissions Modal */}
      <Modal
        isOpen={Boolean(permUser)}
        onClose={() => setPermUser(null)}
        title={`Manage Permissions — ${permUser?.name}`}
        subtitle={permUser?.role}
        maxWidth="md"
      >
        {permUser && (
          <div className="space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {ALL_PERMISSIONS.map((perm) => (
                <label
                  key={perm}
                  className="flex items-center gap-2.5 p-2.5 rounded-lg border border-slate-200 hover:bg-slate-50 cursor-pointer text-xs font-medium text-slate-700"
                >
                  <input
                    type="checkbox"
                    checked={permUser.permissions.includes(perm)}
                    onChange={() => handleTogglePermission(perm)}
                    className="rounded border-slate-300 text-[#2563EB]"
                  />
                  <span>{perm}</span>
                </label>
              ))}
            </div>
            <div className="flex justify-end pt-3">
              <button
                type="button"
                onClick={() => setPermUser(null)}
                className="px-4 py-2 rounded-lg text-xs font-semibold bg-[#142B4A] text-white"
              >
                Done
              </button>
            </div>
          </div>
        )}
      </Modal>

      {/* Reset Password Modal */}
      <Modal
        isOpen={Boolean(resetPwdUser)}
        onClose={() => setResetPwdUser(null)}
        title={`Reset Password — ${resetPwdUser?.name}`}
        subtitle={resetPwdUser?.email}
        maxWidth="sm"
      >
        <form onSubmit={handleResetPassword} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              New Temporary Password
            </label>
            <input
              type="password"
              required
              minLength={4}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="Minimum 4 characters"
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:border-[#2563EB] focus:outline-none"
            />
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setResetPwdUser(null)}
              className="px-4 py-2 rounded-lg text-xs font-medium border border-slate-300 text-slate-700"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-lg text-xs font-semibold bg-[#2563EB] text-white"
            >
              Update Password
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
