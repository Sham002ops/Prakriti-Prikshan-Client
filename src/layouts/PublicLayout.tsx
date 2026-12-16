import React, { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { Button } from '../components/ui/Button';
import { getDefaultDashboardPath, useAuth } from '../context/AuthContext';

export const PublicLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { isAuthenticated, user } = useAuth();
  const navigate = useNavigate();

  const navLinks = [
    { label: 'Home', to: '/' },
    { label: 'Prakriti Assessment', to: isAuthenticated ? '/app/assessment' : '/login' },
    { label: 'AI Assistant', to: isAuthenticated ? '/app/ai' : '/login' },
    { label: 'For Doctors', to: '/for-doctors' },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-[#F7F9F6] text-[#20332B]">
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-sm border-b border-[#DCE5DE]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <Link to="/" className="flex items-center gap-2.5 shrink-0">
            <img src="/logo.png" alt="Prakriti AI logo" className="h-9 w-9 object-contain" />
            <span className="text-lg font-semibold tracking-tight text-[#20332B]">Prakriti AI</span>
          </Link>

          <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-6">
            {navLinks.map((link) => (
              <Link
                key={link.label}
                to={link.to}
                className="text-sm font-medium text-[#64756B] hover:text-[#20332B] transition-colors"
              >
                {link.label}
              </Link>
            ))}
          </nav>

          <div className="hidden md:flex items-center gap-3">
            {isAuthenticated ? (
              <Button size="sm" onClick={() => navigate(getDefaultDashboardPath(user))}>
                Open Workspace
              </Button>
            ) : (
              <>
                <Button variant="ghost" size="sm" onClick={() => navigate('/login')}>
                  Sign In
                </Button>
                <Button size="sm" onClick={() => navigate('/signup')}>
                  Get Started
                </Button>
              </>
            )}
          </div>

          <button
            type="button"
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
            onClick={() => setMobileOpen((o) => !o)}
            className="md:hidden p-2 rounded-lg border border-[#DCE5DE] text-[#20332B] hover:bg-[#F7F9F6]"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

        {mobileOpen && (
          <div className="md:hidden border-t border-[#DCE5DE] bg-white px-4 py-4 space-y-3">
            <div className="flex flex-col space-y-2">
              {navLinks.map((link) => (
                <Link
                  key={link.label}
                  to={link.to}
                  onClick={() => setMobileOpen(false)}
                  className="py-1.5 text-sm font-medium text-[#20332B]"
                >
                  {link.label}
                </Link>
              ))}
            </div>
            <div className="pt-2 border-t border-[#DCE5DE] flex flex-col gap-2">
              {isAuthenticated ? (
                <Button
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
      </header>

      <main className="flex-1">{children}</main>

      <footer className="bg-white border-t border-[#DCE5DE] mt-16">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <img src="/logo.png" alt="Prakriti AI logo" className="h-7 w-7 object-contain" />
            <span className="text-sm font-semibold text-[#20332B]">Prakriti AI</span>
          </div>
          <p className="text-xs text-[#64756B] max-w-xl">
            Educational Ayurveda &amp; wellness platform. Prototype assessment and AI guidance are for informational purposes only and do not constitute medical diagnosis or treatment.
          </p>
          <div className="flex items-center gap-4 text-xs text-[#64756B]">
            <Link to="/for-doctors" className="hover:text-[#20332B]">
              For Doctors
            </Link>
            <Link to="/login" className="hover:text-[#20332B]">
              Sign In
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
};
