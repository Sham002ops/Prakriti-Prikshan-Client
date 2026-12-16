import {
  ArrowRight,
  BookOpen,
  Calendar,
  ClipboardList,
  ShieldAlert,
  Stethoscope,
  Users,
} from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Card, CardContent } from '../../components/ui/Card';
import { useAuth } from '../../context/AuthContext';
import { PublicLayout } from '../../layouts/PublicLayout';

export default function LandingPage() {
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const handleAssessmentClick = () => {
    navigate(isAuthenticated ? '/app/assessment' : '/login');
  };

  const handleAiClick = () => {
    navigate(isAuthenticated ? '/app/ai' : '/login');
  };

  return (
    <PublicLayout>
      {/* Hero Section */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 pt-12 pb-14 lg:pt-16 lg:pb-20">
        <div className="grid lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-6 space-y-5">
            <Badge variant="sage" dot>
              Ayurvedic Constitution &amp; Clinical Workspace
            </Badge>
            <h1 className="text-3xl sm:text-4xl lg:text-[42px] font-bold tracking-tight text-[#202927] leading-[1.18]">
              Understand your unique Ayurvedic constitution.
            </h1>
            <p className="text-base text-[#737E7A] leading-relaxed max-w-xl">
              Discover your Prakriti, explore Ayurvedic knowledge, and manage patient consultations through a structured wellness and practitioner workspace.
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Button
                variant="dark"
                size="lg"
                onClick={handleAssessmentClick}
                rightIcon={<ArrowRight className="h-4 w-4" />}
              >
                Start Assessment
              </Button>
              <Button variant="outline" size="lg" onClick={handleAiClick}>
                Explore AI Assistant
              </Button>
            </div>
            <p className="text-xs text-[#737E7A]">
              Explore immediately using <strong>Try Demo</strong> in the top bar or register an account to save conversations.
            </p>
          </div>

          {/* Premium Product Bento Preview */}
          <div className="lg:col-span-6">
            <Card className="overflow-hidden p-5 space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="h-2.5 w-2.5 rounded-full bg-[#24C78E]" />
                  <span className="text-xs font-semibold text-[#202927]">
                    Workspace Overview
                  </span>
                </div>
                <Badge variant="neutral">Platform Preview</Badge>
              </div>

              {/* Mini Dark KPI Tiles */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="rounded-2xl bg-[#203032] p-4 text-white space-y-2">
                  <div className="h-8 w-8 rounded-xl bg-[#24C78E]/15 text-[#24C78E] flex items-center justify-center">
                    <ClipboardList className="h-4 w-4" />
                  </div>
                  <p className="text-[11px] text-[#98A29E]">Prakriti Structure</p>
                  <p className="text-lg font-semibold tabular-nums">18 Parameters</p>
                </div>
                <div className="rounded-2xl bg-[#203032] p-4 text-white space-y-2">
                  <div className="h-8 w-8 rounded-xl bg-[#35C4D8]/15 text-[#35C4D8] flex items-center justify-center">
                    <Calendar className="h-4 w-4" />
                  </div>
                  <p className="text-[11px] text-[#98A29E]">Practitioner Clinic</p>
                  <p className="text-lg font-semibold tabular-nums">Full Scheduling</p>
                </div>
              </div>

              {/* Dosha & Module Pills */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                <div className="rounded-2xl border border-[#BBE9F0] bg-[#E8F8FB]/70 p-3">
                  <p className="text-[11px] font-medium text-[#177483]">Darshan</p>
                  <p className="mt-0.5 text-sm font-semibold text-[#202927]">8 Traits</p>
                </div>
                <div className="rounded-2xl border border-[#F4DF9F] bg-[#FDF6E2]/70 p-3">
                  <p className="text-[11px] font-medium text-[#8F650D]">Functional</p>
                  <p className="mt-0.5 text-sm font-semibold text-[#202927]">5 Traits</p>
                </div>
                <div className="rounded-2xl border border-[#BCECD9] bg-[#E8FAF3]/70 p-3">
                  <p className="text-[11px] font-medium text-[#157350]">Psychological</p>
                  <p className="mt-0.5 text-sm font-semibold text-[#202927]">5 Traits</p>
                </div>
              </div>

              <div className="rounded-2xl border border-[#E5E9E7] bg-[#F5F6F8] p-3.5 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-[#202927]">
                    Ayurvedic Knowledge Assistant
                  </p>
                  <p className="text-[11px] text-[#737E7A] truncate">
                    Guided educational Q&amp;A and Dinacharya concepts
                  </p>
                </div>
                <Badge variant="info" dot>
                  Interactive
                </Badge>
              </div>
            </Card>
          </div>
        </div>
      </section>

      {/* Core Capabilities */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 py-12 border-t border-[#E5E9E7]">
        <div className="mb-8">
          <h2 className="text-2xl font-semibold text-[#202927]">Core platform capabilities</h2>
          <p className="mt-1 text-sm text-[#737E7A]">
            Built for clear separation between patient wellness education and verified practitioner care.
          </p>
        </div>
        <div className="grid md:grid-cols-3 gap-5">
          <Card>
            <CardContent className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="h-10 w-10 rounded-2xl bg-[#E8FAF3] text-[#157350] flex items-center justify-center">
                  <ClipboardList className="h-5 w-5" />
                </div>
                <Badge variant="success" dot>
                  Patient Portal
                </Badge>
              </div>
              <h3 className="text-base font-semibold text-[#202927]">Prakriti Assessment</h3>
              <p className="text-sm text-[#737E7A]">
                Walk through an 18-question Darshan and Prashna questionnaire to explore Vata, Pitta, and Kapha option tallies.
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="h-10 w-10 rounded-2xl bg-[#E8F8FB] text-[#177483] flex items-center justify-center">
                  <BookOpen className="h-5 w-5" />
                </div>
                <Badge variant="info" dot>
                  Interactive AI
                </Badge>
              </div>
              <h3 className="text-base font-semibold text-[#202927]">Ayurvedic AI Assistant</h3>
              <p className="text-sm text-[#737E7A]">
                Explore Ayurvedic concepts, routines, and dietary education through persistent conversation threads.
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="h-10 w-10 rounded-2xl bg-[#F3F0FF] text-[#6143BA] flex items-center justify-center">
                  <Stethoscope className="h-5 w-5" />
                </div>
                <Badge variant="lavender" dot>
                  Doctor Portal
                </Badge>
              </div>
              <h3 className="text-base font-semibold text-[#202927]">Practitioner Workspace</h3>
              <p className="text-sm text-[#737E7A]">
                Manage clinic patients, consultations, Vikriti notes, monthly appointment calendars, and follow-up tasks in one isolated clinic.
              </p>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* How the Platform Works */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 py-12 border-t border-[#E5E9E7]">
        <h2 className="text-2xl font-semibold text-[#202927] mb-6">How the platform works</h2>
        <div className="grid md:grid-cols-3 gap-5">
          {[
            {
              step: '01',
              title: 'Choose your workspace',
              desc: 'Register as a Patient, apply as an Ayurvedic Practitioner, or explore immediately with one-click Guest Demo.',
            },
            {
              step: '02',
              title: 'Explore Prakriti & Care Workflows',
              desc: 'Complete the 18-parameter questionnaire or organize clinic patients, consultations, and appointments.',
            },
            {
              step: '03',
              title: 'Continue with guided education',
              desc: 'Use the AI Knowledge Assistant for educational Ayurvedic context and Dinacharya concepts.',
            },
          ].map((item) => (
            <Card key={item.step}>
              <CardContent className="p-6">
                <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-[#203032] text-xs font-semibold text-white">
                  {item.step}
                </span>
                <h3 className="mt-3 text-base font-semibold text-[#202927]">{item.title}</h3>
                <p className="mt-1.5 text-sm text-[#737E7A]">{item.desc}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      {/* Practitioner Workspace CTA */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 py-10">
        <div className="rounded-[24px] bg-[#203032] text-white p-6 sm:p-9 shadow-[0_10px_26px_rgba(32,48,50,0.12)] flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#24C78E]">
              <Users className="h-4 w-4" />
              For Ayurvedic Practitioners
            </div>
            <h2 className="text-xl sm:text-2xl font-semibold text-white">
              Verified practitioner onboarding &amp; clinical workspace
            </h2>
            <p className="text-sm text-[#B8C4C2]">
              Submit your registration credentials for administrator verification, or launch an instant Practitioner Demo from the Sign In page with sample clinic records.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 shrink-0">
            <Link to="/for-doctors">
              <Button variant="outline">Learn More</Button>
            </Link>
            <Link to="/doctor/register">
              <Button variant="secondary">Apply as Doctor</Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Educational Safety Notice */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 pt-4 pb-8">
        <div className="rounded-[20px] border border-[#E5E9E7] bg-white p-5 flex items-start gap-3.5 shadow-[0_2px_10px_rgba(32,48,50,0.03)]">
          <ShieldAlert className="h-5 w-5 text-[#8F650D] shrink-0 mt-0.5" aria-hidden="true" />
          <div className="text-sm text-[#737E7A]">
            <p className="font-semibold text-[#202927]">Educational &amp; Safety Notice</p>
            <p className="mt-1">
              Prakriti AI is currently an educational software platform. The 18-question assessment is an unvalidated prototype and should not be used for medical diagnosis, clinical prescribing, or emergency decision-making. Always consult a qualified healthcare professional for medical concerns.
            </p>
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}
