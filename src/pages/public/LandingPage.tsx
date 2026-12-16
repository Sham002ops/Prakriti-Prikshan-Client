import { ArrowRight, BookOpen, ClipboardList, ShieldAlert, Stethoscope } from 'lucide-react';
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
            <Badge variant="sage">Ayurvedic Constitution &amp; Wellness Platform</Badge>
            <h1 className="text-3xl sm:text-4xl lg:text-[42px] font-bold tracking-tight text-[#20332B] leading-[1.2]">
              Understand your unique Ayurvedic constitution.
            </h1>
            <p className="text-base text-[#64756B] leading-relaxed max-w-xl">
              Discover your Prakriti, explore Ayurvedic knowledge and manage assessments through a connected wellness and practitioner platform.
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Button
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
            <p className="text-xs text-[#64756B]">
              Educational wellness platform. Sign in or register to access assessments and the AI assistant.
            </p>
          </div>

          {/* Restrained Product Interface Preview */}
          <div className="lg:col-span-6">
            <Card className="overflow-hidden">
              <div className="px-4 py-3 bg-[#F7F9F6] border-b border-[#DCE5DE] flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="h-2.5 w-2.5 rounded-full bg-[#DCE5DE]" />
                  <span className="text-xs font-medium text-[#64756B]">
                    Sample Workspace Preview
                  </span>
                </div>
                <Badge variant="neutral">Illustrative Example</Badge>
              </div>
              <CardContent className="space-y-4">
                <div className="flex items-start justify-between gap-4 border-b border-[#DCE5DE] pb-4">
                  <div>
                    <p className="text-xs uppercase tracking-wider text-[#64756B] font-medium">
                      Prakriti Assessment Summary
                    </p>
                    <p className="mt-1 text-base font-semibold text-[#20332B]">
                      18-Parameter Structured Questionnaire
                    </p>
                  </div>
                  <Badge variant="sage">Available</Badge>
                </div>

                <div className="grid grid-cols-3 gap-3 text-left">
                  <div className="rounded-lg border border-[#DCE5DE] bg-[#F7F9F6] p-3">
                    <p className="text-xs text-[#64756B]">Darshan</p>
                    <p className="mt-0.5 text-sm font-semibold text-[#20332B]">8 Traits</p>
                  </div>
                  <div className="rounded-lg border border-[#DCE5DE] bg-[#F7F9F6] p-3">
                    <p className="text-xs text-[#64756B]">Functional</p>
                    <p className="mt-0.5 text-sm font-semibold text-[#20332B]">5 Traits</p>
                  </div>
                  <div className="rounded-lg border border-[#DCE5DE] bg-[#F7F9F6] p-3">
                    <p className="text-xs text-[#64756B]">Psychological</p>
                    <p className="mt-0.5 text-sm font-semibold text-[#20332B]">5 Traits</p>
                  </div>
                </div>

                <div className="rounded-lg border border-[#DCE5DE] bg-[#FFFFFF] p-3.5 space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-medium text-[#20332B]">
                      Ayurvedic Knowledge Assistant
                    </span>
                    <span className="text-[11px] text-[#28654D] font-medium">Interactive</span>
                  </div>
                  <p className="text-xs text-[#64756B]">
                    Ask educational questions on Dinacharya, Dosha balance, and traditional diet concepts within a structured session.
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Three Core Platform Capabilities */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 py-12 border-t border-[#DCE5DE]">
        <div className="mb-8">
          <h2 className="text-2xl font-semibold text-[#20332B]">Core platform capabilities</h2>
          <p className="mt-1 text-sm text-[#64756B]">
            Structured modules built for clarity between patient education and verified clinical workflows.
          </p>
        </div>
        <div className="grid md:grid-cols-3 gap-6">
          <Card>
            <CardContent className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="h-9 w-9 rounded-lg bg-[#E6EFE8] text-[#28654D] flex items-center justify-center">
                  <ClipboardList className="h-5 w-5" />
                </div>
                <Badge variant="success">Available Now</Badge>
              </div>
              <h3 className="text-base font-semibold text-[#20332B]">Prakriti Assessment</h3>
              <p className="text-sm text-[#64756B]">
                Complete an 18-question Darshan and Prashna questionnaire prototype to view dominant Vata, Pitta, or Kapha score tallies.
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="h-9 w-9 rounded-lg bg-[#E6EFE8] text-[#28654D] flex items-center justify-center">
                  <BookOpen className="h-5 w-5" />
                </div>
                <Badge variant="success">Available Now</Badge>
              </div>
              <h3 className="text-base font-semibold text-[#20332B]">Ayurvedic AI Assistant</h3>
              <p className="text-sm text-[#64756B]">
                Explore Ayurvedic concepts, routines, and dietary education through persistent, authenticated conversation threads.
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="h-9 w-9 rounded-lg bg-[#E6EFE8] text-[#28654D] flex items-center justify-center">
                  <Stethoscope className="h-5 w-5" />
                </div>
                <Badge variant="sage">Onboarding Open</Badge>
              </div>
              <h3 className="text-base font-semibold text-[#20332B]">Practitioner Workspace</h3>
              <p className="text-sm text-[#64756B]">
                Dedicated portal for verified Ayurvedic doctors. Registration and credential verification are open; clinical patient modules roll out next.
              </p>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* How the Platform Works */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 py-12 border-t border-[#DCE5DE]">
        <h2 className="text-2xl font-semibold text-[#20332B] mb-6">How the platform works</h2>
        <div className="grid md:grid-cols-3 gap-6">
          {[
            {
              step: '01',
              title: 'Create your account',
              desc: 'Register as a Patient to explore Prakriti assessments or apply as a Practitioner with your clinical registration details.',
            },
            {
              step: '02',
              title: 'Complete the questionnaire',
              desc: 'Answer structured physical, functional, and psychological traits across 18 guided questions.',
            },
            {
              step: '03',
              title: 'Continue with guided education',
              desc: 'Review your prototype tally and ask clarifying Ayurveda questions in the AI Assistant.',
            },
          ].map((item) => (
            <div key={item.step} className="rounded-xl border border-[#DCE5DE] bg-white p-5">
              <span className="text-xs font-semibold text-[#28654D]">{item.step}</span>
              <h3 className="mt-2 text-base font-semibold text-[#20332B]">{item.title}</h3>
              <p className="mt-1.5 text-sm text-[#64756B]">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Practitioner Workspace Introduction */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 py-10">
        <Card className="bg-[#E6EFE8]/60 border-[#C9DDD0]">
          <CardContent className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 p-6 sm:p-8">
            <div className="space-y-2 max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#28654D]">
                For Ayurvedic Practitioners
              </p>
              <h2 className="text-xl font-semibold text-[#20332B]">
                Verified doctor onboarding and clinic workspace
              </h2>
              <p className="text-sm text-[#64756B]">
                Submit your qualification and registration credentials for manual administrator review. Verified practitioners receive an isolated clinic workspace as clinical tools expand.
              </p>
            </div>
            <div className="flex flex-wrap gap-3 shrink-0">
              <Link to="/for-doctors">
                <Button variant="outline">Learn More</Button>
              </Link>
              <Link to="/doctor/register">
                <Button>Apply as Doctor</Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      </section>

      {/* Educational Safety Information */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 pt-4 pb-8">
        <div className="rounded-xl border border-[#DCE5DE] bg-white p-5 flex items-start gap-3.5">
          <ShieldAlert className="h-5 w-5 text-[#9A5B13] shrink-0 mt-0.5" aria-hidden="true" />
          <div className="text-sm text-[#64756B]">
            <p className="font-semibold text-[#20332B]">Educational &amp; Safety Notice</p>
            <p className="mt-1">
              Prakriti AI is currently an educational software platform. The existing 18-question assessment is an unvalidated prototype and should not be used for medical diagnosis, clinical prescribing, or emergency decision-making. Always consult a qualified healthcare professional for medical concerns.
            </p>
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}
