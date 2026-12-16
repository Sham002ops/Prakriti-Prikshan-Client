import { useCallback, useEffect, useState } from 'react';
import { Check, Plus, Repeat, X } from 'lucide-react';
import { Link, useSearchParams } from 'react-router-dom';
import { apiClient, extractApiErrorMessage } from '../../Config';
import { VerifiedDoctorGate } from '../../components/doctor/VerifiedDoctorGate';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../components/ui/Card';
import { InputField, TextareaField } from '../../components/ui/Input';
import { EmptyState, ErrorState, PageLoader } from '../../components/ui/States';
import { DoctorLayout } from '../../layouts/DoctorLayout';
import { FollowUpItem, PatientSummary, formatShortDate } from '../../types/clinical';

type FollowUpFilter = 'ALL' | 'PENDING' | 'OVERDUE' | 'COMPLETED' | 'CANCELLED';

export default function DoctorFollowUpsPage() {
  const [searchParams] = useSearchParams();
  const [filter, setFilter] = useState<FollowUpFilter>('ALL');
  const [items, setItems] = useState<FollowUpItem[]>([]);
  const [patients, setPatients] = useState<PatientSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const [showCreate, setShowCreate] = useState(searchParams.get('new') === '1');
  const [creating, setCreating] = useState(false);
  const [createError, setCreateError] = useState<string | null>(null);
  const [mutatingId, setMutatingId] = useState<string | null>(null);

  const defaultDue = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
  const [form, setForm] = useState({
    patientProfileId: searchParams.get('patientId') || '',
    dueDate: defaultDue,
    instructions: '',
  });

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [fuRes, patientsRes] = await Promise.all([
        apiClient.get<{ items: FollowUpItem[] }>('/api/follow-ups', {
          params: { status: filter, page: 1, limit: 50 },
        }),
        apiClient.get<{ items: PatientSummary[] }>('/api/patients', {
          params: { status: 'active', page: 1, limit: 50 },
        }),
      ]);
      setItems(fuRes.data.items || []);
      const pList = patientsRes.data.items || [];
      setPatients(pList);
      setForm((f) =>
        f.patientProfileId || pList.length === 0 ? f : { ...f, patientProfileId: pList[0].id }
      );
    } catch (err) {
      setError(extractApiErrorMessage(err, 'Unable to load follow-ups.'));
    } finally {
      setLoading(false);
    }
  }, [filter]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreateError(null);
    if (!form.patientProfileId) {
      setCreateError('Select an authorized patient.');
      return;
    }
    if (!form.dueDate) {
      setCreateError('Due date is required.');
      return;
    }
    if (form.instructions.trim().length < 2) {
      setCreateError('Follow-up instructions are required.');
      return;
    }
    setCreating(true);
    try {
      await apiClient.post('/api/follow-ups', {
        patientProfileId: form.patientProfileId,
        dueDate: new Date(`${form.dueDate}T10:00:00`).toISOString(),
        instructions: form.instructions.trim(),
      });
      setForm((f) => ({ ...f, instructions: '' }));
      setShowCreate(false);
      await loadData();
    } catch (err) {
      setCreateError(extractApiErrorMessage(err, 'Failed to create follow-up.'));
    } finally {
      setCreating(false);
    }
  };

  const handleStatusUpdate = async (id: string, status: 'PENDING' | 'COMPLETED' | 'CANCELLED') => {
    setMutatingId(id);
    setActionError(null);
    try {
      await apiClient.patch(`/api/follow-ups/${id}`, { status });
      await loadData();
    } catch (err) {
      setActionError(extractApiErrorMessage(err, 'Failed to update follow-up.'));
    } finally {
      setMutatingId(null);
    }
  };

  return (
    <DoctorLayout title="Follow-ups" breadcrumb="Practitioner Workspace / Follow-ups">
      <VerifiedDoctorGate>
        <div className="space-y-5">
          <Card>
            <CardContent className="p-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="inline-flex flex-wrap rounded-[10px] border border-[#DCE5DE] bg-[#F7F9F6] p-0.5 self-start">
                {(['ALL', 'PENDING', 'OVERDUE', 'COMPLETED', 'CANCELLED'] as const).map((tab) => (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => setFilter(tab)}
                    className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors ${
                      filter === tab
                        ? 'bg-white text-[#20332B] shadow-xs'
                        : 'text-[#64756B] hover:text-[#20332B]'
                    }`}
                  >
                    {tab === 'ALL'
                      ? 'All'
                      : tab === 'PENDING'
                      ? 'Pending'
                      : tab === 'OVERDUE'
                      ? 'Overdue'
                      : tab === 'COMPLETED'
                      ? 'Completed'
                      : 'Cancelled'}
                  </button>
                ))}
              </div>

              <Button
                leftIcon={<Plus className="h-4 w-4" />}
                onClick={() => setShowCreate((v) => !v)}
              >
                {showCreate ? 'Close Form' : 'Create Follow-up'}
              </Button>
            </CardContent>
          </Card>

          {showCreate && (
            <Card>
              <CardHeader>
                <CardTitle>Create Follow-up</CardTitle>
                <CardDescription>
                  Track upcoming or overdue patient check-ins and care review reminders.
                </CardDescription>
              </CardHeader>
              <CardContent>
                {patients.length === 0 ? (
                  <div className="text-sm text-[#64756B] space-y-2">
                    <p>Add an active patient record before creating a follow-up.</p>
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

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <label htmlFor="fu-patient" className="block text-sm font-medium text-[#20332B]">
                          Patient <span className="text-[#B91C1C]">*</span>
                        </label>
                        <select
                          id="fu-patient"
                          value={form.patientProfileId}
                          onChange={(e) =>
                            setForm((f) => ({ ...f, patientProfileId: e.target.value }))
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
                        label="Due Date"
                        type="date"
                        required
                        value={form.dueDate}
                        onChange={(e) => setForm((f) => ({ ...f, dueDate: e.target.value }))}
                      />
                    </div>

                    <TextareaField
                      label="Follow-up Instructions / Notes"
                      rows={3}
                      required
                      value={form.instructions}
                      onChange={(e) => setForm((f) => ({ ...f, instructions: e.target.value }))}
                      placeholder="Review sleep quality, appetite regularity, and adherence after 7 days..."
                    />

                    <div className="flex justify-end gap-2">
                      <Button type="button" variant="outline" onClick={() => setShowCreate(false)}>
                        Cancel
                      </Button>
                      <Button type="submit" loading={creating}>
                        Save Follow-up
                      </Button>
                    </div>
                  </form>
                )}
              </CardContent>
            </Card>
          )}

          {actionError && (
            <div className="rounded-xl border border-[#F5BDBD] bg-[#FDECEC] px-4 py-3 text-sm text-[#991B1B]">
              {actionError}
            </div>
          )}

          {loading ? (
            <PageLoader message="Loading follow-ups..." />
          ) : error ? (
            <ErrorState message={error} onRetry={loadData} />
          ) : items.length === 0 ? (
            <EmptyState
              icon={<Repeat className="h-5 w-5" />}
              title="No follow-ups in this view"
              description="Create a follow-up reminder to track patient check-ins and post-consultation reviews."
              action={
                <Button onClick={() => setShowCreate(true)} leftIcon={<Plus className="h-4 w-4" />}>
                  Create Follow-up
                </Button>
              }
            />
          ) : (
            <Card>
              <div className="divide-y divide-[#DCE5DE]">
                {items.map((item) => (
                  <div
                    key={item.id}
                    className="p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3"
                  >
                    <div className="space-y-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <Link
                          to={`/doctor/patients/${item.patientProfileId}`}
                          className="text-sm font-semibold text-[#20332B] hover:text-[#28654D]"
                        >
                          {item.patientProfile?.fullName || 'Patient'}
                        </Link>
                        {item.isOverdue ? (
                          <Badge variant="warning">OVERDUE</Badge>
                        ) : (
                          <Badge
                            variant={
                              item.status === 'COMPLETED'
                                ? 'success'
                                : item.status === 'CANCELLED'
                                ? 'neutral'
                                : 'sage'
                            }
                          >
                            {item.status}
                          </Badge>
                        )}
                        <span className="text-xs text-[#64756B]">
                          Due {formatShortDate(item.dueDate)}
                        </span>
                      </div>
                      <p className="text-sm text-[#4A5C52]">{item.instructions}</p>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      {item.status === 'PENDING' && (
                        <>
                          <Button
                            size="sm"
                            variant="outline"
                            disabled={mutatingId === item.id}
                            leftIcon={<Check className="h-3.5 w-3.5 text-[#1E6B47]" />}
                            onClick={() => handleStatusUpdate(item.id, 'COMPLETED')}
                          >
                            Mark Completed
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            disabled={mutatingId === item.id}
                            leftIcon={<X className="h-3.5 w-3.5 text-[#991B1B]" />}
                            onClick={() => handleStatusUpdate(item.id, 'CANCELLED')}
                          >
                            Cancel
                          </Button>
                        </>
                      )}
                      {item.status !== 'PENDING' && (
                        <Button
                          size="sm"
                          variant="ghost"
                          disabled={mutatingId === item.id}
                          onClick={() => handleStatusUpdate(item.id, 'PENDING')}
                        >
                          Reopen
                        </Button>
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
