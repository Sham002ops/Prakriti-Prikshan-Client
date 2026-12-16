import { useCallback, useEffect, useState } from 'react';
import { FilePlus2, Search, Stethoscope } from 'lucide-react';
import { Link } from 'react-router-dom';
import { apiClient, extractApiErrorMessage } from '../../Config';
import { VerifiedDoctorGate } from '../../components/doctor/VerifiedDoctorGate';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Card, CardContent } from '../../components/ui/Card';
import { EmptyState, ErrorState, PageLoader } from '../../components/ui/States';
import { DoctorLayout } from '../../layouts/DoctorLayout';
import { ConsultationItem, PaginationMeta, formatShortDate } from '../../types/clinical';

export default function DoctorConsultationsPage() {
  const [items, setItems] = useState<ConsultationItem[]>([]);
  const [pagination, setPagination] = useState<PaginationMeta>({
    page: 1,
    limit: 12,
    total: 0,
    totalPages: 1,
  });
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'DRAFT' | 'COMPLETED'>('ALL');
  const [searchInput, setSearchInput] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadConsultations = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await apiClient.get<{ items: ConsultationItem[]; pagination: PaginationMeta }>(
        '/api/consultations',
        {
          params: {
            status: statusFilter,
            search: searchQuery || undefined,
            page,
            limit: 12,
          },
        }
      );
      setItems(res.data.items || []);
      if (res.data.pagination) setPagination(res.data.pagination);
    } catch (err) {
      setError(extractApiErrorMessage(err, 'Unable to load consultations.'));
    } finally {
      setLoading(false);
    }
  }, [page, searchQuery, statusFilter]);

  useEffect(() => {
    loadConsultations();
  }, [loadConsultations]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(1);
    setSearchQuery(searchInput.trim());
  };

  return (
    <DoctorLayout title="Consultations" breadcrumb="Practitioner Workspace / Consultations">
      <VerifiedDoctorGate>
        <div className="space-y-5">
          <Card>
            <CardContent className="p-4 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
              <form onSubmit={handleSearch} className="flex flex-1 gap-2 max-w-md">
                <div className="relative flex-1">
                  <Search className="h-4 w-4 text-[#64756B] absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="search"
                    aria-label="Search consultations"
                    placeholder="Search patient, complaints, notes..."
                    value={searchInput}
                    onChange={(e) => setSearchInput(e.target.value)}
                    className="w-full h-10 rounded-[10px] border border-[#DCE5DE] bg-white pl-9 pr-3 text-sm text-[#20332B] placeholder-[#8A9A91] focus:border-[#28654D] focus:outline-none"
                  />
                </div>
                <Button type="submit" variant="outline">
                  Search
                </Button>
              </form>

              <div className="flex flex-wrap items-center gap-2">
                <div className="inline-flex rounded-[10px] border border-[#DCE5DE] bg-[#F7F9F6] p-0.5">
                  {(['ALL', 'DRAFT', 'COMPLETED'] as const).map((tab) => (
                    <button
                      key={tab}
                      type="button"
                      onClick={() => {
                        setStatusFilter(tab);
                        setPage(1);
                      }}
                      className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors ${
                        statusFilter === tab
                          ? 'bg-white text-[#20332B] shadow-xs'
                          : 'text-[#64756B] hover:text-[#20332B]'
                      }`}
                    >
                      {tab === 'ALL' ? 'All' : tab === 'DRAFT' ? 'Drafts' : 'Completed'}
                    </button>
                  ))}
                </div>

                <Link to="/doctor/consultations/new">
                  <Button leftIcon={<FilePlus2 className="h-4 w-4" />}>Start Consultation</Button>
                </Link>
              </div>
            </CardContent>
          </Card>

          {loading ? (
            <PageLoader message="Loading consultations..." />
          ) : error ? (
            <ErrorState message={error} onRetry={loadConsultations} />
          ) : items.length === 0 ? (
            <EmptyState
              icon={<Stethoscope className="h-5 w-5" />}
              title="No consultations found"
              description="Create a structured draft or completed consultation for any authorized clinic patient."
              action={
                <Link to="/doctor/consultations/new">
                  <Button leftIcon={<FilePlus2 className="h-4 w-4" />}>Start Consultation</Button>
                </Link>
              }
            />
          ) : (
            <Card>
              <div className="divide-y divide-[#DCE5DE]">
                {items.map((c) => (
                  <div
                    key={c.id}
                    className="p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 hover:bg-[#F7F9F6]/60"
                  >
                    <div className="space-y-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <Link
                          to={`/doctor/consultations/${c.id}`}
                          className="text-sm font-semibold text-[#20332B] hover:text-[#28654D]"
                        >
                          {c.patientProfile?.fullName || 'Patient'}
                        </Link>
                        <Badge variant={c.status === 'COMPLETED' ? 'success' : 'neutral'}>
                          {c.status}
                        </Badge>
                        <span className="text-xs text-[#64756B]">
                          {formatShortDate(c.consultationDate)}
                        </span>
                      </div>
                      <p className="text-sm text-[#4A5C52] line-clamp-2">{c.chiefComplaints}</p>
                      {c.followUpDate && (
                        <p className="text-xs text-[#64756B]">
                          Target Follow-up: {formatShortDate(c.followUpDate)}
                        </p>
                      )}
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      {c.patientProfile && (
                        <Link to={`/doctor/patients/${c.patientProfile.id}`}>
                          <Button size="sm" variant="ghost">
                            Patient
                          </Button>
                        </Link>
                      )}
                      <Link to={`/doctor/consultations/${c.id}`}>
                        <Button size="sm" variant="outline">
                          {c.status === 'DRAFT' ? 'Continue Draft' : 'View / Update'}
                        </Button>
                      </Link>
                    </div>
                  </div>
                ))}
              </div>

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
