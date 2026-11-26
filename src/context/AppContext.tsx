import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  INITIAL_ACADEMIC_RECORDS,
  INITIAL_AUDIT_LOGS,
  INITIAL_DOCUMENTS,
  INITIAL_INSTITUTIONS,
  INITIAL_NOTIFICATIONS,
  INITIAL_STUDENTS,
  INITIAL_USERS,
  INITIAL_VERIFICATION_HISTORY,
  INITIAL_VERIFICATION_REQUESTS,
} from '../data/mockData';
import {
  AcademicRecord,
  AuditLog,
  DocumentRecord,
  Institution,
  NotificationItem,
  Student,
  SystemUser,
  UserRole,
  VerificationHistoryEntry,
  VerificationRequest,
  VerificationStatus,
} from '../types';

export interface ToastMessage {
  id: string;
  message: string;
  type: 'success' | 'error' | 'warning' | 'info';
}

interface PersistedState {
  students: Student[];
  institutions: Institution[];
  academicRecords: AcademicRecord[];
  documents: DocumentRecord[];
  verificationRequests: VerificationRequest[];
  verificationHistory: VerificationHistoryEntry[];
  users: SystemUser[];
  auditLogs: AuditLog[];
  notifications: NotificationItem[];
}

const STORAGE_KEY = 'apaar_connect_data_v1';
const AUTH_STORAGE_KEY = 'apaar_connect_auth_v1';

interface AppContextValue extends PersistedState {
  currentUser: SystemUser | null;
  toasts: ToastMessage[];
  showToast: (message: string, type?: ToastMessage['type']) => void;
  dismissToast: (id: string) => void;
  login: (email: string, password: string, rememberMe: boolean) => { ok: boolean; error?: string };
  loginAsDemoRole: (role: UserRole) => void;
  logout: () => void;
  addStudent: (student: Omit<Student, 'id' | 'studentId' | 'registrationDate'>) => Student;
  updateStudent: (id: string, updates: Partial<Student>) => void;
  deleteStudent: (id: string) => void;
  verifyStudentStatus: (
    studentId: string,
    status: VerificationStatus,
    remarks?: string,
    refId?: string
  ) => void;
  addInstitution: (inst: Omit<Institution, 'id'>) => Institution;
  updateInstitution: (id: string, updates: Partial<Institution>) => void;
  addAcademicRecord: (record: Omit<AcademicRecord, 'id'>) => void;
  updateAcademicRecord: (id: string, updates: Partial<AcademicRecord>) => void;
  addDocument: (doc: Omit<DocumentRecord, 'id' | 'uploadDate'>) => void;
  updateDocumentStatus: (id: string, status: VerificationStatus, remarks?: string) => void;
  deleteDocument: (id: string) => void;
  processVerificationRequest: (
    id: string,
    status: VerificationStatus,
    remarks: string
  ) => void;
  addVerificationHistory: (entry: Omit<VerificationHistoryEntry, 'id'>) => void;
  addUser: (user: Omit<SystemUser, 'id' | 'lastLogin'>) => void;
  updateUser: (id: string, updates: Partial<SystemUser>) => void;
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
  addAuditLog: (
    action: string,
    module: AuditLog['module'],
    activityStatus?: AuditLog['activityStatus']
  ) => void;
  resetDemoData: () => void;
  canAccessRoute: (route: string) => boolean;
}

const AppContext = createContext<AppContextValue | undefined>(undefined);

const DEFAULT_PERSISTED_STATE: PersistedState = {
  students: INITIAL_STUDENTS,
  institutions: INITIAL_INSTITUTIONS,
  academicRecords: INITIAL_ACADEMIC_RECORDS,
  documents: INITIAL_DOCUMENTS,
  verificationRequests: INITIAL_VERIFICATION_REQUESTS,
  verificationHistory: INITIAL_VERIFICATION_HISTORY,
  users: INITIAL_USERS,
  auditLogs: INITIAL_AUDIT_LOGS,
  notifications: INITIAL_NOTIFICATIONS,
};

