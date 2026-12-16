import React, { useMemo, useState } from 'react';
import { CalendarDays, ChevronLeft, ChevronRight, LogOut, Menu, X } from 'lucide-react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { getRoleDisplayLabel, useAuth } from '../context/AuthContext';
import { DemoModeBanner } from '../components/demo/DemoModeBanner';
import { AmbientBackground } from '../components/ui/AmbientBackground';
import { Badge } from '../components/ui/Badge';
import { PatientAvatar } from '../components/ui/PatientAvatar';

export interface SidebarNavItem {
  label: string;
  to?: string;
  icon: React.ReactNode;
  section?: string;
}

interface AppShellProps {
  portalLabel: string;
  pageTitle: string;
  breadcrumb?: string;
  navItems: SidebarNavItem[];
  headerBadge?: React.ReactNode;
  topAction?: React.ReactNode;
  children: React.ReactNode;
}

export const AppShell: React.FC<AppShellProps> = ({
  portalLabel,
  pageTitle,
  breadcrumb,
  navItems,
  headerBadge,
  topAction,
  children,
}) => {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const todayFormatted = useMemo(
    () =>
      new Date().toLocaleDateString(undefined, {
        weekday: 'short',
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      }),
    []
  );

  const handleLogout = () => {
    setProfileOpen(false);
    setMobileOpen(false);
    logout();
    navigate('/login', { replace: true });
  };

  const displayName = user?.fullName || user?.username || 'Account';

  const renderNavLinks = (isCollapsed: boolean, onNavigate?: () => void) => (
    <nav
      aria-label={`${portalLabel} navigation`}
      className="flex-1 space-y-1.5 px-2.5 py-3 overflow-y-auto"
    >
      {navItems.map((item) => {
        if (!item.to) return null;
        return (
          <NavLink
            key={item.label}
            to={item.to}
            onClick={onNavigate}
            title={isCollapsed ? item.label : undefined}
            className={({ isActive }) =>
              `group flex items-center ${
                isCollapsed ? 'justify-center px-0 py-1.5' : 'gap-3 px-2.5 py-2'
              } rounded-2xl text-[13px] font-medium transition-all duration-150 ${
                isActive
                  ? isCollapsed
                    ? 'text-[#202E35]'
                    : 'bg-white/80 text-[#202E35] font-semibold shadow-[0_2px_10px_rgba(32,46,53,0.06)] border border-white/75'
                  : 'text-[#627580] hover:bg-white/55 hover:text-[#202E35] border border-transparent'
              }`
            }
          >
            {({ isActive }) => (
              <>
                <span
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full transition-all duration-150 ${
                    isActive
                      ? 'dark-charcoal-gradient text-white shadow-[0_6px_14px_rgba(24,49,46,0.25)]'
                      : 'bg-white/45 text-[#627580] group-hover:bg-white/80 group-hover:text-[#202E35]'
                  }`}
                >
                  {item.icon}
                </span>
                {!isCollapsed && <span className="truncate">{item.label}</span>}
              </>
            )}
          </NavLink>
        );
      })}
    </nav>
  );

  return (
    <div className="relative min-h-screen text-[#202E35] overflow-x-clip">
      <AmbientBackground />

      <div className="relative z-10 min-h-screen flex flex-col p-3 sm:p-4 lg:p-5 gap-4 lg:gap-5 max-w-[1520px] mx-auto w-full">
        {/* Unified Full-Width Floating Glass Header */}
        <header className="glass-surface h-16 sm:h-[68px] px-3.5 sm:px-5 flex items-center justify-between gap-2.5 sm:gap-4 sticky top-3 sm:top-4 z-30 shrink-0">
          {/* Left: Mobile Trigger + Brand + Portal/Page Context */}
          <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
            <button
              type="button"
              aria-label="Open navigation menu"
              onClick={() => setMobileOpen(true)}
              className="md:hidden p-2 rounded-xl border border-white/75 bg-white/60 text-[#202E35] hover:bg-white/85 transition-colors cursor-pointer shrink-0"
            >
              <Menu className="h-5 w-5" />
            </button>

            <Link to="/" className="flex items-center gap-2.5 min-w-0 shrink-0">
              <img
                src="/logo.png"
                alt="Prakriti AI logo"
                className="h-8 w-8 object-contain shrink-0"
              />
              <span
                className={`text-sm sm:text-[15px] font-semibold tracking-tight text-[#202E35] truncate ${
                  user?.isDemo ? 'hidden sm:inline' : ''
                }`}
              >
                Prakriti AI
              </span>
            </Link>

            <div className="hidden md:flex items-center gap-2.5 pl-2.5 border-l border-[#202E35]/12 min-w-0">
              <span className="text-xs font-medium text-[#627580] whitespace-nowrap">
                {portalLabel}
              </span>
              <span className="text-[#627580]/50" aria-hidden="true">
                /
              </span>
              <h1 className="text-[13px] font-semibold text-[#202E35] truncate">
                {pageTitle}
              </h1>
              {breadcrumb && <span className="sr-only">{breadcrumb}</span>}
            </div>
          </div>

          {/* Center: Compact Demo Mode Pill (integrated directly in header) */}
          {user?.isDemo && (
            <div className="flex items-center justify-center shrink-0">
              <DemoModeBanner onExitDemo={handleLogout} />
            </div>
          )}

          {/* Right: Date + Optional Action/Badge + Profile Menu */}
          <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
            <span className="hidden xl:inline-flex items-center gap-1.5 rounded-full bg-white/65 border border-white/75 px-3 py-1.5 text-xs text-[#627580]">
              <CalendarDays className="h-3.5 w-3.5 text-[#627580]" aria-hidden="true" />
              {todayFormatted}
            </span>
            {topAction}
            {headerBadge}

            <div className="relative">
              <button
                type="button"
                onClick={() => setProfileOpen((p) => !p)}
                aria-expanded={profileOpen}
                aria-haspopup="menu"
                aria-label="Open account menu"
                className="flex items-center gap-2 rounded-full border border-white/75 bg-white/75 pl-1.5 pr-2 sm:pr-3 py-1 text-xs hover:bg-white transition-colors cursor-pointer shadow-[0_2px_10px_rgba(32,46,53,0.05)]"
              >
                <PatientAvatar name={displayName} size="sm" className="h-7 w-7 text-[10px]" />
                <span className="hidden sm:inline font-medium text-[#202E35] max-w-[130px] truncate">
                  {displayName}
                </span>
                {user?.role && (
                  <span className="hidden md:inline-flex">
                    <Badge variant="sage">{getRoleDisplayLabel(user.role)}</Badge>
                  </span>
                )}
              </button>

              {profileOpen && (
                <div
                  role="menu"
                  className="glass-surface-strong absolute right-0 mt-2 w-56 rounded-2xl py-2 z-40"
                >
                  <div className="px-4 py-2.5 border-b border-[#202E35]/10">
                    <p className="text-sm font-semibold text-[#202E35] truncate">{displayName}</p>
                    {user?.role && (
                      <p className="text-[11px] font-medium text-[#28654D] mt-0.5">
                        {getRoleDisplayLabel(user.role)}
                      </p>
                    )}
                    {!user?.isDemo && user?.email && (
                      <p className="text-xs text-[#627580] truncate mt-0.5">{user.email}</p>
                    )}
                  </div>
                  <button
                    type="button"
                    role="menuitem"
                    onClick={handleLogout}
                    className="w-full px-4 py-2.5 text-left text-xs font-medium text-[#B53434] hover:bg-[#FDECEC]/80 flex items-center gap-2 cursor-pointer transition-colors"
                  >
                    <LogOut className="h-3.5 w-3.5" />
                    <span>{user?.isDemo ? 'Exit Demo' : 'Sign out'}</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Body Row: Floating Sidebar + Main Workspace starting at same vertical line */}
        <div className="flex-1 flex items-start gap-4 lg:gap-5 min-w-0">
          {/* Desktop Floating Glass Sidebar positioned cleanly below header */}
          <aside
            className={`hidden md:flex md:flex-col shrink-0 glass-surface sticky top-[104px] transition-all duration-200 min-h-[calc(100vh-132px)] max-h-[calc(100vh-132px)] ${
              collapsed ? 'w-[74px]' : 'w-[220px]'
            }`}
          >
            <div
              className={`px-3 pt-3.5 pb-2 border-b border-[#202E35]/8 flex items-center ${
                collapsed ? 'justify-center' : 'justify-between'
              }`}
            >
              {!collapsed && (
                <span className="px-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#627580]">
                  Navigation
                </span>
              )}
              <button
                type="button"
                onClick={() => setCollapsed((c) => !c)}
                aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
                className="p-1.5 rounded-xl text-[#627580] hover:bg-white/75 hover:text-[#202E35] transition-colors cursor-pointer"
              >
                {collapsed ? (
                  <ChevronRight className="h-4 w-4" />
                ) : (
                  <ChevronLeft className="h-4 w-4" />
                )}
              </button>
            </div>

            {renderNavLinks(collapsed)}

            <div className="p-2.5 border-t border-[#202E35]/8 space-y-2">
              {!collapsed && (
                <div className="flex items-center gap-2.5 rounded-2xl bg-white/55 border border-white/70 px-2.5 py-2">
                  <PatientAvatar name={displayName} size="sm" />
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-semibold text-[#202E35] truncate">{displayName}</p>
                    {user?.role && (
                      <p className="text-[11px] text-[#627580] truncate">
                        {getRoleDisplayLabel(user.role)}
                      </p>
                    )}
                  </div>
                </div>
              )}
              <button
                type="button"
                onClick={handleLogout}
                title={collapsed ? 'Logout' : undefined}
                className={`w-full flex items-center ${
                  collapsed ? 'justify-center px-0' : 'gap-3 px-3'
                } rounded-xl py-2 text-[13px] font-medium text-[#627580] hover:bg-[#FDECEC]/90 hover:text-[#B53434] transition-colors cursor-pointer`}
              >
                <LogOut className="h-4 w-4 shrink-0" />
                {!collapsed && <span>Logout</span>}
              </button>
            </div>
          </aside>

          {/* Mobile Navigation Drawer */}
          {mobileOpen && (
            <div className="fixed inset-0 z-50 md:hidden flex">
              <div
                className="fixed inset-0 bg-[#18312E]/35 backdrop-blur-xs"
                onClick={() => setMobileOpen(false)}
              />
              <aside className="relative z-10 w-72 max-w-[85vw] glass-surface-strong rounded-none rounded-r-[24px] flex flex-col h-full">
                <div className="h-16 px-4 border-b border-[#202E35]/10 flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <img src="/logo.png" alt="Prakriti AI logo" className="h-8 w-8 object-contain" />
                    <div>
                      <span className="block text-sm font-semibold text-[#202E35]">Prakriti AI</span>
                      <span className="block text-[11px] text-[#627580]">{portalLabel}</span>
                    </div>
                  </div>
                  <button
                    type="button"
                    aria-label="Close navigation menu"
                    onClick={() => setMobileOpen(false)}
                    className="p-1.5 rounded-xl text-[#627580] hover:bg-white/80 cursor-pointer"
                  >
                    <X className="h-5 w-5" />
                  </button>
                </div>
                {renderNavLinks(false, () => setMobileOpen(false))}
                <div className="p-3 border-t border-[#202E35]/10">
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="w-full flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-[#B53434] hover:bg-[#FDECEC]/90 cursor-pointer"
                  >
                    <LogOut className="h-4 w-4" />
                    <span>{user?.isDemo ? 'Exit Demo' : 'Logout'}</span>
                  </button>
                </div>
              </aside>
            </div>
          )}

          {/* Main Content Workspace */}
          <main className="flex-1 min-w-0 w-full pb-6">{children}</main>
        </div>
      </div>
    </div>
  );
};
