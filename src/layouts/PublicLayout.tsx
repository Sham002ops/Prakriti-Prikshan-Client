import React, { useState } from 'react';
import { ChevronDown, Menu, Stethoscope, User, X } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { AmbientBackground } from '../components/ui/AmbientBackground';
import { Button } from '../components/ui/Button';
import { DemoRole, getDefaultDashboardPath, useAuth } from '../context/AuthContext';

export const PublicLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [demoMenuOpen, setDemoMenuOpen] = useState(false);
  const [demoLoading, setDemoLoading] = useState<DemoRole | null>(null);
  const [demoError, setDemoError] = useState<string | null>(null);
  const { isAuthenticated, user, startDemo } = useAuth();
  const navigate = useNavigate();

  const navLinks = [
    { label: 'Home', to: '/' },
    { label: 'Prakriti Assessment', to: isAuthenticated ? '/app/assessment' : '/login' },
    { label: 'AI Assistant', to: isAuthenticated ? '/app/ai' : '/login' },
    { label: 'For Doctors', to: '/for-doctors' },
  ];

  async function handleLaunchDemo(role: DemoRole) {
    if (demoLoading) return;
    setDemoError(null);
    setDemoLoading(role);
    try {
      const demoUser = await startDemo(role);
      setDemoMenuOpen(false);
      setMobileOpen(false);
      navigate(getDefaultDashboardPath(demoUser), { replace: true });
    } catch {
      setDemoError('Unable to start demo session right now.');
    } finally {
      setDemoLoading(null);
    }
  }

  return (
    <div className="relative min-h-screen flex flex-col text-[#202E35] overflow-x-clip">
      <AmbientBackground />

      <div className="relative z-10 min-h-screen flex flex-col">
        <div className="sticky top-0 z-40 px-3 sm:px-6 pt-3 sm:pt-4">
          <header className="glass-surface max-w-6xl mx-auto px-4 sm:px-5 h-16 flex items-center justify-between gap-3">
            <Link to="/" className="flex items-center gap-2.5 shrink-0">
              <img src="/logo.png" alt="Prakriti AI logo" className="h-9 w-9 object-contain" />
              <span className="text-base font-semibold tracking-tight text-[#202E35]">
                Prakriti AI
              </span>
            </Link>

            <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-6">
              {navLinks.map((link) => (
                <Link
                  key={link.label}
                  to={link.to}
                  className="text-[13px] font-medium text-[#627580] hover:text-[#202E35] transition-colors"
                >
                  {link.label}
                </Link>
              ))}
            </nav>

            <div className="hidden md:flex items-center gap-2">
              {isAuthenticated ? (
                <Button variant="dark" size="sm" onClick={() => navigate(getDefaultDashboardPath(user))}>
                  Open Workspace
                </Button>
              ) : (
                <>
                  <div className="relative">
                    <Button
                      variant="secondary"
                      size="sm"
                      aria-expanded={demoMenuOpen}
                      aria-haspopup="menu"
                      rightIcon={<ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />}
                      loading={demoLoading !== null}
                      onClick={() => setDemoMenuOpen((o) => !o)}
                    >
                      {demoLoading ? 'Opening demo...' : 'Try Demo'}
                    </Button>

                    {demoMenuOpen && (
                      <div
                        role="menu"
                        className="glass-surface-strong absolute right-0 mt-2 w-60 rounded-2xl py-1.5 z-50"
                      >
                        <button
                          type="button"
                          role="menuitem"
                          disabled={demoLoading !== null}
                          onClick={() => void handleLaunchDemo('patient')}
                          className="w-full px-3.5 py-2.5 text-left hover:bg-[#E6EFE8]/60 flex items-start gap-2.5 transition-colors disabled:opacity-60 cursor-pointer"
                        >
                          <User className="h-4 w-4 text-[#24C78E] shrink-0 mt-0.5" />
                          <span>
                            <span className="block text-sm font-medium text-[#202E35]">
                              Explore as Patient
                            </span>
                            <span className="block text-xs text-[#627580]">
                              No registration required
                            </span>
                          </span>
                        </button>
                        <button
                          type="button"
                          role="menuitem"
                          disabled={demoLoading !== null}
                          onClick={() => void handleLaunchDemo('doctor')}
                          className="w-full px-3.5 py-2.5 text-left hover:bg-[#E6EFE8]/60 flex items-start gap-2.5 transition-colors disabled:opacity-60 cursor-pointer"
                        >
                          <Stethoscope className="h-4 w-4 text-[#35C4D8] shrink-0 mt-0.5" />
                          <span>
                            <span className="block text-sm font-medium text-[#202E35]">
                              Explore as Doctor
                            </span>
                            <span className="block text-xs text-[#627580]">
                              Fictional clinical workspace
                            </span>
                          </span>
                        </button>
                      </div>
                    )}
                  </div>

                  <Button variant="ghost" size="sm" onClick={() => navigate('/login')}>
                    Sign In
                  </Button>
                  <Button variant="dark" size="sm" onClick={() => navigate('/signup')}>
                    Get Started
                  </Button>
                </>
              )}
            </div>

            <button
              type="button"
              aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
              onClick={() => setMobileOpen((o) => !o)}
              className="md:hidden p-2 rounded-xl border border-white/75 bg-white/65 text-[#202E35] hover:bg-white cursor-pointer"
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </header>

          {demoError && (
            <div className="max-w-6xl mx-auto mt-2 rounded-xl border border-[#F7CACA] bg-[#FDECEC] px-4 py-2 text-center text-xs text-[#B53434]">
              {demoError}
            </div>
          )}

          {mobileOpen && (
            <div className="md:hidden glass-surface-strong max-w-6xl mx-auto mt-2 rounded-2xl px-4 py-4 space-y-3">
              <div className="flex flex-col space-y-2">
                {navLinks.map((link) => (
                  <Link
                    key={link.label}
                    to={link.to}
                    onClick={() => setMobileOpen(false)}
                    className="py-1.5 text-sm font-medium text-[#202E35]"
                  >
                    {link.label}
                  </Link>
                ))}
              </div>
              <div className="pt-2 border-t border-[#202E35]/10 flex flex-col gap-2">
                {isAuthenticated ? (
                  <Button
                    variant="dark"
                    fullWidth
                    size="sm"
                    onClick={() => {
                      setMobileOpen(false);
                      navigate(getDefaultDashboardPath(user));
                    }}
                  >
                    Open Workspace
                  </Button>
                ) : (
                  <>
                    <Button
                      variant="secondary"
                      fullWidth
                      size="sm"
                      loading={demoLoading === 'patient'}
                      disabled={demoLoading !== null}
                      leftIcon={<User className="h-4 w-4" />}
                      onClick={() => void handleLaunchDemo('patient')}
                    >
                      {demoLoading === 'patient' ? 'Opening demo...' : 'Explore as Patient'}
                    </Button>
                    <Button
                      variant="outline"
                      fullWidth
                      size="sm"
                      loading={demoLoading === 'doctor'}
                      disabled={demoLoading !== null}
                      leftIcon={<Stethoscope className="h-4 w-4 text-[#28654D]" />}
                      onClick={() => void handleLaunchDemo('doctor')}
                    >
                      {demoLoading === 'doctor' ? 'Opening demo...' : 'Explore as Doctor'}
                    </Button>
                    <Button
                      variant="outline"
                      fullWidth
                      size="sm"
                      onClick={() => {
                        setMobileOpen(false);
                        navigate('/login');
                      }}
                    >
                      Sign In
                    </Button>
                    <Button
                      variant="dark"
                      fullWidth
                      size="sm"
                      onClick={() => {
                        setMobileOpen(false);
                        navigate('/signup');
                      }}
                    >
                      Get Started
                    </Button>
                  </>
                )}
              </div>
            </div>
          )}
        </div>

        <main className="flex-1 min-w-0">{children}</main>

        <div className="px-3 sm:px-6 pb-4 mt-12">
          <footer className="glass-surface max-w-6xl mx-auto px-5 py-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-center gap-2.5 shrink-0">
              <img src="/logo.png" alt="Prakriti AI logo" className="h-7 w-7 object-contain" />
              <span className="text-sm font-semibold text-[#202E35]">Prakriti AI</span>
            </div>
            <p className="text-xs text-[#627580] max-w-xl">
              Educational Ayurveda &amp; wellness platform. Assessment tools and AI guidance are for informational purposes only and do not constitute medical diagnosis or treatment.
            </p>
            <div className="flex items-center gap-4 text-xs text-[#627580] shrink-0">
              <Link to="/for-doctors" className="hover:text-[#202E35]">
                For Doctors
              </Link>
              <Link to="/login" className="hover:text-[#202E35]">
                Sign In
              </Link>
            </div>
          </footer>
        </div>
      </div>
    </div>
  );
};
