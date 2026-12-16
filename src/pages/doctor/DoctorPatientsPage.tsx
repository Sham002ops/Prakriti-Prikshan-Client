import { useCallback, useEffect, useState } from 'react';
import { Archive, ArchiveRestore, Edit3, Eye, Search, UserPlus, Users } from 'lucide-react';
import { Link } from 'react-router-dom';
import { apiClient, extractApiErrorMessage } from '../../Config';
import { VerifiedDoctorGate } from '../../components/doctor/VerifiedDoctorGate';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Card, CardContent } from '../../components/ui/Card';
import { EmptyState, ErrorState, PageLoader } from '../../components/ui/States';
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
    loadPatients();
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
        <div className="space-y-5">
          {/* Toolbar */}
          <Card>
            <CardContent className="p-4 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
              <form onSubmit={handleSearchSubmit} className="flex flex-1 gap-2 max-w-md">
                <div className="relative flex-1">
                  <Search className="h-4 w-4 text-[#64756B] absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="search"
                    aria-label="Search patients"
                    placeholder="Search name, contact, email, occupation..."
                    value={searchInput}
                    onChange={(e) => setSearchInput(e.target.value)}
                    className="w-full h-10 rounded-[10px] border border-[#DCE5DE] bg-white pl-9 pr-3 text-sm text-[#20332B] placeholder-[#8A9A91] focus:border-[#28654D] focus:outline-none"
                  />
                </div>
                <Button type="submit" variant="outline" size="md">
                  Search
                </Button>
              </form>

              <div className="flex flex-wrap items-center gap-2">
                <div className="inline-flex rounded-[10px] border border-[#DCE5DE] bg-[#F7F9F6] p-0.5">
                  {(['active', 'archived', 'all'] as const).map((tab) => (
                    <button
                      key={tab}
                      type="button"
                      onClick={() => {
                        setStatusFilter(tab);
                        setPage(1);
                      }}
                      className={`px-3 py-1.5 text-xs font-medium rounded-lg capitalize transition-colors ${
                        statusFilter === tab
                          ? 'bg-white text-[#20332B] shadow-xs'
                          : 'text-[#64756B] hover:text-[#20332B]'
                      }`}
                    >
                      {tab}
                    </button>
                  ))}
                </div>

                <Link to="/doctor/patients/new">
                  <Button size="md" leftIcon={<UserPlus className="h-4 w-4" />}>
                    Add Patient
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>

          {actionError && (
            <div className="rounded-xl border border-[#F5BDBD] bg-[#FDECEC] px-4 py-3 text-sm text-[#991B1B]">
              {actionError}
            </div>
          )}

          {confirmArchivePatient && (
            <Card className="border-[#F6D7A7] bg-[#FEF5E7]">
              <CardContent className="p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                <div className="text-sm text-[#7C4910]">
                  Archive <strong>{confirmArchivePatient.fullName}</strong>? Historical notes and consultations are preserved and can be restored anytime from the Archived filter.
                </div>
                <div className="flex gap-2 shrink-0">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => setConfirmArchivePatient(null)}
                    disabled={mutatingId === confirmArchivePatient.id}
                  >
                    Cancel
                  </Button>
                  <Button
                    size="sm"
                    variant="danger"
                    loading={mutatingId === confirmArchivePatient.id}
                    onClick={() => handleArchive(confirmArchivePatient)}
                  >
                    Confirm Archive
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}

          {loading ? (
            <PageLoader message="Loading patient records..." />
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
            <Card>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-[#DCE5DE] bg-[#F7F9F6] text-xs font-medium text-[#64756B]">
                      <th className="py-3 px-4">Patient</th>
                      <th className="py-3 px-4">Demographics</th>
                      <th className="py-3 px-4">Contact</th>
                      <th className="py-3 px-4">Registered</th>
                      <th className="py-3 px-4">Status</th>
                      <th className="py-3 px-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#DCE5DE] text-sm">
                    {patients.map((patient) => (
                      <tr key={patient.id} className="hover:bg-[#F7F9F6]/60">
                        <td className="py-3.5 px-4">
                          <Link
                            to={`/doctor/patients/${patient.id}`}
                            className="font-medium text-[#20332B] hover:text-[#28654D]"
                          >
                            {patient.fullName}
                          </Link>
                          {patient.occupation && (
                            <p className="text-xs text-[#64756B]">{patient.occupation}</p>
                          )}
                        </td>
                        <td className="py-3.5 px-4 text-[#4A5C52]">
                          {[patient.age != null ? `${patient.age} yrs` : null, patient.gender || null]
                            .filter(Boolean)
                            .join(' · ') || '—'}
                        </td>
                        <td className="py-3.5 px-4 text-[#4A5C52]">
                          <div>{patient.contactNumber || '—'}</div>
                          {patient.email && (
                            <div className="text-xs text-[#64756B]">{patient.email}</div>
                          )}
                        </td>
                        <td className="py-3.5 px-4 text-xs text-[#64756B]">
                          {formatShortDate(patient.createdAt)}
                        </td>
                        <td className="py-3.5 px-4">
                          <Badge variant={patient.status === 'ACTIVE' ? 'success' : 'neutral'}>
                            {patient.status}
                          </Badge>
                        </td>
                        <td className="py-3.5 px-4">
                          <div className="flex items-center justify-end gap-1.5">
                            <Link to={`/doctor/patients/${patient.id}`}>
                              <Button size="sm" variant="outline" leftIcon={<Eye className="h-3.5 w-3.5" />}>
                                Profile
                              </Button>
                            </Link>
                            <Link to={`/doctor/patients/${patient.id}/edit`}>
                              <Button size="sm" variant="ghost" aria-label={`Edit ${patient.fullName}`}>
                                <Edit3 className="h-3.5 w-3.5" />
                              </Button>
                            </Link>
                            {patient.status === 'ACTIVE' ? (
                              <Button
                                size="sm"
                                variant="ghost"
                                aria-label={`Archive ${patient.fullName}`}
                                onClick={() => setConfirmArchivePatient(patient)}
                              >
                                <Archive className="h-3.5 w-3.5 text-[#9A5B13]" />
                              </Button>
                            ) : (
                              <Button
                                size="sm"
                                variant="ghost"
                                aria-label={`Restore ${patient.fullName}`}
                                loading={mutatingId === patient.id}
                                onClick={() => handleRestore(patient)}
                              >
                                <ArchiveRestore className="h-3.5 w-3.5 text-[#28654D]" />
                              </Button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Pagination */}
              {pagination.totalPages > 1 && (
                <div className="px-4 py-3 border-t border-[#DCE5DE] flex items-center justify-between text-xs text-[#64756B]">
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
              )}
            </Card>
          )}
        </div>
      </VerifiedDoctorGate>
    </DoctorLayout>
  );
}
