import React, { useState } from 'react';
import { Outlet, NavLink, useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  LayoutDashboard,
  FileText,
  User,
  Briefcase,
  GitCompare,
  BookOpen,
  Compass,
  BookmarkCheck,
  Settings,
  LogOut,
  Bell,
  Search,
  Menu,
  X,
  Sparkles,
  ShieldAlert,
  ChevronRight
} from 'lucide-react';

const DashboardLayout = () => {
  const { user, profile, logout, isAdmin } = useAuth();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);

  const navItems = [
    { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
    { name: 'Resume Analyzer', path: '/resume-analyzer', icon: FileText, badge: 'AI' },
    { name: 'My Profile', path: '/profile', icon: User },
    { name: 'Job Recommendations', path: '/recommendations', icon: Briefcase },
    { name: 'Skill Gap Analyzer', path: '/skill-gap', icon: Compass },
    { name: 'Learning Roadmap', path: '/learning-roadmap', icon: BookOpen },
    { name: 'Career Paths', path: '/career-paths', icon: Sparkles },
    { name: 'Job Comparison', path: '/compare', icon: GitCompare },
    { name: 'Saved Jobs', path: '/saved-jobs', icon: BookmarkCheck },
    { name: 'Settings', path: '/settings', icon: Settings },
  ];

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col md:flex-row">
      {/* Mobile Header */}
      <div className="md:hidden bg-white border-b border-slate-200 px-4 py-3 flex items-center justify-between sticky top-0 z-40">
        <div className="flex items-center space-x-2">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-brand-600 to-indigo-500 flex items-center justify-center text-white font-bold text-lg shadow-sm">
            SJ
          </div>
          <span className="font-bold text-slate-800 text-lg tracking-tight">SmartJobs AI</span>
        </div>
        <button
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="p-2 text-slate-600 hover:text-slate-900 rounded-lg focus:outline-none"
        >
          {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {/* Sidebar Navigation */}
      <aside
        className={`fixed md:sticky top-0 h-screen w-64 bg-white border-r border-slate-200 flex flex-col justify-between z-30 transition-transform duration-300 ease-in-out ${
          mobileMenuOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'
        }`}
      >
        <div>
          {/* Logo Brand */}
          <div className="p-6 border-b border-slate-100 flex items-center justify-between">
            <Link to="/dashboard" className="flex items-center space-x-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-brand-600 via-indigo-600 to-indigo-400 flex items-center justify-center text-white font-extrabold text-xl shadow-md shadow-brand-500/20">
                SJ
              </div>
              <div>
                <span className="font-extrabold text-slate-900 text-lg leading-tight block">SmartJobs</span>
                <span className="text-xs font-medium text-brand-600 tracking-wider uppercase">Recommendation ML</span>
              </div>
            </Link>
          </div>

          {/* Admin Switcher if role is admin */}
          {isAdmin && (
            <div className="mx-4 mt-3 p-2 bg-amber-50 border border-amber-200 rounded-xl flex items-center justify-between">
              <div className="flex items-center space-x-2 text-amber-800 text-xs font-semibold">
                <ShieldAlert size={16} />
                <span>Admin Access</span>
              </div>
              <Link
                to="/admin/dashboard"
                className="text-xs font-bold text-amber-700 bg-white px-2 py-1 rounded-md border border-amber-300 shadow-2xs hover:bg-amber-100"
              >
                Admin Panel &rarr;
              </Link>
            </div>
          )}

          {/* Nav List */}
          <nav className="p-4 space-y-1 overflow-y-auto max-h-[calc(100vh-210px)]">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  onClick={() => setMobileMenuOpen(false)}
                  className={({ isActive }) =>
                    `flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all ${
                      isActive
                        ? 'bg-brand-50 text-brand-700 shadow-2xs font-semibold'
                        : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                    }`
                  }
                >
                  <div className="flex items-center space-x-3">
                    <Icon size={19} className="shrink-0" />
                    <span>{item.name}</span>
                  </div>
                  {item.badge && (
                    <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-full bg-brand-100 text-brand-700 border border-brand-200">
                      {item.badge}
                    </span>
                  )}
                </NavLink>
              );
            })}
          </nav>
        </div>

        {/* User Card & Logout Bottom */}
        <div className="p-4 border-t border-slate-100 bg-slate-50/50">
          <div className="flex items-center justify-between p-2 rounded-xl bg-white border border-slate-200/80 shadow-2xs">
            <div className="flex items-center space-x-2.5 overflow-hidden">
              <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-brand-500 to-indigo-600 text-white font-bold flex items-center justify-center text-sm shrink-0 shadow-2xs">
                {user?.full_name ? user.full_name[0].toUpperCase() : 'U'}
              </div>
              <div className="truncate">
                <p className="text-xs font-semibold text-slate-800 truncate">{user?.full_name || 'Job Seeker'}</p>
                <p className="text-[11px] text-slate-500 capitalize">{user?.role?.replace('_', ' ') || 'Candidate'}</p>
              </div>
            </div>
            <button
              onClick={handleLogout}
              title="Logout"
              className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition"
            >
              <LogOut size={17} />
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-h-screen min-w-0 overflow-x-hidden">
        {/* Top Navbar */}
        <header className="bg-white border-b border-slate-200 sticky top-0 z-20 px-6 py-3.5 hidden md:flex items-center justify-between shadow-2xs">
          {/* Search bar */}
          <div className="relative w-80">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={17} />
            <input
              type="text"
              placeholder="Search jobs, skills, roles..."
              onKeyDown={(e) => {
                if (e.key === 'Enter' && e.target.value.trim()) {
                  navigate(`/recommendations?search=${encodeURIComponent(e.target.value.trim())}`);
                }
              }}
              className="w-full pl-10 pr-4 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition"
            />
          </div>

          {/* Right Action Icons & Profile */}
          <div className="flex items-center space-x-4">
            {/* Notifications Popover */}
            <div className="relative">
              <button
                onClick={() => setNotificationsOpen(!notificationsOpen)}
                className="relative p-2 text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-xl transition"
              >
                <Bell size={19} />
                <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-brand-600 rounded-full ring-2 ring-white"></span>
              </button>

              {notificationsOpen && (
                <div className="absolute right-0 mt-2 w-80 bg-white border border-slate-200 rounded-2xl shadow-xl p-4 z-50">
                  <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                    <h4 className="font-semibold text-sm text-slate-800">Notifications</h4>
                    <span className="text-[11px] bg-brand-50 text-brand-700 px-2 py-0.5 rounded-full font-medium">
                      2 Unread
                    </span>
                  </div>
                  <div className="mt-3 space-y-2.5">
                    <div className="p-2.5 bg-brand-50/60 rounded-xl border border-brand-100/80">
                      <p className="text-xs font-semibold text-brand-900">New ML Recommendations Ready</p>
                      <p className="text-[11px] text-slate-600 mt-0.5">
                        Your profile matched with 5 new high-confidence job postings.
                      </p>
                    </div>
                    <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-100">
                      <p className="text-xs font-semibold text-slate-800">Skill Gap Insight</p>
                      <p className="text-[11px] text-slate-600 mt-0.5">
                        Acquiring Docker can boost your recommendation match score by 18%.
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Profile Avatar & Name */}
            <Link to="/profile" className="flex items-center space-x-3 pl-3 border-l border-slate-200 group">
              <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-brand-600 to-indigo-600 text-white font-bold flex items-center justify-center text-sm shadow-2xs group-hover:ring-2 group-hover:ring-brand-400/50 transition">
                {user?.full_name ? user.full_name[0].toUpperCase() : 'U'}
              </div>
              <div className="text-left hidden lg:block">
                <span className="text-xs font-bold text-slate-800 block leading-tight group-hover:text-brand-600 transition">
                  {user?.full_name}
                </span>
                <span className="text-[11px] text-slate-500 font-medium">View Profile</span>
              </div>
            </Link>
          </div>
        </header>

        {/* Page Outlet */}
        <main className="flex-1 p-4 md:p-8 max-w-7xl w-full mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout;
