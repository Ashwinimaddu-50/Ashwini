export type UserRole =
  | 'Super Admin'
  | 'Institution Admin'
  | 'Faculty'
  | 'Student'
  | 'Authorized Verifier';

export type VerificationStatus = 'VERIFIED' | 'PENDING' | 'REJECTED';

export type DocumentCategory =
  | 'Identity Documents'
  | 'Academic Certificates'
  | 'Mark Sheets'
  | 'Admission Documents'
  | 'Transfer Certificates';

export interface Student {
  id: string;
  studentId: string;
  fullName: string;
  dob: string;
  gender: 'Male' | 'Female' | 'Other';
  email: string;
  mobile: string;
  address: string;
  state: string;
  district: string;
  apaarIdRaw: string; // Simulated 12-digit ID e.g., 4829-1104-8392
  maskedApaarId: string; // e.g., XXXX-XXXX-8392
  enrollmentNumber: string;
  verificationStatus: VerificationStatus;
  institutionId: string;
  institutionName: string;
  department: string;
  course: string;
  admissionYear: string;
  currentSemester: number;
  academicSession: string;
  registrationDate: string;
  verificationDate?: string;
  verificationRef?: string;
  cgpa: number;
}

export interface Institution {
  id: string;
  institutionCode: string;
  name: string;
  aicteRef: string;
  type: 'Government' | 'Government Aided' | 'Private Autonomous' | 'Deemed University';
  state: string;
  district: string;
  city: string;
  address: string;
  contactEmail: string;
  contactNumber: string;
  departments: string[];
  courses: string[];
  totalStudents: number;
  verifiedStudents: number;
  status: 'Approval Verified' | 'Pending Review' | 'Provisional';
}

export interface AcademicRecord {
  id: string;
  studentId: string;
  academicYear: string;
  semester: number;
  subjectName: string;
  subjectCode: string;
  maxMarks: number;
  obtainedMarks: number;
  sgpa: number;
  cgpa: number;
  attendancePct: number;
  resultStatus: 'Pass' | 'Distinction' | 'Backlog';
  marksheetFile?: string;
}

export interface DocumentRecord {
  id: string;
  studentId: string;
  studentName: string;
  title: string;
  category: DocumentCategory;
  fileName: string;
  fileSize: string;
  fileType: string;
  uploadDate: string;
  status: VerificationStatus;
  previewUrl?: string;
  remarks?: string;
}

export interface VerificationRequest {
  id: string;
  requestId: string;
  studentId: string;
  studentName: string;
  maskedApaarId: string;
  institutionName: string;
  requestDate: string;
  requestType:
    | 'Initial APAAR Link'
    | 'Academic Record Sync'
    | 'Identity Re-verification'
    | 'Transfer Credential Check';
  status: VerificationStatus;
  remarks?: string;
  processedBy?: string;
  verificationRef?: string;
}

export interface SystemUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  institutionName: string;
  status: 'Active' | 'Inactive';
  permissions: string[];
  lastLogin: string;
  avatarUrl?: string;
}

export interface AuditLog {
  id: string;
  logId: string;
  userName: string;
  userRole: UserRole;
  action: string;
  module:
    | 'Authentication'
    | 'Student Management'
    | 'APAAR Verification'
    | 'Institution Management'
    | 'Academic Records'
    | 'Documents'
    | 'User Management'
    | 'Reports';
  date: string;
  time: string;
  ipAddress: string;
  activityStatus: 'Success' | 'Warning' | 'Blocked';
}

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  time: string;
  read: boolean;
  link: string;
}

export interface VerificationHistoryEntry {
  id: string;
  referenceId: string;
  studentId: string;
  studentName: string;
  maskedApaarId: string;
  institutionName: string;
  checkedAt: string;
  checkedBy: string;
  outcome: VerificationStatus;
  notes: string;
}
