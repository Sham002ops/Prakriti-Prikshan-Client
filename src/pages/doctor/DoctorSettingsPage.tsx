import { useCallback, useEffect, useState } from 'react';
import { AlertTriangle, Building2 } from 'lucide-react';
import { apiClient, extractApiErrorMessage } from '../../Config';
import { PageHeader } from '../../components/dashboard/BentoGrid';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../components/ui/Card';
import { InputField, TextareaField } from '../../components/ui/Input';
import { ErrorState, PageLoader } from '../../components/ui/States';
import { useAuth } from '../../context/AuthContext';
import { DoctorLayout } from '../../layouts/DoctorLayout';
import { DoctorClinicSummary, DoctorProfileSummary } from '../../types/clinical';

export default function DoctorSettingsPage() {
  const { user, refreshUser } = useAuth();
  const [profile, setProfile] = useState<DoctorProfileSummary | null>(null);
  const [clinic, setClinic] = useState<DoctorClinicSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState<string | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);

  const [form, setForm] = useState({
    fullName: '',
    qualification: '',
    specialization: '',
    registrationNumber: '',
    registrationAuthority: '',
    clinicName: '',
    bio: '',
  });

  const loadSettings = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await apiClient.get('/api/doctors/me');
      const dp: DoctorProfileSummary = res.data.doctorProfile;
      setProfile(dp);
      setClinic(res.data.clinic || null);
      setForm({
        fullName: dp.fullName || '',
        qualification: dp.qualification || '',
        specialization: dp.specialization || '',
        registrationNumber: dp.registrationNumber || '',
        registrationAuthority: dp.registrationAuthority || '',
        clinicName: dp.clinicName || '',
        bio: dp.bio || '',
      });
    } catch (err) {
      setError(extractApiErrorMessage(err, 'Unable to load practitioner settings.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadSettings();
  }, [loadSettings]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSaveMessage(null);
    setSaveError(null);
    try {
      const res = await apiClient.patch('/api/doctors/me', {
        fullName: form.fullName.trim(),
        qualification: form.qualification.trim(),
        specialization: form.specialization.trim(),
        registrationNumber: form.registrationNumber.trim(),
        registrationAuthority: form.registrationAuthority.trim(),
        clinicName: form.clinicName.trim(),
        bio: form.bio.trim() || undefined,
      });
      setSaveMessage(res.data?.message || 'Practitioner settings saved.');
      await refreshUser();
      await loadSettings();
    } catch (err) {
      setSaveError(extractApiErrorMessage(err, 'Unable to update practitioner profile.'));
    } finally {
      setSaving(false);
    }
  };

  return (
    <DoctorLayout
      title="Settings"
      breadcrumb="Practitioner Workspace / Settings"
      verificationStatus={profile?.verificationStatus}
    >
      {loading ? (
        <PageLoader message="Loading practitioner settings..." />
      ) : error || !profile ? (
        <ErrorState message={error || 'Profile not found.'} onRetry={loadSettings} />
      ) : (
        <div className="space-y-6">
          <PageHeader
            title="Practitioner Settings"
            subtitle="Manage your professional credentials and linked clinic organization."
          />

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
            <Card className="lg:col-span-2">
              <CardHeader>
                <CardTitle>Practitioner Credentials</CardTitle>
                <CardDescription>
                  Update your profile details. Modifying verified registration credentials requires renewed administrator approval.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleSubmit} className="space-y-4">
                  {user?.isDemo && (
                    <div className="rounded-xl border border-[#202E35]/10 bg-white/60 p-3.5 text-xs text-[#627580]">
                      Credential and clinic registration settings are read-only in Demo Mode.
                    </div>
                  )}
                  {profile.verificationStatus === 'VERIFIED' && !user?.isDemo && (
                    <div className="rounded-xl border border-[#F4DF9F] bg-[#FDF6E2] p-3 text-xs text-[#8F650D] flex items-start gap-2">
                      <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" aria-hidden="true" />
                      <span>
                        Changing qualification, registration number, or authority triggers renewed review before clinical access resumes.
                      </span>
                    </div>
                  )}

                  {saveMessage && (
                    <div className="rounded-xl border border-[#BCECD9] bg-[#E8FAF3] p-3 text-xs text-[#157350]">
                      {saveMessage}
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
                      disabled={Boolean(user?.isDemo)}
                      value={form.fullName}
                      onChange={(e) => setForm((f) => ({ ...f, fullName: e.target.value }))}
                    />
                    <InputField
                      label="Qualification"
                      required
                      disabled={Boolean(user?.isDemo)}
                      value={form.qualification}
                      onChange={(e) => setForm((f) => ({ ...f, qualification: e.target.value }))}
                    />
                    <InputField
                      label="Specialization"
                      required
                      disabled={Boolean(user?.isDemo)}
                      value={form.specialization}
                      onChange={(e) => setForm((f) => ({ ...f, specialization: e.target.value }))}
                    />
                    <InputField
                      label="Clinic Name"
                      required
                      disabled={Boolean(user?.isDemo)}
                      value={form.clinicName}
                      onChange={(e) => setForm((f) => ({ ...f, clinicName: e.target.value }))}
                    />
                    <InputField
                      label="Registration Number"
                      required
                      disabled={Boolean(user?.isDemo)}
                      value={form.registrationNumber}
                      onChange={(e) =>
                        setForm((f) => ({ ...f, registrationNumber: e.target.value }))
                      }
                    />
                    <InputField
                      label="Registration Authority"
                      required
                      disabled={Boolean(user?.isDemo)}
                      value={form.registrationAuthority}
                      onChange={(e) =>
                        setForm((f) => ({ ...f, registrationAuthority: e.target.value }))
                      }
                    />
                  </div>

                  <TextareaField
                    label="Professional Biography"
                    rows={3}
                    disabled={Boolean(user?.isDemo)}
                    value={form.bio}
                    onChange={(e) => setForm((f) => ({ ...f, bio: e.target.value }))}
                  />

                  <div className="flex justify-end">
                    <Button
                      type="submit"
                      variant="dark"
                      loading={saving}
                      disabled={profile.verificationStatus === 'SUSPENDED' || Boolean(user?.isDemo)}
                    >
                      Save Settings
                    </Button>
                  </div>
                </form>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Building2 className="h-4 w-4 text-[#28654D]" />
                  Clinic Summary
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 text-sm">
                {clinic ? (
                  <>
                    <div>
                      <p className="text-xs text-[#627580]">Clinic</p>
                      <p className="font-medium text-[#202E35]">{clinic.name}</p>
                    </div>
                    <div>
                      <p className="text-xs text-[#627580] mb-1">Workspace Access</p>
                      <Badge variant="success" dot>
                        Active
                      </Badge>
                    </div>
                  </>
                ) : (
                  <p className="text-xs text-[#627580]">
                    Clinic workspace provisions automatically once your practitioner profile is verified.
                  </p>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      )}
    </DoctorLayout>
  );
}
