import { useCallback, useEffect, useState } from 'react';
import { CheckCircle2, Search, ShieldAlert, XCircle } from 'lucide-react';
import { Badge, BadgeVariant } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../components/ui/Card';
import { EmptyState, ErrorState, PageLoader } from '../../components/ui/States';
import { apiClient, extractApiErrorMessage } from '../../Config';
import { DoctorVerificationStatus } from '../../context/AuthContext';
import { AdminLayout } from '../../layouts/AdminLayout';

interface DoctorApplication {
  id: string;
  userId: string;
  fullName: string;
  email: string;
  qualification: string;
  specialization: string;
  registrationNumber: string;
  registrationAuthority: string;
  clinicName: string;
  bio: string | null;
  verificationStatus: DoctorVerificationStatus;
  rejectionReason: string | null;
  createdAt: string;
  user: { username: string };
}

type StatusFilter = 'ALL' | DoctorVerificationStatus;

const STATUS_TABS: StatusFilter[] = ['ALL', 'PENDING', 'VERIFIED', 'REJECTED', 'SUSPENDED'];

function statusBadgeVariant(status: DoctorVerificationStatus): BadgeVariant {
  if (status === 'VERIFIED') return 'success';
  if (status === 'PENDING') return 'warning';
  return 'error';
}

