import React, { useMemo, useState } from 'react';
import { CalendarDays, ChevronLeft, ChevronRight, LogOut, Menu, X } from 'lucide-react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { getRoleDisplayLabel, useAuth } from '../context/AuthContext';
import { DemoModeBanner } from '../components/demo/DemoModeBanner';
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
    logout();
    navigate('/login', { replace: true });
  };

  const displayName = user?.fullName || user?.username || 'Account';

  const renderNavLinks = (isCollapsed: boolean, onNavigate?: () => void) => (
    <nav
      aria-label={`${portalLabel} navigation`}
      className="flex-1 space-y-1.5 px-3 py-4 overflow-y-auto"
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
              } rounded-2xl text-[13px] font-medium transition-colors ${
                isActive
                  ? isCollapsed
                    ? 'text-[#203032]'
                    : 'bg-[#F0F3F2] text-[#202927]'
                  : 'text-[#737E7A] hover:bg-[#F5F6F8] hover:text-[#202927]'
              }`
            }
          >
            {({ isActive }) => (
              <>
                <span
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full transition-colors ${
                    isActive
                      ? 'bg-[#203032] text-white shadow-xs'
                      : 'bg-transparent text-[#737E7A] group-hover:text-[#202927]'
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
    <div className="min-h-screen bg-[#F5F6F8] text-[#202927] flex">
      {/* Desktop Minimalist Collapsible Sidebar */}
      <aside
        className={`hidden md:flex md:flex-col shrink-0 bg-white border-r border-[#E5E9E7] transition-all duration-200 ${
          collapsed ? 'w-[76px]' : 'w-60'
        }`}
      >
        <div
          className={`h-16 px-4 border-b border-[#E5E9E7] flex items-center ${
            collapsed ? 'justify-center' : 'justify-between'
          }`}
        >
          <Link to="/" className="flex items-center gap-2.5 min-w-0">
            <img
              src="/logo.png"
              alt="Prakriti AI logo"
              className="h-8 w-8 object-contain shrink-0"
            />
            {!collapsed && (
              <div className="min-w-0">
                <span className="block text-sm font-semibold tracking-tight text-[#202927] truncate">
                  Prakriti AI
                </span>
                <span className="block text-[11px] text-[#737E7A] truncate">{portalLabel}</span>
              </div>
            )}
          </Link>
          {!collapsed && (
            <button
              type="button"
              onClick={() => setCollapsed(true)}
              aria-label="Collapse sidebar"
              className="p-1.5 rounded-lg text-[#737E7A] hover:bg-[#F5F6F8] hover:text-[#202927] cursor-pointer"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
          )}
        </div>

        {collapsed && (
          <div className="pt-3 flex justify-center">
            <button
              type="button"
              onClick={() => setCollapsed(false)}
              aria-label="Expand sidebar"
              className="p-1.5 rounded-lg text-[#737E7A] hover:bg-[#F5F6F8] hover:text-[#202927] cursor-pointer"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        )}

        {renderNavLinks(collapsed)}

        <div className="p-3 border-t border-[#E5E9E7] space-y-2">
          {!collapsed && (
            <div className="flex items-center gap-2.5 rounded-2xl bg-[#F5F6F8] px-3 py-2">
              <PatientAvatar name={displayName} size="sm" />
              <div className="min-w-0 flex-1">
                <p className="text-xs font-semibold text-[#202927] truncate">{displayName}</p>
                {user?.role && (
                  <p className="text-[11px] text-[#737E7A] truncate">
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
            } rounded-xl py-2 text-[13px] font-medium text-[#737E7A] hover:bg-[#FDECEC] hover:text-[#B53434] transition-colors cursor-pointer`}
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
            className="fixed inset-0 bg-[#203032]/35 backdrop-blur-[1px]"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative z-10 w-72 max-w-[85vw] bg-white border-r border-[#E5E9E7] flex flex-col h-full">
            <div className="h-16 px-4 border-b border-[#E5E9E7] flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <img src="/logo.png" alt="Prakriti AI logo" className="h-8 w-8 object-contain" />
                <div>
                  <span className="block text-sm font-semibold text-[#202927]">Prakriti AI</span>
                  <span className="block text-[11px] text-[#737E7A]">{portalLabel}</span>
                </div>
              </div>
              <button
                type="button"
                aria-label="Close navigation menu"
                onClick={() => setMobileOpen(false)}
                className="p-1.5 rounded-lg text-[#737E7A] hover:bg-[#F5F6F8]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            {renderNavLinks(false, () => setMobileOpen(false))}
            <div className="p-3 border-t border-[#E5E9E7]">
              <button
                type="button"
                onClick={handleLogout}
                className="w-full flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium text-[#B53434] hover:bg-[#FDECEC]"
              >
                <LogOut className="h-4 w-4" />
                <span>Logout</span>
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Workspace Column */}
      <div className="flex-1 flex flex-col min-w-0">
        {user?.isDemo && <DemoModeBanner onExitDemo={handleLogout} />}

        <header className="h-16 bg-white/95 backdrop-blur-xs border-b border-[#E5E9E7] px-4 sm:px-6 flex items-center justify-between gap-4 sticky top-0 z-30">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              aria-label="Open navigation menu"
              onClick={() => setMobileOpen(true)}
              className="md:hidden p-2 rounded-xl border border-[#E5E9E7] text-[#202927] hover:bg-[#F5F6F8]"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="min-w-0">
              {breadcrumb && (
                <p className="text-[11px] font-medium text-[#737E7A] truncate">{breadcrumb}</p>
              )}
              <h1 className="text-base sm:text-lg font-semibold tracking-tight text-[#202927] truncate">
                {pageTitle}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2.5 sm:gap-3">
            <span className="hidden lg:inline-flex items-center gap-1.5 rounded-full bg-[#F5F6F8] border border-[#E5E9E7] px-3 py-1.5 text-xs text-[#737E7A]">
              <CalendarDays className="h-3.5 w-3.5 text-[#737E7A]" aria-hidden="true" />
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
                className="flex items-center gap-2 rounded-full border border-[#E5E9E7] bg-white pl-1.5 pr-3 py-1 text-xs hover:bg-[#F5F6F8] transition-colors cursor-pointer"
              >
                <PatientAvatar name={displayName} size="sm" className="h-7 w-7 text-[10px]" />
                <span className="hidden sm:inline font-medium text-[#202927] max-w-[140px] truncate">
                  {displayName}
                </span>
                {user?.role && <Badge variant="sage">{getRoleDisplayLabel(user.role)}</Badge>}
              </button>

              {profileOpen && (
                <div
                  role="menu"
                  className="absolute right-0 mt-2 w-56 rounded-2xl border border-[#E5E9E7] bg-white shadow-lg py-2 z-40"
                >
                  <div className="px-4 py-2.5 border-b border-[#E5E9E7]">
                    <p className="text-sm font-semibold text-[#202927] truncate">{displayName}</p>
                    {user?.email && (
                      <p className="text-xs text-[#737E7A] truncate">{user.email}</p>
                    )}
                  </div>
                  <button
                    type="button"
                    role="menuitem"
                    onClick={handleLogout}
                    className="w-full px-4 py-2.5 text-left text-xs font-medium text-[#B53434] hover:bg-[#FDECEC] flex items-center gap-2 cursor-pointer"
                  >
                    <LogOut className="h-3.5 w-3.5" />
                    <span>{user?.isDemo ? 'Exit Demo' : 'Sign out'}</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1320px] w-full mx-auto">{children}</main>
      </div>
    </div>
  );
};
