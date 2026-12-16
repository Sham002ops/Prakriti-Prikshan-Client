import { useCallback, useEffect, useState } from 'react';
import {
  Activity,
  ArrowLeft,
  Calendar,
  CalendarPlus,
  ClipboardCheck,
  Edit3,
  FileText,
  FolderLock,
  Link2,
  Repeat,
  Stethoscope,
  Unlink,
} from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { apiClient, extractApiErrorMessage } from '../../Config';
import { VerifiedDoctorGate } from '../../components/doctor/VerifiedDoctorGate';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../components/ui/Card';
import { InputField, TextareaField } from '../../components/ui/Input';
import { PatientAvatar } from '../../components/ui/PatientAvatar';
import { EmptyState, ErrorState, PageLoader } from '../../components/ui/States';
import { useAuth } from '../../context/AuthContext';
import { DoctorLayout } from '../../layouts/DoctorLayout';
import {
  ClinicalNoteType,
  PatientDetailResponse,
  formatDateTime,
  formatShortDate,
} from '../../types/clinical';

type ProfileTab =
  | 'overview'
  | 'prakriti'
  | 'vikriti'
  | 'consultations'
  | 'notes'
  | 'appointments'
  | 'followups'
  | 'documents'
  | 'timeline';

const TABS: Array<{ id: ProfileTab; label: string }> = [
  { id: 'overview', label: 'Overview' },
  { id: 'prakriti', label: 'Prakriti' },
  { id: 'vikriti', label: 'Vikriti Observations' },
  { id: 'consultations', label: 'Consultations' },
  { id: 'notes', label: 'Clinical Notes' },
  { id: 'appointments', label: 'Appointments' },
  { id: 'followups', label: 'Follow-ups' },
  { id: 'documents', label: 'Documents' },
  { id: 'timeline', label: 'Activity Timeline' },
];