export default function AdminDashboard() {
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('ALL');
  const [search, setSearch] = useState('');
  const [items, setItems] = useState<DoctorApplication[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionBusyId, setActionBusyId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState('');
  const [reasonModal, setReasonModal] = useState<{
    id: string;
    fullName: string;
    targetStatus: 'REJECTED' | 'SUSPENDED';
  } | null>(null);
  const [reasonText, setReasonText] = useState('');
  const [reasonError, setReasonError] = useState('');

  const loadDoctors = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await apiClient.get<{ items: DoctorApplication[] }>('/api/admin/doctors', {
        params: {
          status: statusFilter,
          ...(search.trim() ? { search: search.trim() } : {}),
        },
      });
      setItems(res.data.items);
    } catch (err) {
      setError(extractApiErrorMessage(err, 'Unable to load doctor applications.'));
    } finally {
      setLoading(false);
    }
  }, [statusFilter, search]);

  useEffect(() => {
    void loadDoctors();
  }, [loadDoctors]);

  async function submitVerification(
    id: string,
    status: 'VERIFIED' | 'REJECTED' | 'SUSPENDED',
    reason?: string
  ) {
    setActionBusyId(id);
    setFeedback('');
    setError('');
    try {
      const res = await apiClient.patch<{ message: string }>(
        `/api/admin/doctors/${id}/verification`,
        {
          status,
          ...(reason ? { reason } : {}),
        }
      );
      setFeedback(res.data.message);
      setReasonModal(null);
      setReasonText('');
      await loadDoctors();
    } catch (err) {
      setError(extractApiErrorMessage(err, 'Verification action failed.'));
    } finally {
      setActionBusyId(null);
    }
  }

  return (
    <AdminLayout title="Doctor Verification Queue" breadcrumb="Admin Portal / Doctor Verification">
      <div className="space-y-6">
        <div className="rounded-xl border border-[#DCE5DE] bg-white px-4 py-3 text-xs text-[#64756B]">
          <strong>Manual Review Notice:</strong> Approving an application records manual administrator review of submitted credentials and creates the doctor's initial clinic workspace. It does not perform automated external medical council lookup.
        </div>

        {feedback && (
          <div
            role="status"
            className="rounded-xl border border-[#BBE0CB] bg-[#EAF5EF] px-4 py-3 text-sm text-[#1E6B47]"
          >
            {feedback}
          </div>
        )}

        {error && <ErrorState message={error} onRetry={() => void loadDoctors()} />}

        <Card>
          <CardHeader className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <CardTitle>Practitioner Applications</CardTitle>
              <CardDescription>Review credentials, approve, reject, or suspend accounts</CardDescription>
            </div>
            <div className="relative w-full md:w-72">
              <Search className="h-4 w-4 text-[#64756B] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                aria-label="Search doctor applications"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search name, reg no, clinic..."
                className="w-full rounded-[10px] border border-[#DCE5DE] bg-[#F7F9F6] pl-9 pr-3 py-2 text-sm text-[#20332B] placeholder-[#8A9A91] focus:outline-none focus:border-[#28654D]"
              />
            </div>
          </CardHeader>

          <div className="px-5 py-3 border-b border-[#DCE5DE] flex flex-wrap gap-2 bg-[#F7F9F6]/60">
            {STATUS_TABS.map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setStatusFilter(tab)}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                  statusFilter === tab
                    ? 'bg-[#28654D] text-white'
                    : 'bg-white border border-[#DCE5DE] text-[#64756B] hover:text-[#20332B]'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>

          <CardContent className="p-0">
            {loading ? (
              <PageLoader message="Loading applications..." />
            ) : items.length === 0 ? (
              <div className="p-6">
                <EmptyState
                  title="No doctor applications found"
                  description="No applications match the selected verification filter or search query."
                />
              </div>
            ) : (
              <div className="divide-y divide-[#DCE5DE]">
                {items.map((doc) => (
                  <div
                    key={doc.id}
                    className="p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                  >
                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2.5">
                        <h3 className="text-base font-semibold text-[#20332B]">{doc.fullName}</h3>
                        <Badge variant={statusBadgeVariant(doc.verificationStatus)}>
                          {doc.verificationStatus}
                        </Badge>
                        <span className="text-xs text-[#64756B]">@{doc.user.username}</span>
                      </div>
                      <p className="text-sm text-[#20332B]">
                        {doc.qualification} • {doc.specialization}
                      </p>
                      <p className="text-xs text-[#64756B]">
                        Reg: <strong>{doc.registrationNumber}</strong> ({doc.registrationAuthority}) • Clinic: <strong>{doc.clinicName}</strong> • {doc.email}
                      </p>
                      {doc.rejectionReason && (
                        <p className="text-xs text-[#991B1B]">
                          <strong>Reason:</strong> {doc.rejectionReason}
                        </p>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      {doc.verificationStatus !== 'VERIFIED' && (
                        <Button
                          size="sm"
                          loading={actionBusyId === doc.id}
                          onClick={() => void submitVerification(doc.id, 'VERIFIED')}
                          leftIcon={<CheckCircle2 className="h-4 w-4" />}
                        >
                          Approve
                        </Button>
                      )}
                      {doc.verificationStatus !== 'REJECTED' && (
                        <Button
                          variant="outline"
                          size="sm"
                          disabled={actionBusyId === doc.id}
                          onClick={() => {
                            setReasonModal({
                              id: doc.id,
                              fullName: doc.fullName,
                              targetStatus: 'REJECTED',
                            });
                            setReasonText('');
                            setReasonError('');
                          }}
                          leftIcon={<XCircle className="h-4 w-4" />}
                        >
                          Reject
                        </Button>
                      )}
                      {doc.verificationStatus !== 'SUSPENDED' && (
                        <Button
                          variant="danger"
                          size="sm"
                          disabled={actionBusyId === doc.id}
                          onClick={() => {
                            setReasonModal({
                              id: doc.id,
                              fullName: doc.fullName,
                              targetStatus: 'SUSPENDED',
                            });
                            setReasonText('');
                            setReasonError('');
                          }}
                          leftIcon={<ShieldAlert className="h-4 w-4" />}
                        >
                          Suspend
                        </Button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Reason Dialog */}
        {reasonModal && (
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Verification decision reason"
            className="fixed inset-0 z-50 bg-[#20332B]/40 flex items-center justify-center p-4"
          >
            <Card className="w-full max-w-md">
              <CardHeader>
                <CardTitle>
                  {reasonModal.targetStatus === 'REJECTED' ? 'Reject Application' : 'Suspend Doctor'}
                </CardTitle>
                <CardDescription>
                  Provide an administrative reason for {reasonModal.fullName}.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <label htmlFor="decision-reason" className="block text-sm font-medium text-[#20332B] mb-1.5">
                    Reason (minimum 5 characters)
                  </label>
                  <textarea
                    id="decision-reason"
                    rows={3}
                    value={reasonText}
                    onChange={(e) => {
                      setReasonText(e.target.value);
                      setReasonError('');
                    }}
                    className="w-full rounded-[10px] border border-[#DCE5DE] p-3 text-sm text-[#20332B] focus:outline-none focus:border-[#28654D]"
                    placeholder="Enter reason..."
                  />
                  {reasonError && <p className="mt-1 text-xs text-[#991B1B]">{reasonError}</p>}
                </div>
                <div className="flex justify-end gap-2">
                  <Button variant="outline" size="sm" onClick={() => setReasonModal(null)}>
                    Cancel
                  </Button>
                  <Button
                    variant="danger"
                    size="sm"
                    loading={actionBusyId === reasonModal.id}
                    onClick={() => {
                      if (reasonText.trim().length < 5) {
                        setReasonError('Please enter at least 5 characters.');
                        return;
                      }
                      void submitVerification(
                        reasonModal.id,
                        reasonModal.targetStatus,
                        reasonText.trim()
                      );
                    }}
                  >
                    Confirm {reasonModal.targetStatus}
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </AdminLayout>
  );
}
