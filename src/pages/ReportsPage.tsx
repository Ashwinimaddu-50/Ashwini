import React, { useMemo, useState } from 'react';
import { Download, FilterX } from 'lucide-react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import { useApp } from '../context/AppContext';
import { COURSES, DEPARTMENTS, MONTHLY_ENROLLMENT_SERIES } from '../data/mockData';
import { exportToCsv } from '../utils/csvExport';

const CHART_COLORS = ['#142B4A', '#2563EB', '#0EA5E9', '#16A34A', '#F59E0B', '#64748B'];

export const ReportsPage: React.FC = () => {
  const { students, institutions, showToast } = useApp();

  const [academicYear, setAcademicYear] = useState('ALL');
  const [institutionFilter, setInstitutionFilter] = useState('ALL');
  const [departmentFilter, setDepartmentFilter] = useState('ALL');
  const [courseFilter, setCourseFilter] = useState('ALL');

  const filteredStudents = useMemo(() => {
    return students.filter((s) => {
      const yrOk = academicYear === 'ALL' || s.academicSession === academicYear;
      const instOk = institutionFilter === 'ALL' || s.institutionName === institutionFilter;
      const deptOk = departmentFilter === 'ALL' || s.department === departmentFilter;
      const courseOk = courseFilter === 'ALL' || s.course === courseFilter;
      return yrOk && instOk && deptOk && courseOk;
    });
  }, [students, academicYear, institutionFilter, departmentFilter, courseFilter]);

  const metrics = useMemo(() => {
    const total = filteredStudents.length;
    const verified = filteredStudents.filter((s) => s.verificationStatus === 'VERIFIED').length;
    const pending = filteredStudents.filter((s) => s.verificationStatus === 'PENDING').length;
    const rejected = filteredStudents.filter((s) => s.verificationStatus === 'REJECTED').length;
    const completionRate = total ? ((verified / total) * 100).toFixed(1) : '0.0';
    const processed = verified + rejected;
    const successRate = processed ? ((verified / processed) * 100).toFixed(1) : '0.0';
    return { total, verified, pending, completionRate, successRate };
  }, [filteredStudents]);

  const institutionChartData = useMemo(() => {
    return institutions.map((inst) => ({
      name: inst.institutionCode,
      fullName: inst.name,
      total: inst.totalStudents,
      verified: inst.verifiedStudents,
    }));
  }, [institutions]);

  const departmentChartData = useMemo(() => {
    const map = new Map<string, number>();
    filteredStudents.forEach((s) => {
      const short = s.department.replace(' & ', ' / ').replace(' Engineering', '');
      map.set(short, (map.get(short) || 0) + 1);
    });
    return Array.from(map.entries()).map(([name, value]) => ({ name, value }));
  }, [filteredStudents]);

  const courseChartData = useMemo(() => {
    const map = new Map<string, number>();
    filteredStudents.forEach((s) => {
      const short = s.course.replace('B.Tech ', '').replace(' (Master of Computer Applications)', '');
      map.set(short, (map.get(short) || 0) + 1);
    });
    return Array.from(map.entries()).map(([name, value]) => ({ name, value }));
  }, [filteredStudents]);

  const handleDownloadReport = () => {
    exportToCsv(
      `apaar_analytics_report_${new Date().toISOString().split('T')[0]}.csv`,
      [
        'Student ID',
        'Full Name',
        'Masked APAAR ID',
        'Institution',
        'Department',
        'Course',
        'Academic Session',
        'Verification Status',
        'CGPA',
      ],
      filteredStudents.map((s) => [
        s.studentId,
        s.fullName,
        s.maskedApaarId,
        s.institutionName,
        s.department,
        s.course,
        s.academicSession,
        s.verificationStatus,
        s.cgpa,
      ])
    );
    showToast(`Report exported (${filteredStudents.length} records).`, 'success');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#142B4A] tracking-tight">
            Reports &amp; Analytics
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Interactive enrollment, verification completion, and course distribution metrics.
          </p>
        </div>
        <button
          type="button"
          onClick={handleDownloadReport}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#142B4A] hover:bg-[#1E3B63] text-white text-xs font-semibold self-start sm:self-auto"
        >
          <Download className="w-4 h-4" />
          Download Report (CSV)
        </button>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl border border-slate-200 p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
        <select
          value={academicYear}
          onChange={(e) => setAcademicYear(e.target.value)}
          aria-label="Academic Year Filter"
          className="px-3 py-2 text-xs border border-slate-200 rounded-lg bg-white text-slate-700"
        >
          <option value="ALL">All Academic Years</option>
          <option value="2025-26">2025-26</option>
          <option value="2024-25">2024-25</option>
        </select>

        <select
          value={institutionFilter}
          onChange={(e) => setInstitutionFilter(e.target.value)}
          aria-label="Institution Filter"
          className="px-3 py-2 text-xs border border-slate-200 rounded-lg bg-white text-slate-700"
        >
          <option value="ALL">All Institutions</option>
          {institutions.map((i) => (
            <option key={i.id} value={i.name}>
              {i.name}
            </option>
          ))}
        </select>

        <select
          value={departmentFilter}
          onChange={(e) => setDepartmentFilter(e.target.value)}
          aria-label="Department Filter"
          className="px-3 py-2 text-xs border border-slate-200 rounded-lg bg-white text-slate-700"
        >
          <option value="ALL">All Departments</option>
          {DEPARTMENTS.map((d) => (
            <option key={d} value={d}>
              {d}
            </option>
          ))}
        </select>

        <select
          value={courseFilter}
          onChange={(e) => setCourseFilter(e.target.value)}
          aria-label="Course Filter"
          className="px-3 py-2 text-xs border border-slate-200 rounded-lg bg-white text-slate-700"
        >
          <option value="ALL">All Courses</option>
          {COURSES.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>

        <button
          type="button"
          onClick={() => {
            setAcademicYear('ALL');
            setInstitutionFilter('ALL');
            setDepartmentFilter('ALL');
            setCourseFilter('ALL');
          }}
          className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 text-xs font-medium text-slate-600 hover:bg-slate-50"
        >
          <FilterX className="w-3.5 h-3.5" />
          Reset Filters
        </button>
      </div>

      {/* 4 Summary Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl border border-slate-200 p-5">
          <div className="text-xs text-slate-500">Total Registered Students (Filtered)</div>
          <div className="text-2xl font-bold text-[#142B4A] tabular-nums mt-2">
            {metrics.total}
          </div>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-5">
          <div className="text-xs text-slate-500">APAAR Verification Completion Rate</div>
          <div className="text-2xl font-bold text-[#16A34A] tabular-nums mt-2">
            {metrics.completionRate}%
          </div>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-5">
          <div className="text-xs text-slate-500">Pending Verification Count</div>
          <div className="text-2xl font-bold text-[#F59E0B] tabular-nums mt-2">
            {metrics.pending}
          </div>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-5">
          <div className="text-xs text-slate-500">Verification Success Rate</div>
          <div className="text-2xl font-bold text-[#2563EB] tabular-nums mt-2">
            {metrics.successRate}%
          </div>
        </div>
      </div>

      {/* 4 Interactive Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Line Chart: Monthly Registrations */}
        <div className="bg-white rounded-xl border border-slate-200 p-5">
          <h2 className="text-base font-semibold text-[#142B4A]">Monthly Registrations</h2>
          <p className="text-xs text-slate-500 mb-4">
            Enrollment vs. completed APAAR verifications across the calendar year
          </p>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={MONTHLY_ENROLLMENT_SERIES}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#64748B' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 12, fill: '#64748B' }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ borderRadius: '10px', fontSize: '12px' }} />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <Line type="monotone" dataKey="enrollments" name="Registrations" stroke="#142B4A" strokeWidth={2.5} />
                <Line type="monotone" dataKey="verified" name="Verified" stroke="#16A34A" strokeWidth={2.5} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Bar Chart: Institution-wise Enrollment */}
        <div className="bg-white rounded-xl border border-slate-200 p-5">
          <h2 className="text-base font-semibold text-[#142B4A]">
            Institution-Wise Enrollment
          </h2>
          <p className="text-xs text-slate-500 mb-4">
            Total enrolled students vs. verified APAAR records per AICTE institution
          </p>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={institutionChartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 12, fill: '#64748B' }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ borderRadius: '10px', fontSize: '12px' }} />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <Bar dataKey="total" name="Total Students" fill="#142B4A" radius={[6, 6, 0, 0]} />
                <Bar dataKey="verified" name="Verified APAAR" fill="#2563EB" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Donut Chart: Department-wise Student Distribution */}
        <div className="bg-white rounded-xl border border-slate-200 p-5">
          <h2 className="text-base font-semibold text-[#142B4A]">
            Department-Wise Student Distribution
          </h2>
          <p className="text-xs text-slate-500 mb-4">Share of filtered students by department</p>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={departmentChartData}
                  cx="50%"
                  cy="50%"
                  innerRadius={58}
                  outerRadius={92}
                  paddingAngle={2}
                  dataKey="value"
                >
                  {departmentChartData.map((_, idx) => (
                    <Cell key={idx} fill={CHART_COLORS[idx % CHART_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ borderRadius: '10px', fontSize: '12px' }} />
                <Legend wrapperStyle={{ fontSize: '11px' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Pie Chart: Course-wise Student Distribution */}
        <div className="bg-white rounded-xl border border-slate-200 p-5">
          <h2 className="text-base font-semibold text-[#142B4A]">
            Course-Wise Student Distribution
          </h2>
          <p className="text-xs text-slate-500 mb-4">Breakdown across engineering &amp; PG programs</p>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={courseChartData}
                  cx="50%"
                  cy="50%"
                  outerRadius={92}
                  dataKey="value"
                >
                  {courseChartData.map((_, idx) => (
                    <Cell key={idx} fill={CHART_COLORS[idx % CHART_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ borderRadius: '10px', fontSize: '12px' }} />
                <Legend wrapperStyle={{ fontSize: '11px' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};
