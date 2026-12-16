import { useCallback, useEffect, useState } from 'react';
import { Calendar, CalendarPlus, Check, Clock, X } from 'lucide-react';
import { Link, useSearchParams } from 'react-router-dom';
import { apiClient, extractApiErrorMessage } from '../../Config';
import { VerifiedDoctorGate } from '../../components/doctor/VerifiedDoctorGate';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../components/ui/Card';
import { InputField } from '../../components/ui/Input';
import { EmptyState, ErrorState, PageLoader } from '../../components/ui/States';
import { DoctorLayout } from '../../layouts/DoctorLayout';
import {
  AppointmentItem,
  AppointmentStatus,
  PatientSummary,
  formatDateTime,
  toLocalDateTimeInputValue,
} from '../../types/clinical';

type ScopeFilter = 'upcoming' | 'today' | 'past' | 'all';

export default function DoctorAppointmentsPage() {
  const [searchParams] = useSearchParams();
  const initialScope = (searchParams.get('scope') as ScopeFilter) || 'upcoming';
  const [scope, setScope] = useState<ScopeFilter>(
    ['upcoming', 'today', 'past', 'all'].includes(initialScope) ? initialScope : 'upcoming'
  );
  const [items, setItems] = useState<AppointmentItem[]>([]);
  const [patients, setPatients] = useState<PatientSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const [showCreate, setShowCreate] = useState(searchParams.get('new') === '1');
  const [creating, setCreating] = useState(false);
  const [createError, setCreateError] = useState<string | null>(null);
  const [createForm, setCreateForm] = useState({
    patientProfileId: searchParams.get('patientId') || '',
    scheduledAt: toLocalDateTimeInputValue(new Date(Date.now() + 2 * 60 * 60 * 1000).toISOString()),
    durationMinutes: '30',
    reason: '',
    notes: '',
  });

  const [rescheduleTarget, setRescheduleTarget] = useState<AppointmentItem | null>(null);
  const [rescheduleAt, setRescheduleAt] = useState('');
  const [mutatingId, setMutatingId] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [apptsRes, patientsRes] = await Promise.all([
        apiClient.get<{ items: AppointmentItem[] }>('/api/appointments', {
          params: { scope, page: 1, limit: 50 },
        }),
        apiClient.get<{ items: PatientSummary[] }>('/api/patients', {
          params: { status: 'active', page: 1, limit: 50 },
        }),
      ]);
      setItems(apptsRes.data.items || []);
      const pList = patientsRes.data.items || [];
      setPatients(pList);
      setCreateForm((f) =>
        f.patientProfileId || pList.length === 0 ? f : { ...f, patientProfileId: pList[0].id }
      );
    } catch (err) {
      setError(extractApiErrorMessage(err, 'Unable to load appointments.'));
    } finally {
      setLoading(false);
    }
  }, [scope]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreateError(null);
    if (!createForm.patientProfileId) {
      setCreateError('Select an authorized patient.');
      return;
    }
    const parsed = new Date(createForm.scheduledAt);
    if (Number.isNaN(parsed.getTime())) {
      setCreateError('Select a valid appointment date and time.');
      return;
    }
    const duration = Number(createForm.durationMinutes);
    if (!Number.isInteger(duration) || duration < 5 || duration > 240) {
      setCreateError('Duration must be between 5 and 240 minutes.');
      return;
    }
    if (createForm.reason.trim().length < 2) {
      setCreateError('Appointment reason is required.');
      return;
    }

    setCreating(true);
    try {
      await apiClient.post('/api/appointments', {
        patientProfileId: createForm.patientProfileId,
        scheduledAt: parsed.toISOString(),
        durationMinutes: duration,
        reason: createForm.reason.trim(),
        notes: createForm.notes.trim() || undefined,
      });
      setCreateForm((f) => ({ ...f, reason: '', notes: '' }));
      setShowCreate(false);
      await loadData();
    } catch (err) {
      setCreateError(extractApiErrorMessage(err, 'Failed to schedule appointment.'));
    } finally {
      setCreating(false);
    }
  };

  const handleStatusChange = async (apptId: string, status: AppointmentStatus) => {
    setMutatingId(apptId);
    setActionError(null);
    try {
      await apiClient.patch(`/api/appointments/${apptId}`, { status });
      await loadData();
    } catch (err) {
      setActionError(extractApiErrorMessage(err, 'Failed to update appointment status.'));
    } finally {
      setMutatingId(null);
    }
  };

  const handleReschedule = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!rescheduleTarget) return;
    const parsed = new Date(rescheduleAt);
    if (Number.isNaN(parsed.getTime())) {
      setActionError('Invalid reschedule date and time.');
      return;
    }
    setMutatingId(rescheduleTarget.id);
    setActionError(null);
    try {
      await apiClient.patch(`/api/appointments/${rescheduleTarget.id}`, {
        scheduledAt: parsed.toISOString(),
        status: 'SCHEDULED',
      });
      setRescheduleTarget(null);
      await loadData();
    } catch (err) {
      setActionError(extractApiErrorMessage(err, 'Unable to reschedule appointment.'));
    } finally {
      setMutatingId(null);
    }
  };

  return (
    <DoctorLayout title="Appointments" breadcrumb="Practitioner Workspace / Appointments">
      <VerifiedDoctorGate>
        <div className="space-y-5">
          {/* Toolbar */}
          <Card>
            <CardContent className="p-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="inline-flex rounded-[10px] border border-[#DCE5DE] bg-[#F7F9F6] p-0.5 self-start">
                {(['upcoming', 'today', 'past', 'all'] as const).map((tab) => (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => setScope(tab)}
                    className={`px-3 py-1.5 text-xs font-medium rounded-lg capitalize transition-colors ${
                      scope === tab
                        ? 'bg-white text-[#20332B] shadow-xs'
                        : 'text-[#64756B] hover:text-[#20332B]'
                    }`}
                  >
                    {tab}
                  </button>
                ))}
              </div>

              <Button
                leftIcon={<CalendarPlus className="h-4 w-4" />}
                onClick={() => setShowCreate((v) => !v)}
              >
                {showCreate ? 'Close Form' : 'Schedule Appointment'}
              </Button>
            </CardContent>
          </Card>

          {showCreate && (
            <Card>
              <CardHeader>
                <CardTitle>Schedule Appointment</CardTitle>
                <CardDescription>
                  Select an authorized patient and verify there is no practitioner booking overlap.
                </CardDescription>
              </CardHeader>
              <CardContent>
                {patients.length === 0 ? (
                  <div className="text-sm text-[#64756B] space-y-2">
                    <p>Add an active patient record before booking an appointment.</p>
                    <Link to="/doctor/patients/new">
                      <Button size="sm">Add Patient</Button>
                    </Link>
                  </div>
                ) : (
                  <form onSubmit={handleCreate} className="space-y-4">
                    {createError && (
                      <div
                        role="alert"
                        className="rounded-lg border border-[#F5BDBD] bg-[#FDECEC] px-3.5 py-2.5 text-sm text-[#991B1B]"
                      >
                        {createError}
                      </div>
                    )}

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      <div className="space-y-1.5">
                        <label htmlFor="appt-patient" className="block text-sm font-medium text-[#20332B]">
                          Patient <span className="text-[#B91C1C]">*</span>
                        </label>
                        <select
                          id="appt-patient"
                          value={createForm.patientProfileId}
                          onChange={(e) =>
                            setCreateForm((f) => ({ ...f, patientProfileId: e.target.value }))
                          }
                          className="w-full h-[42px] rounded-[10px] border border-[#DCE5DE] bg-white px-3 text-sm text-[#20332B]"
                        >
                          {patients.map((p) => (
                            <option key={p.id} value={p.id}>
                              {p.fullName}
                            </option>
                          ))}
                        </select>
                      </div>
                      <InputField
                        label="Date & Time"
                        type="datetime-local"
                        required
                        value={createForm.scheduledAt}
                        onChange={(e) =>
                          setCreateForm((f) => ({ ...f, scheduledAt: e.target.value }))
                        }
                      />
                      <InputField
                        label="Duration (minutes)"
                        type="number"
                        min={5}
                        max={240}
                        required
                        value={createForm.durationMinutes}
                        onChange={(e) =>
                          setCreateForm((f) => ({ ...f, durationMinutes: e.target.value }))
                        }
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <InputField
                        label="Appointment Reason"
                        required
                        value={createForm.reason}
                        onChange={(e) => setCreateForm((f) => ({ ...f, reason: e.target.value }))}
                        placeholder="e.g. Initial Ayurvedic consultation"
                      />
                      <InputField
                        label="Notes (Optional)"
                        value={createForm.notes}
                        onChange={(e) => setCreateForm((f) => ({ ...f, notes: e.target.value }))}
                        placeholder="Preparation or scheduling context"
                      />
                    </div>

                    <div className="flex justify-end gap-2">
                      <Button type="button" variant="outline" onClick={() => setShowCreate(false)}>
                        Cancel
                      </Button>
                      <Button type="submit" loading={creating}>
                        Confirm Appointment
                      </Button>
                    </div>
                  </form>
                )}
              </CardContent>
            </Card>
          )}

          {actionError && (
            <div
              role="alert"
              className="rounded-xl border border-[#F5BDBD] bg-[#FDECEC] px-4 py-3 text-sm text-[#991B1B]"
            >
              {actionError}
            </div>
          )}

          {rescheduleTarget && (
            <Card className="border-[#28654D]">
              <CardContent className="p-4">
                <form
                  onSubmit={handleReschedule}
                  className="flex flex-col sm:flex-row sm:items-end gap-3"
                >
                  <div className="flex-1">
                    <InputField
                      label={`Reschedule ${rescheduleTarget.patientProfile?.fullName || 'Appointment'}`}
                      type="datetime-local"
                      required
                      value={rescheduleAt}
                      onChange={(e) => setRescheduleAt(e.target.value)}
                    />
                  </div>
                  <div className="flex gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => setRescheduleTarget(null)}
                    >
                      Cancel
                    </Button>
                    <Button type="submit" loading={mutatingId === rescheduleTarget.id}>
                      Save New Time
                    </Button>
                  </div>
                </form>
              </CardContent>
            </Card>
          )}

          {loading ? (
            <PageLoader message="Loading appointments..." />
          ) : error ? (
            <ErrorState message={error} onRetry={loadData} />
          ) : items.length === 0 ? (
            <EmptyState
              icon={<Calendar className="h-5 w-5" />}
              title={`No ${scope} appointments`}
              description="Schedule an appointment for any authorized clinic patient."
              action={
                <Button onClick={() => setShowCreate(true)} leftIcon={<CalendarPlus className="h-4 w-4" />}>
                  Schedule Appointment
                </Button>
              }
            />
          ) : (
            <Card>
              <div className="divide-y divide-[#DCE5DE]">
                {items.map((appt) => (
                  <div
                    key={appt.id}
                    className="p-4 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3"
                  >
                    <div className="space-y-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <Link
                          to={`/doctor/patients/${appt.patientProfileId}`}
                          className="text-sm font-semibold text-[#20332B] hover:text-[#28654D]"
                        >
                          {appt.patientProfile?.fullName || 'Patient'}
                        </Link>
                        <Badge
                          variant={
                            appt.status === 'COMPLETED'
                              ? 'success'
                              : appt.status === 'CANCELLED'
                              ? 'neutral'
                              : appt.status === 'NO_SHOW'
                              ? 'warning'
                              : 'sage'
                          }
                        >
                          {appt.status}
                        </Badge>
                      </div>
                      <p className="text-sm text-[#4A5C52]">{appt.reason}</p>
                      <p className="text-xs text-[#64756B]">
                        {formatDateTime(appt.scheduledAt)} · {appt.durationMinutes} min
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                      {appt.status === 'SCHEDULED' && (
                        <>
                          <Button
                            size="sm"
                            variant="outline"
                            disabled={mutatingId === appt.id}
                            leftIcon={<Check className="h-3.5 w-3.5 text-[#1E6B47]" />}
                            onClick={() => handleStatusChange(appt.id, 'COMPLETED')}
                          >
                            Complete
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            disabled={mutatingId === appt.id}
                            leftIcon={<Clock className="h-3.5 w-3.5" />}
                            onClick={() => {
                              setRescheduleTarget(appt);
                              setRescheduleAt(toLocalDateTimeInputValue(appt.scheduledAt));
                            }}
                          >
                            Reschedule
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            disabled={mutatingId === appt.id}
                            onClick={() => handleStatusChange(appt.id, 'NO_SHOW')}
                          >
                            No-show
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            disabled={mutatingId === appt.id}
                            leftIcon={<X className="h-3.5 w-3.5 text-[#991B1B]" />}
                            onClick={() => handleStatusChange(appt.id, 'CANCELLED')}
                          >
                            Cancel
                          </Button>
                        </>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          )}
        </div>
      </VerifiedDoctorGate>
    </DoctorLayout>
  );
}
