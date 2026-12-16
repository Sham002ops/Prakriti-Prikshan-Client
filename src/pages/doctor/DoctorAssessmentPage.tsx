import { Stethoscope } from 'lucide-react';
import { PrakritiPrototypeQuiz } from '../../components/assessment/PrakritiPrototypeQuiz';
import { VerifiedDoctorGate } from '../../components/doctor/VerifiedDoctorGate';
import { DoctorLayout } from '../../layouts/DoctorLayout';

export default function DoctorAssessmentPage() {
  return (
    <DoctorLayout
      title="Prakriti Assessment"
      breadcrumb="Practitioner Workspace / Assessments"
    >
      <VerifiedDoctorGate>
        <PrakritiPrototypeQuiz
          ctaTo="/doctor/consultations/new"
          ctaLabel="Start Consultation"
          ctaIcon={<Stethoscope className="h-4 w-4" />}
          disclaimerNote="Educational 18-question Darshan and Prashna reference prototype. Tallies reflect raw option selections and are not saved as validated clinical diagnoses."
        />
      </VerifiedDoctorGate>
    </DoctorLayout>
  );
}
