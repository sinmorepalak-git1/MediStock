import React, { useState, useRef, useEffect } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  Bell,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  LogOut,
  Menu,
  X,
  CheckCheck,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import Logo from '../ui/Logo';
import { useApp } from '../../context/AppContext';

export default function DashboardLayout({
  roleLabel,
  navItems,
  pageTitle,
  pageSubtitle,
  children,
}) {
  const {
    currentUser,
    isSupabaseConfigured,
    logout,
    loginAsRole,
    notifications,
    markNotificationRead,
    markAllNotificationsRead,
  } = useApp();
  const navigate = useNavigate();

  const isLiveAuth = isSupabaseConfigured || currentUser?.authMode === 'supabase';

  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const notifRef = useRef(null);
  const profileRef = useRef(null);

  const role = currentUser?.role || 'retailer';
  const roleNotifs = notifications.filter((n) => n.role === role);
  const unreadCount = roleNotifs.filter((n) => !n.read).length;

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (notifRef.current && !notifRef.current.contains(e.target)) setNotifOpen(false);
      if (profileRef.current && !profileRef.current.contains(e.target)) setProfileOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleLogout = async () => {
    await logout();
    navigate('/login', { replace: true });
  };

  const handleSwitchRole = (targetRole) => {
    loginAsRole(targetRole);
    setProfileOpen(false);
    navigate(`/${targetRole}`);
  };

  const SidebarContent = ({ isMobile = false }) => (
    <div className="flex flex-col h-full bg-[#15345B] text-white">
      {/* Brand header */}
      <div className="h-16 px-4 flex items-center justify-between border-b border-white/10 shrink-0">
        <NavLink to="/" className="flex items-center focus:outline-none">
          <Logo variant="light" collapsed={!isMobile && collapsed} size="sm" />
        </NavLink>
        {isMobile ? (
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            className="p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-white/10"
            aria-label="Close sidebar"
          >
            <X className="w-5 h-5" />
          </button>
        ) : (
          <button
            type="button"
            onClick={() => setCollapsed((c) => !c)}
            className="hidden lg:flex p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
            title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
          </button>
        )}
      </div>

      {/* Role tag */}
      {(!collapsed || isMobile) && (
        <div className="px-4 pt-4 pb-2">
          <div className="px-3 py-1.5 rounded-lg bg-white/8 border border-white/10 flex items-center justify-between">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-[#16A6A1]">
              {roleLabel}
            </span>
            <span className="text-[10px] px-1.5 py-0.5 rounded bg-[#16A6A1]/20 text-teal-200 font-medium">
              {isLiveAuth ? currentUser?.status || 'Active' : 'Demo'}
            </span>
          </div>
        </div>
      )}

      {/* Navigation items */}
      <nav className="flex-1 overflow-y-auto px-3 py-3 space-y-1">
        {navItems.map((item) => {
          if (item.action === 'logout') {
            return (
              <button
                key={item.label}
                type="button"
                onClick={handleLogout}
                title={collapsed && !isMobile ? item.label : undefined}
                className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-slate-300 hover:text-white hover:bg-red-500/20 transition-colors cursor-pointer mt-4"
              >
                <item.icon className="w-[18px] h-[18px] shrink-0" />
                {(!collapsed || isMobile) && <span>{item.label}</span>}
              </button>
            );
          }

          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={() => isMobile && setMobileOpen(false)}
              title={collapsed && !isMobile ? item.label : undefined}
              className={({ isActive }) =>
                `flex items-center justify-between gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${
                  isActive
                    ? 'bg-[#16A6A1] text-white shadow-sm'
                    : 'text-slate-300 hover:text-white hover:bg-white/10'
                }`
              }
            >
              <span className="flex items-center gap-3 min-w-0">
                <item.icon className="w-[18px] h-[18px] shrink-0" />
                {(!collapsed || isMobile) && <span className="truncate">{item.label}</span>}
              </span>
              {(!collapsed || isMobile) && item.badge > 0 && (
                <span className="px-1.5 py-0.5 text-[10px] font-bold rounded-full bg-white/20 text-white">
                  {item.badge}
                </span>
              )}
            </NavLink>
          );
        })}
      </nav>

      {/* Bottom Demo Verification Badge */}
      {(!collapsed || isMobile) && (
        <div className="p-3 m-3 rounded-xl bg-white/6 border border-white/10">
          <div className="flex items-center gap-2 text-xs font-semibold text-white">
            <ShieldCheck className="w-4 h-4 text-[#16A6A1] shrink-0" />
            <span className="truncate">{currentUser?.businessName}</span>
          </div>
          <p className="text-[11px] text-slate-300 mt-1 truncate">
            Lic: {currentUser?.licenseNo}
          </p>
        </div>
      )}
    </div>
  );

  return (
    <div className="min-h-screen flex bg-[#F5F8FC] text-[#243247]">
      {/* Desktop Sidebar */}
      <aside
        className={`hidden lg:block shrink-0 sticky top-0 h-screen transition-all duration-200 z-30 ${
          collapsed ? 'w-20' : 'w-64'
        }`}
      >
        <SidebarContent />
      </aside>

      {/* Mobile Sidebar Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-[#0F2644]/50 backdrop-blur-[1px]"
            onClick={() => setMobileOpen(false)}
          />
          <div className="relative w-68 max-w-[82vw] h-full z-10 shadow-2xl">
            <SidebarContent isMobile />
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Bar */}
        <header className="sticky top-0 z-20 h-16 bg-white/95 backdrop-blur border-b border-slate-200/80 px-4 sm:px-6 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="lg:hidden p-2 rounded-xl text-slate-600 hover:bg-slate-100"
              aria-label="Open menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="min-w-0">
              <h1 className="text-base sm:text-lg font-bold text-[#15345B] truncate">
                {pageTitle}
              </h1>
              {pageSubtitle && (
                <p className="text-xs text-slate-500 truncate hidden sm:block">{pageSubtitle}</p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <span className="hidden md:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-medium bg-[#16A6A1]/10 text-[#118A85] border border-[#16A6A1]/20">
              <Sparkles className="w-3.5 h-3.5" />
              Interactive Demo Data
            </span>

            {/* Notifications Dropdown */}
            <div className="relative" ref={notifRef}>
              <button
                type="button"
                onClick={() => setNotifOpen((o) => !o)}
                className="relative p-2 rounded-xl text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer"
                aria-label="Notifications"
              >
                <Bell className="w-5 h-5" />
                {unreadCount > 0 && (
                  <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-red-500 ring-2 ring-white" />
                )}
              </button>

              {notifOpen && (
                <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-white rounded-2xl shadow-xl border border-slate-200 overflow-hidden z-40">
                  <div className="px-4 py-3 border-b border-slate-100 flex items-center justify-between">
                    <div>
                      <p className="text-sm font-bold text-[#15345B]">Notifications</p>
                      <p className="text-[11px] text-slate-500">{unreadCount} unread updates</p>
                    </div>
                    {unreadCount > 0 && (
                      <button
                        type="button"
                        onClick={() => markAllNotificationsRead(role)}
                        className="text-xs font-medium text-[#16A6A1] hover:text-[#118A85] inline-flex items-center gap-1 cursor-pointer"
                      >
                        <CheckCheck className="w-3.5 h-3.5" />
                        Mark all read
                      </button>
                    )}
                  </div>
                  <div className="max-h-80 overflow-y-auto divide-y divide-slate-100">
                    {roleNotifs.length === 0 ? (
                      <p className="p-6 text-center text-xs text-slate-500">No notifications yet.</p>
                    ) : (
                      roleNotifs.slice(0, 6).map((n) => (
                        <button
                          key={n.id}
                          type="button"
                          onClick={() => markNotificationRead(n.id)}
                          className={`w-full text-left px-4 py-3 hover:bg-slate-50 transition-colors ${
                            !n.read ? 'bg-[#F5F8FC]' : ''
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <p className="text-xs font-semibold text-[#15345B]">{n.title}</p>
                            {!n.read && <span className="w-2 h-2 rounded-full bg-[#16A6A1] shrink-0" />}
                          </div>
                          <p className="text-xs text-slate-600 mt-0.5 line-clamp-2">{n.message}</p>
                          <p className="text-[10px] text-slate-400 mt-1">{n.time}</p>
                        </button>
                      ))
                    )}
                  </div>
                  <div className="px-4 py-2.5 bg-slate-50 border-t border-slate-100 text-center">
                    <button
                      type="button"
                      onClick={() => {
                        setNotifOpen(false);
                        navigate(`/${role}/notifications`);
                      }}
                      className="text-xs font-semibold text-[#15345B] hover:text-[#16A6A1] cursor-pointer"
                    >
                      View all notifications →
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Profile & Demo Role Switcher Dropdown */}
            <div className="relative" ref={profileRef}>
              <button
                type="button"
                onClick={() => setProfileOpen((o) => !o)}
                className="flex items-center gap-2.5 pl-1.5 pr-2.5 py-1 rounded-xl hover:bg-slate-100 transition-colors cursor-pointer"
              >
                <div className="w-8 h-8 rounded-lg bg-[#15345B] text-white flex items-center justify-center text-xs font-bold">
                  {currentUser?.avatarInitials || 'MS'}
                </div>
                <div className="hidden sm:block text-left">
                  <p className="text-xs font-bold text-[#15345B] leading-tight">
                    {currentUser?.name}
                  </p>
                  <p className="text-[11px] text-slate-500 capitalize leading-tight">
                    {role} Portal
                  </p>
                </div>
                <ChevronDown className="w-4 h-4 text-slate-400 hidden sm:block" />
              </button>

              {profileOpen && (
                <div className="absolute right-0 mt-2 w-60 bg-white rounded-2xl shadow-xl border border-slate-200 overflow-hidden z-40 py-1.5">
                  <div className="px-4 py-2.5 border-b border-slate-100">
                    <p className="text-xs font-bold text-[#15345B] truncate">
                      {currentUser?.businessName}
                    </p>
                    <p className="text-[11px] text-slate-500 truncate">{currentUser?.email}</p>
                  </div>
                  {!isLiveAuth ? (
                    <div className="px-3 py-2">
                      <p className="px-1 text-[10px] font-semibold uppercase tracking-wider text-slate-400 mb-1">
                        Switch Demo Dashboard
                      </p>
                      {['retailer', 'wholesaler', 'admin'].map((r) => (
                        <button
                          key={r}
                          type="button"
                          onClick={() => handleSwitchRole(r)}
                          className={`w-full text-left px-2.5 py-1.5 rounded-lg text-xs font-medium capitalize flex items-center justify-between cursor-pointer ${
                            role === r
                              ? 'bg-[#16A6A1]/10 text-[#118A85]'
                              : 'text-slate-600 hover:bg-slate-100'
                          }`}
                        >
                          <span>{r} Dashboard</span>
                          {role === r && <span className="text-[10px] font-bold">Active</span>}
                        </button>
                      ))}
                    </div>
                  ) : (
                    <div className="px-4 py-2 text-xs text-slate-500 flex items-center justify-between">
                      <span>Role</span>
                      <span className="font-bold uppercase text-[#118A85]">{role}</span>
                    </div>
                  )}
                  <div className="border-t border-slate-100 pt-1 px-2">
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="w-full text-left px-2.5 py-2 rounded-lg text-xs font-medium text-red-600 hover:bg-red-50 flex items-center gap-2 cursor-pointer"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      {isLiveAuth ? 'Sign Out' : 'Sign Out of Demo'}
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Page body */}
        <main className="flex-1 p-4 sm:p-6 lg:p-7 max-w-[1440px] w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
