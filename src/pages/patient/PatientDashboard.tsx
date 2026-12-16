import { ArrowRight, ClipboardList, FileText, History, MessageSquare, User } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../components/ui/Card';
import { EmptyState } from '../../components/ui/States';
import { useAuth } from '../../context/AuthContext';
import { PatientLayout } from '../../layouts/PatientLayout';

export default function PatientDashboard() {
  const { user } = useAuth();

  return (
    <PatientLayout title="Patient Overview" breadcrumb="Patient Portal / Overview">
      <div className="space-y-6">
        {/* Welcome Banner */}
        <Card className="bg-white">
          <CardContent className="p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="space-y-1.5">
              <div className="flex items-center gap-2">
                <Badge variant="sage">Patient Account</Badge>
                {user?.isDemo && <Badge variant="success">Profile status: Complete</Badge>}
              </div>
              <h2 className="text-xl font-semibold text-[#20332B]">
                Welcome back, {user?.fullName || user?.username || 'Patient'}
              </h2>
              <p className="text-sm text-[#64756B] max-w-2xl">
                Complete the 18-question Prakriti assessment prototype or ask educational Ayurveda questions in the AI Assistant.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link to="/app/assessment">
                <Button rightIcon={<ArrowRight className="h-4 w-4" />}>
                  Start Prakriti Assessment
                </Button>
              </Link>
              <Link to="/app/ai">
                <Button variant="outline" leftIcon={<MessageSquare className="h-4 w-4" />}>
                  Open AI Assistant
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>

        {/* Primary Actions + Profile */}
        <div className="grid lg:grid-cols-3 gap-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <ClipboardList className="h-4 w-4 text-[#28654D]" />
                Prakriti Assessment
              </CardTitle>
              <CardDescription>18-question Darshan &amp; Prashna prototype</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-sm text-[#64756B]">
                Estimate your dominant Vata, Pitta, or Kapha tally through our structured questionnaire.
              </p>
              <Link to="/app/assessment" className="block">
                <Button variant="secondary" fullWidth>
                  Launch Questionnaire
                </Button>
              </Link>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <MessageSquare className="h-4 w-4 text-[#28654D]" />
                AI Assistant
              </CardTitle>
              <CardDescription>Educational Ayurvedic Q&amp;A</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-sm text-[#64756B]">
                Ask questions about Dosha concepts, routines, and diet with persisted chat threads.
              </p>
              <Link to="/app/ai" className="block">
                <Button variant="secondary" fullWidth>
                  Open Chat Workspace
                </Button>
              </Link>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <User className="h-4 w-4 text-[#28654D]" />
                Account Details
              </CardTitle>
              <CardDescription>Verified session information</CardDescription>
            </CardHeader>
            <CardContent className="space-y-2.5 text-sm">
              <div className="flex justify-between gap-2">
                <span className="text-[#64756B]">Name</span>
                <span className="font-medium text-[#20332B]">{user?.fullName || user?.username || '—'}</span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-[#64756B]">Username</span>
                <span className="font-medium text-[#20332B]">{user?.username || '—'}</span>
              </div>
              <div className="flex justify-between gap-2 min-w-0">
                <span className="text-[#64756B] shrink-0">Email</span>
                <span className="font-medium text-[#20332B] truncate min-w-0">
                  {user?.email || '—'}
                </span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-[#64756B]">Account type</span>
                <Badge variant="neutral">Patient</Badge>
              </div>
              {user?.isDemo && (
                <p className="pt-2 border-t border-[#DCE5DE] text-xs text-[#64756B]">
                  Profile status: Complete · Email and password modifications are disabled in Demo Mode.
                </p>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Honest Empty States for Upcoming M7.3 Features */}
        <div className="grid lg:grid-cols-2 gap-6">
          <EmptyState
            icon={<History className="h-5 w-5" />}
            title="No saved assessment history yet"
            description="Persistent assessment history, save/resume, and multi-Dosha scoring will be enabled in Milestone 7.3."
          />
          <EmptyState
            icon={<FileText className="h-5 w-5" />}
            title="No downloadable reports yet"
            description="Formatted PDF Prakriti reports generated from saved assessments will be available in Milestone 7.3."
          />
        </div>
      </div>
    </PatientLayout>
  );
}
