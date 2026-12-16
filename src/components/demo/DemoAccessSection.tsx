import React, { useState } from 'react';
import { Stethoscope, User } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { extractApiErrorMessage } from '../../Config';
import { DemoRole, getDefaultDashboardPath, useAuth } from '../../context/AuthContext';
import { Button } from '../ui/Button';

interface DemoAccessSectionProps {
  disabled?: boolean;
  layout?: 'stack' | 'row';
  onError?: (message: string) => void;
  onBusyChange?: (busy: boolean) => void;
}

/**
 * Shared one-click guest demo buttons ("Try Patient Demo" / "Try Doctor Demo")
 * displayed across authentication and registration pages.
 */
export const DemoAccessSection: React.FC<DemoAccessSectionProps> = ({
  disabled = false,
  layout = 'stack',
  onError,
  onBusyChange,
}) => {
  const [demoLoadingRole, setDemoLoadingRole] = useState<DemoRole | null>(null);
  const { startDemo } = useAuth();
  const navigate = useNavigate();

  const anyBusy = disabled || demoLoadingRole !== null;

  async function handleDemoAccess(role: DemoRole) {
    if (anyBusy) return;
    onError?.('');
    setDemoLoadingRole(role);
    onBusyChange?.(true);
    try {
      const demoUser = await startDemo(role);
      navigate(getDefaultDashboardPath(demoUser), { replace: true });
    } catch (error) {
      onError?.(extractApiErrorMessage(error, 'Could not start demo session. Please try again.'));
    } finally {
      setDemoLoadingRole(null);
      onBusyChange?.(false);
    }
  }

  return (
    <div>
      <div className="relative my-6">
        <div className="absolute inset-0 flex items-center" aria-hidden="true">
          <div className="w-full border-t border-[#202E35]/10" />
        </div>
        <div className="relative flex justify-center text-xs">
          <span className="rounded-full bg-white/85 px-3 py-0.5 text-[#627580]">or explore</span>
        </div>
      </div>

      <div className={layout === 'row' ? 'grid sm:grid-cols-2 gap-3' : 'space-y-3'}>
        <div>
          <Button
            type="button"
            variant="secondary"
            fullWidth
            loading={demoLoadingRole === 'patient'}
            disabled={anyBusy}
            leftIcon={<User className="h-4 w-4 text-[#28654D]" aria-hidden="true" />}
            onClick={() => void handleDemoAccess('patient')}
          >
            {demoLoadingRole === 'patient' ? 'Opening demo...' : 'Try Patient Demo'}
          </Button>
          <p className="mt-1 text-center text-xs text-[#627580]">No registration required.</p>
        </div>

        <div>
          <Button
            type="button"
            variant="outline"
            fullWidth
            loading={demoLoadingRole === 'doctor'}
            disabled={anyBusy}
            leftIcon={<Stethoscope className="h-4 w-4 text-[#35C4D8]" aria-hidden="true" />}
            onClick={() => void handleDemoAccess('doctor')}
          >
            {demoLoadingRole === 'doctor' ? 'Opening demo...' : 'Try Doctor Demo'}
          </Button>
          <p className="mt-1 text-center text-xs text-[#627580]">
            Explore the clinical workspace without registering.
          </p>
        </div>
      </div>
    </div>
  );
};
