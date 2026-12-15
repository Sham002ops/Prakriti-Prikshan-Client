import { useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import Button from '../components/Button';
import { ProcessingIcon } from '../components/ProcessingIcon';
import { apiClient, extractApiErrorMessage, isBackendConfigured } from '../Config';
import { AuthUser, useAuth } from '../context/AuthContext';

interface SigninResponse {
  token?: string;
  user?: AuthUser;
  message?: string;
}

const Signin = () => {
  const usernameRef = useRef<HTMLInputElement>(null);
  const passwordRef = useRef<HTMLInputElement>(null);
  const btnRef = useRef<HTMLButtonElement>(null);
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [formError, setFormError] = useState('');
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuth();

  const redirectTarget =
    (location.state as { from?: string } | null)?.from || '/home';

  const handleKeyDown = (
    e: React.KeyboardEvent<HTMLInputElement>,
    nextRef: React.RefObject<HTMLInputElement> | React.RefObject<HTMLButtonElement>
  ) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      if (nextRef === btnRef) {
        void signin();
      } else {
        nextRef.current?.focus();
      }
    }
  };

  async function signin() {
    if (loading) return;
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
        login(jwt, response.data.user ?? null);
        navigate(redirectTarget, { replace: true });
      } else {
        setFormError(response.data.message || 'Sign in failed. Please try again.');
      }
    } catch (error: unknown) {
      setFormError(extractApiErrorMessage(error, 'Invalid username or password.'));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="relative min-h-screen w-full bg-gradient-to-br from-green-900 to-slate-800 flex items-center justify-center px-4 sm:px-6 lg:px-8 overflow-hidden">
      <div className="absolute bg-slate-900 opacity-30 h-48 w-48 rounded-full top-[-40px] left-[-40px] blur-2xl animate-float" />
      <div className="absolute bg-green-300 opacity-30 h-36 w-36 rounded-full bottom-[80px] right-[60px] blur-2xl animate-float-slow" />
      <div className="absolute bg-green-100 opacity-20 h-72 w-72 rounded-full bottom-[-100px] left-[60px] blur-3xl animate-float" />

      <div className="z-20 w-full max-w-md">
        <div className="text-center mb-2">
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold mb-3">
            <span className="bg-gradient-to-r from-green-400 via-emerald-500 to-green-600 bg-clip-text text-transparent drop-shadow-lg">
              Prakriti Parikshan
            </span>
          </h1>
          <p className="text-green-200 text-sm sm:text-base font-light tracking-wide">
            Ayurvedic Constitution Analysis
          </p>
          <div className="flex justify-center items-center">
            <img src="/logo.png" alt="Prakriti Parikshan logo" className="w-24 h-20 object-contain" />
          </div>
        </div>

        <div className="bg-slate-900/40 backdrop-blur-xl rounded-2xl border border-green-500/30 shadow-2xl shadow-green-900/50 p-8 sm:p-10">
          <div className="mb-8">
            <h2 className="text-2xl sm:text-3xl font-bold text-green-400 mb-2">
              Welcome Back
            </h2>
            <p className="text-slate-300 text-sm">
              Sign in to continue your wellness journey
            </p>
          </div>

          {formError && (
            <div
              role="alert"
              className="mb-5 flex items-start gap-2 bg-red-500/15 border border-red-500/40 text-red-300 text-sm px-4 py-3 rounded-xl"
            >
              <span>{formError}</span>
            </div>
          )}

          <div className="space-y-5">
            <div className="relative group">
              <label htmlFor="signin-username" className="sr-only">
                Username
              </label>
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                <svg className="h-5 w-5 text-green-400 group-focus-within:text-green-300 transition-colors" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                </svg>
              </div>
              <input
                id="signin-username"
                type="text"
                ref={usernameRef}
                placeholder="Username"
                autoComplete="username"
                onChange={() => setFormError('')}
                className="w-full pl-12 pr-4 py-3.5 bg-slate-800/50 backdrop-blur-sm text-white placeholder-slate-400 rounded-xl border border-green-500/30 focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all duration-200 text-base"
                onKeyDown={(e) => handleKeyDown(e, passwordRef)}
              />
            </div>

            <div className="relative group">
              <label htmlFor="signin-password" className="sr-only">
                Password
              </label>
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                <svg className="h-5 w-5 text-green-400 group-focus-within:text-green-300 transition-colors" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                </svg>
              </div>
              <input
                id="signin-password"
                type={showPassword ? 'text' : 'password'}
                ref={passwordRef}
                placeholder="Password"
                autoComplete="current-password"
                onChange={() => setFormError('')}
                className="w-full pl-12 pr-12 py-3.5 bg-slate-800/50 backdrop-blur-sm text-white placeholder-slate-400 rounded-xl border border-green-500/30 focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all duration-200 text-base"
                onKeyDown={(e) => handleKeyDown(e, btnRef)}
              />
              <button
                type="button"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                onClick={() => setShowPassword((prev) => !prev)}
                className="absolute inset-y-0 right-0 pr-4 flex items-center text-slate-400 hover:text-green-400 transition-colors"
              >
                {showPassword ? (
                  <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
                  </svg>
                ) : (
                  <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                  </svg>
                )}
              </button>
            </div>
          </div>

          <div className="mt-8">
            <Button
              reference={btnRef}
              size="md"
              transition="1"
              onClick={() => void signin()}
              variant="primary"
              fullWidth={true}
              loading={loading}
              text={loading ? 'Signing in...' : 'Sign In'}
              endIcon={loading ? <ProcessingIcon /> : <></>}
            />
          </div>

          <div className="relative my-8">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-slate-700" />
            </div>
            <div className="relative flex justify-center text-sm">
              <span className="px-4 bg-slate-900/40 text-slate-400">
                New to Prakriti Parikshan?
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => navigate('/signup')}
            className="w-full py-3 px-4 bg-transparent border-2 border-green-500/50 text-green-400 rounded-xl font-semibold hover:bg-green-500/10 hover:border-green-400 transition-all duration-200 flex items-center justify-center gap-2 group"
          >
            Create an account
            <svg className="h-5 w-5 group-hover:translate-x-1 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
            </svg>
          </button>
        </div>

        <div className="mt-6 text-center">
          <p className="text-slate-400 text-xs sm:text-sm">
            Educational prototype only — not medical advice.
          </p>
        </div>
      </div>
    </div>
  );
};

export default Signin;
