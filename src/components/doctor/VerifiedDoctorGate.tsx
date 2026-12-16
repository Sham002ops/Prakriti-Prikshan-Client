import React from 'react';
import { ShieldAlert } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Button } from '../ui/Button';
import { Card, CardContent } from '../ui/Card';

export const VerifiedDoctorGate: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user } = useAuth();

  if (user?.doctorVerificationStatus !== 'VERIFIED') {
    return (
      <Card>
        <CardContent className="p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex items-start gap-3">
            <ShieldAlert className="h-5 w-5 text-[#9A5B13] shrink-0 mt-0.5" aria-hidden="true" />
            <div>
              <h2 className="text-sm font-semibold text-[#20332B]">
                Verified Practitioner Access Required
              </h2>
              <p className="text-sm text-[#64756B] mt-1">
                Clinical patient records, consultations, appointments, and follow-ups unlock once an administrator verifies your practitioner profile.
              </p>
            </div>
          </div>
          <Link to="/doctor/dashboard" className="shrink-0">
            <Button variant="outline" size="sm">
              Return to Overview
            </Button>
          </Link>
        </CardContent>
      </Card>
    );
  }

  return <>{children}</>;
};
