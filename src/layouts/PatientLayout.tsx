import React from 'react';
import {
  ClipboardList,
  FileText,
  History,
  LayoutDashboard,
  MessageSquare,
  Settings,
  User,
} from 'lucide-react';
import { AppShell, SidebarNavItem } from './AppShell';

const PATIENT_NAV_ITEMS: SidebarNavItem[] = [
  { label: 'Overview', to: '/app/dashboard', icon: <LayoutDashboard className="h-4 w-4" /> },
  { label: 'Prakriti Assessment', to: '/app/assessment', icon: <ClipboardList className="h-4 w-4" /> },
  { label: 'AI Assistant', to: '/app/ai', icon: <MessageSquare className="h-4 w-4" /> },
  { label: 'Assessment History', icon: <History className="h-4 w-4" />, disabled: true, badgeText: 'M7.3' },
  { label: 'My Reports', icon: <FileText className="h-4 w-4" />, disabled: true, badgeText: 'M7.3' },
  { label: 'My Profile', icon: <User className="h-4 w-4" />, disabled: true, badgeText: 'Soon' },
  { label: 'Settings', icon: <Settings className="h-4 w-4" />, disabled: true, badgeText: 'Soon' },
];

export const PatientLayout: React.FC<{
  title: string;
  breadcrumb?: string;
  children: React.ReactNode;
}> = ({ title, breadcrumb = 'Patient Workspace', children }) => (
  <AppShell
    portalLabel="Patient Portal"
    pageTitle={title}
    breadcrumb={breadcrumb}
    navItems={PATIENT_NAV_ITEMS}
  >
    {children}
  </AppShell>
);
