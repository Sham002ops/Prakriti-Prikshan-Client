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
import { DoctorVerificationStatus, useAuth } from '../context/AuthContext';
import { Badge, BadgeVariant } from '../components/ui/Badge';
import { AppShell, SidebarNavItem } from './AppShell';

function buildDoctorNavItems(isVerified: boolean): SidebarNavItem[] {
  const lockBadge = !isVerified ? 'Locked' : undefined;
  return [
    { label: 'Overview', to: '/doctor/dashboard', icon: <LayoutDashboard className="h-4 w-4" /> },
    {
      label: 'Patients',
      to: isVerified ? '/doctor/patients' : undefined,
      icon: <Users className="h-4 w-4" />,
      disabled: !isVerified,
      badgeText: lockBadge,
    },
    {
      label: 'Consultations',
      to: isVerified ? '/doctor/consultations' : undefined,
      icon: <Stethoscope className="h-4 w-4" />,
      disabled: !isVerified,
      badgeText: lockBadge,
    },
    {
      label: 'Appointments',
      to: isVerified ? '/doctor/appointments' : undefined,
      icon: <Calendar className="h-4 w-4" />,
      disabled: !isVerified,
      badgeText: lockBadge,
    },
    {
      label: 'Follow-ups',
      to: isVerified ? '/doctor/follow-ups' : undefined,
      icon: <Repeat className="h-4 w-4" />,
      disabled: !isVerified,
      badgeText: lockBadge,
    },
    {
      label: 'Assessments',
      to: isVerified ? '/doctor/assessment' : undefined,
      icon: <ClipboardCheck className="h-4 w-4" />,
      disabled: !isVerified,
      badgeText: isVerified ? 'Proto' : lockBadge,
    },
    {
      label: 'AI Clinical Assistant',
      icon: <MessageSquareText className="h-4 w-4" />,
      disabled: true,
      badgeText: 'M7.4',
    },
    {
      label: 'Reports',
      icon: <FileBarChart className="h-4 w-4" />,
      disabled: true,
      badgeText: 'M7.3',
    },
    {
      label: 'Settings',
      to: '/doctor/settings',
      icon: <Settings className="h-4 w-4" />,
    },
  ];
}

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
}> = ({ title, breadcrumb = 'Practitioner Workspace', verificationStatus, children }) => {
  const { user } = useAuth();
  const effectiveStatus = verificationStatus ?? user?.doctorVerificationStatus;
  const isVerified = effectiveStatus === 'VERIFIED';

  return (
    <AppShell
      portalLabel="Doctor Portal"
      pageTitle={title}
      breadcrumb={breadcrumb}
      navItems={buildDoctorNavItems(isVerified)}
      headerBadge={getStatusBadge(effectiveStatus)}
    >
      {children}
    </AppShell>
  );
};
