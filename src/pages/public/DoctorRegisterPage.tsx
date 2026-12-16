import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { DemoAccessSection } from '../../components/demo/DemoAccessSection';
import { Button } from '../../components/ui/Button';
import { Card, CardContent } from '../../components/ui/Card';
import { InputField, TextareaField } from '../../components/ui/Input';
import { apiClient, extractApiErrorMessage, isBackendConfigured } from '../../Config';
import { PublicLayout } from '../../layouts/PublicLayout';

function isPasswordStrongEnough(password: string): boolean {
  return (
    password.length >= 8 &&
    /[A-Z]/.test(password) &&
    /[a-z]/.test(password) &&
    /[0-9]/.test(password) &&
    /[^a-zA-Z0-9]/.test(password)
  );
}

export default function DoctorRegisterPage() {
  const [form, setForm] = useState({
    fullName: '',
    username: '',
    email: '',
    password: '',
    qualification: '',
    specialization: '',
    registrationNumber: '',
    registrationAuthority: '',
    clinicName: '',
    bio: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [demoBusy, setDemoBusy] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState('');
  const [formSuccess, setFormSuccess] = useState('');
  const navigate = useNavigate();

  const updateField = (key: keyof typeof form, value: string) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    setFieldErrors((prev) => {
      const next = { ...prev };
      delete next[key];
      return next;
    });
    setFormError('');
  };

  const validate = () => {
    const errs: Record<string, string> = {};
    if (form.fullName.trim().length < 2) errs.fullName = 'Full name is required.';
    if (form.username.trim().length < 3 || !/^[a-zA-Z0-9_]+$/.test(form.username.trim())) {
      errs.username = 'Username must be 3–30 characters (letters, numbers, underscores).';
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      errs.email = 'Valid email address is required.';
    }
    if (!isPasswordStrongEnough(form.password)) {
      errs.password =
        'Password must be at least 8 characters with uppercase, lowercase, number, and special character.';
    }
    if (form.qualification.trim().length < 2) errs.qualification = 'Qualification is required.';
    if (form.specialization.trim().length < 2) errs.specialization = 'Specialization is required.';
    if (form.registrationNumber.trim().length < 2) {
      errs.registrationNumber = 'Registration number is required.';
    }
    if (form.registrationAuthority.trim().length < 2) {
      errs.registrationAuthority = 'Registration authority is required.';
    }
    if (form.clinicName.trim().length < 2) errs.clinicName = 'Clinic name is required.';

    setFieldErrors(errs);
    return Object.keys(errs).length === 0;
  };

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (loading || demoBusy) return;
    setFormError('');
    setFormSuccess('');

    if (!validate()) return;
    if (!isBackendConfigured) {
      setFormError('Backend API URL is not configured.');
      return;
    }

    setLoading(true);
    try {
      await apiClient.post('/api/doctors/register', {
        fullName: form.fullName.trim(),
        username: form.username.trim(),
        email: form.email.trim(),
        password: form.password,
        qualification: form.qualification.trim(),
        specialization: form.specialization.trim(),
        registrationNumber: form.registrationNumber.trim(),
        registrationAuthority: form.registrationAuthority.trim(),
        clinicName: form.clinicName.trim(),
        ...(form.bio.trim() ? { bio: form.bio.trim() } : {}),
      });

      setFormSuccess(
        'Doctor registration submitted with Pending verification status. Redirecting to sign in...'
      );
      setTimeout(() => navigate('/login'), 1200);
    } catch (err) {
      setFormError(extractApiErrorMessage(err, 'Unable to submit doctor registration.'));
    } finally {
      setLoading(false);
    }
  }

  return (
    <PublicLayout>
      <div className="max-w-2xl mx-auto px-4 py-10 sm:py-12">
        <div className="text-center mb-6">
          <h1 className="text-2xl font-bold tracking-tight text-[#202E35]">Practitioner Registration</h1>
          <p className="mt-1 text-sm text-[#627580]">
            New doctor accounts start in Pending status until verified by an administrator
          </p>
        </div>

        <div className="grid grid-cols-2 rounded-full border border-[#202E35]/10 bg-white p-1 mb-5 max-w-md mx-auto shadow-[0_2px_8px_rgba(32,48,50,0.03)]">
          <Link
            to="/signup"
            className="rounded-full py-2 text-center text-xs font-medium text-[#627580] hover:text-[#202E35]"
          >
            Patient Registration
          </Link>
          <div className="rounded-full dark-charcoal-gradient py-2 text-center text-xs font-semibold text-white">
            Doctor Registration
          </div>
        </div>

        <Card>
          <CardContent className="p-6 sm:p-8">
            {formSuccess && (
              <div
                role="status"
                className="mb-5 rounded-lg border border-[#BBE0CB] bg-[#EAF5EF] px-4 py-3 text-sm text-[#1E6B47]"
              >
                {formSuccess}
              </div>
            )}

            {formError && (
              <div
                role="alert"
                className="mb-5 rounded-lg border border-[#F5BDBD] bg-[#FDECEC] px-4 py-3 text-sm text-[#991B1B]"
              >
                {formError}
              </div>
            )}

            <form onSubmit={(e) => void handleSubmit(e)} className="space-y-5" noValidate>
              <div className="grid sm:grid-cols-2 gap-4">
                <InputField
                  label="Full Name"
                  value={form.fullName}
                  onChange={(e) => updateField('fullName', e.target.value)}
                  placeholder="Dr. Ananya Sharma"
                  error={fieldErrors.fullName}
                  required
                />
                <InputField
                  label="Email Address"
                  type="email"
                  value={form.email}
                  onChange={(e) => updateField('email', e.target.value)}
                  placeholder="doctor@clinic.example"
                  error={fieldErrors.email}
                  required
                />
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <InputField
                  label="Username"
                  value={form.username}
                  onChange={(e) => updateField('username', e.target.value)}
                  placeholder="dr_ananya"
                  error={fieldErrors.username}
                  required
                />
                <InputField
                  label="Password"
                  type={showPassword ? 'text' : 'password'}
                  value={form.password}
                  onChange={(e) => updateField('password', e.target.value)}
                  placeholder="Strong password"
                  error={fieldErrors.password}
                  required
                  rightAdornment={
                    <button
                      type="button"
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                      onClick={() => setShowPassword((prev) => !prev)}
                      className="text-xs font-medium text-[#64756B] hover:text-[#20332B]"
                    >
                      {showPassword ? 'Hide' : 'Show'}
                    </button>
                  }
                />
              </div>

              <div className="border-t border-[#DCE5DE] pt-4">
                <h2 className="text-sm font-semibold text-[#20332B] mb-3">
                  Professional Credentials (Manual Admin Verification)
                </h2>
                <div className="grid sm:grid-cols-2 gap-4">
                  <InputField
                    label="Professional Qualification"
                    value={form.qualification}
                    onChange={(e) => updateField('qualification', e.target.value)}
                    placeholder="BAMS, MD (Ayurveda)"
                    error={fieldErrors.qualification}
                    required
                  />
                  <InputField
                    label="Specialization"
                    value={form.specialization}
                    onChange={(e) => updateField('specialization', e.target.value)}
                    placeholder="Kayachikitsa"
                    error={fieldErrors.specialization}
                    required
                  />
                  <InputField
                    label="Registration Number"
                    value={form.registrationNumber}
                    onChange={(e) => updateField('registrationNumber', e.target.value)}
                    placeholder="e.g. MCIM-12345"
                    error={fieldErrors.registrationNumber}
                    required
                  />
                  <InputField
                    label="Registration Authority"
                    value={form.registrationAuthority}
                    onChange={(e) => updateField('registrationAuthority', e.target.value)}
                    placeholder="State Council / NCISM"
                    error={fieldErrors.registrationAuthority}
                    required
                  />
                </div>
              </div>

              <InputField
                label="Clinic Name"
                value={form.clinicName}
                onChange={(e) => updateField('clinicName', e.target.value)}
                placeholder="Prakriti Wellness Clinic"
                error={fieldErrors.clinicName}
                required
              />

              <TextareaField
                label="Professional Biography (Optional)"
                rows={3}
                value={form.bio}
                onChange={(e) => updateField('bio', e.target.value)}
                placeholder="Brief clinical background and areas of focus..."
              />

              <Button type="submit" variant="dark" fullWidth size="lg" loading={loading} disabled={loading || demoBusy}>
                {loading ? 'Submitting Application...' : 'Submit Practitioner Application'}
              </Button>
            </form>

            <DemoAccessSection
              layout="row"
              disabled={loading}
              onError={setFormError}
              onBusyChange={setDemoBusy}
            />

            <p className="mt-5 pt-4 border-t border-[#202E35]/10 text-center text-sm text-[#627580]">
              Already registered?{' '}
              <Link to="/login" className="font-medium text-[#28654D] hover:underline">
                Sign in
              </Link>
            </p>
          </CardContent>
        </Card>
      </div>
    </PublicLayout>
  );
}
