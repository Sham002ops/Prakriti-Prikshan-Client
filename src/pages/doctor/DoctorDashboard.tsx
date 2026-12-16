import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowUpRight,
  Building2,
  Calendar,
  CalendarPlus,
  Clock,
  FilePlus2,
  Repeat,
  ShieldAlert,
  Stethoscope,
  UserPlus,
  Users,
  XCircle,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { apiClient, extractApiErrorMessage } from '../../Config';
import { ActivityTimeline, TimelineEventItem } from '../../components/dashboard/ActivityTimeline';
import { BentoGrid, PageHeader, QuickAction, StatCard } from '../../components/dashboard/BentoGrid';
import { CalendarWidget } from '../../components/dashboard/CalendarWidget';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../components/ui/Card';
import { InputField, TextareaField } from '../../components/ui/Input';
import { PatientAvatar } from '../../components/ui/PatientAvatar';
import { EmptyState, ErrorState, PageLoader } from '../../components/ui/States';
import { useAuth } from '../../context/AuthContext';
import { DoctorLayout } from '../../layouts/DoctorLayout';
import {
  AppointmentItem,
  DoctorClinicSummary,
  DoctorDashboardResponse,
  DoctorProfileSummary,
  formatDateTime,
  formatShortDate,
} from '../../types/clinical';

function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

