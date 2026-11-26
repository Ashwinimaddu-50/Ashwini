import React, { useEffect, useMemo, useRef, useState } from 'react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Users,
  UserPlus,
  ShieldCheck,
  Building2,
  BookOpen,
  FileText,
  ClipboardCheck,
  BarChart3,
  UserCog,
  History,
  Settings,
  LogOut,
  Search,
  Bell,
  HelpCircle,
  ChevronLeft,
  ChevronRight,
  Menu,
  X,
  GraduationCap,
  ChevronDown,
  CheckCheck,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Modal } from './Modal';
import { UserRole } from '../types';

interface NavItem {
  label: string;
  to: string;
  icon: React.ComponentType<{ className?: string }>;
}

const NAV_ITEMS: NavItem[] = [
  { label: 'Dashboard', to: '/dashboard', icon: LayoutDashboard },
  { label: 'Student Management', to: '/students', icon: Users },
  { label: 'Student Registration', to: '/register-student', icon: UserPlus },
  { label: 'APAAR ID Verification', to: '/apaar-verification', icon: ShieldCheck },
  { label: 'Institution Management', to: '/institutions', icon: Building2 },
  { label: 'Academic Records', to: '/academic-records', icon: BookOpen },
  { label: 'Document Management', to: '/documents', icon: FileText },
  { label: 'Verification Requests', to: '/verification-requests', icon: ClipboardCheck },
  { label: 'Reports & Analytics', to: '/reports', icon: BarChart3 },
  { label: 'User Management', to: '/users', icon: UserCog },
  { label: 'Audit Logs', to: '/audit-logs', icon: History },
  { label: 'Settings', to: '/settings', icon: Settings },
];

