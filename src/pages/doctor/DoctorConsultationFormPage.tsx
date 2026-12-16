import { useEffect, useState } from 'react';
import { ArrowLeft, Lock } from 'lucide-react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { apiClient, extractApiErrorMessage } from '../../Config';
import { VerifiedDoctorGate } from '../../components/doctor/VerifiedDoctorGate';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../components/ui/Card';
import { InputField, TextareaField } from '../../components/ui/Input';
import { ErrorState, PageLoader } from '../../components/ui/States';
import { DoctorLayout } from '../../layouts/DoctorLayout';
import {
  ConsultationItem,
  ConsultationStatus,
  PatientSummary,
  toLocalDateTimeInputValue,
} from '../../types/clinical';

export default function DoctorConsultationFormPage() {
  const { id } = useParams<{ id: string }>();
  const [searchParams] = useSearchParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();

  const [patients, setPatients] = useState<PatientSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [savedBanner, setSavedBanner] = useState<string | null>(null);
  const [authorLabel, setAuthorLabel] = useState<string>('');

  const [form, setForm] = useState({
    patientProfileId: searchParams.get('patientId') || '',
    consultationDate: toLocalDateTimeInputValue(),
    chiefComplaints: '',
    relevantHistory: '',
    practitionerObservations: '',
    clinicalNotes: '',
    recommendations: '',
    followUpDate: '',
    status: 'DRAFT' as ConsultationStatus,
  });

  useEffect(() => {
    let active = true;
    setLoading(true);
    setLoadError(null);

    const load = async () => {
      try {
        const patientsRes = await apiClient.get<{ items: PatientSummary[] }>('/api/patients', {
          params: { status: 'active', page: 1, limit: 50 },
        });
        if (!active) return;
        const list = patientsRes.data.items || [];
        setPatients(list);

        if (id) {
          const detailRes = await apiClient.get<{ consultation: ConsultationItem }>(
            `/api/consultations/${id}`
          );
          if (!active) return;
          const c = detailRes.data.consultation;
          setAuthorLabel(c.doctorProfile?.fullName || '');
          setForm({
            patientProfileId: c.patientProfileId,
            consultationDate: toLocalDateTimeInputValue(c.consultationDate),
            chiefComplaints: c.chiefComplaints || '',
            relevantHistory: c.relevantHistory || '',
            practitionerObservations: c.practitionerObservations || '',
            clinicalNotes: c.clinicalNotes || '',
            recommendations: c.recommendations || '',
            followUpDate: c.followUpDate ? String(c.followUpDate).slice(0, 10) : '',
            status: c.status,
          });
        } else if (!searchParams.get('patientId') && list.length > 0) {
          setForm((f) => (f.patientProfileId ? f : { ...f, patientProfileId: list[0].id }));
        }
      } catch (err) {
        if (active) setLoadError(extractApiErrorMessage(err, 'Unable to load consultation form.'));
      } finally {
        if (active) setLoading(false);
      }
    };

    void load();
    return () => {
      active = false;
    };
  }, [id, searchParams]);

  const submitWithStatus = async (nextStatus: ConsultationStatus) => {
    setSubmitError(null);
    setSavedBanner(null);

    if (!form.patientProfileId) {
      setSubmitError('Select an authorized patient.');
      return;
    }
    if (form.chiefComplaints.trim().length < 2) {
      setSubmitError('Chief complaints are required.');
      return;
    }

    const parsedDate = form.consultationDate ? new Date(form.consultationDate) : new Date();
    if (Number.isNaN(parsedDate.getTime())) {
      setSubmitError('Invalid consultation date.');
      return;
    }

    const payload: Record<string, unknown> = {
      consultationDate: parsedDate.toISOString(),
      chiefComplaints: form.chiefComplaints.trim(),
      relevantHistory: form.relevantHistory.trim() || undefined,
      practitionerObservations: form.practitionerObservations.trim() || undefined,
      clinicalNotes: form.clinicalNotes.trim() || undefined,
      recommendations: form.recommendations.trim() || undefined,
      followUpDate: form.followUpDate
        ? new Date(`${form.followUpDate}T09:00:00`).toISOString()
        : isEdit
        ? null
        : undefined,
      status: nextStatus,
    };

    if (!isEdit) {
      payload.patientProfileId = form.patientProfileId;
    }

    setSubmitting(true);
    try {
      if (isEdit && id) {
        const res = await apiClient.patch(`/api/consultations/${id}`, payload);
        setForm((f) => ({ ...f, status: nextStatus }));
        setSavedBanner(res.data?.message || 'Consultation updated.');
      } else {
        const res = await apiClient.post('/api/consultations', payload);
        const createdId = res.data?.consultation?.id;
        navigate(createdId ? `/doctor/consultations/${createdId}` : '/doctor/consultations', {
          replace: true,
        });
      }
    } catch (err) {
      setSubmitError(extractApiErrorMessage(err, 'Unable to save consultation.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <DoctorLayout
      title={isEdit ? 'Consultation Record' : 'New Consultation'}
      breadcrumb={`Practitioner Workspace / Consultations / ${isEdit ? 'Detail' : 'New'}`}
    >
      <VerifiedDoctorGate>
        <div className="max-w-3xl space-y-5">
          <div className="flex items-center justify-between gap-2">
            <Link
              to="/doctor/consultations"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-[#28654D] hover:underline"
            >
              <ArrowLeft className="h-4 w-4" />
              All Consultations
            </Link>
            {isEdit && (
              <Badge variant={form.status === 'COMPLETED' ? 'success' : 'lavender'} dot>
                {form.status}
              </Badge>
            )}
          </div>

          <div className="rounded-2xl border border-[#202E35]/10 bg-white px-4 py-3 text-xs text-[#627580] flex items-start gap-2.5 shadow-[0_2px_8px_rgba(32,48,50,0.03)]">
            <Lock className="h-4 w-4 text-[#28654D] shrink-0 mt-0.5" aria-hidden="true" />
            <span>
              Practitioner-authored record only. Consultation records are stored privately in your clinic workspace and are never transmitted to AI generation services.
            </span>
          </div>

          {loading ? (
            <PageLoader message="Loading consultation editor..." />
          ) : loadError ? (
            <ErrorState message={loadError} />
          ) : patients.length === 0 && !isEdit ? (
            <Card>
              <CardContent className="p-6 space-y-3 text-center">
                <p className="text-sm font-medium text-[#202E35]">
                  Add an active clinic patient before starting a consultation.
                </p>
                <Link to="/doctor/patients/new">
                  <Button>Add Patient</Button>
                </Link>
              </CardContent>
            </Card>
          ) : (
            <Card>
              <CardHeader>
                <CardTitle>{isEdit ? 'Edit Consultation' : 'Create Consultation'}</CardTitle>
                <CardDescription>
                  {authorLabel
                    ? `Authored by ${authorLabel}. Save as Draft or mark Completed.`
                    : 'Document chief complaints, practitioner observations, notes, and recommendations.'}
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {savedBanner && (
                  <div className="rounded-xl border border-[#BCECD9] bg-[#E8FAF3] px-3.5 py-2.5 text-sm text-[#157350]">
                    {savedBanner}
                  </div>
                )}
                {submitError && (
                  <div
                    role="alert"
                    className="rounded-xl border border-[#F7CACA] bg-[#FDECEC] px-3.5 py-2.5 text-sm text-[#B53434]"
                  >
                    {submitError}
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label htmlFor="consult-patient" className="block text-[13px] font-medium text-[#202E35]">
                      Patient <span className="text-[#EF6464]">*</span>
                    </label>
                    <select
                      id="consult-patient"
                      disabled={isEdit}
                      value={form.patientProfileId}
                      onChange={(e) => setForm((f) => ({ ...f, patientProfileId: e.target.value }))}
                      className="w-full h-[42px] rounded-[12px] border border-[#202E35]/10 bg-white px-3 text-sm text-[#202E35] disabled:bg-white/60"
                    >
                      {patients.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.fullName}
                        </option>
                      ))}
                    </select>
                  </div>

                  <InputField
                    label="Consultation Date & Time"
                    type="datetime-local"
                    required
                    value={form.consultationDate}
                    onChange={(e) => setForm((f) => ({ ...f, consultationDate: e.target.value }))}
                  />
                </div>

                <TextareaField
                  label="Chief Complaints"
                  required
                  rows={3}
                  value={form.chiefComplaints}
                  onChange={(e) => setForm((f) => ({ ...f, chiefComplaints: e.target.value }))}
                  placeholder="Primary presenting symptoms and duration..."
                />

                <TextareaField
                  label="Relevant History"
                  rows={3}
                  value={form.relevantHistory}
                  onChange={(e) => setForm((f) => ({ ...f, relevantHistory: e.target.value }))}
                  placeholder="Dietary patterns, sleep, medical history, ongoing routines..."
                />

                <TextareaField
                  label="Practitioner Observations"
                  rows={3}
                  value={form.practitionerObservations}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, practitionerObservations: e.target.value }))
                  }
                  placeholder="Darshan, Sparshan, Prashna, and clinical observations..."
                />

                <TextareaField
                  label="Clinical Notes"
                  rows={3}
                  value={form.clinicalNotes}
                  onChange={(e) => setForm((f) => ({ ...f, clinicalNotes: e.target.value }))}
                  placeholder="Detailed practitioner session notes..."
                />

                <TextareaField
                  label="Practitioner-Authored Recommendations"
                  rows={3}
                  value={form.recommendations}
                  onChange={(e) => setForm((f) => ({ ...f, recommendations: e.target.value }))}
                  placeholder="Manual Dinacharya, dietary, or care instructions authored by you..."
                />

                <InputField
                  label="Suggested Follow-up Date (Optional)"
                  type="date"
                  value={form.followUpDate}
                  onChange={(e) => setForm((f) => ({ ...f, followUpDate: e.target.value }))}
                />

                <div className="flex flex-wrap justify-end gap-2 pt-2">
                  <Button
                    type="button"
                    variant="outline"
                    loading={submitting}
                    onClick={() => void submitWithStatus('DRAFT')}
                  >
                    Save Draft
                  </Button>
                  <Button
                    type="button"
                    variant="dark"
                    loading={submitting}
                    onClick={() => void submitWithStatus('COMPLETED')}
                  >
                    Mark Completed
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </VerifiedDoctorGate>
    </DoctorLayout>
  );
}
