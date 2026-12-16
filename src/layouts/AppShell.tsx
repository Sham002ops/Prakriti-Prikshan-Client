import React, { useState } from 'react';
import { ChevronLeft, ChevronRight, LogOut, Menu, User as UserIcon, X } from 'lucide-react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { getRoleDisplayLabel, useAuth } from '../context/AuthContext';
import { Badge } from '../components/ui/Badge';

export interface SidebarNavItem {
  label: string;
  to?: string;
  icon: React.ReactNode;
  disabled?: boolean;
  badgeText?: string;
}

interface AppShellProps {
  portalLabel: string;
  pageTitle: string;
  breadcrumb?: string;
  navItems: SidebarNavItem[];
  headerBadge?: React.ReactNode;
  children: React.ReactNode;
}

export const AppShell: React.FC<AppShellProps> = ({
  portalLabel,
  pageTitle,
  breadcrumb,
  navItems,
  headerBadge,
  children,
}) => {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  const renderNavLinks = (isCollapsed: boolean, onNavigate?: () => void) => (
    <nav aria-label={`${portalLabel} navigation`} className="flex-1 space-y-1 px-2.5 py-3 overflow-y-auto">
      {navItems.map((item) => {
        if (item.disabled || !item.to) {
          return (
            <div
              key={item.label}
              aria-disabled="true"
              title={isCollapsed ? `${item.label} (${item.badgeText || 'Upcoming'})` : undefined}
              className="flex items-center justify-between rounded-[10px] px-3 py-2 text-sm text-[#8A9A91] cursor-not-allowed select-none"
            >
              <span className="flex items-center gap-3 min-w-0">
                <span className="shrink-0 opacity-70">{item.icon}</span>
                {!isCollapsed && <span className="truncate">{item.label}</span>}
              </span>
              {!isCollapsed && item.badgeText && (
                <span className="ml-2 shrink-0 rounded-full bg-[#F1F5F2] px-2 py-0.5 text-[10px] font-medium text-[#64756B]">
                  {item.badgeText}
                </span>
              )}
            </div>
          );
        }

        return (
          <NavLink
            key={item.label}
            to={item.to}
            onClick={onNavigate}
            title={isCollapsed ? item.label : undefined}
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-[10px] px-3 py-2 text-sm font-medium transition-colors ${
                isActive
                  ? 'bg-[#E6EFE8] text-[#28654D]'
                  : 'text-[#4A5C52] hover:bg-[#F7F9F6] hover:text-[#20332B]'
              }`
            }
          >
            <span className="shrink-0">{item.icon}</span>
            {!isCollapsed && <span className="truncate">{item.label}</span>}
          </NavLink>
        );
      })}
    </nav>
  );

  return (
    <div className="min-h-screen bg-[#F7F9F6] text-[#20332B] flex">
      {/* Desktop Collapsible Sidebar */}
      <aside
        className={`hidden md:flex md:flex-col shrink-0 bg-white border-r border-[#DCE5DE] transition-all duration-200 ${
          collapsed ? 'w-[72px]' : 'w-64'
        }`}
      >
        <div className="h-16 px-4 border-b border-[#DCE5DE] flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2.5 min-w-0">
            <img src="/logo.png" alt="Prakriti AI logo" className="h-8 w-8 object-contain shrink-0" />
            {!collapsed && (
              <div className="min-w-0">
                <span className="block text-sm font-semibold text-[#20332B] truncate">Prakriti AI</span>
                <span className="block text-[11px] text-[#64756B] truncate">{portalLabel}</span>
              </div>
            )}
          </Link>
          <button
            type="button"
            onClick={() => setCollapsed((c) => !c)}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            className="p-1.5 rounded-lg text-[#64756B] hover:bg-[#F7F9F6] hover:text-[#20332B]"
          >
            {collapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
          </button>
        </div>

        {renderNavLinks(collapsed)}

        <div className="p-3 border-t border-[#DCE5DE]">
          <button
            type="button"
            onClick={handleLogout}
            className="w-full flex items-center gap-3 rounded-[10px] px-3 py-2 text-sm font-medium text-[#64756B] hover:bg-[#FDECEC] hover:text-[#991B1B] transition-colors"
          >
            <LogOut className="h-4 w-4 shrink-0" />
            {!collapsed && <span>Logout</span>}
          </button>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 md:hidden flex">
          <div
            className="fixed inset-0 bg-[#20332B]/30 backdrop-blur-[1px]"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative z-10 w-72 max-w-[85vw] bg-white border-r border-[#DCE5DE] flex flex-col h-full">
            <div className="h-16 px-4 border-b border-[#DCE5DE] flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <img src="/logo.png" alt="Prakriti AI logo" className="h-8 w-8 object-contain" />
                <div>
                  <span className="block text-sm font-semibold text-[#20332B]">Prakriti AI</span>
                  <span className="block text-[11px] text-[#64756B]">{portalLabel}</span>
                </div>
              </div>
              <button
                type="button"
                aria-label="Close navigation menu"
                onClick={() => setMobileOpen(false)}
                className="p-1.5 rounded-lg text-[#64756B] hover:bg-[#F7F9F6]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            {renderNavLinks(false, () => setMobileOpen(false))}
            <div className="p-3 border-t border-[#DCE5DE]">
              <button
                type="button"
                onClick={handleLogout}
                className="w-full flex items-center gap-3 rounded-[10px] px-3 py-2 text-sm font-medium text-[#991B1B] hover:bg-[#FDECEC]"
              >
                <LogOut className="h-4 w-4" />
                <span>Logout</span>
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Main Content Workspace */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 bg-white border-b border-[#DCE5DE] px-4 sm:px-6 flex items-center justify-between gap-4 sticky top-0 z-30">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              aria-label="Open navigation menu"
              onClick={() => setMobileOpen(true)}
              className="md:hidden p-2 rounded-lg border border-[#DCE5DE] text-[#20332B] hover:bg-[#F7F9F6]"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="min-w-0">
              {breadcrumb && (
                <p className="text-[11px] font-medium text-[#64756B] truncate">{breadcrumb}</p>
              )}
              <h1 className="text-base sm:text-lg font-semibold text-[#20332B] truncate">
                {pageTitle}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {headerBadge}
            <div className="relative">
              <button
                type="button"
                onClick={() => setProfileOpen((p) => !p)}
                aria-expanded={profileOpen}
                aria-haspopup="menu"
                className="flex items-center gap-2 rounded-[10px] border border-[#DCE5DE] bg-[#F7F9F6] px-3 py-1.5 text-sm hover:bg-[#E6EFE8]/60 transition-colors"
              >
                <UserIcon className="h-4 w-4 text-[#28654D]" />
                <span className="hidden sm:inline font-medium text-[#20332B] max-w-[140px] truncate">
                  {user?.fullName || user?.username || 'Account'}
                </span>
                {user?.role && <Badge variant="sage">{getRoleDisplayLabel(user.role)}</Badge>}
              </button>

              {profileOpen && (
                <div
                  role="menu"
                  className="absolute right-0 mt-2 w-56 rounded-xl border border-[#DCE5DE] bg-white shadow-lg py-2 z-40"
                >
                  <div className="px-4 py-2 border-b border-[#DCE5DE]">
                    <p className="text-sm font-semibold text-[#20332B] truncate">
                      {user?.fullName || user?.username}
                    </p>
                    {user?.email && (
                      <p className="text-xs text-[#64756B] truncate">{user.email}</p>
                    )}
                  </div>
                  <button
                    type="button"
                    role="menuitem"
                    onClick={handleLogout}
                    className="w-full px-4 py-2 text-left text-sm text-[#991B1B] hover:bg-[#FDECEC] flex items-center gap-2"
                  >
                    <LogOut className="h-4 w-4" />
                    <span>Sign out</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        {user?.isDemo && (
          <div
            role="status"
            className="bg-[#E6EFE8] border-b border-[#C9DDD0] px-4 sm:px-6 py-2 flex flex-wrap items-center justify-between gap-2 text-xs text-[#20332B]"
          >
            <div className="flex items-center gap-2">
              <span className="inline-block h-2 w-2 rounded-full bg-[#28654D]" aria-hidden="true" />
              <span className="font-medium">Demo Mode — You are exploring fictional data.</span>
            </div>
            <button
              type="button"
              onClick={handleLogout}
              className="rounded-lg border border-[#C9DDD0] bg-white px-2.5 py-1 text-xs font-medium text-[#28654D] hover:bg-[#F7F9F6] transition-colors cursor-pointer"
            >
              Exit Demo
            </button>
          </div>
        )}

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-6xl w-full mx-auto">{children}</main>
      </div>
    </div>
  );
};
