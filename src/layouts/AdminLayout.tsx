import React from 'react';
import { ShieldCheck } from 'lucide-react';
import { AppShell, SidebarNavItem } from './AppShell';

const ADMIN_NAV_ITEMS: SidebarNavItem[] = [
  {
    label: 'Doctor Verification',
    to: '/admin/dashboard',
    icon: <ShieldCheck className="h-4 w-4" />,
  },
];

export const AdminLayout: React.FC<{
  title: string;
  breadcrumb?: string;
  children: React.ReactNode;
}> = ({ title, breadcrumb = 'Administration', children }) => (
  <AppShell
    portalLabel="Admin Portal"
    pageTitle={title}
    breadcrumb={breadcrumb}
    navItems={ADMIN_NAV_ITEMS}
  >
    {children}
  </AppShell>
);
