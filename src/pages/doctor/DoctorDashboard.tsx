import React, { useCallback, useEffect, useState } from 'react';
import {
  AlertTriangle,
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
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../components/ui/Card';
import { InputField, TextareaField } from '../../components/ui/Input';
import { EmptyState, ErrorState, PageLoader } from '../../components/ui/States';
import { useAuth } from '../../context/AuthContext';
import { DoctorLayout } from '../../layouts/DoctorLayout';
import {
  DoctorClinicSummary,
  DoctorDashboardResponse,
  DoctorProfileSummary,
  formatDateTime,
  formatShortDate,
} from '../../types/clinical';

export default function DoctorDashboard() {
  const { user, refreshUser } = useAuth();
  const [profile, setProfile] = useState<DoctorProfileSummary | null>(null);
  const [clinic, setClinic] = useState<DoctorClinicSummary | null>(null);
  const [dashboard, setDashboard] = useState<DoctorDashboardResponse | null>(null);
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
        const dashRes = await apiClient.get<DoctorDashboardResponse>('/api/doctors/dashboard');
        setDashboard(dashRes.data);
        if (dashRes.data?.clinic) setClinic(dashRes.data.clinic);
      } else {
        setDashboard(null);
      }
    } catch (err) {
      setError(extractApiErrorMessage(err, 'Could not load practitioner workspace.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadWorkspace();
  }, [loadWorkspace]);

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
      <DoctorLayout title="Practitioner Overview">
        <PageLoader message="Loading practitioner workspace..." />
      </DoctorLayout>
    );
  }

  if (error || !profile) {
    return (
      <DoctorLayout title="Practitioner Overview">
        <ErrorState message={error || 'Doctor profile missing.'} onRetry={loadWorkspace} />
      </DoctorLayout>
    );
  }

  const status = profile.verificationStatus;
  const metrics = dashboard?.metrics;

  return (
    <DoctorLayout
      title="Practitioner Overview"
      breadcrumb={clinic?.name ? `${clinic.name} / Overview` : 'Doctor Portal / Overview'}
      verificationStatus={status}
    >
      <div className="space-y-6">
        {saveMessage && (
          <div className="rounded-xl border border-[#BBE0CB] bg-[#EAF5EF] px-4 py-3 text-sm text-[#1E6B47]">
            {saveMessage}
          </div>
        )}

        {/* Verification state banners for non-verified doctors */}
        {status === 'PENDING' && (
          <div className="rounded-xl border border-[#F6D7A7] bg-[#FEF5E7] p-5 flex items-start gap-3">
            <Clock className="h-5 w-5 text-[#9A5B13] shrink-0 mt-0.5" aria-hidden="true" />
            <div className="space-y-1">
              <h2 className="text-sm font-semibold text-[#9A5B13]">
                Application Pending Verification
              </h2>
              <p className="text-sm text-[#7C4910]">
                Your registration credentials have been received and are awaiting administrator review. Clinical patient workspaces unlock once verified.
              </p>
            </div>
          </div>
        )}

        {status === 'REJECTED' && (
          <div className="rounded-xl border border-[#F5BDBD] bg-[#FDECEC] p-5 flex items-start gap-3">
            <XCircle className="h-5 w-5 text-[#991B1B] shrink-0 mt-0.5" aria-hidden="true" />
            <div className="space-y-2 flex-1">
              <h2 className="text-sm font-semibold text-[#991B1B]">
                Verification Application Rejected
              </h2>
              <p className="text-sm text-[#7F1D1D]">
                Reason: {profile.rejectionReason || 'Submitted registration details could not be verified.'}
              </p>
              <p className="text-xs text-[#7F1D1D]">
                Update your submitted credentials below to resubmit your application for administrator review.
              </p>
            </div>
          </div>
        )}

        {status === 'SUSPENDED' && (
          <div className="rounded-xl border border-[#F5BDBD] bg-[#FDECEC] p-5 flex items-start gap-3">
            <ShieldAlert className="h-5 w-5 text-[#991B1B] shrink-0 mt-0.5" aria-hidden="true" />
            <div className="space-y-1">
              <h2 className="text-sm font-semibold text-[#991B1B]">
                Clinical Access Suspended
              </h2>
              <p className="text-sm text-[#7F1D1D]">
                {profile.rejectionReason ||
                  'Your practitioner account is currently suspended. Clinical workspace access is restricted.'}
              </p>
            </div>
          </div>
        )}

        {/* VERIFIED DOCTOR CLINICAL OVERVIEW */}
        {status === 'VERIFIED' && (
          <>
            {/* Quick Actions */}
            <Card>
              <CardContent className="p-4 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                <div>
                  <p className="text-sm font-semibold text-[#20332B]">
                    Welcome, {profile.fullName}
                  </p>
                  <p className="text-xs text-[#64756B]">
                    {clinic?.name || profile.clinicName} · Verified Ayurvedic Workspace
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Link to="/doctor/patients/new">
                    <Button size="sm" leftIcon={<UserPlus className="h-4 w-4" />}>
                      Add Patient
                    </Button>
                  </Link>
                  <Link to="/doctor/appointments?new=1">
                    <Button size="sm" variant="outline" leftIcon={<CalendarPlus className="h-4 w-4" />}>
                      Schedule Appointment
                    </Button>
                  </Link>
                  <Link to="/doctor/consultations/new">
                    <Button size="sm" variant="outline" leftIcon={<FilePlus2 className="h-4 w-4" />}>
                      Start Consultation
                    </Button>
                  </Link>
                  <Link to="/doctor/follow-ups?new=1">
                    <Button size="sm" variant="outline" leftIcon={<Repeat className="h-4 w-4" />}>
                      Create Follow-up
                    </Button>
                  </Link>
                </div>
              </CardContent>
            </Card>

            {/* Real Database KPIs */}
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
              <Link to="/doctor/patients" className="block">
                <Card className="hover:border-[#28654D] transition-colors h-full">
                  <CardContent className="p-4">
                    <p className="text-xs text-[#64756B]">Active Patients</p>
                    <p className="mt-1 text-2xl font-semibold text-[#20332B]">
                      {metrics?.authorizedPatients ?? 0}
                    </p>
                  </CardContent>
                </Card>
              </Link>
              <Link to="/doctor/appointments?scope=today" className="block">
                <Card className="hover:border-[#28654D] transition-colors h-full">
                  <CardContent className="p-4">
                    <p className="text-xs text-[#64756B]">Today&apos;s Appointments</p>
                    <p className="mt-1 text-2xl font-semibold text-[#20332B]">
                      {metrics?.appointmentsToday ?? 0}
                    </p>
                  </CardContent>
                </Card>
              </Link>
              <Link to="/doctor/appointments?scope=upcoming" className="block">
                <Card className="hover:border-[#28654D] transition-colors h-full">
                  <CardContent className="p-4">
                    <p className="text-xs text-[#64756B]">Upcoming Appointments</p>
                    <p className="mt-1 text-2xl font-semibold text-[#20332B]">
                      {metrics?.upcomingAppointments ?? 0}
                    </p>
                  </CardContent>
                </Card>
              </Link>
              <Link to="/doctor/consultations" className="block">
                <Card className="hover:border-[#28654D] transition-colors h-full">
                  <CardContent className="p-4">
                    <p className="text-xs text-[#64756B]">Completed Consultations</p>
                    <p className="mt-1 text-2xl font-semibold text-[#20332B]">
                      {metrics?.completedConsultations ?? 0}
                    </p>
                  </CardContent>
                </Card>
              </Link>
              <Link to="/doctor/follow-ups" className="block col-span-2 sm:col-span-1">
                <Card className="hover:border-[#28654D] transition-colors h-full">
                  <CardContent className="p-4">
                    <p className="text-xs text-[#64756B]">Pending Follow-ups</p>
                    <div className="mt-1 flex items-baseline gap-2">
                      <p className="text-2xl font-semibold text-[#20332B]">
                        {metrics?.pendingFollowUps ?? 0}
                      </p>
                      {(metrics?.overdueFollowUps ?? 0) > 0 && (
                        <Badge variant="warning">{metrics?.overdueFollowUps} overdue</Badge>
                      )}
                    </div>
                  </CardContent>
                </Card>
              </Link>
            </div>

            {/* Upcoming Appointments & Follow-up Reminders */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between gap-2">
                  <div>
                    <CardTitle className="flex items-center gap-2">
                      <Calendar className="h-4 w-4 text-[#28654D]" />
                      Upcoming Appointments
                    </CardTitle>
                    <CardDescription>Next scheduled consultations in your clinic.</CardDescription>
                  </div>
                  <Link to="/doctor/appointments" className="text-xs font-medium text-[#28654D] hover:underline">
                    View all
                  </Link>
                </CardHeader>
                <CardContent>
                  {dashboard?.upcomingAppointmentsList && dashboard.upcomingAppointmentsList.length > 0 ? (
                    <div className="divide-y divide-[#DCE5DE]">
                      {dashboard.upcomingAppointmentsList.map((appt) => (
                        <div key={appt.id} className="py-3 first:pt-0 last:pb-0 flex items-center justify-between gap-3">
                          <div className="min-w-0">
                            <Link
                              to={`/doctor/patients/${appt.patientProfileId}`}
                              className="text-sm font-medium text-[#20332B] hover:text-[#28654D] truncate block"
                            >
                              {appt.patientProfile?.fullName || 'Patient'}
                            </Link>
                            <p className="text-xs text-[#64756B] truncate">{appt.reason}</p>
                          </div>
                          <div className="text-right shrink-0">
                            <p className="text-xs font-medium text-[#20332B]">{formatDateTime(appt.scheduledAt)}</p>
                            <p className="text-[11px] text-[#64756B]">{appt.durationMinutes} min</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <EmptyState
                      icon={<Calendar className="h-5 w-5" />}
                      title="No upcoming appointments"
                      description="Schedule an appointment for an authorized patient when needed."
                      action={
                        <Link to="/doctor/appointments?new=1">
                          <Button size="sm" variant="outline">
                            Schedule Appointment
                          </Button>
                        </Link>
                      }
                    />
                  )}
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between gap-2">
                  <div>
                    <CardTitle className="flex items-center gap-2">
                      <Repeat className="h-4 w-4 text-[#28654D]" />
                      Follow-up Reminders
                    </CardTitle>
                    <CardDescription>Pending and overdue follow-up actions.</CardDescription>
                  </div>
                  <Link to="/doctor/follow-ups" className="text-xs font-medium text-[#28654D] hover:underline">
                    View all
                  </Link>
                </CardHeader>
                <CardContent>
                  {dashboard?.followUpAlerts && dashboard.followUpAlerts.length > 0 ? (
                    <div className="divide-y divide-[#DCE5DE]">
                      {dashboard.followUpAlerts.map((item) => (
                        <div key={item.id} className="py-3 first:pt-0 last:pb-0 flex items-start justify-between gap-3">
                          <div className="min-w-0">
                            <Link
                              to={`/doctor/patients/${item.patientProfileId}`}
                              className="text-sm font-medium text-[#20332B] hover:text-[#28654D] truncate block"
                            >
                              {item.patientProfile?.fullName || 'Patient'}
                            </Link>
                            <p className="text-xs text-[#64756B] line-clamp-2">{item.instructions}</p>
                          </div>
                          <div className="text-right shrink-0 space-y-1">
                            <Badge variant={item.isOverdue ? 'warning' : 'sage'}>
                              {item.isOverdue ? 'Overdue' : 'Pending'}
                            </Badge>
                            <p className="text-[11px] text-[#64756B]">Due {formatShortDate(item.dueDate)}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <EmptyState
                      icon={<Repeat className="h-5 w-5" />}
                      title="No pending follow-ups"
                      description="Create patient follow-up tasks from here or inside any consultation."
                      action={
                        <Link to="/doctor/follow-ups?new=1">
                          <Button size="sm" variant="outline">
                            Create Follow-up
                          </Button>
                        </Link>
                      }
                    />
                  )}
                </CardContent>
              </Card>
            </div>

            {/* Recent Patients & Recent Consultations */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between gap-2">
                  <div>
                    <CardTitle className="flex items-center gap-2">
                      <Users className="h-4 w-4 text-[#28654D]" />
                      Recent Patients
                    </CardTitle>
                    <CardDescription>Recently added or authorized patient records.</CardDescription>
                  </div>
                  <Link to="/doctor/patients" className="text-xs font-medium text-[#28654D] hover:underline">
                    View all
                  </Link>
                </CardHeader>
                <CardContent>
                  {dashboard?.recentPatients && dashboard.recentPatients.length > 0 ? (
                    <div className="divide-y divide-[#DCE5DE]">
                      {dashboard.recentPatients.map((p) => (
                        <div key={p.id} className="py-3 first:pt-0 last:pb-0 flex items-center justify-between gap-3">
                          <div className="min-w-0">
                            <Link
                              to={`/doctor/patients/${p.id}`}
                              className="text-sm font-medium text-[#20332B] hover:text-[#28654D] truncate block"
                            >
                              {p.fullName}
                            </Link>
                            <p className="text-xs text-[#64756B]">
                              {[p.age ? `${p.age} yrs` : null, p.gender || null, p.contactNumber || null]
                                .filter(Boolean)
                                .join(' · ') || 'No optional demographics recorded'}
                            </p>
                          </div>
                          <Link to={`/doctor/patients/${p.id}`}>
                            <Button size="sm" variant="ghost">
                              Open
                            </Button>
                          </Link>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <EmptyState
                      icon={<Users className="h-5 w-5" />}
                      title="No patients registered yet"
                      description="Add your first practitioner-managed patient record to begin clinical documentation."
                      action={
                        <Link to="/doctor/patients/new">
                          <Button size="sm">Add Patient</Button>
                        </Link>
                      }
                    />
                  )}
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between gap-2">
                  <div>
                    <CardTitle className="flex items-center gap-2">
                      <Stethoscope className="h-4 w-4 text-[#28654D]" />
                      Recent Consultations
                    </CardTitle>
                    <CardDescription>Latest draft and completed practitioner notes.</CardDescription>
                  </div>
                  <Link to="/doctor/consultations" className="text-xs font-medium text-[#28654D] hover:underline">
                    View all
                  </Link>
                </CardHeader>
                <CardContent>
                  {dashboard?.recentConsultations && dashboard.recentConsultations.length > 0 ? (
                    <div className="divide-y divide-[#DCE5DE]">
                      {dashboard.recentConsultations.map((c) => (
                        <div key={c.id} className="py-3 first:pt-0 last:pb-0 flex items-start justify-between gap-3">
                          <div className="min-w-0">
                            <Link
                              to={`/doctor/consultations/${c.id}`}
                              className="text-sm font-medium text-[#20332B] hover:text-[#28654D] truncate block"
                            >
                              {c.patientProfile?.fullName || 'Patient'}
                            </Link>
                            <p className="text-xs text-[#64756B] truncate">{c.chiefComplaints}</p>
                          </div>
                          <div className="text-right shrink-0 space-y-1">
                            <Badge variant={c.status === 'COMPLETED' ? 'success' : 'neutral'}>
                              {c.status}
                            </Badge>
                            <p className="text-[11px] text-[#64756B]">{formatShortDate(c.consultationDate)}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <EmptyState
                      icon={<Stethoscope className="h-5 w-5" />}
                      title="No consultations recorded"
                      description="Create a structured consultation after adding a patient."
                      action={
                        <Link to="/doctor/consultations/new">
                          <Button size="sm" variant="outline">
                            Start Consultation
                          </Button>
                        </Link>
                      }
                    />
                  )}
                </CardContent>
              </Card>
            </div>
          </>
        )}

        {/* Practitioner Profile + Clinic card (shown across statuses; essential for PENDING/REJECTED review) */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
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
                    <dt className="text-xs text-[#64756B]">Full Name</dt>
                    <dd className="font-medium text-[#20332B]">{profile.fullName}</dd>
                  </div>
                  <div>
                    <dt className="text-xs text-[#64756B]">Qualification</dt>
                    <dd className="font-medium text-[#20332B]">{profile.qualification}</dd>
                  </div>
                  <div>
                    <dt className="text-xs text-[#64756B]">Specialization</dt>
                    <dd className="font-medium text-[#20332B]">{profile.specialization}</dd>
                  </div>
                  <div>
                    <dt className="text-xs text-[#64756B]">Registration Number</dt>
                    <dd className="font-medium text-[#20332B]">
                      {profile.registrationNumber} ({profile.registrationAuthority})
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-[#64756B]">Clinic Name</dt>
                    <dd className="font-medium text-[#20332B]">{profile.clinicName}</dd>
                  </div>
                  {profile.bio && (
                    <div className="sm:col-span-2">
                      <dt className="text-xs text-[#64756B]">Biography</dt>
                      <dd className="text-[#20332B] mt-0.5">{profile.bio}</dd>
                    </div>
                  )}
                </dl>
              ) : (
                <form onSubmit={handleSaveDetails} className="space-y-4">
                  {status === 'VERIFIED' && (
                    <div className="rounded-lg border border-[#F6D7A7] bg-[#FEF5E7] p-3 text-xs text-[#9A5B13] flex items-start gap-2">
                      <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" aria-hidden="true" />
                      <span>
                        Changing qualification, registration number, or authority triggers renewed administrator review and temporarily pauses verified clinical access.
                      </span>
                    </div>
                  )}

                  {saveError && (
                    <div className="rounded-lg border border-[#F5BDBD] bg-[#FDECEC] p-3 text-xs text-[#991B1B]">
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
                    <p className="text-xs text-[#64756B]">Clinic Name</p>
                    <p className="font-medium text-[#20332B]">{clinic.name}</p>
                  </div>
                  <div>
                    <p className="text-xs text-[#64756B]">Workspace Status</p>
                    <Badge variant="success">Active</Badge>
                  </div>
                  <p className="text-xs text-[#64756B] pt-1">
                    Clinical data is scoped to authorized relationships in this clinic workspace.
                  </p>
                </>
              ) : (
                <p className="text-sm text-[#64756B]">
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
