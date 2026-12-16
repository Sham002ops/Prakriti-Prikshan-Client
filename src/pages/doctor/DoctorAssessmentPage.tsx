import { Stethoscope } from 'lucide-react';
import { PrakritiPrototypeQuiz } from '../../components/assessment/PrakritiPrototypeQuiz';
import { VerifiedDoctorGate } from '../../components/doctor/VerifiedDoctorGate';
import { DoctorLayout } from '../../layouts/DoctorLayout';

export default function DoctorAssessmentPage() {
  return (
    <DoctorLayout
      title="Prakriti Assessment (Prototype)"
      breadcrumb="Practitioner Workspace / Assessments"
    >
      <VerifiedDoctorGate>
        <PrakritiPrototypeQuiz
          ctaTo="/doctor/consultations/new"
          ctaLabel="Start Consultation"
          ctaIcon={<Stethoscope className="h-4 w-4" />}
          disclaimerNote="18-question legacy prototype preserved for practitioner reference. Results are not clinically validated and are not saved to patient profiles (versioned persistent assessments arrive in Milestone 7.3)."
        />
      </VerifiedDoctorGate>
    </DoctorLayout>
  );
}
