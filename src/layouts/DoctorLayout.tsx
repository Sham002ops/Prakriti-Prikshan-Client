import React from 'react';
import {
  Calendar,
  ClipboardCheck,
  FileBarChart,
  LayoutDashboard,
  MessageSquareText,
  Repeat,
  Settings,
  Stethoscope,
  Users,
} from 'lucide-react';
import { DoctorVerificationStatus } from '../context/AuthContext';
import { Badge, BadgeVariant } from '../components/ui/Badge';
import { AppShell, SidebarNavItem } from './AppShell';

const DOCTOR_NAV_ITEMS: SidebarNavItem[] = [
  { label: 'Overview', to: '/doctor/dashboard', icon: <LayoutDashboard className="h-4 w-4" /> },
  { label: 'Patients', icon: <Users className="h-4 w-4" />, disabled: true, badgeText: 'M7.2' },
  { label: 'Assessments', icon: <ClipboardCheck className="h-4 w-4" />, disabled: true, badgeText: 'M7.3' },
  { label: 'AI Clinical Assistant', icon: <MessageSquareText className="h-4 w-4" />, disabled: true, badgeText: 'M7.4' },
  { label: 'Consultations', icon: <Stethoscope className="h-4 w-4" />, disabled: true, badgeText: 'M7.2' },
  { label: 'Appointments', icon: <Calendar className="h-4 w-4" />, disabled: true, badgeText: 'M7.2' },
  { label: 'Follow-ups', icon: <Repeat className="h-4 w-4" />, disabled: true, badgeText: 'M7.2' },
  { label: 'Reports', icon: <FileBarChart className="h-4 w-4" />, disabled: true, badgeText: 'M7.3' },
  { label: 'Settings', icon: <Settings className="h-4 w-4" />, disabled: true, badgeText: 'Soon' },
];

function getStatusBadge(status?: DoctorVerificationStatus) {
  if (!status) return null;
  const map: Record<DoctorVerificationStatus, { variant: BadgeVariant; label: string }> = {
    VERIFIED: { variant: 'success', label: 'Verified Practitioner' },
    PENDING: { variant: 'warning', label: 'Verification Pending' },
    REJECTED: { variant: 'error', label: 'Application Rejected' },
    SUSPENDED: { variant: 'error', label: 'Account Suspended' },
  };
  const cfg = map[status];
  return <Badge variant={cfg.variant}>{cfg.label}</Badge>;
}

export const DoctorLayout: React.FC<{
  title: string;
  breadcrumb?: string;
  verificationStatus?: DoctorVerificationStatus;
  children: React.ReactNode;
}> = ({ title, breadcrumb = 'Practitioner Workspace', verificationStatus, children }) => (
  <AppShell
    portalLabel="Doctor Portal"
    pageTitle={title}
    breadcrumb={breadcrumb}
    navItems={DOCTOR_NAV_ITEMS}
    headerBadge={getStatusBadge(verificationStatus)}
  >
    {children}
  </AppShell>
);
