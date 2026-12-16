import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { DemoAccessSection } from '../../components/demo/DemoAccessSection';
import { Button } from '../../components/ui/Button';
import { Card, CardContent } from '../../components/ui/Card';
import { InputField } from '../../components/ui/Input';
import { apiClient, extractApiErrorMessage, isBackendConfigured } from '../../Config';
import { PublicLayout } from '../../layouts/PublicLayout';

const PASSWORD_COMPLEXITY_ERROR =
  'Password must be at least 8 characters and include uppercase, lowercase, a number, and a special character.';

function isPasswordStrongEnough(password: string): boolean {
  return (
    password.length >= 8 &&
    /[A-Z]/.test(password) &&
    /[a-z]/.test(password) &&
    /[0-9]/.test(password) &&
    /[^a-zA-Z0-9]/.test(password)
  );
}

export default function SignupPage() {
  const [email, setEmail] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [demoBusy, setDemoBusy] = useState(false);
  const [errors, setErrors] = useState<{ email?: string; username?: string; password?: string }>({});
  const [formError, setFormError] = useState('');
  const [formSuccess, setFormSuccess] = useState('');
  const navigate = useNavigate();

  const validate = () => {
    const next: { email?: string; username?: string; password?: string } = {};
    const trimmedEmail = email.trim();
    const trimmedUser = username.trim();

    if (!trimmedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      next.email = 'Please enter a valid email address.';
    }
    if (!trimmedUser || trimmedUser.length < 3 || trimmedUser.length > 30) {
      next.username = 'Username must be between 3 and 30 characters.';
    } else if (!/^[a-zA-Z0-9_]+$/.test(trimmedUser)) {
      next.username = 'Only letters, numbers, and underscores are allowed.';
    }
    if (!isPasswordStrongEnough(password)) {
      next.password = PASSWORD_COMPLEXITY_ERROR;
    }
    setErrors(next);
    return Object.keys(next).length === 0;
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
      const response = await apiClient.post<{ message?: string }>('/api/signup', {
        username: username.trim(),
        email: email.trim(),
        password,
      });

      if (response.data.message === 'User signed up') {
        setFormSuccess('Patient account created. Redirecting to sign in...');
        setTimeout(() => navigate('/login'), 1000);
      } else {
        setFormError(response.data.message || 'Signup failed. Please try again.');
      }
    } catch (err) {
      setFormError(extractApiErrorMessage(err, 'Unable to create account.'));
    } finally {
      setLoading(false);
    }
  }

  return (
    <PublicLayout>
      <div className="max-w-md mx-auto px-4 py-10 sm:py-14">
        <div className="text-center mb-6">
          <h1 className="text-2xl font-bold tracking-tight text-[#202E35]">Create a Patient Account</h1>
          <p className="mt-1 text-sm text-[#627580]">
            Complete Prakriti assessments and explore Ayurvedic guidance
          </p>
        </div>

        <div className="grid grid-cols-2 rounded-full border border-[#202E35]/10 bg-white p-1 mb-5 shadow-[0_2px_8px_rgba(32,48,50,0.03)]">
          <div className="rounded-full dark-charcoal-gradient py-2 text-center text-xs font-semibold text-white">
            Patient Registration
          </div>
          <Link
            to="/doctor/register"
            className="rounded-full py-2 text-center text-xs font-medium text-[#627580] hover:text-[#202E35]"
          >
            Doctor Registration
          </Link>
        </div>

        <Card>
          <CardContent className="p-6 sm:p-7">
            {formSuccess && (
              <div
                role="status"
                className="mb-5 rounded-lg border border-[#BBE0CB] bg-[#EAF5EF] px-3.5 py-2.5 text-sm text-[#1E6B47]"
              >
                {formSuccess}
              </div>
            )}

            {formError && (
              <div
                role="alert"
                className="mb-5 rounded-lg border border-[#F5BDBD] bg-[#FDECEC] px-3.5 py-2.5 text-sm text-[#991B1B]"
              >
                {formError}
              </div>
            )}

            <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4" noValidate>
              <InputField
                label="Email Address"
                type="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  setErrors((prev) => ({ ...prev, email: undefined }));
                  setFormError('');
                }}
                placeholder="name@example.com"
                autoComplete="email"
                error={errors.email}
                required
              />

              <InputField
                label="Username"
                type="text"
                value={username}
                onChange={(e) => {
                  setUsername(e.target.value);
                  setErrors((prev) => ({ ...prev, username: undefined }));
                  setFormError('');
                }}
                placeholder="Choose a username"
                autoComplete="username"
                error={errors.username}
                required
              />

              <InputField
                label="Password"
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  setErrors((prev) => ({ ...prev, password: undefined }));
                  setFormError('');
                }}
                placeholder="Create a strong password"
                autoComplete="new-password"
                error={errors.password}
                helperText="Minimum 8 characters with uppercase, lowercase, number, and special character."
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

              <div className="pt-1">
                <Button type="submit" variant="dark" fullWidth loading={loading} disabled={loading || demoBusy}>
                  {loading ? 'Creating Account...' : 'Create Account'}
                </Button>
              </div>
            </form>

            <DemoAccessSection
              disabled={loading}
              onError={setFormError}
              onBusyChange={setDemoBusy}
            />

            <p className="mt-6 pt-5 border-t border-[#202E35]/10 text-center text-sm text-[#627580]">
              Already have an account?{' '}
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