const ROLE_ALLOWED_ROUTES: Record<UserRole, string[]> = {
  'Super Admin': [
    '/dashboard',
    '/students',
    '/register-student',
    '/apaar-verification',
    '/institutions',
    '/academic-records',
    '/documents',
    '/verification-requests',
    '/reports',
    '/users',
    '/audit-logs',
    '/settings',
  ],
  'Institution Admin': [
    '/dashboard',
    '/students',
    '/register-student',
    '/apaar-verification',
    '/institutions',
    '/academic-records',
    '/documents',
    '/verification-requests',
    '/reports',
    '/audit-logs',
    '/settings',
  ],
  Faculty: [
    '/dashboard',
    '/students',
    '/academic-records',
    '/documents',
    '/reports',
    '/settings',
  ],
  Student: [
    '/dashboard',
    '/academic-records',
    '/documents',
    '/apaar-verification',
    '/settings',
  ],
  'Authorized Verifier': [
    '/dashboard',
    '/students',
    '/apaar-verification',
    '/documents',
    '/verification-requests',
    '/audit-logs',
    '/settings',
  ],
};

function loadInitialData(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_PERSISTED_STATE;
    const parsed = JSON.parse(raw) as Partial<PersistedState>;
    return {
      students: parsed.students?.length ? parsed.students : INITIAL_STUDENTS,
      institutions: parsed.institutions?.length ? parsed.institutions : INITIAL_INSTITUTIONS,
      academicRecords: parsed.academicRecords?.length ? parsed.academicRecords : INITIAL_ACADEMIC_RECORDS,
      documents: parsed.documents?.length ? parsed.documents : INITIAL_DOCUMENTS,
      verificationRequests: parsed.verificationRequests?.length
        ? parsed.verificationRequests
        : INITIAL_VERIFICATION_REQUESTS,
      verificationHistory: parsed.verificationHistory?.length
        ? parsed.verificationHistory
        : INITIAL_VERIFICATION_HISTORY,
      users: parsed.users?.length ? parsed.users : INITIAL_USERS,
      auditLogs: parsed.auditLogs?.length ? parsed.auditLogs : INITIAL_AUDIT_LOGS,
      notifications: parsed.notifications?.length ? parsed.notifications : INITIAL_NOTIFICATIONS,
    };
  } catch {
    return DEFAULT_PERSISTED_STATE;
  }
}

