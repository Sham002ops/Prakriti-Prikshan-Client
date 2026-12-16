import { useCallback, useEffect, useState } from 'react';
import { Calendar, CalendarPlus, Check, Clock, X } from 'lucide-react';
import { Link, useSearchParams } from 'react-router-dom';
import { apiClient, extractApiErrorMessage } from '../../Config';
import { VerifiedDoctorGate } from '../../components/doctor/VerifiedDoctorGate';
import { PageHeader } from '../../components/dashboard/BentoGrid';
import { CalendarWidget } from '../../components/dashboard/CalendarWidget';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../components/ui/Card';
import { InputField } from '../../components/ui/Input';
import { PatientAvatar } from '../../components/ui/PatientAvatar';
import { EmptyState, ErrorState, LoadingSkeleton } from '../../components/ui/States';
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
  const [allCalendarItems, setAllCalendarItems] = useState<AppointmentItem[]>([]);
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
      const [apptsRes, allRes, patientsRes] = await Promise.all([
        apiClient.get<{ items: AppointmentItem[] }>('/api/appointments', {
          params: { scope, page: 1, limit: 50 },
        }),
        apiClient
          .get<{ items: AppointmentItem[] }>('/api/appointments', {
            params: { scope: 'all', page: 1, limit: 50 },
          })
          .catch(() => ({ data: { items: [] as AppointmentItem[] } })),
        apiClient.get<{ items: PatientSummary[] }>('/api/patients', {
          params: { status: 'active', page: 1, limit: 50 },
        }),
      ]);
      const scopedList = apptsRes.data.items || [];
      setItems(scopedList);
      setAllCalendarItems(
        allRes.data?.items && allRes.data.items.length > 0 ? allRes.data.items : scopedList
      );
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
    void loadData();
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
        <div className="space-y-6">
          <PageHeader
            title="Appointments &amp; Calendar"
            subtitle="Schedule clinic visits, inspect daily agendas, and prevent booking overlaps."
            actions={
              <Button
                variant="dark"
                leftIcon={<CalendarPlus className="h-4 w-4" />}
                onClick={() => setShowCreate((v) => !v)}
              >
                {showCreate ? 'Close Form' : 'Schedule Appointment'}
              </Button>
            }
          />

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
                  <div className="text-sm text-[#627580] space-y-2">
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
                        className="rounded-xl border border-[#F7CACA] bg-[#FDECEC] px-3.5 py-2.5 text-sm text-[#B53434]"
                      >
                        {createError}
                      </div>
                    )}

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      <div className="space-y-1.5">
                        <label htmlFor="appt-patient" className="block text-[13px] font-medium text-[#202E35]">
                          Patient <span className="text-[#EF6464]">*</span>
                        </label>
                        <select
                          id="appt-patient"
                          value={createForm.patientProfileId}
                          onChange={(e) =>
                            setCreateForm((f) => ({ ...f, patientProfileId: e.target.value }))
                          }
                          className="w-full h-[42px] rounded-[12px] border border-[#202E35]/10 bg-white px-3 text-sm text-[#202E35]"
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
                      <Button type="submit" variant="dark" loading={creating}>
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
              className="rounded-2xl border border-[#F7CACA] bg-[#FDECEC] px-4 py-3 text-sm text-[#B53434]"
            >
              {actionError}
            </div>
          )}

          {rescheduleTarget && (
            <Card className="border-[#203032]">
              <CardContent className="p-5">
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
                    <Button type="submit" variant="dark" loading={mutatingId === rescheduleTarget.id}>
                      Save New Time
                    </Button>
                  </div>
                </form>
              </CardContent>
            </Card>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            <div className="lg:col-span-5">
              <CalendarWidget appointments={allCalendarItems} />
            </div>

            <div className="lg:col-span-7 space-y-4">
              <div className="inline-flex rounded-full border border-[#202E35]/10 bg-white p-1 shadow-[0_2px_8px_rgba(32,48,50,0.03)]">
                {(['upcoming', 'today', 'past', 'all'] as const).map((tab) => (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => setScope(tab)}
                    className={`px-3.5 py-1.5 text-xs font-medium rounded-full capitalize transition-colors cursor-pointer ${
                      scope === tab
                        ? 'dark-charcoal-gradient text-white'
                        : 'text-[#627580] hover:text-[#202E35]'
                    }`}
                  >
                    {tab}
                  </button>
                ))}
              </div>

              {loading ? (
                <Card>
                  <CardContent>
                    <LoadingSkeleton rows={4} />
                  </CardContent>
                </Card>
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
                <Card className="overflow-hidden">
                  <div className="divide-y divide-[#E5E9E7]">
                    {items.map((appt) => {
                      const patientName = appt.patientProfile?.fullName || 'Patient';
                      return (
                        <div
                          key={appt.id}
                          className="p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 hover:bg-white/45 transition-colors"
                        >
                          <div className="flex items-start gap-3 min-w-0">
                            <PatientAvatar name={patientName} size="md" />
                            <div className="space-y-1 min-w-0">
                              <div className="flex items-center gap-2 flex-wrap">
                                <Link
                                  to={`/doctor/patients/${appt.patientProfileId}`}
                                  className="text-sm font-semibold text-[#202E35] hover:text-[#28654D]"
                                >
                                  {patientName}
                                </Link>
                                <Badge
                                  variant={
                                    appt.status === 'COMPLETED'
                                      ? 'success'
                                      : appt.status === 'CANCELLED'
                                      ? 'error'
                                      : appt.status === 'NO_SHOW'
                                      ? 'warning'
                                      : 'info'
                                  }
                                  dot
                                >
                                  {appt.status}
                                </Badge>
                              </div>
                              <p className="text-sm text-[#627580]">{appt.reason}</p>
                              <p className="text-xs text-[#98A29E] tabular-nums">
                                {formatDateTime(appt.scheduledAt)} · {appt.durationMinutes} min
                              </p>
                            </div>
                          </div>

                          <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                            {appt.status === 'SCHEDULED' && (
                              <>
                                <Button
                                  size="sm"
                                  variant="secondary"
                                  disabled={mutatingId === appt.id}
                                  leftIcon={<Check className="h-3.5 w-3.5 text-[#157350]" />}
                                  onClick={() => void handleStatusChange(appt.id, 'COMPLETED')}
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
                                  onClick={() => void handleStatusChange(appt.id, 'NO_SHOW')}
                                >
                                  No-show
                                </Button>
                                <Button
                                  size="sm"
                                  variant="ghost"
                                  disabled={mutatingId === appt.id}
                                  leftIcon={<X className="h-3.5 w-3.5 text-[#EF6464]" />}
                                  onClick={() => void handleStatusChange(appt.id, 'CANCELLED')}
                                >
                                  Cancel
                                </Button>
                              </>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </Card>
              )}
            </div>
          </div>
        </div>
      </VerifiedDoctorGate>
    </DoctorLayout>
  );
}
