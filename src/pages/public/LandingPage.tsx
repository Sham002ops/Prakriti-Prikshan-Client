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
      <section className="max-w-6xl mx-auto px-4 sm:px-6 pt-10 pb-12 lg:pt-14 lg:pb-16">
        <div className="grid lg:grid-cols-12 gap-8 lg:gap-10 items-center">
          <div className="lg:col-span-6 space-y-5 min-w-0">
            <Badge variant="sage" dot>
              Ayurvedic Constitution &amp; Clinical Workspace
            </Badge>
            <h1 className="text-3xl sm:text-4xl lg:text-[42px] font-semibold tracking-tight text-[#202E35] leading-[1.16]">
              Understand your unique Ayurvedic constitution.
            </h1>
            <p className="text-base text-[#627580] leading-relaxed max-w-xl">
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
            <p className="text-xs text-[#627580]">
              Explore immediately using <strong className="text-[#202E35]">Try Demo</strong> in the top bar or register an account to save conversations.
            </p>
          </div>

          {/* Premium Product Bento Preview */}
          <div className="lg:col-span-6 min-w-0">
            <Card className="overflow-hidden p-5 space-y-4 w-full max-w-full">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <span className="h-2.5 w-2.5 rounded-full bg-[#24C78E] shrink-0" />
                  <span className="text-xs font-semibold text-[#202E35] truncate">
                    Workspace Overview
                  </span>
                </div>
                <Badge variant="neutral">Platform Preview</Badge>
              </div>

              {/* Mini Dark Gradient KPI Tiles */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="dark-charcoal-gradient rounded-2xl p-4 text-white space-y-2 border border-white/10">
                  <div className="h-8 w-8 rounded-xl bg-[#24C78E]/18 text-[#9ADBB9] flex items-center justify-center">
                    <ClipboardList className="h-4 w-4" />
                  </div>
                  <p className="text-[11px] text-white/70">Prakriti Structure</p>
                  <p className="text-lg font-semibold tabular-nums">18 Parameters</p>
                </div>
                <div className="dark-charcoal-gradient rounded-2xl p-4 text-white space-y-2 border border-white/10">
                  <div className="h-8 w-8 rounded-xl bg-[#35C4D8]/18 text-[#8FE5F2] flex items-center justify-center">
                    <Calendar className="h-4 w-4" />
                  </div>
                  <p className="text-[11px] text-white/70">Practitioner Clinic</p>
                  <p className="text-lg font-semibold tabular-nums">Full Scheduling</p>
                </div>
              </div>

              {/* Dosha & Module Pills */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                <div className="rounded-2xl border border-[#35C4D8]/30 bg-white/70 p-3">
                  <p className="text-[11px] font-medium text-[#177483]">Darshan</p>
                  <p className="mt-0.5 text-sm font-semibold text-[#202E35]">8 Traits</p>
                </div>
                <div className="rounded-2xl border border-[#EABF52]/35 bg-white/70 p-3">
                  <p className="text-[11px] font-medium text-[#8F650D]">Functional</p>
                  <p className="mt-0.5 text-sm font-semibold text-[#202E35]">5 Traits</p>
                </div>
                <div className="rounded-2xl border border-[#24C78E]/30 bg-white/70 p-3">
                  <p className="text-[11px] font-medium text-[#157350]">Psychological</p>
                  <p className="mt-0.5 text-sm font-semibold text-[#202E35]">5 Traits</p>
                </div>
              </div>

              <div className="rounded-2xl border border-white/75 bg-white/65 p-3.5 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-[#202E35] truncate">
                    Ayurvedic Knowledge Assistant
                  </p>
                  <p className="text-[11px] text-[#627580] truncate">
                    Guided educational Q&amp;A and Dinacharya concepts
                  </p>
                </div>
                <Badge variant="info" dot className="shrink-0">
                  Interactive
                </Badge>
              </div>
            </Card>
          </div>
        </div>
      </section>

      {/* Core Capabilities */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 py-10 border-t border-[#202E35]/10">
        <div className="mb-7">
          <h2 className="text-2xl font-semibold text-[#202E35]">Core platform capabilities</h2>
          <p className="mt-1 text-sm text-[#627580]">
            Built for clear separation between patient wellness education and verified practitioner care.
          </p>
        </div>
        <div className="grid md:grid-cols-3 gap-5">
          <Card>
            <CardContent className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="h-10 w-10 rounded-2xl bg-[#E3F7EE] text-[#157350] flex items-center justify-center">
                  <ClipboardList className="h-5 w-5" />
                </div>
                <Badge variant="success" dot>
                  Patient Portal
                </Badge>
              </div>
              <h3 className="text-base font-semibold text-[#202E35]">Prakriti Assessment</h3>
              <p className="text-sm text-[#627580]">
                Walk through an 18-question Darshan and Prashna questionnaire to explore Vata, Pitta, and Kapha option tallies.
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="h-10 w-10 rounded-2xl bg-[#E3F6F9] text-[#177483] flex items-center justify-center">
                  <BookOpen className="h-5 w-5" />
                </div>
                <Badge variant="info" dot>
                  Interactive AI
                </Badge>
              </div>
              <h3 className="text-base font-semibold text-[#202E35]">Ayurvedic AI Assistant</h3>
              <p className="text-sm text-[#627580]">
                Explore Ayurvedic concepts, routines, and dietary education through persistent conversation threads.
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="h-10 w-10 rounded-2xl bg-[#F1EDFF] text-[#6143BA] flex items-center justify-center">
                  <Stethoscope className="h-5 w-5" />
                </div>
                <Badge variant="lavender" dot>
                  Doctor Portal
                </Badge>
              </div>
              <h3 className="text-base font-semibold text-[#202E35]">Practitioner Workspace</h3>
              <p className="text-sm text-[#627580]">
                Manage clinic patients, consultations, Vikriti notes, monthly appointment calendars, and follow-up tasks in one isolated clinic.
              </p>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* How the Platform Works */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 py-10 border-t border-[#202E35]/10">
        <h2 className="text-2xl font-semibold text-[#202E35] mb-6">How the platform works</h2>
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
                <span className="dark-charcoal-gradient inline-flex h-7 w-7 items-center justify-center rounded-full text-xs font-semibold text-white">
                  {item.step}
                </span>
                <h3 className="mt-3 text-base font-semibold text-[#202E35]">{item.title}</h3>
                <p className="mt-1.5 text-sm text-[#627580]">{item.desc}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      {/* Practitioner Workspace CTA */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
        <div className="dark-charcoal-gradient rounded-[24px] text-white p-6 sm:p-9 shadow-[0_14px_34px_rgba(24,49,46,0.2)] border border-white/15 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl min-w-0">
            <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#9ADBB9]">
              <Users className="h-4 w-4" />
              For Ayurvedic Practitioners
            </div>
            <h2 className="text-xl sm:text-2xl font-semibold text-white">
              Verified practitioner onboarding &amp; clinical workspace
            </h2>
            <p className="text-sm text-white/75">
              Submit your registration credentials for administrator verification, or launch an instant Practitioner Demo from the Sign In page with sample clinic records.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 shrink-0">
            <Link to="/for-doctors">
              <Button variant="outline" className="!border-white/25 !bg-white/10 !text-white hover:!bg-white/20">
                Learn More
              </Button>
            </Link>
            <Link to="/doctor/register">
              <Button variant="secondary" className="!bg-white !text-[#18312E] hover:!bg-[#E6EFE8]">
                Apply as Doctor
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Educational Safety Notice */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 pt-3 pb-4">
        <div className="glass-surface p-5 flex items-start gap-3.5">
          <ShieldAlert className="h-5 w-5 text-[#8F650D] shrink-0 mt-0.5" aria-hidden="true" />
          <div className="text-sm text-[#627580] min-w-0">
            <p className="font-semibold text-[#202E35]">Educational &amp; Safety Notice</p>
            <p className="mt-1">
              Prakriti AI is currently an educational software platform. The 18-question assessment is an unvalidated prototype and should not be used for medical diagnosis, clinical prescribing, or emergency decision-making. Always consult a qualified healthcare professional for medical concerns.
            </p>
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}