export default function DoctorDashboard() {
  const { user, refreshUser } = useAuth();
  const [profile, setProfile] = useState<DoctorProfileSummary | null>(null);
  const [clinic, setClinic] = useState<DoctorClinicSummary | null>(null);
  const [dashboard, setDashboard] = useState<DoctorDashboardResponse | null>(null);
  const [calendarAppointments, setCalendarAppointments] = useState<AppointmentItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState<string | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [editForm, setEditForm] = useState({
    fullName: '',
    qualification: '',
    specialization: '',
    registrationNumber: '',
    registrationAuthority: '',
    clinicName: '',
    bio: '',
  });

  const loadWorkspace = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const meRes = await apiClient.get('/api/doctors/me');
      const dp: DoctorProfileSummary = meRes.data.doctorProfile;
      setProfile(dp);
      setClinic(meRes.data.clinic || null);
      setEditForm({
        fullName: dp.fullName || '',
        qualification: dp.qualification || '',
        specialization: dp.specialization || '',
        registrationNumber: dp.registrationNumber || '',
        registrationAuthority: dp.registrationAuthority || '',
        clinicName: dp.clinicName || '',
        bio: dp.bio || '',
      });

      if (dp.verificationStatus === 'VERIFIED') {
        const [dashRes, apptsRes] = await Promise.all([
          apiClient.get<DoctorDashboardResponse>('/api/doctors/dashboard'),
          apiClient
            .get<{ items: AppointmentItem[] }>('/api/appointments', {
              params: { scope: 'all', page: 1, limit: 50 },
            })
            .catch(() => ({ data: { items: [] as AppointmentItem[] } })),
        ]);
        setDashboard(dashRes.data);
        if (dashRes.data?.clinic) setClinic(dashRes.data.clinic);
        const fetchedAppts = apptsRes.data?.items || [];
        setCalendarAppointments(
          fetchedAppts.length > 0 ? fetchedAppts : dashRes.data?.upcomingAppointmentsList || []
        );
      } else {
        setDashboard(null);
        setCalendarAppointments([]);
      }
    } catch (err) {
      setError(extractApiErrorMessage(err, 'Could not load practitioner workspace.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadWorkspace();
  }, [loadWorkspace]);

  const timelineEvents = useMemo<TimelineEventItem[]>(() => {
    if (!dashboard) return [];
    const items: TimelineEventItem[] = [];

    for (const p of dashboard.recentPatients || []) {
      items.push({
        id: `pt-${p.id}`,
        category: 'PATIENT',
        title: 'Patient registered',
        patientName: p.fullName,
        patientId: p.id,
        timestamp: p.createdAt,
        to: `/doctor/patients/${p.id}`,
      });
    }

    for (const c of dashboard.recentConsultations || []) {
      items.push({
        id: `con-${c.id}`,
        category: 'CONSULTATION',
        title: c.status === 'COMPLETED' ? 'Consultation completed' : 'Consultation draft updated',
        patientName: c.patientProfile?.fullName || 'Patient',
        patientId: c.patientProfileId,
        timestamp: c.consultationDate,
        to: `/doctor/consultations/${c.id}`,
      });
    }

    for (const a of dashboard.upcomingAppointmentsList || []) {
      items.push({
        id: `appt-${a.id}`,
        category: 'APPOINTMENT',
        title: `Appointment: ${a.reason}`,
        patientName: a.patientProfile?.fullName || 'Patient',
        patientId: a.patientProfileId,
        timestamp: a.scheduledAt,
        to: '/doctor/appointments',
      });
    }

    for (const f of dashboard.followUpAlerts || []) {
      items.push({
        id: `fu-${f.id}`,
        category: 'FOLLOW_UP',
        title: f.isOverdue ? 'Overdue follow-up reminder' : 'Pending follow-up scheduled',
        patientName: f.patientProfile?.fullName || 'Patient',
        patientId: f.patientProfileId,
        timestamp: f.dueDate,
        to: '/doctor/follow-ups',
      });
    }

    return items.sort(
      (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
    );
  }, [dashboard]);

  const handleSaveDetails = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSaveError(null);
    setSaveMessage(null);
    try {
      const res = await apiClient.patch('/api/doctors/me', {
        fullName: editForm.fullName.trim(),
        qualification: editForm.qualification.trim(),
        specialization: editForm.specialization.trim(),
        registrationNumber: editForm.registrationNumber.trim(),
        registrationAuthority: editForm.registrationAuthority.trim(),
        clinicName: editForm.clinicName.trim(),
        bio: editForm.bio.trim() || undefined,
      });
      setSaveMessage(res.data?.message || 'Practitioner details updated.');
      setEditing(false);
      await refreshUser();
      await loadWorkspace();
    } catch (err) {
      setSaveError(extractApiErrorMessage(err, 'Failed to update practitioner profile.'));
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <DoctorLayout title="Overview">
        <PageLoader message="Loading clinical workspace..." />
      </DoctorLayout>
    );
  }

  if (error || !profile) {
    return (
      <DoctorLayout title="Overview">
        <ErrorState message={error || 'Doctor profile missing.'} onRetry={loadWorkspace} />
      </DoctorLayout>
    );
  }

  const status = profile.verificationStatus;
  const metrics = dashboard?.metrics;

  return (
    <DoctorLayout
      title="Overview"
      breadcrumb={clinic?.name ? `${clinic.name} / Overview` : 'Doctor Portal / Overview'}
      verificationStatus={status}
    >
      <div className="space-y-6">
        {saveMessage && (
          <div className="rounded-2xl border border-[#BCECD9] bg-[#E8FAF3] px-4 py-3 text-sm text-[#157350]">
            {saveMessage}
          </div>
        )}

        {/* Verification state banners for non-verified doctors */}
        {status === 'PENDING' && (
          <div className="rounded-[20px] border border-[#F4DF9F] bg-[#FDF6E2] p-5 flex items-start gap-3">
            <Clock className="h-5 w-5 text-[#8F650D] shrink-0 mt-0.5" aria-hidden="true" />
            <div className="space-y-1">
              <h2 className="text-sm font-semibold text-[#8F650D]">
                Application Pending Verification
              </h2>
              <p className="text-sm text-[#70500C]">
                Your registration credentials have been received and are awaiting administrator review. Clinical patient workspaces unlock once verified.
              </p>
            </div>
          </div>
        )}

        {status === 'REJECTED' && (
          <div className="rounded-[20px] border border-[#F7CACA] bg-[#FDECEC] p-5 flex items-start gap-3">
            <XCircle className="h-5 w-5 text-[#B53434] shrink-0 mt-0.5" aria-hidden="true" />
            <div className="space-y-2 flex-1">
              <h2 className="text-sm font-semibold text-[#B53434]">
                Verification Application Rejected
              </h2>
              <p className="text-sm text-[#8F2727]">
                Reason: {profile.rejectionReason || 'Submitted registration details could not be verified.'}
              </p>
              <p className="text-xs text-[#8F2727]">
                Update your submitted credentials below to resubmit your application for administrator review.
              </p>
            </div>
          </div>
        )}

        {status === 'SUSPENDED' && (
          <div className="rounded-[20px] border border-[#F7CACA] bg-[#FDECEC] p-5 flex items-start gap-3">
            <ShieldAlert className="h-5 w-5 text-[#B53434] shrink-0 mt-0.5" aria-hidden="true" />
            <div className="space-y-1">
              <h2 className="text-sm font-semibold text-[#B53434]">
                Clinical Access Suspended
              </h2>
              <p className="text-sm text-[#8F2727]">
                {profile.rejectionReason ||
                  'Your practitioner account is currently suspended. Clinical workspace access is restricted.'}
              </p>
            </div>
          </div>
        )}

        {/* VERIFIED PRACTITIONER BENTO DASHBOARD */}
        {status === 'VERIFIED' && (
          <>
            <PageHeader
              meta={`${clinic?.name || profile.clinicName} · Verified Ayurvedic Workspace`}
              title={`${getGreeting()}, ${profile.fullName}`}
              subtitle="Here's an overview of your clinical workspace, upcoming schedule, and patient activity."
              actions={
                <>
                  <Link to="/doctor/patients/new">
                    <Button variant="dark" leftIcon={<UserPlus className="h-4 w-4" />}>
                      Add Patient
                    </Button>
                  </Link>
                  <Link to="/doctor/consultations/new">
                    <Button variant="outline" leftIcon={<FilePlus2 className="h-4 w-4" />}>
                      Start Consultation
                    </Button>
                  </Link>
                </>
              }
            />

            {/* 4 High-Contrast Dark Charcoal KPI Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
              <StatCard
                label="Total Patients"
                value={metrics?.authorizedPatients ?? 0}
                supporting="Active records in your clinic"
                icon={<Users className="h-5 w-5" />}
                accent="emerald"
                to="/doctor/patients"
              />
              <StatCard
                label="Today's Appointments"
                value={metrics?.appointmentsToday ?? 0}
                supporting={`${metrics?.upcomingAppointments ?? 0} upcoming scheduled`}
                icon={<Calendar className="h-5 w-5" />}
                accent="cyan"
                to="/doctor/appointments?scope=today"
              />
              <StatCard
                label="Completed Consultations"
                value={metrics?.completedConsultations ?? 0}
                supporting="Finalized clinical sessions"
                icon={<Stethoscope className="h-5 w-5" />}
                accent="lavender"
                to="/doctor/consultations"
              />
              <StatCard
                label="Pending Follow-ups"
                value={metrics?.pendingFollowUps ?? 0}
                supporting={
                  (metrics?.overdueFollowUps ?? 0) > 0
                    ? `${metrics?.overdueFollowUps} overdue reminder${
                        metrics?.overdueFollowUps === 1 ? '' : 's'
                      }`
                    : 'All tasks on schedule'
                }
                icon={<Repeat className="h-5 w-5" />}
                accent={(metrics?.overdueFollowUps ?? 0) > 0 ? 'coral' : 'amber'}
                to="/doctor/follow-ups"
              />
            </div>

            {/* Primary Bento Grid: Calendar Widget + Structured Activity Timeline */}
            <BentoGrid>
              <div className="lg:col-span-5">
                <CalendarWidget appointments={calendarAppointments} />
              </div>
              <div className="lg:col-span-7">
                <ActivityTimeline events={timelineEvents} />
              </div>
            </BentoGrid>

            {/* Quick Action Strip */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
              <QuickAction
                label="Add Patient"
                description="Register a clinic profile"
                icon={<UserPlus className="h-4 w-4" />}
                to="/doctor/patients/new"
                accent="emerald"
              />
              <QuickAction
                label="Start Consultation"
                description="Record intake & notes"
                icon={<FilePlus2 className="h-4 w-4" />}
                to="/doctor/consultations/new"
                accent="lavender"
              />
              <QuickAction
                label="Schedule Appointment"
                description="Book clinic slot"
                icon={<CalendarPlus className="h-4 w-4" />}
                to="/doctor/appointments?new=1"
                accent="cyan"
              />
              <QuickAction
                label="Create Follow-up"
                description="Set care reminder"
                icon={<Repeat className="h-4 w-4" />}
                to="/doctor/follow-ups?new=1"
                accent="amber"
              />
            </div>

            {/* Secondary Bento Grid: Recent Patients + Upcoming Appointments + Follow-up Overview */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
              {/* Recent Patients */}
              <Card>
                <CardHeader className="flex flex-row items-center justify-between gap-2">
                  <div>
                    <CardTitle>Recent Patients</CardTitle>
                    <CardDescription>Recently added profiles</CardDescription>
                  </div>
                  <Link
                    to="/doctor/patients"
                    className="inline-flex items-center gap-1 text-xs font-medium text-[#28654D] hover:underline"
                  >
                    Directory
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </Link>
                </CardHeader>
                <CardContent>
                  {dashboard?.recentPatients && dashboard.recentPatients.length > 0 ? (
                    <div className="space-y-3">
                      {dashboard.recentPatients.map((p) => (
                        <Link
                          key={p.id}
                          to={`/doctor/patients/${p.id}`}
                          className="flex items-center justify-between gap-3 rounded-2xl p-2 -mx-2 hover:bg-[#F5F6F8] transition-colors"
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <PatientAvatar name={p.fullName} size="sm" />
                            <div className="min-w-0">
                              <p className="text-sm font-medium text-[#202927] truncate">
                                {p.fullName}
                              </p>
                              <p className="text-xs text-[#737E7A] truncate">
                                {[p.age ? `${p.age} yrs` : null, p.gender || null]
                                  .filter(Boolean)
                                  .join(' · ') || 'No demographics'}
                              </p>
                            </div>
                          </div>
                          <Badge variant="success" dot>
                            Active
                          </Badge>
                        </Link>
                      ))}
                    </div>
                  ) : (
                    <EmptyState
                      icon={<Users className="h-5 w-5" />}
                      title="No patients registered"
                      description="Add your first patient record to begin clinical documentation."
                      action={
                        <Link to="/doctor/patients/new">
                          <Button size="sm">Add Patient</Button>
                        </Link>
                      }
                    />
                  )}
                </CardContent>
              </Card>

              {/* Upcoming Appointments */}
              <Card>
                <CardHeader className="flex flex-row items-center justify-between gap-2">
                  <div>
                    <CardTitle>Upcoming Appointments</CardTitle>
                    <CardDescription>Next scheduled sessions</CardDescription>
                  </div>
                  <Link
                    to="/doctor/appointments"
                    className="inline-flex items-center gap-1 text-xs font-medium text-[#28654D] hover:underline"
                  >
                    Manage
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </Link>
                </CardHeader>
                <CardContent>
                  {dashboard?.upcomingAppointmentsList &&
                  dashboard.upcomingAppointmentsList.length > 0 ? (
                    <div className="space-y-3">
                      {dashboard.upcomingAppointmentsList.map((appt) => (
                        <div
                          key={appt.id}
                          className="flex items-start justify-between gap-3 rounded-2xl bg-[#F5F6F8] px-3.5 py-2.5"
                        >
                          <div className="min-w-0">
                            <Link
                              to={`/doctor/patients/${appt.patientProfileId}`}
                              className="text-sm font-medium text-[#202927] hover:text-[#28654D] truncate block"
                            >
                              {appt.patientProfile?.fullName || 'Patient'}
                            </Link>
                            <p className="text-xs text-[#737E7A] truncate">{appt.reason}</p>
                            <p className="text-[11px] text-[#737E7A] mt-1 tabular-nums">
                              {formatDateTime(appt.scheduledAt)} · {appt.durationMinutes} min
                            </p>
                          </div>
                          <Badge variant="info" dot>
                            {appt.status}
                          </Badge>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <EmptyState
                      icon={<Calendar className="h-5 w-5" />}
                      title="No upcoming appointments"
                      description="Schedule an appointment for an authorized patient."
                    />
                  )}
                </CardContent>
              </Card>

              {/* Follow-up Overview */}
              <Card>
                <CardHeader className="flex flex-row items-center justify-between gap-2">
                  <div>
                    <CardTitle>Follow-up Overview</CardTitle>
                    <CardDescription>Pending and overdue reminders</CardDescription>
                  </div>
                  <Link
                    to="/doctor/follow-ups"
                    className="inline-flex items-center gap-1 text-xs font-medium text-[#28654D] hover:underline"
                  >
                    Tasks
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </Link>
                </CardHeader>
                <CardContent>
                  {dashboard?.followUpAlerts && dashboard.followUpAlerts.length > 0 ? (
                    <div className="space-y-3">
                      {dashboard.followUpAlerts.map((item) => (
                        <Link
                          key={item.id}
                          to="/doctor/follow-ups"
                          className={`block rounded-2xl border px-3.5 py-2.5 transition-colors ${
                            item.isOverdue
                              ? 'border-[#F4DF9F] bg-[#FDF6E2]/55 hover:bg-[#FDF6E2]'
                              : 'border-[#E5E9E7] bg-[#F5F6F8] hover:bg-[#F0F3F2]'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <p className="text-sm font-medium text-[#202927] truncate">
                              {item.patientProfile?.fullName || 'Patient'}
                            </p>
                            <Badge variant={item.isOverdue ? 'warning' : 'lavender'} dot>
                              {item.isOverdue ? 'Overdue' : 'Pending'}
                            </Badge>
                          </div>
                          <p className="text-xs text-[#737E7A] line-clamp-1 mt-1">
                            {item.instructions}
                          </p>
                          <p className="text-[11px] text-[#737E7A] mt-1">
                            Due {formatShortDate(item.dueDate)}
                          </p>
                        </Link>
                      ))}
                    </div>
                  ) : (
                    <EmptyState
                      icon={<Repeat className="h-5 w-5" />}
                      title="No pending follow-ups"
                      description="Create follow-up tasks from any patient consultation."
                    />
                  )}
                </CardContent>
              </Card>
            </div>
          </>
        )}

        {/* Practitioner Profile + Clinic Workspace Summary */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          <Card className="lg:col-span-2">
            <CardHeader className="flex flex-row items-center justify-between gap-4">
              <div>
                <CardTitle>Practitioner Credentials</CardTitle>
                <CardDescription>
                  Registered details reviewed during administrator verification.
                </CardDescription>
              </div>
              {status !== 'SUSPENDED' && !user?.isDemo && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setEditing((v) => !v);
                    setSaveError(null);
                  }}
                >
                  {editing ? 'Cancel' : status === 'REJECTED' ? 'Edit & Resubmit' : 'Edit Details'}
                </Button>
              )}
            </CardHeader>
            <CardContent>
              {!editing ? (
                <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                  <div>
                    <dt className="text-xs text-[#737E7A]">Full Name</dt>
                    <dd className="font-medium text-[#202927]">{profile.fullName}</dd>
                  </div>
                  <div>
                    <dt className="text-xs text-[#737E7A]">Qualification</dt>
                    <dd className="font-medium text-[#202927]">{profile.qualification}</dd>
                  </div>
                  <div>
                    <dt className="text-xs text-[#737E7A]">Specialization</dt>
                    <dd className="font-medium text-[#202927]">{profile.specialization}</dd>
                  </div>
                  <div>
                    <dt className="text-xs text-[#737E7A]">Registration Number</dt>
                    <dd className="font-medium text-[#202927]">
                      {profile.registrationNumber} ({profile.registrationAuthority})
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-[#737E7A]">Clinic Name</dt>
                    <dd className="font-medium text-[#202927]">{profile.clinicName}</dd>
                  </div>
                  {profile.bio && (
                    <div className="sm:col-span-2">
                      <dt className="text-xs text-[#737E7A]">Biography</dt>
                      <dd className="text-[#202927] mt-0.5">{profile.bio}</dd>
                    </div>
                  )}
                </dl>
              ) : (
                <form onSubmit={handleSaveDetails} className="space-y-4">
                  {status === 'VERIFIED' && (
                    <div className="rounded-xl border border-[#F4DF9F] bg-[#FDF6E2] p-3 text-xs text-[#8F650D] flex items-start gap-2">
                      <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" aria-hidden="true" />
                      <span>
                        Changing qualification, registration number, or authority triggers renewed administrator review and pauses verified clinical access until approved.
                      </span>
                    </div>
                  )}

                  {saveError && (
                    <div className="rounded-xl border border-[#F7CACA] bg-[#FDECEC] p-3 text-xs text-[#B53434]">
                      {saveError}
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <InputField
                      label="Full Name"
                      required
                      value={editForm.fullName}
                      onChange={(e) => setEditForm((f) => ({ ...f, fullName: e.target.value }))}
                    />
                    <InputField
                      label="Qualification"
                      required
                      value={editForm.qualification}
                      onChange={(e) => setEditForm((f) => ({ ...f, qualification: e.target.value }))}
                    />
                    <InputField
                      label="Specialization"
                      required
                      value={editForm.specialization}
                      onChange={(e) => setEditForm((f) => ({ ...f, specialization: e.target.value }))}
                    />
                    <InputField
                      label="Clinic Name"
                      required
                      value={editForm.clinicName}
                      onChange={(e) => setEditForm((f) => ({ ...f, clinicName: e.target.value }))}
                    />
                    <InputField
                      label="Registration Number"
                      required
                      value={editForm.registrationNumber}
                      onChange={(e) =>
                        setEditForm((f) => ({ ...f, registrationNumber: e.target.value }))
                      }
                    />
                    <InputField
                      label="Registration Authority"
                      required
                      value={editForm.registrationAuthority}
                      onChange={(e) =>
                        setEditForm((f) => ({ ...f, registrationAuthority: e.target.value }))
                      }
                    />
                  </div>
                  <TextareaField
                    label="Professional Biography"
                    rows={3}
                    value={editForm.bio}
                    onChange={(e) => setEditForm((f) => ({ ...f, bio: e.target.value }))}
                  />
                  <div className="flex justify-end gap-2">
                    <Button type="button" variant="outline" onClick={() => setEditing(false)}>
                      Cancel
                    </Button>
                    <Button type="submit" loading={saving}>
                      Save Changes
                    </Button>
                  </div>
                </form>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Building2 className="h-4 w-4 text-[#28654D]" />
                Clinic Workspace
              </CardTitle>
              <CardDescription>Practice organization linked to your account.</CardDescription>
            </CardHeader>
            <CardContent className="text-sm space-y-3">
              {clinic ? (
                <>
                  <div>
                    <p className="text-xs text-[#737E7A]">Clinic Name</p>
                    <p className="font-medium text-[#202927]">{clinic.name}</p>
                  </div>
                  <div>
                    <p className="text-xs text-[#737E7A] mb-1">Workspace Status</p>
                    <Badge variant="success" dot>
                      Active
                    </Badge>
                  </div>
                  <p className="text-xs text-[#737E7A] pt-1">
                    All patient records, consultations, and schedules remain strictly scoped to your authorized clinic.
                  </p>
                </>
              ) : (
                <p className="text-sm text-[#737E7A]">
                  Your single-practitioner clinic workspace is created automatically upon administrator approval.
                </p>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </DoctorLayout>
  );
}
