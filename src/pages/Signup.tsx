import { useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Button from '../components/Button';
import { ProcessingIcon } from '../components/ProcessingIcon';
import { apiClient, extractApiErrorMessage, isBackendConfigured } from '../Config';

const PASSWORD_COMPLEXITY_ERROR =
  'Password must be at least 8 characters and include uppercase, lowercase, a number, and a special character';

function isPasswordStrongEnough(password: string): boolean {
  return (
    password.length >= 8 &&
    /[A-Z]/.test(password) &&
    /[a-z]/.test(password) &&
    /[0-9]/.test(password) &&
    /[^a-zA-Z0-9]/.test(password)
  );
}

const Signup = () => {
  const usernameRef = useRef<HTMLInputElement>(null);
  const passwordRef = useRef<HTMLInputElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);
  const btnRef = useRef<HTMLButtonElement>(null);
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [passwordValue, setPasswordValue] = useState('');
  const [passwordStrength, setPasswordStrength] = useState({ score: 0, text: '', color: '' });
  const [validationErrors, setValidationErrors] = useState({
    email: '',
    username: '',
    password: '',
  });
  const [formError, setFormError] = useState('');
  const [formSuccess, setFormSuccess] = useState('');
  const navigate = useNavigate();

  const handleKeyDown = (
    e: React.KeyboardEvent<HTMLInputElement>,
    nextRef: React.RefObject<HTMLInputElement> | React.RefObject<HTMLButtonElement>
  ) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      if (nextRef === btnRef) {
        void signup();
      } else {
        nextRef.current?.focus();
      }
    }
  };

  const validateEmail = (email: string) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email) {
      setValidationErrors((prev) => ({ ...prev, email: 'Email address is required' }));
      return false;
    }
    if (!emailRegex.test(email)) {
      setValidationErrors((prev) => ({ ...prev, email: 'Please enter a valid email address' }));
      return false;
    }
    setValidationErrors((prev) => ({ ...prev, email: '' }));
    return true;
  };

  const validateUsername = (username: string) => {
    if (!username) {
      setValidationErrors((prev) => ({ ...prev, username: 'Username is required' }));
      return false;
    }
    if (username.length < 3 || username.length > 30) {
      setValidationErrors((prev) => ({
        ...prev,
        username: 'Username must be between 3 and 30 characters',
      }));
      return false;
    }
    if (!/^[a-zA-Z0-9_]+$/.test(username)) {
      setValidationErrors((prev) => ({
        ...prev,
        username: 'Only letters, numbers, and underscores allowed',
      }));
      return false;
    }
    setValidationErrors((prev) => ({ ...prev, username: '' }));
    return true;
  };

  const checkPasswordStrength = (password: string) => {
    setPasswordValue(password);
    if (!password) {
      setPasswordStrength({ score: 0, text: '', color: '' });
      setValidationErrors((prev) => ({ ...prev, password: 'Password is required' }));
      return;
    }

    let score = 0;
    if (password.length >= 8) score++;
    if (password.length >= 12) score++;
    if (/[a-z]/.test(password) && /[A-Z]/.test(password)) score++;
    if (/\d/.test(password)) score++;
    if (/[^a-zA-Z0-9]/.test(password)) score++;

    let text = '';
    let color = '';
    if (score <= 2) {
      text = 'Weak';
      color = 'bg-red-500';
    } else if (score === 3) {
      text = 'Fair';
      color = 'bg-yellow-500';
    } else if (score === 4) {
      text = 'Good';
      color = 'bg-green-500';
    } else {
      text = 'Strong';
      color = 'bg-emerald-500';
    }

    setPasswordStrength({ score, text, color });

    if (!isPasswordStrongEnough(password)) {
      setValidationErrors((prev) => ({ ...prev, password: PASSWORD_COMPLEXITY_ERROR }));
    } else {
      setValidationErrors((prev) => ({ ...prev, password: '' }));
    }
  };

  async function signup() {
    if (loading) return;

    setFormError('');
    setFormSuccess('');

    const username = usernameRef.current?.value?.trim() || '';
    const password = passwordRef.current?.value || '';
    const email = emailRef.current?.value?.trim() || '';

    const isEmailValid = validateEmail(email);
    const isUsernameValid = validateUsername(username);
    const isPasswordValid = isPasswordStrongEnough(password);

    if (!isPasswordValid) {
      setValidationErrors((prev) => ({ ...prev, password: PASSWORD_COMPLEXITY_ERROR }));
    }

    if (!isEmailValid || !isUsernameValid || !isPasswordValid) {
      return;
    }

    if (!isBackendConfigured) {
      setFormError('Backend API URL is not configured.');
      return;
    }

    setLoading(true);

    try {
      const response = await apiClient.post<{ message?: string }>('/api/signup', {
        username,
        password,
        email,
      });

      if (response.data.message === 'User signed up') {
        setFormSuccess('Account created! Redirecting to sign in...');
        setTimeout(() => navigate('/signin'), 1200);
      } else {
        setFormError(response.data.message || 'Signup failed. Please try again.');
      }
    } catch (e: unknown) {
      setFormError(extractApiErrorMessage(e, 'Something went wrong. Please try again.'));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="relative min-h-screen w-full bg-gradient-to-br from-green-900 to-slate-800 flex items-center justify-center px-4 sm:px-6 lg:px-8 overflow-hidden">
      <div className="absolute bg-green-400 opacity-30 h-72 w-72 rounded-full top-[-50px] left-[-50px] blur-2xl animate-float" />
      <div className="absolute bg-green-300 opacity-30 h-60 w-60 rounded-full bottom-[100px] right-[80px] blur-2xl animate-float-slow" />
      <div className="absolute bg-green-100 opacity-20 h-96 w-96 rounded-full bottom-[-150px] left-[100px] blur-3xl animate-float" />

      <div className="z-20 w-full max-w-md py-6">
        <div className="text-center mb-1">
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold mb-3 mt-2">
            <span className="bg-gradient-to-r from-green-400 via-emerald-500 to-green-600 bg-clip-text text-transparent drop-shadow-lg">
              Prakriti Parikshan
            </span>
          </h1>
          <p className="text-green-200 text-base sm:text-lg font-medium">
            Step Into a Smarter You! ✨
          </p>
          <div className="flex justify-center items-center">
            <img src="/logo.png" alt="Prakriti Logo" className="w-24 h-20 object-contain" />
          </div>
        </div>

        <div className="bg-slate-900/40 backdrop-blur-xl rounded-2xl border border-green-500/30 shadow-2xl shadow-green-900/50 p-6 sm:p-10">
          <div className="mb-6">
            <h2 className="text-2xl sm:text-3xl font-bold text-green-400 mb-2">
              Create Account
            </h2>
            <p className="text-slate-300 text-sm">
              Join us to begin your wellness journey
            </p>
          </div>

          {formSuccess && (
            <div
              role="status"
              className="mb-5 flex items-center gap-2 bg-green-500/15 border border-green-500/40 text-green-300 text-sm px-4 py-3 rounded-xl"
            >
              <span>{formSuccess}</span>
            </div>
          )}

          {formError && (
            <div
              role="alert"
              className="mb-5 flex items-start gap-2 bg-red-500/15 border border-red-500/40 text-red-300 text-sm px-4 py-3 rounded-xl"
            >
              <span>{formError}</span>
            </div>
          )}

          <div className="space-y-5">
            <div>
              <label htmlFor="signup-email" className="block text-sm font-medium text-green-300 mb-2">
                Email Address <span className="text-red-400">*</span>
              </label>
              <input
                id="signup-email"
                type="email"
                ref={emailRef}
                placeholder="email@domain.com"
                autoComplete="email"
                className={`w-full px-4 py-3.5 bg-slate-800/50 backdrop-blur-sm text-white placeholder-slate-400 rounded-xl border transition-all duration-200 text-base focus:outline-none focus:ring-2 focus:border-transparent ${
                  validationErrors.email
                    ? 'border-red-500/60 focus:ring-red-500'
                    : 'border-green-500/30 focus:ring-green-500'
                }`}
                onKeyDown={(e) => handleKeyDown(e, usernameRef)}
                onBlur={(e) => validateEmail(e.target.value.trim())}
                onChange={(e) => {
                  validateEmail(e.target.value.trim());
                  setFormError('');
                }}
              />
              {validationErrors.email && (
                <p className="mt-2 text-sm text-red-400">{validationErrors.email}</p>
              )}
            </div>

            <div>
              <label htmlFor="signup-username" className="block text-sm font-medium text-green-300 mb-2">
                Username <span className="text-red-400">*</span>
              </label>
              <input
                id="signup-username"
                type="text"
                ref={usernameRef}
                placeholder="Choose a username"
                autoComplete="username"
                className={`w-full px-4 py-3.5 bg-slate-800/50 backdrop-blur-sm text-white placeholder-slate-400 rounded-xl border transition-all duration-200 text-base focus:outline-none focus:ring-2 focus:border-transparent ${
                  validationErrors.username
                    ? 'border-red-500/60 focus:ring-red-500'
                    : 'border-green-500/30 focus:ring-green-500'
                }`}
                onKeyDown={(e) => handleKeyDown(e, passwordRef)}
                onBlur={(e) => validateUsername(e.target.value.trim())}
                onChange={(e) => {
                  validateUsername(e.target.value.trim());
                  setFormError('');
                }}
              />
              {validationErrors.username && (
                <p className="mt-2 text-sm text-red-400">{validationErrors.username}</p>
              )}
            </div>

            <div>
              <label htmlFor="signup-password" className="block text-sm font-medium text-green-300 mb-2">
                Password <span className="text-red-400">*</span>
              </label>
              <div className="relative">
                <input
                  id="signup-password"
                  type={showPassword ? 'text' : 'password'}
                  ref={passwordRef}
                  placeholder="Create a strong password"
                  autoComplete="new-password"
                  className={`w-full pl-4 pr-12 py-3.5 bg-slate-800/50 backdrop-blur-sm text-white placeholder-slate-400 rounded-xl border transition-all duration-200 text-base focus:outline-none focus:ring-2 focus:border-transparent ${
                    validationErrors.password
                      ? 'border-red-500/60 focus:ring-red-500'
                      : 'border-green-500/30 focus:ring-green-500'
                  }`}
                  onKeyDown={(e) => handleKeyDown(e, btnRef)}
                  onChange={(e) => {
                    checkPasswordStrength(e.target.value);
                    setFormError('');
                  }}
                />
                <button
                  type="button"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute inset-y-0 right-0 pr-4 flex items-center text-slate-400 hover:text-green-400 transition-colors"
                >
                  {showPassword ? 'Hide' : 'Show'}
                </button>
              </div>

              {passwordStrength.score > 0 && (
                <div className="mt-3">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs text-slate-400">Password strength:</span>
                    <span className="text-xs font-semibold text-emerald-300">
                      {passwordStrength.text}
                    </span>
                  </div>
                  <div className="h-2 bg-slate-700 rounded-full overflow-hidden">
                    <div
                      className={`h-full ${passwordStrength.color} transition-all duration-300`}
                      style={{ width: `${(passwordStrength.score / 5) * 100}%` }}
                    />
                  </div>
                </div>
              )}

              {validationErrors.password && (
                <p className="mt-2 text-sm text-red-400">{validationErrors.password}</p>
              )}

              <div className="mt-3 space-y-1">
                <p className="text-xs text-slate-400">Password requirements:</p>
                <ul className="text-xs space-y-1 pl-4">
                  <li className={passwordValue.length >= 8 ? 'text-green-400' : 'text-slate-400'}>
                    • At least 8 characters
                  </li>
                  <li
                    className={
                      /[A-Z]/.test(passwordValue) && /[a-z]/.test(passwordValue)
                        ? 'text-green-400'
                        : 'text-slate-400'
                    }
                  >
                    • Mix of uppercase & lowercase letters
                  </li>
                  <li
                    className={
                      /[0-9]/.test(passwordValue) && /[^a-zA-Z0-9]/.test(passwordValue)
                        ? 'text-green-400'
                        : 'text-slate-400'
                    }
                  >
                    • At least one number & one special character
                  </li>
                </ul>
              </div>
            </div>
          </div>

          <div className="mt-8">
            <Button
              reference={btnRef}
              size="md"
              transition="1"
              onClick={() => void signup()}
              variant="primary"
              fullWidth={true}
              loading={loading}
              text={loading ? 'Creating account...' : 'Create Account'}
              endIcon={loading ? <ProcessingIcon /> : <></>}
            />
          </div>

          <div className="relative my-8">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-slate-700" />
            </div>
            <div className="relative flex justify-center text-sm">
              <span className="px-4 bg-slate-900/40 text-slate-400">Already have an account?</span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => navigate('/signin')}
            className="w-full py-3 px-4 bg-transparent border-2 border-green-500/50 text-green-400 rounded-xl font-semibold hover:bg-green-500/10 hover:border-green-400 transition-all duration-200 flex items-center justify-center gap-2 group"
          >
            Sign in to your account
          </button>
        </div>
      </div>
    </div>
  );
};

export default Signup;
