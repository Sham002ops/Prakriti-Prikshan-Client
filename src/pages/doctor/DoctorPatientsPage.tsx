import { useCallback, useEffect, useState } from 'react';
import { Archive, ArchiveRestore, Edit3, Eye, Search, UserPlus, Users } from 'lucide-react';
import { Link } from 'react-router-dom';
import { apiClient, extractApiErrorMessage } from '../../Config';
import { VerifiedDoctorGate } from '../../components/doctor/VerifiedDoctorGate';
import { PageHeader } from '../../components/dashboard/BentoGrid';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Card, CardContent } from '../../components/ui/Card';
import { ConfirmDialog } from '../../components/ui/ConfirmDialog';
import { DataTable } from '../../components/ui/DataTable';
import { PatientAvatar } from '../../components/ui/PatientAvatar';
import { EmptyState, ErrorState, LoadingSkeleton } from '../../components/ui/States';
import { DoctorLayout } from '../../layouts/DoctorLayout';
import { PaginationMeta, PatientSummary, formatShortDate } from '../../types/clinical';

export default function DoctorPatientsPage() {
  const [patients, setPatients] = useState<PatientSummary[]>([]);
  const [pagination, setPagination] = useState<PaginationMeta>({
    page: 1,
    limit: 12,
    total: 0,
    totalPages: 1,
  });
  const [searchInput, setSearchInput] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'active' | 'archived' | 'all'>('active');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [confirmArchivePatient, setConfirmArchivePatient] = useState<PatientSummary | null>(null);
  const [mutatingId, setMutatingId] = useState<string | null>(null);

  const loadPatients = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await apiClient.get<{ items: PatientSummary[]; pagination: PaginationMeta }>(
        '/api/patients',
        {
          params: {
            search: searchQuery || undefined,
            status: statusFilter,
            page,
            limit: 12,
          },
        }
      );
      setPatients(res.data.items || []);
      if (res.data.pagination) setPagination(res.data.pagination);
    } catch (err) {
      setError(extractApiErrorMessage(err, 'Unable to load authorized patients.'));
    } finally {
      setLoading(false);
    }
  }, [page, searchQuery, statusFilter]);

  useEffect(() => {
    void loadPatients();
  }, [loadPatients]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(1);
    setSearchQuery(searchInput.trim());
  };

  const handleArchive = async (patient: PatientSummary) => {
    setMutatingId(patient.id);
    setActionError(null);
    try {
      await apiClient.delete(`/api/patients/${patient.id}`);
      setConfirmArchivePatient(null);
      await loadPatients();
    } catch (err) {
      setActionError(extractApiErrorMessage(err, 'Failed to archive patient record.'));
    } finally {
      setMutatingId(null);
    }
  };

  const handleRestore = async (patient: PatientSummary) => {
    setMutatingId(patient.id);
    setActionError(null);
    try {
      await apiClient.post(`/api/patients/${patient.id}/restore`);
      await loadPatients();
    } catch (err) {
      setActionError(extractApiErrorMessage(err, 'Failed to restore patient record.'));
    } finally {
      setMutatingId(null);
    }
  };

  return (
    <DoctorLayout title="Patients" breadcrumb="Practitioner Workspace / Patients">
      <VerifiedDoctorGate>
        <div className="space-y-6">
          <PageHeader
            title="Patient Directory"
            subtitle="Search, view, update, and manage clinic patient records."
            actions={
              <Link to="/doctor/patients/new">
                <Button variant="dark" leftIcon={<UserPlus className="h-4 w-4" />}>
                  Add Patient
                </Button>
              </Link>
            }
          />

          {/* Toolbar */}
          <Card>
            <CardContent className="p-4 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
              <form onSubmit={handleSearchSubmit} className="flex flex-1 gap-2 max-w-md">
                <div className="relative flex-1">
                  <Search className="h-4 w-4 text-[#627580] absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="search"
                    aria-label="Search patients"
                    placeholder="Search name, contact, email, occupation..."
                    value={searchInput}
                    onChange={(e) => setSearchInput(e.target.value)}
                    className="w-full h-10 rounded-full border border-[#202E35]/10 bg-white/60 pl-10 pr-4 text-sm text-[#202E35] placeholder-[#98A29E] focus:bg-white focus:border-[#28654D] focus:outline-none"
                  />
                </div>
                <Button type="submit" variant="secondary">
                  Search
                </Button>
              </form>

              <div className="inline-flex rounded-full border border-[#202E35]/10 bg-white/60 p-1 self-start lg:self-auto">
                {(['active', 'archived', 'all'] as const).map((tab) => (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => {
                      setStatusFilter(tab);
                      setPage(1);
                    }}
                    className={`px-3.5 py-1.5 text-xs font-medium rounded-full capitalize transition-colors cursor-pointer ${
                      statusFilter === tab
                        ? 'dark-charcoal-gradient text-white'
                        : 'text-[#627580] hover:text-[#202E35]'
                    }`}
                  >
                    {tab}
                  </button>
                ))}
              </div>
            </CardContent>
          </Card>

          {actionError && (
            <div className="rounded-2xl border border-[#F7CACA] bg-[#FDECEC] px-4 py-3 text-sm text-[#B53434]">
              {actionError}
            </div>
          )}

          <ConfirmDialog
            open={Boolean(confirmArchivePatient)}
            title={`Archive ${confirmArchivePatient?.fullName ?? 'patient'}?`}
            description="Historical notes and consultations are preserved and can be restored anytime from the Archived filter."
            confirmLabel="Confirm Archive"
            loading={mutatingId === confirmArchivePatient?.id}
            onCancel={() => setConfirmArchivePatient(null)}
            onConfirm={() => {
              if (confirmArchivePatient) void handleArchive(confirmArchivePatient);
            }}
          />

          {loading ? (
            <Card>
              <CardContent>
                <LoadingSkeleton rows={5} />
              </CardContent>
            </Card>
          ) : error ? (
            <ErrorState message={error} onRetry={loadPatients} />
          ) : patients.length === 0 ? (
            <EmptyState
              icon={<Users className="h-5 w-5" />}
              title={searchQuery ? 'No matching patients found' : 'No patient records yet'}
              description={
                searchQuery
                  ? 'Try adjusting your search keywords or switching the status filter.'
                  : 'Create your first clinic patient profile to track consultations, Vikriti notes, appointments, and follow-ups.'
              }
              action={
                !searchQuery ? (
                  <Link to="/doctor/patients/new">
                    <Button leftIcon={<UserPlus className="h-4 w-4" />}>Add Patient</Button>
                  </Link>
                ) : (
                  <Button
                    variant="outline"
                    onClick={() => {
                      setSearchInput('');
                      setSearchQuery('');
                      setPage(1);
                    }}
                  >
                    Clear Search
                  </Button>
                )
              }
            />
          ) : (
            <DataTable>
              <thead>
                <tr className="border-b border-[#202E35]/10 bg-white/60/80 text-[11px] uppercase tracking-wider font-semibold text-[#627580]">
                  <th className="py-3.5 px-5">Patient</th>
                  <th className="py-3.5 px-4">Demographics</th>
                  <th className="py-3.5 px-4">Contact</th>
                  <th className="py-3.5 px-4">Registered</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5E9E7] text-sm">
                {patients.map((patient) => {
                  const patientStatus =
                    patient.status ?? (patient.archivedAt ? 'ARCHIVED' : 'ACTIVE');
                  return (
                  <tr key={patient.id} className="hover:bg-white/45 transition-colors">
                    <td className="py-3.5 px-5">
                      <div className="flex items-center gap-3">
                        <PatientAvatar name={patient.fullName} size="sm" />
                        <div className="min-w-0">
                          <Link
                            to={`/doctor/patients/${patient.id}`}
                            className="font-medium text-[#202E35] hover:text-[#28654D] block truncate"
                          >
                            {patient.fullName}
                          </Link>
                          {patient.occupation && (
                            <p className="text-xs text-[#627580] truncate">{patient.occupation}</p>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="py-3.5 px-4 text-[#627580]">
                      {[patient.age != null ? `${patient.age} yrs` : null, patient.gender || null]
                        .filter(Boolean)
                        .join(' · ') || '—'}
                    </td>
                    <td className="py-3.5 px-4 text-[#627580]">
                      <div>{patient.contactNumber || '—'}</div>
                      {patient.email && (
                        <div className="text-xs text-[#98A29E]">{patient.email}</div>
                      )}
                    </td>
                    <td className="py-3.5 px-4 text-xs text-[#627580]">
                      {formatShortDate(patient.createdAt)}
                    </td>
                    <td className="py-3.5 px-4">
                      <Badge
                        variant={patientStatus === 'ACTIVE' ? 'success' : 'neutral'}
                        dot
                      >
                        {patientStatus}
                      </Badge>
                    </td>
                    <td className="py-3.5 px-5">
                      <div className="flex items-center justify-end gap-1.5">
                        <Link to={`/doctor/patients/${patient.id}`}>
                          <Button
                            size="sm"
                            variant="secondary"
                            leftIcon={<Eye className="h-3.5 w-3.5" />}
                          >
                            Profile
                          </Button>
                        </Link>
                        <Link to={`/doctor/patients/${patient.id}/edit`}>
                          <Button
                            size="sm"
                            variant="ghost"
                            aria-label={`Edit ${patient.fullName}`}
                          >
                            <Edit3 className="h-3.5 w-3.5" />
                          </Button>
                        </Link>
                        {patientStatus === 'ACTIVE' ? (
                          <Button
                            size="sm"
                            variant="ghost"
                            aria-label={`Archive ${patient.fullName}`}
                            onClick={() => setConfirmArchivePatient(patient)}
                          >
                            <Archive className="h-3.5 w-3.5 text-[#8F650D]" />
                          </Button>
                        ) : (
                          <Button
                            size="sm"
                            variant="ghost"
                            aria-label={`Restore ${patient.fullName}`}
                            loading={mutatingId === patient.id}
                            onClick={() => void handleRestore(patient)}
                          >
                            <ArchiveRestore className="h-3.5 w-3.5 text-[#28654D]" />
                          </Button>
                        )}
                      </div>
                    </td>
                  </tr>
                  );
                })}
              </tbody>
              {pagination.totalPages > 1 && (
                <tfoot>
                  <tr>
                    <td colSpan={6} className="px-5 py-3.5 border-t border-[#202E35]/10 bg-white/60/50">
                      <div className="flex items-center justify-between text-xs text-[#627580]">
                        <span>
                          Page {pagination.page} of {pagination.totalPages} ({pagination.total} total)
                        </span>
                        <div className="flex gap-2">
                          <Button
                            size="sm"
                            variant="outline"
                            disabled={pagination.page <= 1}
                            onClick={() => setPage((p) => Math.max(1, p - 1))}
                          >
                            Previous
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            disabled={pagination.page >= pagination.totalPages}
                            onClick={() => setPage((p) => Math.min(pagination.totalPages, p + 1))}
                          >
                            Next
                          </Button>
                        </div>
                      </div>
                    </td>
                  </tr>
                </tfoot>
              )}
            </DataTable>
          )}
        </div>
      </VerifiedDoctorGate>
    </DoctorLayout>
  );
}