export const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const {
    currentUser,
    logout,
    loginAsDemoRole,
    students,
    institutions,
    notifications,
    markNotificationRead,
    markAllNotificationsRead,
    canAccessRoute,
  } = useApp();

  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [globalQuery, setGlobalQuery] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);
  const [avatarError, setAvatarError] = useState(false);

  const navigate = useNavigate();
  const location = useLocation();
  const searchRef = useRef<HTMLDivElement>(null);
  const notifRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setSearchFocused(false);
      }
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setNotifOpen(false);
      }
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) {
        setProfileOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const visibleNavItems = useMemo(
    () => NAV_ITEMS.filter((item) => canAccessRoute(item.to)),
    [canAccessRoute]
  );

  const unreadCount = notifications.filter((n) => !n.read).length;

  const searchResults = useMemo(() => {
    const q = globalQuery.trim().toLowerCase();
    if (!q) return { students: [], institutions: [] };
    return {
      students: students
        .filter(
          (s) =>
            s.fullName.toLowerCase().includes(q) ||
            s.studentId.toLowerCase().includes(q) ||
            s.maskedApaarId.toLowerCase().includes(q) ||
            s.apaarIdRaw.toLowerCase().includes(q)
        )
        .slice(0, 5),
      institutions: institutions
        .filter(
          (inst) =>
            inst.name.toLowerCase().includes(q) ||
            inst.institutionCode.toLowerCase().includes(q) ||
            inst.city.toLowerCase().includes(q)
        )
        .slice(0, 3),
    };
  }, [globalQuery, students, institutions]);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const handleRoleSwitch = (role: UserRole) => {
    loginAsDemoRole(role);
    setProfileOpen(false);
    navigate('/dashboard');
  };

  const initials = currentUser?.name
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase() || 'AD';

  const SidebarContent = ({ isMobile = false }: { isMobile?: boolean }) => (
    <div className="flex flex-col h-full bg-[#142B4A] text-white select-none">
      {/* Brand header */}
      <div className="flex items-center justify-between gap-2 px-4 h-16 border-b border-white/10 shrink-0">
        <button
          type="button"
          onClick={() => navigate('/dashboard')}
          className="flex items-center gap-3 text-left min-w-0"
        >
          <div className="w-9 h-9 rounded-lg bg-[#2563EB] flex items-center justify-center shrink-0 shadow-sm">
            <GraduationCap className="w-5 h-5 text-white" />
          </div>
          {(!collapsed || isMobile) && (
            <div className="min-w-0">
              <div className="text-sm font-bold tracking-tight text-white truncate">
                APAAR CONNECT
              </div>
              <div className="text-[11px] text-blue-200/80 truncate">
                One Student. One Academic Identity.
              </div>
            </div>
          )}
        </button>

        {!isMobile ? (
          <button
            type="button"
            onClick={() => setCollapsed((prev) => !prev)}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            className="p-1.5 rounded-lg text-blue-200 hover:text-white hover:bg-white/10 transition-colors shrink-0"
          >
            {collapsed ? (
              <ChevronRight className="w-4 h-4" />
            ) : (
              <ChevronLeft className="w-4 h-4" />
            )}
          </button>
        ) : (
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            aria-label="Close navigation menu"
            className="p-1.5 rounded-lg text-blue-200 hover:text-white hover:bg-white/10"
          >
            <X className="w-5 h-5" />
          </button>
        )}
      </div>

      {/* Navigation items */}
      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1" aria-label="Primary Sidebar">
        {visibleNavItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              title={collapsed && !isMobile ? item.label : undefined}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${
                  isActive
                    ? 'bg-[#2563EB] text-white shadow-sm'
                    : 'text-slate-300 hover:text-white hover:bg-white/10'
                }`
              }
            >
              <Icon className="w-4 h-4 shrink-0" />
              {(!collapsed || isMobile) && <span className="truncate">{item.label}</span>}
            </NavLink>
          );
        })}
      </nav>

      {/* Logout footer */}
      <div className="p-3 border-t border-white/10 shrink-0">
        <button
          type="button"
          onClick={handleLogout}
          title={collapsed && !isMobile ? 'Logout' : undefined}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-red-200 hover:text-white hover:bg-red-600/25 transition-colors whitespace-nowrap"
        >
          <LogOut className="w-4 h-4 shrink-0" />
          {(!collapsed || isMobile) && <span>Logout</span>}
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-[#F8FAFC] text-slate-900">
      {/* Desktop Sidebar */}
      <aside
        className={`hidden lg:flex flex-col shrink-0 transition-all duration-200 no-print ${
          collapsed ? 'w-[76px]' : 'w-[260px]'
        }`}
      >
        <div className="sticky top-0 h-screen w-full">
          <SidebarContent />
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-900/50"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative w-72 max-w-[85vw] h-full z-10 shadow-xl">
            <SidebarContent isMobile />
          </aside>
        </div>
      )}

      {/* Main Content Shell */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Navigation Bar */}
        <header className="sticky top-0 z-30 h-16 bg-white border-b border-slate-200 px-4 sm:px-6 flex items-center justify-between gap-4 no-print">
          <div className="flex items-center gap-3 flex-1 min-w-0">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation menu"
              className="lg:hidden p-2 rounded-lg text-slate-600 hover:bg-slate-100"
            >
              <Menu className="w-5 h-5" />
            </button>

            {/* Global Search */}
            <div ref={searchRef} className="relative w-full max-w-md">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={globalQuery}
                onFocus={() => setSearchFocused(true)}
                onChange={(e) => {
                  setGlobalQuery(e.target.value);
                  setSearchFocused(true);
                }}
                placeholder="Search student name, ID, masked APAAR, or institution..."
                className="w-full pl-9 pr-4 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-[#2563EB] focus:outline-none transition-colors"
              />

              {searchFocused && globalQuery.trim().length > 0 && (
                <div className="absolute left-0 right-0 mt-1.5 bg-white border border-slate-200 rounded-xl shadow-lg overflow-hidden z-40">
                  {searchResults.students.length === 0 &&
                  searchResults.institutions.length === 0 ? (
                    <div className="px-4 py-4 text-xs text-slate-500 text-center">
                      No matching students or institutions found for "{globalQuery}".
                    </div>
                  ) : (
                    <div className="divide-y divide-slate-100 max-h-80 overflow-y-auto">
                      {searchResults.students.length > 0 && (
                        <div className="p-2">
                          <div className="px-2 py-1 text-[11px] font-semibold text-slate-400">
                            Students
                          </div>
                          {searchResults.students.map((stu) => (
                            <button
                              key={stu.id}
                              type="button"
                              onClick={() => {
                                setGlobalQuery('');
                                setSearchFocused(false);
                                navigate(`/students/${stu.id}`);
                              }}
                              className="w-full flex items-center justify-between gap-2 px-2.5 py-2 rounded-lg hover:bg-slate-50 text-left"
                            >
                              <div className="min-w-0">
                                <div className="text-sm font-medium text-slate-900 truncate">
                                  {stu.fullName}
                                </div>
                                <div className="text-xs text-slate-500 truncate">
                                  {stu.studentId} · {stu.institutionName}
                                </div>
                              </div>
                              <span className="text-xs font-mono-tabular text-slate-600 shrink-0">
                                {stu.maskedApaarId}
                              </span>
                            </button>
                          ))}
                        </div>
                      )}
                      {searchResults.institutions.length > 0 && (
                        <div className="p-2">
                          <div className="px-2 py-1 text-[11px] font-semibold text-slate-400">
                            Institutions
                          </div>
                          {searchResults.institutions.map((inst) => (
                            <button
                              key={inst.id}
                              type="button"
                              onClick={() => {
                                setGlobalQuery('');
                                setSearchFocused(false);
                                navigate('/institutions');
                              }}
                              className="w-full flex items-center justify-between gap-2 px-2.5 py-2 rounded-lg hover:bg-slate-50 text-left"
                            >
                              <div className="min-w-0">
                                <div className="text-sm font-medium text-slate-900 truncate">
                                  {inst.name}
                                </div>
                                <div className="text-xs text-slate-500 truncate">
                                  {inst.institutionCode} · {inst.city}, {inst.state}
                                </div>
                              </div>
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Right Header Controls */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            {/* Notifications */}
            <div ref={notifRef} className="relative">
              <button
                type="button"
                onClick={() => setNotifOpen((prev) => !prev)}
                aria-label="Notifications"
                className="relative p-2 rounded-lg text-slate-600 hover:bg-slate-100 hover:text-[#142B4A] transition-colors"
              >
                <Bell className="w-5 h-5" />
                {unreadCount > 0 && (
                  <span className="absolute top-1.5 right-1.5 min-w-[16px] h-4 px-1 rounded-full bg-[#DC2626] text-white text-[10px] font-semibold flex items-center justify-center tabular-nums">
                    {unreadCount}
                  </span>
                )}
              </button>

              {notifOpen && (
                <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-white rounded-xl border border-slate-200 shadow-lg z-40 overflow-hidden">
                  <div className="flex items-center justify-between px-4 py-3 border-b border-slate-200 bg-slate-50/70">
                    <span className="text-sm font-semibold text-[#142B4A]">Notifications</span>
                    {unreadCount > 0 && (
                      <button
                        type="button"
                        onClick={markAllNotificationsRead}
                        className="inline-flex items-center gap-1 text-xs font-medium text-[#2563EB] hover:underline"
                      >
                        <CheckCheck className="w-3.5 h-3.5" />
                        Mark all read
                      </button>
                    )}
                  </div>
                  <div className="divide-y divide-slate-100 max-h-80 overflow-y-auto">
                    {notifications.map((n) => (
                      <button
                        key={n.id}
                        type="button"
                        onClick={() => {
                          markNotificationRead(n.id);
                          setNotifOpen(false);
                          navigate(n.link);
                        }}
                        className={`w-full text-left px-4 py-3 hover:bg-slate-50 transition-colors ${
                          !n.read ? 'bg-blue-50/40' : ''
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <span className="text-xs font-semibold text-slate-900">{n.title}</span>
                          <span className="text-[11px] text-slate-400 shrink-0">{n.time}</span>
                        </div>
                        <p className="text-xs text-slate-600 mt-1 leading-relaxed">{n.message}</p>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Help Icon */}
            <button
              type="button"
              onClick={() => setHelpOpen(true)}
              aria-label="Help and platform documentation"
              className="p-2 rounded-lg text-slate-600 hover:bg-slate-100 hover:text-[#142B4A] transition-colors"
            >
              <HelpCircle className="w-5 h-5" />
            </button>

            <div className="h-6 w-px bg-slate-200 hidden sm:block" />

            {/* Profile Dropdown */}
            <div ref={profileRef} className="relative">
              <button
                type="button"
                onClick={() => setProfileOpen((prev) => !prev)}
                className="flex items-center gap-2.5 p-1.5 pr-2.5 rounded-xl hover:bg-slate-100 transition-colors text-left"
              >
                {currentUser?.avatarUrl && !avatarError ? (
                  <img
                    src={currentUser.avatarUrl}
                    alt={currentUser.name}
                    referrerPolicy="no-referrer"
                    onError={() => setAvatarError(true)}
                    className="w-9 h-9 rounded-lg object-cover border border-slate-200 shrink-0"
                  />
                ) : (
                  <div className="w-9 h-9 rounded-lg bg-[#142B4A] text-white text-xs font-semibold flex items-center justify-center shrink-0">
                    {initials}
                  </div>
                )}
                <div className="hidden md:block min-w-0 max-w-[200px]">
                  <div className="text-sm font-semibold text-slate-900 truncate leading-tight">
                    {currentUser?.name || 'Administrator'}
                  </div>
                  <div className="text-[11px] text-slate-500 truncate leading-tight mt-0.5">
                    {currentUser?.role} · {currentUser?.institutionName}
                  </div>
                </div>
                <ChevronDown className="w-4 h-4 text-slate-400 shrink-0 hidden sm:block" />
              </button>

              {profileOpen && (
                <div className="absolute right-0 mt-2 w-72 bg-white rounded-xl border border-slate-200 shadow-lg z-40 overflow-hidden">
                  <div className="px-4 py-3 border-b border-slate-100 bg-slate-50/70">
                    <div className="text-sm font-semibold text-[#142B4A]">{currentUser?.name}</div>
                    <div className="text-xs text-slate-500 mt-0.5">{currentUser?.email}</div>
                    <div className="text-xs font-medium text-[#2563EB] mt-1">
                      {currentUser?.role}
                    </div>
                    <div className="text-[11px] text-slate-500 mt-0.5 truncate">
                      {currentUser?.institutionName}
                    </div>
                  </div>
                  <div className="p-2 border-b border-slate-100">
                    <div className="px-2.5 py-1 text-[11px] font-semibold text-slate-400">
                      Switch Demo Role View
                    </div>
                    {(
                      [
                        'Super Admin',
                        'Institution Admin',
                        'Faculty',
                        'Student',
                        'Authorized Verifier',
                      ] as UserRole[]
                    ).map((role) => (
                      <button
                        key={role}
                        type="button"
                        onClick={() => handleRoleSwitch(role)}
                        className={`w-full text-left px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                          currentUser?.role === role
                            ? 'bg-blue-50 text-[#2563EB]'
                            : 'text-slate-700 hover:bg-slate-50'
                        }`}
                      >
                        {role}
                      </button>
                    ))}
                  </div>
                  <div className="p-2 space-y-1">
                    <button
                      type="button"
                      onClick={() => {
                        setProfileOpen(false);
                        navigate('/settings');
                      }}
                      className="w-full flex items-center gap-2 px-2.5 py-2 rounded-lg text-xs font-medium text-slate-700 hover:bg-slate-50"
                    >
                      <Settings className="w-4 h-4 text-slate-400" />
                      Portal Settings
                    </button>
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="w-full flex items-center gap-2 px-2.5 py-2 rounded-lg text-xs font-medium text-[#DC2626] hover:bg-red-50"
                    >
                      <LogOut className="w-4 h-4" />
                      Sign Out
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Page Viewport */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1440px] w-full mx-auto">
          {children}
        </main>
      </div>

      {/* Help Modal */}
      <Modal
        isOpen={helpOpen}
        onClose={() => setHelpOpen(false)}
        title="APAAR CONNECT — Prototype Help & Guidance"
        subtitle="Frontend Demonstration Environment"
        maxWidth="md"
      >
        <div className="space-y-4 text-sm text-slate-600 leading-relaxed">
          <p>
            <strong className="text-[#142B4A]">APAAR CONNECT</strong> is a working frontend
            prototype for managing AICTE-aligned student records, institution registrations,
            academic transcripts, and simulated APAAR ID verification workflows.
          </p>
          <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900 leading-relaxed">
            <strong>Prototype Notice:</strong> All verification checks, institutions, and student
            identifiers operate against local simulated mock data persisted in browser{' '}
            <code className="font-mono-tabular">localStorage</code>. This demo is not connected to
            official Ministry of Education or AICTE government APIs.
          </div>
          <div className="space-y-2">
            <h4 className="font-semibold text-[#142B4A] text-xs">Quick Testing Tips</h4>
            <ul className="list-disc pl-5 space-y-1 text-xs">
              <li>
                Try searching <span className="font-mono-tabular">4829-1104-8392</span> or{' '}
                <span className="font-mono-tabular">XXXX-XXXX-5520</span> in the APAAR ID
                Verification Center.
              </li>
              <li>
                Switch roles anytime from the top-right profile menu to inspect role-based
                navigation.
              </li>
              <li>
                Reset all demo changes back to baseline anytime under <strong>Settings</strong>.
              </li>
            </ul>
          </div>
        </div>
      </Modal>
    </div>
  );
};
