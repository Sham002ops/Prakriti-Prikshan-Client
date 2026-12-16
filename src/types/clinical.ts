export type RelationshipStatus = 'ACTIVE' | 'ARCHIVED';
export type ConsentPurpose = 'ACCOUNT_LINKING' | 'CARE_ACCESS';
export type ConsultationStatus = 'DRAFT' | 'COMPLETED';
export type ClinicalNoteType = 'GENERAL' | 'VIKRITI' | 'EXAMINATION';
export type AppointmentStatus = 'SCHEDULED' | 'COMPLETED' | 'CANCELLED' | 'NO_SHOW';
export type FollowUpStatus = 'PENDING' | 'COMPLETED' | 'CANCELLED';

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface DoctorClinicSummary {
  id: string;
  name: string;
  address?: string | null;
  phone?: string | null;
  createdAt?: string;
}

export interface DoctorProfileSummary {
  id: string;
  userId?: string;
  fullName: string;
  qualification: string;
  specialization: string;
  registrationNumber: string;
  registrationAuthority: string;
  clinicName: string;
  bio?: string | null;
  verificationStatus: 'PENDING' | 'VERIFIED' | 'REJECTED' | 'SUSPENDED';
  rejectionReason?: string | null;
  verifiedAt?: string | null;
  updatedAt?: string;
}

export interface PatientSummary {
  id: string;
  fullName: string;
  dateOfBirth?: string | null;
  age?: number | null;
  gender?: string | null;
  contactNumber?: string | null;
  email?: string | null;
  occupation?: string | null;
  generalNotes?: string | null;
  status?: RelationshipStatus;
  archivedAt?: string | null;
  linkedUserId?: string | null;
  linkedUser?: { id: string; username: string; email: string } | null;
  relationshipCreatedAt?: string;
  createdAt: string;
  updatedAt: string;
  _count?: {
    consultations: number;
    appointments: number;
    followUps: number;
    clinicalNotes: number;
  };
}

export interface ClinicalNoteItem {
  id: string;
  patientProfileId: string;
  consultationId?: string | null;
  noteType: ClinicalNoteType;
  content: string;
  createdAt: string;
  updatedAt: string;
  authorDoctor?: { id: string; fullName: string };
}

export interface ConsultationItem {
  id: string;
  clinicId: string;
  patientProfileId: string;
  doctorProfileId: string;
  consultationDate: string;
  chiefComplaints: string;
  relevantHistory?: string | null;
  practitionerObservations?: string | null;
  clinicalNotes?: string | null;
  recommendations?: string | null;
  followUpDate?: string | null;
  status: ConsultationStatus;
  createdAt: string;
  updatedAt: string;
  patientProfile?: {
    id: string;
    fullName: string;
    age?: number | null;
    gender?: string | null;
    status?: RelationshipStatus;
  };
  doctorProfile?: {
    id: string;
    fullName: string;
    qualification?: string;
  };
  notes?: ClinicalNoteItem[];
}

export interface AppointmentItem {
  id: string;
  clinicId: string;
  patientProfileId: string;
  doctorProfileId: string;
  scheduledAt: string;
  durationMinutes: number;
  reason: string;
  status: AppointmentStatus;
  notes?: string | null;
  createdAt: string;
  updatedAt: string;
  patientProfile?: {
    id: string;
    fullName: string;
    contactNumber?: string | null;
    status?: RelationshipStatus;
  };
  doctorProfile?: {
    id: string;
    fullName: string;
  };
}

export interface FollowUpItem {
  id: string;
  clinicId: string;
  patientProfileId: string;
  doctorProfileId: string;
  consultationId?: string | null;
  dueDate: string;
  instructions: string;
  status: FollowUpStatus;
  completedAt?: string | null;
  createdAt: string;
  updatedAt: string;
  isOverdue?: boolean;
  patientProfile?: {
    id: string;
    fullName: string;
    contactNumber?: string | null;
    status?: RelationshipStatus;
  };
  consultation?: {
    id: string;
    consultationDate: string;
    chiefComplaints: string;
  } | null;
}

export interface ConsentRecordItem {
  id: string;
  patientProfileId: string;
  targetUserId?: string | null;
  purpose: ConsentPurpose;
  granted: boolean;
  grantedAt?: string | null;
  revokedAt?: string | null;
  notes?: string | null;
  createdAt: string;
  targetUser?: { id: string; username: string; email: string } | null;
}

export interface ActivityTimelineItem {
  id: string;
  type: 'PATIENT_CREATED' | 'CONSULTATION' | 'NOTE' | 'APPOINTMENT' | 'FOLLOW_UP' | 'CONSENT';
  title: string;
  timestamp: string;
  detail: string;
}

export interface PatientDetailResponse {
  patient: PatientSummary & {
    consents: ConsentRecordItem[];
    consultations: ConsultationItem[];
    clinicalNotes: ClinicalNoteItem[];
    appointments: AppointmentItem[];
    followUps: FollowUpItem[];
  };
  timeline: ActivityTimelineItem[];
}

export interface DoctorDashboardResponse {
  doctorProfile: DoctorProfileSummary;
  clinic: DoctorClinicSummary | null;
  metrics: {
    authorizedPatients: number;
    appointmentsToday: number;
    upcomingAppointments: number;
    completedConsultations: number;
    pendingFollowUps: number;
    overdueFollowUps: number;
  };
  recentPatients: Array<{
    id: string;
    fullName: string;
    age?: number | null;
    gender?: string | null;
    contactNumber?: string | null;
    createdAt: string;
  }>;
  recentConsultations: ConsultationItem[];
  upcomingAppointmentsList: AppointmentItem[];
  followUpAlerts: Array<FollowUpItem & { isOverdue: boolean }>;
}

export function formatShortDate(iso?: string | null): string {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' });
}

export function formatDateTime(iso?: string | null): string {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function toLocalDateTimeInputValue(iso?: string | null): string {
  const date = iso ? new Date(iso) : new Date();
  if (Number.isNaN(date.getTime())) return '';
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}
