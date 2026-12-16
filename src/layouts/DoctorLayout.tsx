import React from 'react';
import {
  Calendar,
  ClipboardCheck,
  LayoutDashboard,
  Repeat,
  Settings,
  Stethoscope,
  Users,
} from 'lucide-react';
import { DoctorVerificationStatus, useAuth } from '../context/AuthContext';
import { Badge, BadgeVariant } from '../components/ui/Badge';
import { AppShell, SidebarNavItem } from './AppShell';

function buildDoctorNavItems(isVerified: boolean): SidebarNavItem[] {
  const base: SidebarNavItem[] = [
    { label: 'Overview', to: '/doctor/dashboard', icon: <LayoutDashboard className="h-4 w-4" /> },
  ];

  if (isVerified) {
    base.push(
      { label: 'Patients', to: '/doctor/patients', icon: <Users className="h-4 w-4" /> },
      { label: 'Consultations', to: '/doctor/consultations', icon: <Stethoscope className="h-4 w-4" /> },
      { label: 'Appointments', to: '/doctor/appointments', icon: <Calendar className="h-4 w-4" /> },
      { label: 'Follow-ups', to: '/doctor/follow-ups', icon: <Repeat className="h-4 w-4" /> },
      { label: 'Assessments', to: '/doctor/assessment', icon: <ClipboardCheck className="h-4 w-4" /> }
    );
  }

  base.push({ label: 'Settings', to: '/doctor/settings', icon: <Settings className="h-4 w-4" /> });
  return base;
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
  return (
    <Badge variant={cfg.variant} dot>
      {cfg.label}
    </Badge>
  );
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