function loadInitialUser(users: SystemUser[]): SystemUser | null {
  try {
    const raw = localStorage.getItem(AUTH_STORAGE_KEY) || sessionStorage.getItem(AUTH_STORAGE_KEY);
    if (!raw) return null;
    const saved = JSON.parse(raw) as { id?: string; email?: string };
    const matched = users.find((u) => u.id === saved.id || u.email === saved.email);
    return matched && matched.status === 'Active' ? matched : null;
  } catch {
    return null;
  }
}

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<PersistedState>(() => loadInitialData());
  const [currentUser, setCurrentUser] = useState<SystemUser | null>(() =>
    loadInitialUser(state.users)
  );
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore storage quota failures
    }
  }, [state]);

  const showToast = (message: string, type: ToastMessage['type'] = 'success') => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3800);
  };

  const dismissToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  const buildAuditEntry = (
    action: string,
    module: AuditLog['module'],
    activityStatus: AuditLog['activityStatus'] = 'Success',
    actor?: SystemUser | null
  ): AuditLog => {
    const now = new Date();
    const user = actor ?? currentUser;
    return {
      id: `log-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      logId: `AUD-${Math.floor(1000 + Math.random() * 9000)}`,
      userName: user?.name || 'System User',
      userRole: user?.role || 'Super Admin',
      action,
      module,
      date: now.toISOString().split('T')[0],
      time: now.toTimeString().slice(0, 8),
      ipAddress: '10.24.118.42',
      activityStatus,
    };
  };

  const addAuditLog = (
    action: string,
    module: AuditLog['module'],
    activityStatus: AuditLog['activityStatus'] = 'Success'
  ) => {
    const entry = buildAuditEntry(action, module, activityStatus);
    setState((prev) => ({
      ...prev,
      auditLogs: [entry, ...prev.auditLogs],
    }));
  };

  const login = (email: string, password: string, rememberMe: boolean) => {
    const trimmedEmail = email.trim().toLowerCase();
    if (!trimmedEmail || !password.trim()) {
      return { ok: false, error: 'Please enter both email address and password.' };
    }
    const matched = state.users.find((u) => u.email.toLowerCase() === trimmedEmail);
    if (!matched) {
      return {
        ok: false,
        error: 'Account not found. Use one of the demo credential presets below.',
      };
    }
    if (matched.status !== 'Active') {
      return {
        ok: false,
        error: 'This user account is currently deactivated. Contact Super Admin.',
      };
    }
    if (password.length < 4) {
      return { ok: false, error: 'Invalid demo password. Minimum 4 characters required.' };
    }

    const nowStr = new Date().toISOString().replace('T', ' ').slice(0, 16);
    const updatedUser = { ...matched, lastLogin: nowStr };
    setCurrentUser(updatedUser);

    const payload = JSON.stringify({ id: updatedUser.id, email: updatedUser.email });
    if (rememberMe) {
      localStorage.setItem(AUTH_STORAGE_KEY, payload);
      sessionStorage.removeItem(AUTH_STORAGE_KEY);
    } else {
      sessionStorage.setItem(AUTH_STORAGE_KEY, payload);
      localStorage.removeItem(AUTH_STORAGE_KEY);
    }

    setState((prev) => ({
      ...prev,
      users: prev.users.map((u) => (u.id === updatedUser.id ? updatedUser : u)),
      auditLogs: [
        buildAuditEntry(`Signed in as ${updatedUser.role}`, 'Authentication', 'Success', updatedUser),
        ...prev.auditLogs,
      ],
    }));
    showToast(`Signed in as ${updatedUser.name} (${updatedUser.role})`, 'success');
    return { ok: true };
  };

  const loginAsDemoRole = (role: UserRole) => {
    const matched = state.users.find((u) => u.role === role && u.status === 'Active') ||
      state.users.find((u) => u.role === role);
    if (!matched) return;
    const nowStr = new Date().toISOString().replace('T', ' ').slice(0, 16);
    const updatedUser = { ...matched, status: 'Active' as const, lastLogin: nowStr };
    setCurrentUser(updatedUser);
    localStorage.setItem(
      AUTH_STORAGE_KEY,
      JSON.stringify({ id: updatedUser.id, email: updatedUser.email })
    );
    setState((prev) => ({
      ...prev,
      users: prev.users.map((u) => (u.id === updatedUser.id ? updatedUser : u)),
      auditLogs: [
        buildAuditEntry(`Demo session started (${role})`, 'Authentication', 'Success', updatedUser),
        ...prev.auditLogs,
      ],
    }));
    showToast(`Welcome, ${updatedUser.name} (${role})`, 'success');
  };

  const logout = () => {
    if (currentUser) {
      addAuditLog(`Signed out from ${currentUser.role} session`, 'Authentication');
    }
    setCurrentUser(null);
    localStorage.removeItem(AUTH_STORAGE_KEY);
    sessionStorage.removeItem(AUTH_STORAGE_KEY);
    showToast('You have been logged out securely.', 'info');
  };

  const addStudent = (studentData: Omit<Student, 'id' | 'studentId' | 'registrationDate'>) => {
    const nextNum = state.students.length + 1;
    const newStudent: Student = {
      ...studentData,
      id: `stu-${Date.now()}`,
      studentId: `STU-2026-${String(nextNum).padStart(3, '0')}`,
      registrationDate: new Date().toISOString().split('T')[0],
    };

    setState((prev) => ({
      ...prev,
      students: [newStudent, ...prev.students],
      auditLogs: [
        buildAuditEntry(
          `Registered student ${newStudent.fullName} (${newStudent.studentId})`,
          'Student Management'
        ),
        ...prev.auditLogs,
      ],
    }));
    showToast(`Student ${newStudent.fullName} registered (${newStudent.studentId})`, 'success');
    return newStudent;
  };

  const updateStudent = (id: string, updates: Partial<Student>) => {
    setState((prev) => {
      const target = prev.students.find((s) => s.id === id);
      return {
        ...prev,
        students: prev.students.map((s) => (s.id === id ? { ...s, ...updates } : s)),
        auditLogs: [
          buildAuditEntry(
            `Updated profile details for ${target?.fullName || id}`,
            'Student Management'
          ),
          ...prev.auditLogs,
        ],
      };
    });
    showToast('Student record updated.', 'success');
  };

  const deleteStudent = (id: string) => {
    setState((prev) => {
      const target = prev.students.find((s) => s.id === id);
      return {
        ...prev,
        students: prev.students.filter((s) => s.id !== id),
        auditLogs: [
          buildAuditEntry(
            `Removed student record ${target?.fullName || id} (${target?.studentId || ''})`,
            'Student Management',
            'Warning'
          ),
          ...prev.auditLogs,
        ],
      };
    });
    showToast('Student record deleted.', 'info');
  };

  const verifyStudentStatus = (
    studentId: string,
    status: VerificationStatus,
    remarks?: string,
    refId?: string
  ) => {
    const today = new Date().toISOString().split('T')[0];
    const nowTime = new Date().toISOString().replace('T', ' ').slice(0, 16);
    const reference =
      refId || `SIM-REF-${new Date().getFullYear()}-${Math.floor(100000 + Math.random() * 900000)}`;

    setState((prev) => {
      const stu = prev.students.find((s) => s.studentId === studentId || s.id === studentId);
      if (!stu) return prev;

      const updatedStudents = prev.students.map((s) =>
        s.id === stu.id
          ? {
              ...s,
              verificationStatus: status,
              verificationDate: today,
              verificationRef: reference,
            }
          : s
      );

      const updatedRequests = prev.verificationRequests.map((req) =>
        req.studentId === stu.studentId && req.status === 'PENDING'
          ? {
              ...req,
              status,
              remarks: remarks || `Marked ${status} in APAAR Verification Center`,
              processedBy: currentUser?.name || 'Administrator',
              verificationRef: reference,
            }
          : req
      );

      const historyEntry: VerificationHistoryEntry = {
        id: `vh-${Date.now()}`,
        referenceId: reference,
        studentId: stu.studentId,
        studentName: stu.fullName,
        maskedApaarId: stu.maskedApaarId,
        institutionName: stu.institutionName,
        checkedAt: nowTime,
        checkedBy: currentUser?.name || 'Administrator',
        outcome: status,
        notes: remarks || `Simulated APAAR status updated to ${status}.`,
      };

      return {
        ...prev,
        students: updatedStudents,
        verificationRequests: updatedRequests,
        verificationHistory: [historyEntry, ...prev.verificationHistory],
        auditLogs: [
          buildAuditEntry(
            `Updated APAAR verification to ${status} for ${stu.fullName} (${stu.maskedApaarId})`,
            'APAAR Verification',
            status === 'REJECTED' ? 'Warning' : 'Success'
          ),
          ...prev.auditLogs,
        ],
      };
    });

    showToast(`APAAR status updated to ${status}.`, status === 'REJECTED' ? 'warning' : 'success');
  };

  const addInstitution = (inst: Omit<Institution, 'id'>) => {
    const newInst: Institution = {
      ...inst,
      id: `inst-${Date.now()}`,
    };
    setState((prev) => ({
      ...prev,
      institutions: [newInst, ...prev.institutions],
      auditLogs: [
        buildAuditEntry(`Registered institution ${newInst.name}`, 'Institution Management'),
        ...prev.auditLogs,
      ],
    }));
    showToast(`Institution "${newInst.name}" added.`, 'success');
    return newInst;
  };

  const updateInstitution = (id: string, updates: Partial<Institution>) => {
    setState((prev) => {
      const target = prev.institutions.find((i) => i.id === id);
      return {
        ...prev,
        institutions: prev.institutions.map((i) => (i.id === id ? { ...i, ...updates } : i)),
        auditLogs: [
          buildAuditEntry(
            `Updated institution details for ${target?.name || id}`,
            'Institution Management'
          ),
          ...prev.auditLogs,
        ],
      };
    });
    showToast('Institution details updated.', 'success');
  };

  const addAcademicRecord = (record: Omit<AcademicRecord, 'id'>) => {
    const newRec: AcademicRecord = { ...record, id: `rec-${Date.now()}` };
    setState((prev) => ({
      ...prev,
      academicRecords: [newRec, ...prev.academicRecords],
      auditLogs: [
        buildAuditEntry(
          `Added Semester ${newRec.semester} record (${newRec.subjectCode}) for ${newRec.studentId}`,
          'Academic Records'
        ),
        ...prev.auditLogs,
      ],
    }));
    showToast('Semester academic record saved.', 'success');
  };

  const updateAcademicRecord = (id: string, updates: Partial<AcademicRecord>) => {
    setState((prev) => ({
      ...prev,
      academicRecords: prev.academicRecords.map((r) => (r.id === id ? { ...r, ...updates } : r)),
      auditLogs: [
        buildAuditEntry(`Updated academic record ${id}`, 'Academic Records'),
        ...prev.auditLogs,
      ],
    }));
    showToast('Academic record updated.', 'success');
  };

  const addDocument = (doc: Omit<DocumentRecord, 'id' | 'uploadDate'>) => {
    const newDoc: DocumentRecord = {
      ...doc,
      id: `doc-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      uploadDate: new Date().toISOString().split('T')[0],
    };
    setState((prev) => ({
      ...prev,
      documents: [newDoc, ...prev.documents],
      auditLogs: [
        buildAuditEntry(
          `Uploaded ${newDoc.category} document "${newDoc.fileName}" for ${newDoc.studentName}`,
          'Documents'
        ),
        ...prev.auditLogs,
      ],
    }));
    showToast(`Document "${newDoc.title}" uploaded.`, 'success');
  };

  const updateDocumentStatus = (id: string, status: VerificationStatus, remarks?: string) => {
    setState((prev) => {
      const target = prev.documents.find((d) => d.id === id);
      return {
        ...prev,
        documents: prev.documents.map((d) =>
          d.id === id ? { ...d, status, remarks: remarks ?? d.remarks } : d
        ),
        auditLogs: [
          buildAuditEntry(
            `Marked document "${target?.title || id}" as ${status}`,
            'Documents',
            status === 'REJECTED' ? 'Warning' : 'Success'
          ),
          ...prev.auditLogs,
        ],
      };
    });
    showToast(`Document marked ${status}.`, status === 'REJECTED' ? 'warning' : 'success');
  };

  const deleteDocument = (id: string) => {
    setState((prev) => {
      const target = prev.documents.find((d) => d.id === id);
      return {
        ...prev,
        documents: prev.documents.filter((d) => d.id !== id),
        auditLogs: [
          buildAuditEntry(`Deleted document "${target?.title || id}"`, 'Documents', 'Warning'),
          ...prev.auditLogs,
        ],
      };
    });
    showToast('Document removed.', 'info');
  };

  const processVerificationRequest = (
    id: string,
    status: VerificationStatus,
    remarks: string
  ) => {
    const reference = `SIM-REF-${new Date().getFullYear()}-${Math.floor(100000 + Math.random() * 900000)}`;
    const today = new Date().toISOString().split('T')[0];
    const nowTime = new Date().toISOString().replace('T', ' ').slice(0, 16);

    setState((prev) => {
      const req = prev.verificationRequests.find((r) => r.id === id);
      if (!req) return prev;

      const updatedRequests = prev.verificationRequests.map((r) =>
        r.id === id
          ? {
              ...r,
              status,
              remarks,
              processedBy: currentUser?.name || 'Administrator',
              verificationRef: reference,
            }
          : r
      );

      const updatedStudents = prev.students.map((s) =>
        s.studentId === req.studentId
          ? {
              ...s,
              verificationStatus: status,
              verificationDate: today,
              verificationRef: reference,
            }
          : s
      );

      const historyEntry: VerificationHistoryEntry = {
        id: `vh-${Date.now()}`,
        referenceId: reference,
        studentId: req.studentId,
        studentName: req.studentName,
        maskedApaarId: req.maskedApaarId,
        institutionName: req.institutionName,
        checkedAt: nowTime,
        checkedBy: currentUser?.name || 'Administrator',
        outcome: status,
        notes: remarks || `Request ${req.requestId} marked ${status}.`,
      };

      return {
        ...prev,
        verificationRequests: updatedRequests,
        students: updatedStudents,
        verificationHistory: [historyEntry, ...prev.verificationHistory],
        auditLogs: [
          buildAuditEntry(
            `Processed verification request ${req.requestId} as ${status}`,
            'APAAR Verification',
            status === 'REJECTED' ? 'Warning' : 'Success'
          ),
          ...prev.auditLogs,
        ],
      };
    });

    showToast(`Verification request updated to ${status}.`, status === 'REJECTED' ? 'warning' : 'success');
  };

  const addVerificationHistory = (entry: Omit<VerificationHistoryEntry, 'id'>) => {
    const newEntry: VerificationHistoryEntry = { ...entry, id: `vh-${Date.now()}` };
    setState((prev) => ({
      ...prev,
      verificationHistory: [newEntry, ...prev.verificationHistory],
      auditLogs: [
        buildAuditEntry(
          `Executed APAAR lookup for ${entry.maskedApaarId} (${entry.outcome})`,
          'APAAR Verification'
        ),
        ...prev.auditLogs,
      ],
    }));
  };

  const addUser = (user: Omit<SystemUser, 'id' | 'lastLogin'>) => {
    const newUser: SystemUser = {
      ...user,
      id: `usr-${Date.now()}`,
      lastLogin: 'Never',
    };
    setState((prev) => ({
      ...prev,
      users: [newUser, ...prev.users],
      auditLogs: [
        buildAuditEntry(`Created user account ${newUser.name} (${newUser.role})`, 'User Management'),
        ...prev.auditLogs,
      ],
    }));
    showToast(`User "${newUser.name}" created.`, 'success');
  };

  const updateUser = (id: string, updates: Partial<SystemUser>) => {
    setState((prev) => {
      const target = prev.users.find((u) => u.id === id);
      return {
        ...prev,
        users: prev.users.map((u) => (u.id === id ? { ...u, ...updates } : u)),
        auditLogs: [
          buildAuditEntry(`Updated user account ${target?.name || id}`, 'User Management'),
          ...prev.auditLogs,
        ],
      };
    });
    showToast('User account updated.', 'success');
  };

  const markNotificationRead = (id: string) => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => (n.id === id ? { ...n, read: true } : n)),
    }));
  };

  const markAllNotificationsRead = () => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => ({ ...n, read: true })),
    }));
    showToast('All notifications marked as read.', 'info');
  };

  const resetDemoData = () => {
    localStorage.removeItem(STORAGE_KEY);
    setState(DEFAULT_PERSISTED_STATE);
    showToast('Demo data restored to initial baseline.', 'info');
  };

  const canAccessRoute = (route: string) => {
    if (!currentUser) return false;
    if (route.startsWith('/students/')) {
      return ROLE_ALLOWED_ROUTES[currentUser.role].includes('/students') || currentUser.role === 'Student';
    }
    return ROLE_ALLOWED_ROUTES[currentUser.role].includes(route);
  };

  return (
    <AppContext.Provider
      value={{
        ...state,
        currentUser,
        toasts,
        showToast,
        dismissToast,
        login,
        loginAsDemoRole,
        logout,
        addStudent,
        updateStudent,
        deleteStudent,
        verifyStudentStatus,
        addInstitution,
        updateInstitution,
        addAcademicRecord,
        updateAcademicRecord,
        addDocument,
        updateDocumentStatus,
        deleteDocument,
        processVerificationRequest,
        addVerificationHistory,
        addUser,
        updateUser,
        markNotificationRead,
        markAllNotificationsRead,
        addAuditLog,
        resetDemoData,
        canAccessRoute,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
