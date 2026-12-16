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

  // Clinical / Vikriti note composer
  const [noteType, setNoteType] = useState<ClinicalNoteType>('VIKRITI');
  const [noteContent, setNoteContent] = useState('');
  const [noteSaving, setNoteSaving] = useState(false);
  const [noteFeedback, setNoteFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  // Explicit consent linking state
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
    loadDetail();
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
              className="inline-flex items-center gap-1.5 text-sm text-[#28654D] hover:underline"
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
                  <Button size="sm" leftIcon={<Stethoscope className="h-3.5 w-3.5" />}>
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
              {/* Header summary */}
              <Card>
                <CardContent className="p-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <div className="flex items-center gap-2.5 flex-wrap">
                      <h2 className="text-lg font-semibold text-[#20332B]">{patient.fullName}</h2>
                      <Badge variant={patient.status === 'ACTIVE' ? 'success' : 'neutral'}>
                        {patient.status}
                      </Badge>
                      {patient.linkedUser && (
                        <Badge variant="info">Linked Account: {patient.linkedUser.username}</Badge>
                      )}
                    </div>
                    <p className="text-xs text-[#64756B] mt-1">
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
                  <div className="text-xs text-[#64756B] sm:text-right">
                    <div>Registered: {formatShortDate(patient.createdAt)}</div>
                    <div>
                      Consultations: {patient.consultations.length} · Follow-ups:{' '}
                      {patient.followUps.length}
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Tab Navigation */}
              <div className="border-b border-[#DCE5DE] overflow-x-auto">
                <nav aria-label="Patient profile sections" className="flex gap-1 min-w-max pb-px">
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
                        className={`px-3.5 py-2.5 text-xs font-medium border-b-2 transition-colors whitespace-nowrap ${
                          active
                            ? 'border-[#28654D] text-[#28654D]'
                            : 'border-transparent text-[#64756B] hover:text-[#20332B]'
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
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  <Card className="lg:col-span-2">
                    <CardHeader>
                      <CardTitle>Demographics &amp; General Notes</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                        <div>
                          <dt className="text-xs text-[#64756B]">Full Name</dt>
                          <dd className="font-medium text-[#20332B]">{patient.fullName}</dd>
                        </div>
                        <div>
                          <dt className="text-xs text-[#64756B]">Age / DOB</dt>
                          <dd className="font-medium text-[#20332B]">
                            {patient.age != null ? `${patient.age} years` : '—'}
                            {patient.dateOfBirth ? ` (${formatShortDate(patient.dateOfBirth)})` : ''}
                          </dd>
                        </div>
                        <div>
                          <dt className="text-xs text-[#64756B]">Gender</dt>
                          <dd className="font-medium text-[#20332B]">{patient.gender || '—'}</dd>
                        </div>
                        <div>
                          <dt className="text-xs text-[#64756B]">Contact Number</dt>
                          <dd className="font-medium text-[#20332B]">
                            {patient.contactNumber || '—'}
                          </dd>
                        </div>
                        <div>
                          <dt className="text-xs text-[#64756B]">Email</dt>
                          <dd className="font-medium text-[#20332B]">{patient.email || '—'}</dd>
                        </div>
                        <div>
                          <dt className="text-xs text-[#64756B]">Occupation</dt>
                          <dd className="font-medium text-[#20332B]">{patient.occupation || '—'}</dd>
                        </div>
                      </dl>
                      <div>
                        <p className="text-xs text-[#64756B] mb-1">General Practitioner Notes</p>
                        <div className="rounded-lg border border-[#DCE5DE] bg-[#F7F9F6] p-3 text-sm text-[#20332B] whitespace-pre-wrap">
                          {patient.generalNotes || 'No general notes recorded yet.'}
                        </div>
                      </div>
                    </CardContent>
                  </Card>

                  {/* Explicit Consent-Based Account Linking */}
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
                          className={`rounded-lg border px-3 py-2 text-xs ${
                            consentFeedback.type === 'ok'
                              ? 'border-[#BBE0CB] bg-[#EAF5EF] text-[#1E6B47]'
                              : 'border-[#F5BDBD] bg-[#FDECEC] text-[#991B1B]'
                          }`}
                        >
                          {consentFeedback.text}
                        </div>
                      )}

                      {patient.linkedUser ? (
                        <div className="space-y-3">
                          <div className="rounded-lg border border-[#DCE5DE] bg-[#F7F9F6] p-3 text-xs space-y-1">
                            <p className="font-semibold text-[#20332B]">
                              Linked to: {patient.linkedUser.username}
                            </p>
                            <p className="text-[#64756B]">{patient.linkedUser.email}</p>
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
                        <div className="rounded-lg border border-[#DCE5DE] bg-[#F7F9F6] p-3 text-xs text-[#4A5C52]">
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
                          <label className="flex items-start gap-2 text-xs text-[#4A5C52] cursor-pointer">
                            <input
                              type="checkbox"
                              checked={consentConfirmed}
                              onChange={(e) => setConsentConfirmed(e.target.checked)}
                              className="mt-0.5 rounded border-[#DCE5DE] text-[#28654D]"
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
                      Persistent, versioned Prakriti assessments and detailed reports arrive in Milestone 7.3.
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <EmptyState
                      icon={<ClipboardCheck className="h-5 w-5" />}
                      title="No saved Prakriti assessments yet"
                      description="Structured multi-version Prakriti scoring and mixed-Dosha reports will persist here in Milestone 7.3. Meanwhile, you can explore the unvalidated 18-question prototype."
                      action={
                        <Link to="/doctor/assessment">
                          <Button variant="outline">Open Unvalidated Prototype</Button>
                        </Link>
                      }
                    />
                  </CardContent>
                </Card>
              )}

              {activeTab === 'vikriti' && (
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  <Card>
                    <CardHeader>
                      <CardTitle>Record Vikriti Observation</CardTitle>
                      <CardDescription>
                        Practitioner-entered clinical observations only (no unvalidated auto-classification).
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      <form onSubmit={(e) => handleAddNote(e, 'VIKRITI')} className="space-y-3">
                        {noteFeedback && (
                          <div
                            className={`rounded-lg border px-3 py-2 text-xs ${
                              noteFeedback.type === 'ok'
                                ? 'border-[#BBE0CB] bg-[#EAF5EF] text-[#1E6B47]'
                                : 'border-[#F5BDBD] bg-[#FDECEC] text-[#991B1B]'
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
                              className="rounded-lg border border-[#DCE5DE] bg-[#F7F9F6] p-4 space-y-1.5"
                            >
                              <div className="flex items-center justify-between text-xs text-[#64756B]">
                                <span className="font-medium text-[#20332B]">
                                  {n.authorDoctor?.fullName || 'Practitioner'}
                                </span>
                                <span>{formatDateTime(n.createdAt)}</span>
                              </div>
                              <p className="text-sm text-[#20332B] whitespace-pre-wrap">{n.content}</p>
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
                      <div className="divide-y divide-[#DCE5DE]">
                        {patient.consultations.map((c) => (
                          <div key={c.id} className="py-3.5 first:pt-0 last:pb-0 flex items-start justify-between gap-4">
                            <div className="space-y-1 min-w-0">
                              <div className="flex items-center gap-2">
                                <Link
                                  to={`/doctor/consultations/${c.id}`}
                                  className="text-sm font-medium text-[#20332B] hover:text-[#28654D]"
                                >
                                  {formatShortDate(c.consultationDate)}
                                </Link>
                                <Badge variant={c.status === 'COMPLETED' ? 'success' : 'neutral'}>
                                  {c.status}
                                </Badge>
                              </div>
                              <p className="text-sm text-[#4A5C52]">{c.chiefComplaints}</p>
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
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  <Card>
                    <CardHeader>
                      <CardTitle>Add Clinical Note</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <form onSubmit={(e) => handleAddNote(e)} className="space-y-3">
                        {noteFeedback && (
                          <div
                            className={`rounded-lg border px-3 py-2 text-xs ${
                              noteFeedback.type === 'ok'
                                ? 'border-[#BBE0CB] bg-[#EAF5EF] text-[#1E6B47]'
                                : 'border-[#F5BDBD] bg-[#FDECEC] text-[#991B1B]'
                            }`}
                          >
                            {noteFeedback.text}
                          </div>
                        )}
                        <div className="space-y-1.5">
                          <label htmlFor="note-type-select" className="block text-sm font-medium text-[#20332B]">
                            Note Category
                          </label>
                          <select
                            id="note-type-select"
                            value={noteType}
                            onChange={(e) => setNoteType(e.target.value as ClinicalNoteType)}
                            className="w-full h-[42px] rounded-[10px] border border-[#DCE5DE] bg-white px-3 text-sm text-[#20332B]"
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
                            <div key={n.id} className="rounded-lg border border-[#DCE5DE] p-4 space-y-1.5">
                              <div className="flex items-center justify-between gap-2">
                                <Badge variant={n.noteType === 'VIKRITI' ? 'info' : 'sage'}>
                                  {n.noteType}
                                </Badge>
                                <span className="text-xs text-[#64756B]">
                                  {n.authorDoctor?.fullName || 'Practitioner'} · {formatDateTime(n.createdAt)}
                                </span>
                              </div>
                              <p className="text-sm text-[#20332B] whitespace-pre-wrap">{n.content}</p>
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
                    <div>
                      <CardTitle>Appointments</CardTitle>
                    </div>
                    <Link to={`/doctor/appointments?new=1&patientId=${patient.id}`}>
                      <Button size="sm">Schedule Appointment</Button>
                    </Link>
                  </CardHeader>
                  <CardContent>
                    {patient.appointments.length > 0 ? (
                      <div className="divide-y divide-[#DCE5DE]">
                        {patient.appointments.map((a) => (
                          <div key={a.id} className="py-3 first:pt-0 last:pb-0 flex items-center justify-between gap-3">
                            <div>
                              <p className="text-sm font-medium text-[#20332B]">{a.reason}</p>
                              <p className="text-xs text-[#64756B]">
                                {formatDateTime(a.scheduledAt)} · {a.durationMinutes} min
                              </p>
                            </div>
                            <Badge variant={a.status === 'COMPLETED' ? 'success' : a.status === 'CANCELLED' ? 'neutral' : 'sage'}>
                              {a.status}
                            </Badge>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <EmptyState
                        icon={<Calendar className="h-5 w-5" />}
                        title="No appointments scheduled"
                        description="Schedule an appointment for this patient from the Appointments tab."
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
                    <div>
                      <CardTitle>Follow-ups</CardTitle>
                    </div>
                    <Link to={`/doctor/follow-ups?new=1&patientId=${patient.id}`}>
                      <Button size="sm">Create Follow-up</Button>
                    </Link>
                  </CardHeader>
                  <CardContent>
                    {patient.followUps.length > 0 ? (
                      <div className="divide-y divide-[#DCE5DE]">
                        {patient.followUps.map((f) => (
                          <div key={f.id} className="py-3 first:pt-0 last:pb-0 flex items-center justify-between gap-3">
                            <div>
                              <p className="text-sm font-medium text-[#20332B]">{f.instructions}</p>
                              <p className="text-xs text-[#64756B]">Due {formatShortDate(f.dueDate)}</p>
                            </div>
                            <Badge variant={f.status === 'COMPLETED' ? 'success' : f.status === 'CANCELLED' ? 'neutral' : 'warning'}>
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
                      Private clinical document storage is isolated from the shared Ayurvedic RAG knowledge base.
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <EmptyState
                      icon={<FolderLock className="h-5 w-5" />}
                      title="Private Document Storage Not Configured"
                      description="Patient file uploads require a configured private Supabase Storage bucket (SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY on the backend) and are deferred per Milestone 7.2 setup requirements."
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
                      <ol className="space-y-4">
                        {data.timeline.map((event) => (
                          <li key={event.id} className="border-l-2 border-[#DCE5DE] pl-4 py-0.5">
                            <div className="flex items-center justify-between gap-2 flex-wrap">
                              <span className="text-sm font-medium text-[#20332B]">{event.title}</span>
                              <span className="text-xs text-[#64756B]">
                                {formatDateTime(event.timestamp)}
                              </span>
                            </div>
                            <p className="text-xs text-[#4A5C52] mt-0.5">{event.detail}</p>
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
