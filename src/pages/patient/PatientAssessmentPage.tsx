import { MessageSquare } from 'lucide-react';
import { PrakritiPrototypeQuiz } from '../../components/assessment/PrakritiPrototypeQuiz';
import { PatientLayout } from '../../layouts/PatientLayout';

export default function PatientAssessmentPage() {
  return (
    <PatientLayout title="Prakriti Assessment" breadcrumb="Patient Portal / Prakriti Assessment">
      <PrakritiPrototypeQuiz
        ctaTo="/app/ai"
        ctaLabel="Discuss with AI Assistant"
        ctaIcon={<MessageSquare className="h-4 w-4" />}
      />
    </PatientLayout>
  );
}
