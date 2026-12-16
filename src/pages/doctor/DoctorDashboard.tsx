import { useCallback, useEffect, useState } from 'react';
import { Building2, Calendar, ClipboardCheck, ShieldAlert, Stethoscope, Users } from 'lucide-react';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../components/ui/Card';
import { InputField, TextareaField } from '../../components/ui/Input';
import { EmptyState, ErrorState, PageLoader } from '../../components/ui/States';
import { apiClient, extractApiErrorMessage } from '../../Config';
import { DoctorVerificationStatus, useAuth } from '../../context/AuthContext';
import { DoctorLayout } from '../../layouts/DoctorLayout';

interface DoctorProfile {
  id: string;
  fullName: string;
  email: string;
  qualification: string;
  specialization: string;
  registrationNumber: string;
  registrationAuthority: string;
  clinicName: string;
  bio: string | null;
  verificationStatus: DoctorVerificationStatus;
  rejectionReason: string | null;
  reviewedAt: string | null;
}

interface ClinicInfo {
  id: string;
  name: string;
  createdAt: string;
}

interface DashboardMetrics {
  authorizedPatients: number;
  appointmentsToday: number;
  completedAssessments: number;
  pendingAssessments: number;
  upcomingFollowUps: number;
}

export default function DoctorDashboard() {
  const { refreshUser } = useAuth();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [profile, setProfile] = useState<DoctorProfile | null>(null);
  const [clinic, setClinic] = useState<ClinicInfo | null>(null);
  const [metrics, setMetrics] = useState<DashboardMetrics | null>(null);

  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState('');
  const [saveError, setSaveError] = useState('');
  const [editForm, setEditForm] = useState({
    fullName: '',
    clinicName: '',
    qualification: '',
    specialization: '',
    registrationNumber: '',
    registrationAuthority: '',
    bio: '',
  });

  const loadDoctorState = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const meRes = await apiClient.get<{
        doctorProfile: DoctorProfile;
        clinic: ClinicInfo | null;
      }>('/api/doctors/me');

      const dp = meRes.data.doctorProfile;
      setProfile(dp);
      setClinic(meRes.data.clinic);
      setEditForm({
        fullName: dp.fullName,
        clinicName: dp.clinicName,
        qualification: dp.qualification,
        specialization: dp.specialization,
        registrationNumber: dp.registrationNumber,
        registrationAuthority: dp.registrationAuthority,
        bio: dp.bio || '',
      });

      if (dp.verificationStatus === 'VERIFIED') {
        const dashRes = await apiClient.get<{
          metrics: DashboardMetrics;
          clinic: ClinicInfo | null;
        }>('/api/doctors/dashboard');
        setMetrics(dashRes.data.metrics);
        if (dashRes.data.clinic) setClinic(dashRes.data.clinic);
      } else {
        setMetrics(null);
      }
    } catch (err) {
      setError(extractApiErrorMessage(err, 'Unable to load practitioner workspace.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadDoctorState();
  }, [loadDoctorState]);

  async function handleSaveDetails(e: React.FormEvent) {
    e.preventDefault();
    if (saving) return;
    setSaving(true);
    setSaveMessage('');
    setSaveError('');

    try {
      const res = await apiClient.put<{ message: string; doctorProfile: DoctorProfile }>(
        '/api/doctors/me',
        {
          fullName: editForm.fullName.trim(),
          clinicName: editForm.clinicName.trim(),
          qualification: editForm.qualification.trim(),
          specialization: editForm.specialization.trim(),
          registrationNumber: editForm.registrationNumber.trim(),
          registrationAuthority: editForm.registrationAuthority.trim(),
          bio: editForm.bio.trim() || null,
        }
      );

      setProfile(res.data.doctorProfile);
      setSaveMessage(res.data.message);
      setEditing(false);
      await refreshUser();
      await loadDoctorState();
    } catch (err) {
      setSaveError(extractApiErrorMessage(err, 'Failed to update practitioner details.'));
    } finally {
      setSaving(false);
    }
  }

  return (
    <DoctorLayout
      title="Doctor Workspace"
      breadcrumb="Practitioner Portal / Overview"
      verificationStatus={profile?.verificationStatus}
    >
      {loading ? (
        <PageLoader message="Loading practitioner profile..." />
      ) : error ? (
        <ErrorState message={error} onRetry={() => void loadDoctorState()} />
      ) : !profile ? (
        <ErrorState message="Doctor profile record was not found." />
      ) : (
        <div className="space-y-6">
          {/* Status Banner for Non-Verified Doctors */}
          {profile.verificationStatus === 'PENDING' && (
            <div className="rounded-xl border border-[#F6D7A7] bg-[#FEF5E7] p-5 text-[#9A5B13]">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h2 className="text-base font-semibold">Application Pending Verification</h2>
                  <p className="mt-1 text-sm">
                    Your submitted credentials are awaiting manual administrator review. Clinical patient modules remain restricted until verified.
                  </p>
                </div>
                <Button variant="outline" size="sm" onClick={() => setEditing((v) => !v)}>
                  {editing ? 'Cancel Edit' : 'Update Details'}
                </Button>
              </div>
            </div>
          )}

          {profile.verificationStatus === 'REJECTED' && (
            <div className="rounded-xl border border-[#F5BDBD] bg-[#FDECEC] p-5 text-[#991B1B]">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h2 className="text-base font-semibold">Verification Application Rejected</h2>
                  <p className="mt-1 text-sm">
                    <strong>Reason:</strong> {profile.rejectionReason || 'No reason provided.'}
                  </p>
                  <p className="mt-1 text-xs">
                    You may update your registration details below to resubmit for renewed verification review.
                  </p>
                </div>
                <Button variant="outline" size="sm" onClick={() => setEditing(true)}>
                  Edit &amp; Resubmit
                </Button>
              </div>
            </div>
          )}

          {profile.verificationStatus === 'SUSPENDED' && (
            <div className="rounded-xl border border-[#F5BDBD] bg-[#FDECEC] p-5 text-[#991B1B]">
              <div className="flex items-start gap-3">
                <ShieldAlert className="h-5 w-5 shrink-0 mt-0.5" />
                <div>
                  <h2 className="text-base font-semibold">Account Suspended — Restricted Access</h2>
                  <p className="mt-1 text-sm">
                    <strong>Reason:</strong> {profile.rejectionReason || 'Account suspended by administrator.'}
                  </p>
                  <p className="mt-1 text-xs">
                    All clinical workspace and AI practitioner operations are disabled. Contact your administrator for assistance.
                  </p>
                </div>
              </div>
            </div>
          )}

          {saveMessage && (
            <div
              role="status"
              className="rounded-xl border border-[#BBE0CB] bg-[#EAF5EF] px-4 py-3 text-sm text-[#1E6B47]"
            >
              {saveMessage}
            </div>
          )}

          {/* Edit / Resubmit Form */}
          {editing && profile.verificationStatus !== 'SUSPENDED' && (
            <Card>
              <CardHeader>
                <CardTitle>Update Practitioner Information</CardTitle>
                <CardDescription>
                  Note: Changing your qualification, specialization, registration number, or authority automatically resets status to Pending for renewed verification.
                </CardDescription>
              </CardHeader>
              <CardContent>
                {saveError && (
                  <div
                    role="alert"
                    className="mb-4 rounded-lg border border-[#F5BDBD] bg-[#FDECEC] px-3.5 py-2.5 text-sm text-[#991B1B]"
                  >
                    {saveError}
                  </div>
                )}
                <form onSubmit={(e) => void handleSaveDetails(e)} className="space-y-4">
                  <div className="grid sm:grid-cols-2 gap-4">
                    <InputField
                      label="Full Name"
                      value={editForm.fullName}
                      onChange={(e) => setEditForm((f) => ({ ...f, fullName: e.target.value }))}
                      required
                    />
                    <InputField
                      label="Clinic Name"
                      value={editForm.clinicName}
                      onChange={(e) => setEditForm((f) => ({ ...f, clinicName: e.target.value }))}
                      required
                    />
                    <InputField
                      label="Qualification"
                      value={editForm.qualification}
                      onChange={(e) =>
                        setEditForm((f) => ({ ...f, qualification: e.target.value }))
                      }
                      required
                    />
                    <InputField
                      label="Specialization"
                      value={editForm.specialization}
                      onChange={(e) =>
                        setEditForm((f) => ({ ...f, specialization: e.target.value }))
                      }
                      required
                    />
                    <InputField
                      label="Registration Number"
                      value={editForm.registrationNumber}
                      onChange={(e) =>
                        setEditForm((f) => ({ ...f, registrationNumber: e.target.value }))
                      }
                      required
                    />
                    <InputField
                      label="Registration Authority"
                      value={editForm.registrationAuthority}
                      onChange={(e) =>
                        setEditForm((f) => ({ ...f, registrationAuthority: e.target.value }))
                      }
                      required
                    />
                  </div>
                  <TextareaField
                    label="Bio"
                    rows={3}
                    value={editForm.bio}
                    onChange={(e) => setEditForm((f) => ({ ...f, bio: e.target.value }))}
                  />
                  <div className="flex justify-end gap-3">
                    <Button variant="outline" onClick={() => setEditing(false)}>
                      Cancel
                    </Button>
                    <Button type="submit" loading={saving}>
                      Save Changes
                    </Button>
                  </div>
                </form>
              </CardContent>
            </Card>
          )}

          {/* Verified Doctor Overview KPIs (Real DB zeros — no fabricated counts) */}
          {profile.verificationStatus === 'VERIFIED' && metrics && (
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              {[
                { label: 'Authorized Patients', value: metrics.authorizedPatients, icon: <Users className="h-4 w-4 text-[#28654D]" /> },
                { label: "Today's Appointments", value: metrics.appointmentsToday, icon: <Calendar className="h-4 w-4 text-[#28654D]" /> },
                { label: 'Completed Assessments', value: metrics.completedAssessments, icon: <ClipboardCheck className="h-4 w-4 text-[#28654D]" /> },
                { label: 'Upcoming Follow-ups', value: metrics.upcomingFollowUps, icon: <Stethoscope className="h-4 w-4 text-[#28654D]" /> },
              ].map((kpi) => (
                <Card key={kpi.label}>
                  <CardContent className="p-4 space-y-1.5">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-medium text-[#64756B]">{kpi.label}</span>
                      {kpi.icon}
                    </div>
                    <p className="text-2xl font-bold text-[#20332B]">{kpi.value}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}

          {/* Submitted Profile & Clinic Summary */}
          <div className="grid md:grid-cols-2 gap-6">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <div>
                  <CardTitle>Practitioner Credentials</CardTitle>
                  <CardDescription>Submitted registration details</CardDescription>
                </div>
                {profile.verificationStatus === 'VERIFIED' && (
                  <Button variant="outline" size="sm" onClick={() => setEditing((v) => !v)}>
                    Edit
                  </Button>
                )}
              </CardHeader>
              <CardContent className="space-y-2.5 text-sm">
                <div className="flex justify-between gap-4">
                  <span className="text-[#64756B]">Full Name</span>
                  <span className="font-medium text-[#20332B]">{profile.fullName}</span>
                </div>
                <div className="flex justify-between gap-4">
                  <span className="text-[#64756B]">Qualification</span>
                  <span className="font-medium text-[#20332B]">{profile.qualification}</span>
                </div>
                <div className="flex justify-between gap-4">
                  <span className="text-[#64756B]">Specialization</span>
                  <span className="font-medium text-[#20332B]">{profile.specialization}</span>
                </div>
                <div className="flex justify-between gap-4">
                  <span className="text-[#64756B]">Registration No.</span>
                  <span className="font-medium text-[#20332B]">{profile.registrationNumber}</span>
                </div>
                <div className="flex justify-between gap-4">
                  <span className="text-[#64756B]">Authority</span>
                  <span className="font-medium text-[#20332B] text-right">
                    {profile.registrationAuthority}
                  </span>
                </div>
                {profile.bio && (
                  <div className="pt-2 border-t border-[#DCE5DE]">
                    <p className="text-xs text-[#64756B] mb-1">Biography</p>
                    <p className="text-sm text-[#20332B]">{profile.bio}</p>
                  </div>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Building2 className="h-4 w-4 text-[#28654D]" />
                  Clinic Workspace
                </CardTitle>
                <CardDescription>Single-practitioner clinic status</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3 text-sm">
                <div className="flex justify-between gap-4">
                  <span className="text-[#64756B]">Clinic Name</span>
                  <span className="font-medium text-[#20332B]">
                    {clinic?.name || profile.clinicName}
                  </span>
                </div>
                <div className="flex justify-between gap-4">
                  <span className="text-[#64756B]">Status</span>
                  <Badge variant={clinic ? 'success' : 'neutral'}>
                    {clinic ? 'Initialized' : 'Provisioned on Verification'}
                  </Badge>
                </div>
                <div className="pt-3">
                  <EmptyState
                    title="Clinical modules scheduled for Milestone 7.2"
                    description="Patient management, consultations, appointments, and follow-ups will appear here once Milestone 7.2 is implemented."
                  />
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      )}
    </DoctorLayout>
  );
}
