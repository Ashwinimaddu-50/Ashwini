import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Users,
  ShieldCheck,
  Clock,
  Building2,
  TrendingUp,
  TrendingDown,
  UserPlus,
  FileUp,
  Eye,
  ArrowRight,
  Plus,
} from 'lucide-react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  Legend,
} from 'recharts';
import { useApp } from '../context/AppContext';
import { MONTHLY_ENROLLMENT_SERIES } from '../data/mockData';
import { StatusBadge } from '../components/StatusBadge';

export const DashboardPage: React.FC = () => {
  const { students, institutions, verificationRequests, currentUser, canAccessRoute } = useApp();
  const navigate = useNavigate();

  // Compute live deltas atop the national AICTE institutional baseline so stats respond to user actions
  const baselineStudentsDelta = students.length - 22;
  const baselineVerifiedDelta =
    students.filter((s) => s.verificationStatus === 'VERIFIED').length - 15;
  const baselinePendingDelta =
    students.filter((s) => s.verificationStatus === 'PENDING').length - 5;
  const baselineInstDelta = institutions.length - 6;

  const totalStudentsCount = 12450 + baselineStudentsDelta;
  const verifiedApaarCount = 10280 + baselineVerifiedDelta;
  const pendingVerificationCount = Math.max(0, 1420 + baselinePendingDelta);
  const registeredInstitutionsCount = 85 + baselineInstDelta;

  const rejectedCount =
    750 + (students.filter((s) => s.verificationStatus === 'REJECTED').length - 2);

  const verificationDonutData = [
    { name: 'Verified', value: verifiedApaarCount, color: '#16A34A' },
    { name: 'Pending', value: pendingVerificationCount, color: '#F59E0B' },
    { name: 'Rejected', value: rejectedCount, color: '#DC2626' },
  ];

  const statCards = [
    {
      label: 'Total Students',
      value: totalStudentsCount.toLocaleString('en-IN'),
      change: '+8.4%',
      trend: 'up' as const,
      subtitle: 'vs. previous semester',
      icon: Users,
      iconBg: 'bg-blue-50 text-[#2563EB]',
    },
    {
      label: 'Verified APAAR IDs',
      value: verifiedApaarCount.toLocaleString('en-IN'),
      change: '+12.1%',
      trend: 'up' as const,
      subtitle: '82.6% completion rate',
      icon: ShieldCheck,
      iconBg: 'bg-emerald-50 text-[#16A34A]',
    },
    {
      label: 'Pending Verification',
      value: pendingVerificationCount.toLocaleString('en-IN'),
      change: '-4.2%',
      trend: 'down' as const,
      subtitle: 'queue clearing faster',
      icon: Clock,
      iconBg: 'bg-amber-50 text-[#F59E0B]',
    },
    {
      label: 'Registered Institutions',
      value: registeredInstitutionsCount.toLocaleString('en-IN'),
      change: '+5.0%',
      trend: 'up' as const,
      subtitle: 'across 10 Indian states',
      icon: Building2,
      iconBg: 'bg-slate-100 text-[#142B4A]',
    },
  ];

  const recentStudents = students.slice(0, 6);
  const recentRequests = verificationRequests.slice(0, 5);

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#142B4A] tracking-tight">
            Welcome Back, {currentUser?.role === 'Super Admin' ? 'Administrator' : currentUser?.name}
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Manage students, institutions and academic verification from one place.
          </p>
        </div>

        {/* Quick Actions Bar */}
        <div className="flex flex-wrap items-center gap-2.5">
          {canAccessRoute('/register-student') && (
            <button
              type="button"
              onClick={() => navigate('/register-student')}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#2563EB] hover:bg-blue-700 text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
            >
              <UserPlus className="w-4 h-4" />
              Register New Student
            </button>
          )}
          {canAccessRoute('/apaar-verification') && (
            <button
              type="button"
              onClick={() => navigate('/apaar-verification')}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#142B4A] hover:bg-[#1E3B63] text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
            >
              <ShieldCheck className="w-4 h-4" />
              Verify APAAR ID
            </button>
          )}
        </div>
      </div>

      {/* 4 Statistic Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {statCards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              className="bg-white rounded-xl border border-slate-200 p-5 shadow-[0_1px_2px_rgba(15,23,42,0.04)] hover:border-slate-300 transition-colors"
            >
              <div className="flex items-center justify-between gap-3">
                <span className="text-xs font-semibold text-slate-500">{card.label}</span>
                <div className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${card.iconBg}`}>
                  <Icon className="w-4 h-4" />
                </div>
              </div>
              <div className="mt-3 text-3xl font-bold text-[#142B4A] tabular-nums tracking-tight">
                {card.value}
              </div>
              <div className="mt-2 flex items-center gap-2 text-xs">
                <span
                  className={`inline-flex items-center gap-1 font-semibold tabular-nums ${
                    card.trend === 'up' ? 'text-[#16A34A]' : 'text-[#2563EB]'
                  }`}
                >
                  {card.trend === 'up' ? (
                    <TrendingUp className="w-3.5 h-3.5" />
                  ) : (
                    <TrendingDown className="w-3.5 h-3.5" />
                  )}
                  {card.change}
                </span>
                <span className="text-slate-400">·</span>
                <span className="text-slate-500 truncate">{card.subtitle}</span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Analytics Row: A (Line Chart) & B (Donut Chart) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* A. Student Enrollment Analytics */}
        <div className="lg:col-span-2 bg-white rounded-xl border border-slate-200 p-5 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-4">
            <div>
              <h2 className="text-base font-semibold text-[#142B4A]">
                Student Enrollment Analytics
              </h2>
              <p className="text-xs text-slate-500">
                Month-wise student registration and APAAR verification trend
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigate('/reports')}
              className="text-xs font-medium text-[#2563EB] hover:underline inline-flex items-center gap-1 self-start sm:self-auto"
            >
              Full Reports
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={MONTHLY_ENROLLMENT_SERIES} margin={{ top: 8, right: 16, left: -12, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#64748B' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 12, fill: '#64748B' }} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{
                    borderRadius: '10px',
                    borderColor: '#E2E8F0',
                    fontSize: '12px',
                  }}
                />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <Line
                  type="monotone"
                  dataKey="enrollments"
                  name="New Enrollments"
                  stroke="#142B4A"
                  strokeWidth={2.5}
                  dot={{ r: 3, fill: '#142B4A' }}
                  activeDot={{ r: 5 }}
                />
                <Line
                  type="monotone"
                  dataKey="verified"
                  name="Verified APAAR IDs"
                  stroke="#2563EB"
                  strokeWidth={2.5}
                  dot={{ r: 3, fill: '#2563EB' }}
                  activeDot={{ r: 5 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* B. APAAR Verification Statistics */}
        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-[0_1px_2px_rgba(15,23,42,0.04)] flex flex-col">
          <div>
            <h2 className="text-base font-semibold text-[#142B4A]">
              APAAR Verification Statistics
            </h2>
            <p className="text-xs text-slate-500">Breakdown across registered academic records</p>
          </div>
          <div className="h-56 w-full mt-2 flex-1">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={verificationDonutData}
                  cx="50%"
                  cy="50%"
                  innerRadius={56}
                  outerRadius={82}
                  paddingAngle={3}
                  dataKey="value"
                >
                  {verificationDonutData.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(value) => Number(value ?? 0).toLocaleString('en-IN')}
                  contentStyle={{
                    borderRadius: '10px',
                    borderColor: '#E2E8F0',
                    fontSize: '12px',
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="space-y-2 pt-2 border-t border-slate-100">
            {verificationDonutData.map((item) => (
              <div key={item.name} className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-2 text-slate-600">
                  <span
                    className="w-2.5 h-2.5 rounded-sm shrink-0"
                    style={{ backgroundColor: item.color }}
                  />
                  <span>{item.name}</span>
                </div>
                <span className="font-semibold text-slate-900 tabular-nums">
                  {item.value.toLocaleString('en-IN')}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* C. Recent Student Registrations */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-[0_1px_2px_rgba(15,23,42,0.04)] overflow-hidden">
        <div className="flex items-center justify-between gap-4 px-5 py-4 border-b border-slate-200">
          <div>
            <h2 className="text-base font-semibold text-[#142B4A]">
              Recent Student Registrations
            </h2>
            <p className="text-xs text-slate-500">
              Latest AICTE-institution student records onboarded to APAAR CONNECT
            </p>
          </div>
          {canAccessRoute('/students') && (
            <button
              type="button"
              onClick={() => navigate('/students')}
              className="text-xs font-semibold text-[#2563EB] hover:underline inline-flex items-center gap-1 whitespace-nowrap shrink-0"
            >
              View All Students
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/80 border-b border-slate-200 text-[11px] font-semibold text-slate-500">
                <th className="py-3 px-4">Student ID</th>
                <th className="py-3 px-4">Student Name</th>
                <th className="py-3 px-4">APAAR ID (Masked)</th>
                <th className="py-3 px-4">Institution</th>
                <th className="py-3 px-4">Course</th>
                <th className="py-3 px-4">Registration Date</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {recentStudents.map((stu) => (
                <tr key={stu.id} className="hover:bg-slate-50/70 transition-colors">
                  <td className="py-3 px-4 font-mono-tabular text-xs font-medium text-[#142B4A] whitespace-nowrap">
                    {stu.studentId}
                  </td>
                  <td className="py-3 px-4 font-medium text-slate-900 whitespace-nowrap">
                    {stu.fullName}
                  </td>
                  <td className="py-3 px-4 font-mono-tabular text-xs text-slate-600 whitespace-nowrap">
                    {stu.maskedApaarId}
                  </td>
                  <td className="py-3 px-4 text-xs text-slate-600 max-w-[220px] truncate">
                    {stu.institutionName}
                  </td>
                  <td className="py-3 px-4 text-xs text-slate-600 max-w-[180px] truncate">
                    {stu.course}
                  </td>
                  <td className="py-3 px-4 text-xs text-slate-500 tabular-nums whitespace-nowrap">
                    {stu.registrationDate}
                  </td>
                  <td className="py-3 px-4">
                    <StatusBadge status={stu.verificationStatus} />
                  </td>
                  <td className="py-3 px-4 text-right">
                    <button
                      type="button"
                      onClick={() => navigate(`/students/${stu.id}`)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium text-[#2563EB] hover:bg-blue-50 transition-colors whitespace-nowrap"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      Profile
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Bottom Grid: D (Recent Verification Requests), E (Institution Performance), F (Quick Actions) */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* D. Recent Verification Requests */}
        <div className="bg-white rounded-xl border border-slate-200 shadow-[0_1px_2px_rgba(15,23,42,0.04)] overflow-hidden flex flex-col">
          <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200">
            <h2 className="text-base font-semibold text-[#142B4A]">
              Recent Verification Requests
            </h2>
            {canAccessRoute('/verification-requests') && (
              <button
                type="button"
                onClick={() => navigate('/verification-requests')}
                className="text-xs font-semibold text-[#2563EB] hover:underline"
              >
                Manage All
              </button>
            )}
          </div>
          <div className="divide-y divide-slate-100 flex-1">
            {recentRequests.map((req) => (
              <div key={req.id} className="px-5 py-3.5 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <div className="text-sm font-medium text-slate-900 truncate">
                    {req.studentName}
                  </div>
                  <div className="text-xs text-slate-500 truncate mt-0.5">
                    <span className="font-mono-tabular">{req.maskedApaarId}</span> · {req.requestDate}
                  </div>
                  <div className="text-[11px] text-slate-400 truncate mt-0.5">
                    {req.institutionName}
                  </div>
                </div>
                <StatusBadge status={req.status} />
              </div>
            ))}
          </div>
        </div>

        {/* E. Institution Performance */}
        <div className="bg-white rounded-xl border border-slate-200 shadow-[0_1px_2px_rgba(15,23,42,0.04)] overflow-hidden flex flex-col">
          <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200">
            <h2 className="text-base font-semibold text-[#142B4A]">
              Institution Performance
            </h2>
            {canAccessRoute('/institutions') && (
              <button
                type="button"
                onClick={() => navigate('/institutions')}
                className="text-xs font-semibold text-[#2563EB] hover:underline"
              >
                Directory
              </button>
            )}
          </div>
          <div className="divide-y divide-slate-100 flex-1">
            {institutions.slice(0, 5).map((inst) => {
              const pct = Math.round((inst.verifiedStudents / Math.max(1, inst.totalStudents)) * 100);
              return (
                <div key={inst.id} className="px-5 py-3.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-slate-900 truncate">
                      {inst.name}
                    </span>
                    <span className="text-xs font-bold text-[#142B4A] tabular-nums shrink-0">
                      {pct}%
                    </span>
                  </div>
                  <div className="mt-2 h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-[#2563EB] rounded-full"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <div className="mt-1.5 flex items-center justify-between text-[11px] text-slate-500 tabular-nums">
                    <span>Verified: {inst.verifiedStudents.toLocaleString('en-IN')}</span>
                    <span>Total: {inst.totalStudents.toLocaleString('en-IN')}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* F. Quick Actions */}
        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-[0_1px_2px_rgba(15,23,42,0.04)] flex flex-col justify-between">
          <div>
            <h2 className="text-base font-semibold text-[#142B4A]">Quick Actions</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Common administrative and verification workflows
            </p>
            <div className="mt-4 space-y-2.5">
              <button
                type="button"
                onClick={() => navigate('/register-student')}
                className="w-full flex items-center justify-between p-3.5 rounded-xl border border-slate-200 hover:border-[#2563EB] hover:bg-blue-50/40 transition-colors text-left"
              >
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-lg bg-blue-50 text-[#2563EB] flex items-center justify-center">
                    <UserPlus className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="text-sm font-semibold text-[#142B4A]">
                      Register New Student
                    </div>
                    <div className="text-xs text-slate-500">
                      Onboard student with APAAR &amp; academic details
                    </div>
                  </div>
                </div>
                <ArrowRight className="w-4 h-4 text-slate-400" />
              </button>

              <button
                type="button"
                onClick={() => navigate('/apaar-verification')}
                className="w-full flex items-center justify-between p-3.5 rounded-xl border border-slate-200 hover:border-[#2563EB] hover:bg-blue-50/40 transition-colors text-left"
              >
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-lg bg-emerald-50 text-[#16A34A] flex items-center justify-center">
                    <ShieldCheck className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="text-sm font-semibold text-[#142B4A]">Verify APAAR ID</div>
                    <div className="text-xs text-slate-500">
                      Run simulated verification lookup &amp; status update
                    </div>
                  </div>
                </div>
                <ArrowRight className="w-4 h-4 text-slate-400" />
              </button>

              <button
                type="button"
                onClick={() => navigate('/institutions')}
                className="w-full flex items-center justify-between p-3.5 rounded-xl border border-slate-200 hover:border-[#2563EB] hover:bg-blue-50/40 transition-colors text-left"
              >
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-lg bg-slate-100 text-[#142B4A] flex items-center justify-center">
                    <Plus className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="text-sm font-semibold text-[#142B4A]">Add Institution</div>
                    <div className="text-xs text-slate-500">
                      Register AICTE institution &amp; departments
                    </div>
                  </div>
                </div>
                <ArrowRight className="w-4 h-4 text-slate-400" />
              </button>

              <button
                type="button"
                onClick={() => navigate('/academic-records')}
                className="w-full flex items-center justify-between p-3.5 rounded-xl border border-slate-200 hover:border-[#2563EB] hover:bg-blue-50/40 transition-colors text-left"
              >
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-lg bg-amber-50 text-[#F59E0B] flex items-center justify-center">
                    <FileUp className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="text-sm font-semibold text-[#142B4A]">
                      Upload Academic Records
                    </div>
                    <div className="text-xs text-slate-500">
                      Enter semester marksheets &amp; generate transcripts
                    </div>
                  </div>
                </div>
                <ArrowRight className="w-4 h-4 text-slate-400" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
