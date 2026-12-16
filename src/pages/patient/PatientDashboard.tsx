import { ArrowRight, BookOpen, ClipboardList, MessageSquare, ShieldCheck, Sparkles, User } from 'lucide-react';
import { Link } from 'react-router-dom';
import { PageHeader } from '../../components/dashboard/BentoGrid';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../components/ui/Card';
import { PatientAvatar } from '../../components/ui/PatientAvatar';
import { useAuth } from '../../context/AuthContext';
import { PatientLayout } from '../../layouts/PatientLayout';

export default function PatientDashboard() {
  const { user } = useAuth();
  const displayName = user?.fullName || user?.username || 'Patient';

  return (
    <PatientLayout title="Overview" breadcrumb="Patient Portal / Overview">
      <div className="space-y-6">
        <PageHeader
          meta="Personal Wellness Workspace"
          title={`Welcome back, ${displayName}`}
          subtitle="Explore your Ayurvedic constitution through the 18-parameter questionnaire or ask educational Ayurveda questions in the AI Assistant."
          actions={
            <>
              <Link to="/app/assessment">
                <Button variant="dark" rightIcon={<ArrowRight className="h-4 w-4" />}>
                  Start Prakriti Assessment
                </Button>
              </Link>
              <Link to="/app/ai">
                <Button variant="outline" leftIcon={<MessageSquare className="h-4 w-4" />}>
                  Open AI Assistant
                </Button>
              </Link>
            </>
          }
        />

        {/* Bento Feature Entry Row */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Dark Charcoal Primary Feature Tile */}
          <div className="lg:col-span-4 bg-[#203032] text-white rounded-[22px] p-6 shadow-[0_10px_26px_rgba(32,48,50,0.12)] flex flex-col justify-between gap-5">
            <div className="space-y-3">
              <div className="h-11 w-11 rounded-2xl bg-[#24C78E]/15 text-[#24C78E] flex items-center justify-center">
                <ClipboardList className="h-5 w-5" />
              </div>
              <div>
                <p className="text-xs font-medium text-[#98A29E]">Interactive Prototype</p>
                <h3 className="mt-1 text-lg font-semibold text-white">Prakriti Assessment</h3>
                <p className="mt-1.5 text-xs text-[#B8C4C2] leading-relaxed">
                  Answer 18 structured Darshan and Prashna questions to see raw Vata, Pitta, and Kapha option tallies.
                </p>
              </div>
            </div>
            <Link to="/app/assessment" className="block">
              <Button
                variant="secondary"
                fullWidth
                rightIcon={<ArrowRight className="h-4 w-4" />}
              >
                Launch Questionnaire
              </Button>
            </Link>
          </div>

          {/* AI Assistant Tile */}
          <Card className="lg:col-span-4 flex flex-col justify-between">
            <CardHeader>
              <div className="flex items-center justify-between gap-2">
                <div className="h-10 w-10 rounded-2xl bg-[#E8F8FB] text-[#177483] flex items-center justify-center">
                  <Sparkles className="h-5 w-5" />
                </div>
                {user?.isDemo && typeof user.demoAiLimit === 'number' && (
                  <Badge variant="info" dot>
                    {Math.max(0, user.demoAiLimit - (user.demoAiUsed ?? 0))} / {user.demoAiLimit} prompts left
                  </Badge>
                )}
              </div>
              <CardTitle className="mt-3">Ayurvedic AI Assistant</CardTitle>
              <CardDescription>Educational Q&amp;A with saved conversations</CardDescription>
            </CardHeader>
            <CardContent className="pt-0 flex flex-col justify-between flex-1 gap-4">
              <p className="text-sm text-[#737E7A]">
                Explore classical Dinacharya routines, Dosha balancing principles, and dietary education in a dedicated chat workspace.
              </p>
              <Link to="/app/ai" className="block">
                <Button variant="outline" fullWidth leftIcon={<MessageSquare className="h-4 w-4" />}>
                  Open Chat Workspace
                </Button>
              </Link>
            </CardContent>
          </Card>

          {/* Account Profile Summary */}
          <Card className="lg:col-span-4">
            <CardHeader className="flex flex-row items-center justify-between gap-2">
              <div>
                <CardTitle className="flex items-center gap-2">
                  <User className="h-4 w-4 text-[#28654D]" />
                  Account Profile
                </CardTitle>
                <CardDescription>Active session details</CardDescription>
              </div>
              {user?.isDemo && (
                <Badge variant="success" dot>
                  Profile status: Complete
                </Badge>
              )}
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center gap-3 rounded-2xl bg-[#F5F6F8] p-3">
                <PatientAvatar name={displayName} size="md" />
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-[#202927] truncate">{displayName}</p>
                  <p className="text-xs text-[#737E7A] truncate">@{user?.username || '—'}</p>
                </div>
              </div>

              <div className="space-y-2 text-xs">
                <div className="flex justify-between gap-2">
                  <span className="text-[#737E7A]">Email</span>
                  <span className="font-medium text-[#202927] truncate max-w-[190px]">
                    {user?.email || '—'}
                  </span>
                </div>
                <div className="flex justify-between gap-2 items-center">
                  <span className="text-[#737E7A]">Account type</span>
                  <Badge variant="sage">Patient</Badge>
                </div>
              </div>

              {user?.isDemo && (
                <p className="pt-2 border-t border-[#E5E9E7] text-xs text-[#737E7A]">
                  Profile status: Complete · Email and password modifications are disabled in Demo Mode.
                </p>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Educational Dosha Reference + Safety Guidance */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <Card className="lg:col-span-8">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BookOpen className="h-4 w-4 text-[#28654D]" />
                Understanding the Three Doshas
              </CardTitle>
              <CardDescription>
                Educational overview of foundational Ayurvedic constitutional tendencies.
              </CardDescription>
            </CardHeader>
            <CardContent className="grid sm:grid-cols-3 gap-4">
              <div className="rounded-2xl border border-[#BBE9F0] bg-[#E8F8FB]/60 p-4 space-y-1.5">
                <span className="inline-block h-2 w-2 rounded-full bg-[#35C4D8]" aria-hidden="true" />
                <h4 className="text-sm font-semibold text-[#202927]">Vata (Air &amp; Space)</h4>
                <p className="text-xs text-[#737E7A] leading-relaxed">
                  Associated with movement, lightness, quick mental activity, and variable digestion or sleep.
                </p>
              </div>
              <div className="rounded-2xl border border-[#F4DF9F] bg-[#FDF6E2]/60 p-4 space-y-1.5">
                <span className="inline-block h-2 w-2 rounded-full bg-[#EABF52]" aria-hidden="true" />
                <h4 className="text-sm font-semibold text-[#202927]">Pitta (Fire &amp; Water)</h4>
                <p className="text-xs text-[#737E7A] leading-relaxed">
                  Associated with metabolic transformation, sharp appetite, clarity, and warm bodily tendencies.
                </p>
              </div>
              <div className="rounded-2xl border border-[#BCECD9] bg-[#E8FAF3]/60 p-4 space-y-1.5">
                <span className="inline-block h-2 w-2 rounded-full bg-[#24C78E]" aria-hidden="true" />
                <h4 className="text-sm font-semibold text-[#202927]">Kapha (Earth &amp; Water)</h4>
                <p className="text-xs text-[#737E7A] leading-relaxed">
                  Associated with structure, steady endurance, calm temperament, and grounded physical build.
                </p>
              </div>
            </CardContent>
          </Card>

          <Card className="lg:col-span-4">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-[#28654D]" />
                Educational Scope
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-0 space-y-3 text-xs text-[#737E7A] leading-relaxed">
              <p>
                The 18-question Prakriti assessment is an unvalidated educational prototype and calculates tallies locally in your browser without creating medical records.
              </p>
              <p>
                For individualized health guidance or clinical diagnosis, consult a qualified Ayurvedic practitioner.
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </PatientLayout>
  );
}