export default function DoctorPatientDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const [data, setData] = useState<PatientDetailResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<ProfileTab>('overview');

  const [noteType, setNoteType] = useState<ClinicalNoteType>('VIKRITI');
  const [noteContent, setNoteContent] = useState('');
  const [noteSaving, setNoteSaving] = useState(false);
  const [noteFeedback, setNoteFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const [linkUsername, setLinkUsername] = useState('');
  const [linkNotes, setLinkNotes] = useState('');
  const [consentConfirmed, setConsentConfirmed] = useState(false);
  const [consentSaving, setConsentSaving] = useState(false);
  const [consentFeedback, setConsentFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(
    null
  );

  const loadDetail = useCallback(async () => {
    if (!id) return;
    setLoading(true);
    setError(null);
    try {
      const res = await apiClient.get<PatientDetailResponse>(`/api/patients/${id}`);
      setData(res.data);
    } catch (err) {
      setError(extractApiErrorMessage(err, 'Unable to load patient profile.'));
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    void loadDetail();
  }, [loadDetail]);

  const handleAddNote = async (e: React.FormEvent, forcedType?: ClinicalNoteType) => {
    e.preventDefault();
    if (!id) return;
    const content = noteContent.trim();
    if (!content) {
      setNoteFeedback({ type: 'err', text: 'Please enter practitioner observations before saving.' });
      return;
    }
    setNoteSaving(true);
    setNoteFeedback(null);
    try {
      await apiClient.post(`/api/patients/${id}/notes`, {
        noteType: forcedType || noteType,
        content,
      });
      setNoteContent('');
      setNoteFeedback({ type: 'ok', text: 'Practitioner note saved.' });
      await loadDetail();
    } catch (err) {
      setNoteFeedback({
        type: 'err',
        text: extractApiErrorMessage(err, 'Failed to record clinical note.'),
      });
    } finally {
      setNoteSaving(false);
    }
  };

  const handleGrantConsentLink = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!id) return;
    setConsentFeedback(null);
    if (!linkUsername.trim()) {
      setConsentFeedback({ type: 'err', text: 'Enter the patient account username to link.' });
      return;
    }
    if (!consentConfirmed) {
      setConsentFeedback({
        type: 'err',
        text: 'Confirm explicit patient consent before linking accounts.',
      });
      return;
    }

    setConsentSaving(true);
    try {
      const res = await apiClient.post(`/api/patients/${id}/consent-link`, {
        granted: true,
        username: linkUsername.trim(),
        consentConfirmed: true,
        notes: linkNotes.trim() || undefined,
      });
      setLinkUsername('');
      setLinkNotes('');
      setConsentConfirmed(false);
      setConsentFeedback({ type: 'ok', text: res.data?.message || 'Consent account link recorded.' });
      await loadDetail();
    } catch (err) {
      setConsentFeedback({
        type: 'err',
        text: extractApiErrorMessage(err, 'Unable to link patient account.'),
      });
    } finally {
      setConsentSaving(false);
    }
  };

  const handleRevokeConsentLink = async () => {
    if (!id) return;
    setConsentSaving(true);
    setConsentFeedback(null);
    try {
      const res = await apiClient.post(`/api/patients/${id}/consent-link`, {
        granted: false,
        consentConfirmed: true,
        notes: 'Consent link revoked by practitioner workspace',
      });
      setConsentFeedback({ type: 'ok', text: res.data?.message || 'Account link revoked.' });
      await loadDetail();
    } catch (err) {
      setConsentFeedback({
        type: 'err',
        text: extractApiErrorMessage(err, 'Failed to revoke account link.'),
      });
    } finally {
      setConsentSaving(false);
    }
  };

  const patient = data?.patient;
  const vikritiNotes = patient?.clinicalNotes.filter((n) => n.noteType === 'VIKRITI') || [];

  return (
    <DoctorLayout
      title={patient ? patient.fullName : 'Patient Profile'}
      breadcrumb={`Practitioner Workspace / Patients / ${patient ? patient.fullName : 'Detail'}`}
    >
      <VerifiedDoctorGate>
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <Link
              to="/doctor/patients"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-[#28654D] hover:underline"
            >
              <ArrowLeft className="h-4 w-4" />
              All Patients
            </Link>

            {patient && (
              <div className="flex flex-wrap gap-2">
                <Link to={`/doctor/patients/${patient.id}/edit`}>
                  <Button size="sm" variant="outline" leftIcon={<Edit3 className="h-3.5 w-3.5" />}>
                    Edit Profile
                  </Button>
                </Link>
                <Link to={`/doctor/consultations/new?patientId=${patient.id}`}>
                  <Button size="sm" variant="dark" leftIcon={<Stethoscope className="h-3.5 w-3.5" />}>
                    New Consultation
                  </Button>
                </Link>
                <Link to={`/doctor/appointments?new=1&patientId=${patient.id}`}>
                  <Button size="sm" variant="outline" leftIcon={<CalendarPlus className="h-3.5 w-3.5" />}>
                    Schedule Appointment
                  </Button>
                </Link>
              </div>
            )}
          </div>

          {loading ? (
            <PageLoader message="Loading patient workspace..." />
          ) : error || !patient ? (
            <ErrorState message={error || 'Patient not found.'} onRetry={loadDetail} />
          ) : (
            <>
              {/* Premium Patient Header */}
              <Card>
                <CardContent className="p-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-center gap-4 min-w-0">
                    <PatientAvatar name={patient.fullName} size="lg" />
                    <div className="min-w-0">
                      <div className="flex items-center gap-2.5 flex-wrap">
                        <h2 className="text-xl font-semibold text-[#202E35]">{patient.fullName}</h2>
                        <Badge variant={patient.status === 'ACTIVE' ? 'success' : 'neutral'} dot>
                          {patient.status}
                        </Badge>
                        {patient.linkedUser && (
                          <Badge variant="info" dot>
                            Linked Account: {patient.linkedUser.username}
                          </Badge>
                        )}
                      </div>
                      <p className="text-xs text-[#627580] mt-1">
                        {[
                          patient.age != null ? `${patient.age} yrs` : null,
                          patient.gender || null,
                          patient.contactNumber || null,
                          patient.email || null,
                          patient.occupation || null,
                        ]
                          .filter(Boolean)
                          .join(' · ') || 'No optional demographics recorded'}
                      </p>
                    </div>
                  </div>
                  <div className="flex gap-4 sm:text-right text-xs text-[#627580] shrink-0">
                    <div className="rounded-2xl bg-white/60 px-3.5 py-2 text-center">
                      <p className="text-[11px] text-[#627580]">Consultations</p>
                      <p className="text-base font-semibold text-[#202E35] tabular-nums">
                        {patient.consultations.length}
                      </p>
                    </div>
                    <div className="rounded-2xl bg-white/60 px-3.5 py-2 text-center">
                      <p className="text-[11px] text-[#627580]">Follow-ups</p>
                      <p className="text-base font-semibold text-[#202E35] tabular-nums">
                        {patient.followUps.length}
                      </p>
                    </div>
                    <div className="rounded-2xl bg-white/60 px-3.5 py-2 text-center">
                      <p className="text-[11px] text-[#627580]">Registered</p>
                      <p className="text-xs font-semibold text-[#202E35] mt-1">
                        {formatShortDate(patient.createdAt)}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Modern Pill Tab Navigation */}
              <div className="overflow-x-auto pb-1">
                <nav
                  aria-label="Patient profile sections"
                  className="inline-flex gap-1 rounded-full bg-white border border-[#202E35]/10 p-1 min-w-max shadow-[0_2px_8px_rgba(32,48,50,0.03)]"
                >
                  {TABS.map((tab) => {
                    const active = activeTab === tab.id;
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => {
                          setActiveTab(tab.id);
                          setNoteFeedback(null);
                          if (tab.id === 'vikriti') setNoteType('VIKRITI');
                          if (tab.id === 'notes' && noteType === 'VIKRITI') setNoteType('GENERAL');
                        }}
                        className={`px-3.5 py-1.5 rounded-full text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                          active
                            ? 'dark-charcoal-gradient text-white'
                            : 'text-[#627580] hover:text-[#202E35] hover:bg-white/60'
                        }`}
                      >
                        {tab.label}
                      </button>
                    );
                  })}
                </nav>
              </div>

              {/* Tab Panels */}
              {activeTab === 'overview' && (
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
                  <Card className="lg:col-span-2">
                    <CardHeader>
                      <CardTitle>Demographics &amp; General Notes</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                        <div>
                          <dt className="text-xs text-[#627580]">Full Name</dt>
                          <dd className="font-medium text-[#202E35]">{patient.fullName}</dd>
                        </div>
                        <div>
                          <dt className="text-xs text-[#627580]">Age / DOB</dt>
                          <dd className="font-medium text-[#202E35]">
                            {patient.age != null ? `${patient.age} years` : '—'}
                            {patient.dateOfBirth ? ` (${formatShortDate(patient.dateOfBirth)})` : ''}
                          </dd>
                        </div>
                        <div>
                          <dt className="text-xs text-[#627580]">Gender</dt>
                          <dd className="font-medium text-[#202E35]">{patient.gender || '—'}</dd>
                        </div>
                        <div>
                          <dt className="text-xs text-[#627580]">Contact Number</dt>
                          <dd className="font-medium text-[#202E35]">
                            {patient.contactNumber || '—'}
                          </dd>
                        </div>
                        <div>
                          <dt className="text-xs text-[#627580]">Email</dt>
                          <dd className="font-medium text-[#202E35]">{patient.email || '—'}</dd>
                        </div>
                        <div>
                          <dt className="text-xs text-[#627580]">Occupation</dt>
                          <dd className="font-medium text-[#202E35]">{patient.occupation || '—'}</dd>
                        </div>
                      </dl>
                      <div>
                        <p className="text-xs text-[#627580] mb-1.5">General Practitioner Notes</p>
                        <div className="rounded-2xl border border-[#202E35]/10 bg-white/60 p-4 text-sm text-[#202E35] whitespace-pre-wrap">
                          {patient.generalNotes || 'No general notes recorded yet.'}
                        </div>
                      </div>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <Link2 className="h-4 w-4 text-[#28654D]" />
                        Patient Account Linking
                      </CardTitle>
                      <CardDescription>
                        Requires explicit patient consent. Profiles are never auto-linked by email or phone.
                      </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      {consentFeedback && (
                        <div
                          className={`rounded-xl border px-3 py-2 text-xs ${
                            consentFeedback.type === 'ok'
                              ? 'border-[#BCECD9] bg-[#E8FAF3] text-[#157350]'
                              : 'border-[#F7CACA] bg-[#FDECEC] text-[#B53434]'
                          }`}
                        >
                          {consentFeedback.text}
                        </div>
                      )}

                      {patient.linkedUser ? (
                        <div className="space-y-3">
                          <div className="rounded-2xl border border-[#202E35]/10 bg-white/60 p-3.5 text-xs space-y-1">
                            <p className="font-semibold text-[#202E35]">
                              Linked to: {patient.linkedUser.username}
                            </p>
                            <p className="text-[#627580]">{patient.linkedUser.email}</p>
                          </div>
                          {!user?.isDemo && (
                            <Button
                              size="sm"
                              variant="outline"
                              fullWidth
                              loading={consentSaving}
                              leftIcon={<Unlink className="h-3.5 w-3.5" />}
                              onClick={handleRevokeConsentLink}
                            >
                              Revoke Account Link
                            </Button>
                          )}
                        </div>
                      ) : user?.isDemo ? (
                        <div className="rounded-2xl border border-[#202E35]/10 bg-white/60 p-3.5 text-xs text-[#627580]">
                          Patient account linking is disabled in Demo Mode so real user accounts remain isolated.
                        </div>
                      ) : (
                        <form onSubmit={handleGrantConsentLink} className="space-y-3">
                          <InputField
                            label="Registered Patient Username"
                            value={linkUsername}
                            onChange={(e) => setLinkUsername(e.target.value)}
                            placeholder="patient_username"
                          />
                          <InputField
                            label="Consent Note (Optional)"
                            value={linkNotes}
                            onChange={(e) => setLinkNotes(e.target.value)}
                            placeholder="In-clinic consent recorded"
                          />
                          <label className="flex items-start gap-2 text-xs text-[#627580] cursor-pointer">
                            <input
                              type="checkbox"
                              checked={consentConfirmed}
                              onChange={(e) => setConsentConfirmed(e.target.checked)}
                              className="mt-0.5 rounded border-[#202E35]/10 text-[#28654D]"
                            />
                            <span>
                              I confirm explicit patient consent was obtained to link this user account.
                            </span>
                          </label>
                          <Button type="submit" size="sm" fullWidth loading={consentSaving}>
                            Record Consent &amp; Link
                          </Button>
                        </form>
                      )}
                    </CardContent>
                  </Card>
                </div>
              )}

              {activeTab === 'prakriti' && (
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <ClipboardCheck className="h-4 w-4 text-[#28654D]" />
                      Prakriti Constitution Assessments
                    </CardTitle>
                    <CardDescription>
                      Educational constitution reference for practitioner-guided sessions.
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <EmptyState
                      icon={<ClipboardCheck className="h-5 w-5" />}
                      title="No saved Prakriti assessments yet"
                      description="Persistent clinical Prakriti assessment storage is not yet enabled on patient profiles. You can walk through the 18-question reference questionnaire live during a consultation."
                      action={
                        <Link to="/doctor/assessment">
                          <Button variant="outline">Open Reference Questionnaire</Button>
                        </Link>
                      }
                    />
                  </CardContent>
                </Card>
              )}

              {activeTab === 'vikriti' && (
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
                  <Card>
                    <CardHeader>
                      <CardTitle>Record Vikriti Observation</CardTitle>
                      <CardDescription>
                        Practitioner-entered clinical observations only.
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      <form onSubmit={(e) => handleAddNote(e, 'VIKRITI')} className="space-y-3">
                        {noteFeedback && (
                          <div
                            className={`rounded-xl border px-3 py-2 text-xs ${
                              noteFeedback.type === 'ok'
                                ? 'border-[#BCECD9] bg-[#E8FAF3] text-[#157350]'
                                : 'border-[#F7CACA] bg-[#FDECEC] text-[#B53434]'
                            }`}
                          >
                            {noteFeedback.text}
                          </div>
                        )}
                        <TextareaField
                          label="Vikriti Observation"
                          rows={5}
                          required
                          value={noteContent}
                          onChange={(e) => setNoteContent(e.target.value)}
                          placeholder="e.g. Agni status, Nadi/Mala/Mutra observations, suspected imbalance notes..."
                        />
                        <Button type="submit" fullWidth loading={noteSaving}>
                          Save Vikriti Note
                        </Button>
                      </form>
                    </CardContent>
                  </Card>

                  <Card className="lg:col-span-2">
                    <CardHeader>
                      <CardTitle>Recorded Vikriti Observations</CardTitle>
                    </CardHeader>
                    <CardContent>
                      {vikritiNotes.length > 0 ? (
                        <div className="space-y-3">
                          {vikritiNotes.map((n) => (
                            <div
                              key={n.id}
                              className="rounded-2xl border border-[#202E35]/10 bg-white/60 p-4 space-y-1.5"
                            >
                              <div className="flex items-center justify-between text-xs text-[#627580]">
                                <span className="font-medium text-[#202E35]">
                                  {n.authorDoctor?.fullName || 'Practitioner'}
                                </span>
                                <span>{formatDateTime(n.createdAt)}</span>
                              </div>
                              <p className="text-sm text-[#202E35] whitespace-pre-wrap">{n.content}</p>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <EmptyState
                          icon={<Activity className="h-5 w-5" />}
                          title="No Vikriti observations recorded"
                          description="Add practitioner-authored Vikriti findings using the form."
                        />
                      )}
                    </CardContent>
                  </Card>
                </div>
              )}

              {activeTab === 'consultations' && (
                <Card>
                  <CardHeader className="flex flex-row items-center justify-between gap-2">
                    <div>
                      <CardTitle>Consultations</CardTitle>
                      <CardDescription>Structured clinical consultations for this patient.</CardDescription>
                    </div>
                    <Link to={`/doctor/consultations/new?patientId=${patient.id}`}>
                      <Button size="sm">New Consultation</Button>
                    </Link>
                  </CardHeader>
                  <CardContent>
                    {patient.consultations.length > 0 ? (
                      <div className="divide-y divide-[#E5E9E7]">
                        {patient.consultations.map((c) => (
                          <div
                            key={c.id}
                            className="py-3.5 first:pt-0 last:pb-0 flex items-start justify-between gap-4"
                          >
                            <div className="space-y-1 min-w-0">
                              <div className="flex items-center gap-2">
                                <Link
                                  to={`/doctor/consultations/${c.id}`}
                                  className="text-sm font-medium text-[#202E35] hover:text-[#28654D]"
                                >
                                  {formatShortDate(c.consultationDate)}
                                </Link>
                                <Badge
                                  variant={c.status === 'COMPLETED' ? 'success' : 'neutral'}
                                  dot
                                >
                                  {c.status}
                                </Badge>
                              </div>
                              <p className="text-sm text-[#627580]">{c.chiefComplaints}</p>
                            </div>
                            <Link to={`/doctor/consultations/${c.id}`}>
                              <Button size="sm" variant="outline">
                                Open
                              </Button>
                            </Link>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <EmptyState
                        icon={<Stethoscope className="h-5 w-5" />}
                        title="No consultations recorded"
                        description="Start a structured consultation for this patient."
                        action={
                          <Link to={`/doctor/consultations/new?patientId=${patient.id}`}>
                            <Button size="sm">Start Consultation</Button>
                          </Link>
                        }
                      />
                    )}
                  </CardContent>
                </Card>
              )}

              {activeTab === 'notes' && (
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
                  <Card>
                    <CardHeader>
                      <CardTitle>Add Clinical Note</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <form onSubmit={(e) => handleAddNote(e)} className="space-y-3">
                        {noteFeedback && (
                          <div
                            className={`rounded-xl border px-3 py-2 text-xs ${
                              noteFeedback.type === 'ok'
                                ? 'border-[#BCECD9] bg-[#E8FAF3] text-[#157350]'
                                : 'border-[#F7CACA] bg-[#FDECEC] text-[#B53434]'
                            }`}
                          >
                            {noteFeedback.text}
                          </div>
                        )}
                        <div className="space-y-1.5">
                          <label
                            htmlFor="note-type-select"
                            className="block text-[13px] font-medium text-[#202E35]"
                          >
                            Note Category
                          </label>
                          <select
                            id="note-type-select"
                            value={noteType}
                            onChange={(e) => setNoteType(e.target.value as ClinicalNoteType)}
                            className="w-full h-[42px] rounded-[12px] border border-[#202E35]/10 bg-white px-3 text-sm text-[#202E35]"
                          >
                            <option value="GENERAL">General</option>
                            <option value="EXAMINATION">Examination</option>
                            <option value="VIKRITI">Vikriti Observation</option>
                          </select>
                        </div>
                        <TextareaField
                          label="Clinical Note"
                          rows={5}
                          required
                          value={noteContent}
                          onChange={(e) => setNoteContent(e.target.value)}
                          placeholder="Record practitioner examination findings or care notes..."
                        />
                        <Button type="submit" fullWidth loading={noteSaving}>
                          Save Clinical Note
                        </Button>
                      </form>
                    </CardContent>
                  </Card>

                  <Card className="lg:col-span-2">
                    <CardHeader>
                      <CardTitle>All Clinical Notes</CardTitle>
                    </CardHeader>
                    <CardContent>
                      {patient.clinicalNotes.length > 0 ? (
                        <div className="space-y-3">
                          {patient.clinicalNotes.map((n) => (
                            <div key={n.id} className="rounded-2xl border border-[#202E35]/10 p-4 space-y-1.5">
                              <div className="flex items-center justify-between gap-2">
                                <Badge variant={n.noteType === 'VIKRITI' ? 'info' : 'lavender'} dot>
                                  {n.noteType}
                                </Badge>
                                <span className="text-xs text-[#627580]">
                                  {n.authorDoctor?.fullName || 'Practitioner'} · {formatDateTime(n.createdAt)}
                                </span>
                              </div>
                              <p className="text-sm text-[#202E35] whitespace-pre-wrap">{n.content}</p>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <EmptyState
                          icon={<FileText className="h-5 w-5" />}
                          title="No clinical notes yet"
                          description="Document practitioner observations, examination details, or general notes."
                        />
                      )}
                    </CardContent>
                  </Card>
                </div>
              )}

              {activeTab === 'appointments' && (
                <Card>
                  <CardHeader className="flex flex-row items-center justify-between gap-2">
                    <CardTitle>Appointments</CardTitle>
                    <Link to={`/doctor/appointments?new=1&patientId=${patient.id}`}>
                      <Button size="sm">Schedule Appointment</Button>
                    </Link>
                  </CardHeader>
                  <CardContent>
                    {patient.appointments.length > 0 ? (
                      <div className="divide-y divide-[#E5E9E7]">
                        {patient.appointments.map((a) => (
                          <div
                            key={a.id}
                            className="py-3.5 first:pt-0 last:pb-0 flex items-center justify-between gap-3"
                          >
                            <div>
                              <p className="text-sm font-medium text-[#202E35]">{a.reason}</p>
                              <p className="text-xs text-[#627580]">
                                {formatDateTime(a.scheduledAt)} · {a.durationMinutes} min
                              </p>
                            </div>
                            <Badge
                              variant={
                                a.status === 'COMPLETED'
                                  ? 'success'
                                  : a.status === 'CANCELLED'
                                  ? 'error'
                                  : 'info'
                              }
                              dot
                            >
                              {a.status}
                            </Badge>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <EmptyState
                        icon={<Calendar className="h-5 w-5" />}
                        title="No appointments scheduled"
                        description="Schedule an appointment for this patient from the Appointments page."
                        action={
                          <Link to={`/doctor/appointments?new=1&patientId=${patient.id}`}>
                            <Button size="sm">Schedule Appointment</Button>
                          </Link>
                        }
                      />
                    )}
                  </CardContent>
                </Card>
              )}

              {activeTab === 'followups' && (
                <Card>
                  <CardHeader className="flex flex-row items-center justify-between gap-2">
                    <CardTitle>Follow-ups</CardTitle>
                    <Link to={`/doctor/follow-ups?new=1&patientId=${patient.id}`}>
                      <Button size="sm">Create Follow-up</Button>
                    </Link>
                  </CardHeader>
                  <CardContent>
                    {patient.followUps.length > 0 ? (
                      <div className="divide-y divide-[#E5E9E7]">
                        {patient.followUps.map((f) => (
                          <div
                            key={f.id}
                            className="py-3.5 first:pt-0 last:pb-0 flex items-center justify-between gap-3"
                          >
                            <div>
                              <p className="text-sm font-medium text-[#202E35]">{f.instructions}</p>
                              <p className="text-xs text-[#627580]">Due {formatShortDate(f.dueDate)}</p>
                            </div>
                            <Badge
                              variant={
                                f.status === 'COMPLETED'
                                  ? 'success'
                                  : f.status === 'CANCELLED'
                                  ? 'neutral'
                                  : 'warning'
                              }
                              dot
                            >
                              {f.status}
                            </Badge>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <EmptyState
                        icon={<Repeat className="h-5 w-5" />}
                        title="No follow-ups recorded"
                        description="Create a follow-up task with a due date and instructions."
                        action={
                          <Link to={`/doctor/follow-ups?new=1&patientId=${patient.id}`}>
                            <Button size="sm">Create Follow-up</Button>
                          </Link>
                        }
                      />
                    )}
                  </CardContent>
                </Card>
              )}

              {activeTab === 'documents' && (
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <FolderLock className="h-4 w-4 text-[#28654D]" />
                      Patient Documents
                    </CardTitle>
                    <CardDescription>
                      Private clinical document storage is isolated from the shared educational knowledge base.
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <EmptyState
                      icon={<FolderLock className="h-5 w-5" />}
                      title="Private Document Storage Not Configured"
                      description="Patient file uploads require a configured private cloud storage bucket on the backend server."
                    />
                  </CardContent>
                </Card>
              )}

              {activeTab === 'timeline' && (
                <Card>
                  <CardHeader>
                    <CardTitle>Activity Timeline</CardTitle>
                    <CardDescription>Chronological record of patient workspace events.</CardDescription>
                  </CardHeader>
                  <CardContent>
                    {data.timeline && data.timeline.length > 0 ? (
                      <ol className="relative space-y-4 before:absolute before:left-[6px] before:top-2 before:bottom-2 before:w-px before:bg-[#E5E9E7]">
                        {data.timeline.map((event) => (
                          <li key={event.id} className="relative pl-6">
                            <span
                              aria-hidden="true"
                              className="absolute left-0 top-1.5 h-3 w-3 rounded-full bg-[#24C78E] ring-4 ring-white"
                            />
                            <div className="flex items-center justify-between gap-2 flex-wrap">
                              <span className="text-sm font-medium text-[#202E35]">{event.title}</span>
                              <span className="text-xs text-[#627580]">
                                {formatDateTime(event.timestamp)}
                              </span>
                            </div>
                            <p className="text-xs text-[#627580] mt-0.5">{event.detail}</p>
                          </li>
                        ))}
                      </ol>
                    ) : (
                      <EmptyState
                        title="No activity recorded yet"
                        description="Workspace events appear chronologically as records are added."
                      />
                    )}
                  </CardContent>
                </Card>
              )}
            </>
          )}
        </div>
      </VerifiedDoctorGate>
    </DoctorLayout>
  );
}
