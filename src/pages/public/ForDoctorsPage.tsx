import { CheckCircle2, ShieldCheck, Stethoscope } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Card, CardContent } from '../../components/ui/Card';
import { PublicLayout } from '../../layouts/PublicLayout';

export default function ForDoctorsPage() {
  return (
    <PublicLayout>
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-12 space-y-10">
        <div className="space-y-4 max-w-2xl">
          <Badge variant="lavender" dot>
            Practitioner Program
          </Badge>
          <h1 className="text-3xl font-bold text-[#202927]">
            A structured workspace for Ayurvedic practitioners
          </h1>
          <p className="text-base text-[#737E7A]">
            Apply with your professional qualification and medical council registration details. Administrator verification protects clinical boundaries before clinic workflows are enabled.
          </p>
          <div className="flex flex-wrap gap-3 pt-2">
            <Link to="/doctor/register">
              <Button variant="dark" size="lg">
                Register as a Doctor
              </Button>
            </Link>
            <Link to="/login">
              <Button variant="outline" size="lg">
                Sign In or Try Doctor Demo
              </Button>
            </Link>
          </div>
        </div>

        <div className="grid md:grid-cols-3 gap-5">
          <Card>
            <CardContent className="space-y-3">
              <div className="h-10 w-10 rounded-2xl bg-[#E8FAF3] text-[#157350] flex items-center justify-center">
                <ShieldCheck className="h-5 w-5" />
              </div>
              <h2 className="text-base font-semibold text-[#202927]">Credential Verification</h2>
              <p className="text-sm text-[#737E7A]">
                All practitioner registrations start in Pending status and require manual administrator review before clinical access is granted.
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="space-y-3">
              <div className="h-10 w-10 rounded-2xl bg-[#E8F8FB] text-[#177483] flex items-center justify-center">
                <CheckCircle2 className="h-5 w-5" />
              </div>
              <h2 className="text-base font-semibold text-[#202927]">Isolated Clinic Provisioning</h2>
              <p className="text-sm text-[#737E7A]">
                Upon approval, your dedicated single-practitioner clinic workspace is initialized cleanly with strict ownership controls.
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="space-y-3">
              <div className="h-10 w-10 rounded-2xl bg-[#F3F0FF] text-[#6143BA] flex items-center justify-center">
                <Stethoscope className="h-5 w-5" />
              </div>
              <h2 className="text-base font-semibold text-[#202927]">Clinical Workspace Tools</h2>
              <p className="text-sm text-[#737E7A]">
                Manage patient profiles, consultations, Vikriti observations, monthly appointment calendars, and follow-up schedules.
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </PublicLayout>
  );
}
