import { useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { DemoAccessSection } from '../../components/demo/DemoAccessSection';
import { Button } from '../../components/ui/Button';
import { Card, CardContent } from '../../components/ui/Card';
import { InputField } from '../../components/ui/Input';
import { apiClient, extractApiErrorMessage, isBackendConfigured } from '../../Config';
import { AuthUser, getDefaultDashboardPath, useAuth } from '../../context/AuthContext';
import { PublicLayout } from '../../layouts/PublicLayout';

interface SigninResponse {
  token?: string;
  user?: AuthUser;
  message?: string;
}

export default function SigninPage() {
  const usernameRef = useRef<HTMLInputElement>(null);
  const passwordRef = useRef<HTMLInputElement>(null);
  const [loading, setLoading] = useState(false);
  const [demoBusy, setDemoBusy] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [formError, setFormError] = useState('');
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuth();

  const fromState = (location.state as { from?: string } | null)?.from;
  const anyBusy = loading || demoBusy;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (anyBusy) return;
    setFormError('');

    const username = usernameRef.current?.value?.trim() || '';
    const password = passwordRef.current?.value || '';

    if (!username || !password) {
      setFormError('Please enter both username and password.');
      return;
    }

    if (!isBackendConfigured) {
      setFormError('Backend API URL is not configured.');
      return;
    }

    setLoading(true);
    try {
      const response = await apiClient.post<SigninResponse>('/api/signin', {
        username,
        password,
      });

      const jwt = response.data.token;
      if (jwt) {
        const loggedUser = response.data.user ?? null;
        login(jwt, loggedUser);
        const defaultTarget = getDefaultDashboardPath(loggedUser);
        const target =
          fromState && loggedUser?.role === 'USER' && fromState.startsWith('/app')
            ? fromState
            : defaultTarget;
        navigate(target, { replace: true });
      } else {
        setFormError(response.data.message || 'Sign in failed. Please try again.');
      }
    } catch (error) {
      setFormError(extractApiErrorMessage(error, 'Invalid username or password.'));
    } finally {
      setLoading(false);
    }
  }

  return (
    <PublicLayout>
      <div className="max-w-md mx-auto px-4 py-12 sm:py-16">
        <div className="text-center mb-6">
          <h1 className="text-2xl font-bold tracking-tight text-[#202E35]">
            Sign in to Prakriti AI
          </h1>
          <p className="mt-1 text-sm text-[#627580]">
            Access your Patient, Doctor, or Administrator workspace
          </p>
        </div>

        <Card>
          <CardContent className="p-6 sm:p-7">
            {formError && (
              <div
                role="alert"
                className="mb-5 rounded-xl border border-[#F7CACA] bg-[#FDECEC] px-3.5 py-2.5 text-sm text-[#B53434]"
              >
                {formError}
              </div>
            )}

            <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4" noValidate>
              <InputField
                label="Username"
                ref={usernameRef}
                type="text"
                placeholder="Enter your username"
                autoComplete="username"
                required
                onChange={() => setFormError('')}
              />

              <InputField
                label="Password"
                ref={passwordRef}
                type={showPassword ? 'text' : 'password'}
                placeholder="Enter your password"
                autoComplete="current-password"
                required
                onChange={() => setFormError('')}
                rightAdornment={
                  <button
                    type="button"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="text-xs font-medium text-[#627580] hover:text-[#202E35]"
                  >
                    {showPassword ? 'Hide' : 'Show'}
                  </button>
                }
              />

              <div className="pt-1">
                <Button type="submit" variant="dark" fullWidth loading={loading} disabled={anyBusy}>
                  {loading ? 'Signing in...' : 'Sign In'}
                </Button>
              </div>
            </form>

            <DemoAccessSection
              disabled={loading}
              onError={setFormError}
              onBusyChange={setDemoBusy}
            />

            <div className="mt-6 pt-5 border-t border-[#202E35]/10 space-y-2 text-center text-sm">
              <p className="text-[#627580]">
                New Patient?{' '}
                <Link to="/signup" className="font-medium text-[#28654D] hover:underline">
                  Create a Patient account
                </Link>
              </p>
              <p className="text-[#627580]">
                Ayurvedic Practitioner?{' '}
                <Link to="/doctor/register" className="font-medium text-[#28654D] hover:underline">
                  Apply for Doctor registration
                </Link>
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </PublicLayout>
  );
}
