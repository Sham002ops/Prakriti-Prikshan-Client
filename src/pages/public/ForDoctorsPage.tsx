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
          <Badge variant="sage">Practitioner Program</Badge>
          <h1 className="text-3xl font-bold text-[#20332B]">
            A structured workspace for Ayurvedic practitioners
          </h1>
          <p className="text-base text-[#64756B]">
            Apply with your professional qualification and medical council registration details. Administrator verification protects clinical boundaries before clinic modules are enabled.
          </p>
          <div className="flex flex-wrap gap-3 pt-2">
            <Link to="/doctor/register">
              <Button size="lg">Register as a Doctor</Button>
            </Link>
            <Link to="/login">
              <Button variant="outline" size="lg">
                Sign In to Existing Account
              </Button>
            </Link>
          </div>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          <Card>
            <CardContent className="space-y-2.5">
              <ShieldCheck className="h-5 w-5 text-[#28654D]" />
              <h2 className="text-base font-semibold text-[#20332B]">Credential Verification</h2>
              <p className="text-sm text-[#64756B]">
                All practitioner registrations start in Pending status and require manual administrator review before clinical access is granted.
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="space-y-2.5">
              <CheckCircle2 className="h-5 w-5 text-[#28654D]" />
              <h2 className="text-base font-semibold text-[#20332B]">Isolated Clinic Provisioning</h2>
              <p className="text-sm text-[#64756B]">
                Upon approval, your dedicated single-practitioner clinic workspace is initialized cleanly with strict ownership controls.
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="space-y-2.5">
              <Stethoscope className="h-5 w-5 text-[#28654D]" />
              <h2 className="text-base font-semibold text-[#20332B]">Upcoming Clinical Modules</h2>
              <p className="text-sm text-[#64756B]">
                Patient records, consultations, appointments, Vikriti observations, and doctor-assisted Prakriti assessments roll out in upcoming milestones.
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </PublicLayout>
  );
}
