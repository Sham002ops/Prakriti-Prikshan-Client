import { useCallback, useEffect, useState } from 'react';
import { FilePlus2, Search, Stethoscope } from 'lucide-react';
import { Link } from 'react-router-dom';
import { apiClient, extractApiErrorMessage } from '../../Config';
import { VerifiedDoctorGate } from '../../components/doctor/VerifiedDoctorGate';
import { PageHeader } from '../../components/dashboard/BentoGrid';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Card, CardContent } from '../../components/ui/Card';
import { PatientAvatar } from '../../components/ui/PatientAvatar';
import { EmptyState, ErrorState, LoadingSkeleton } from '../../components/ui/States';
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
    void loadConsultations();
  }, [loadConsultations]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(1);
    setSearchQuery(searchInput.trim());
  };

  return (
    <DoctorLayout title="Consultations" breadcrumb="Practitioner Workspace / Consultations">
      <VerifiedDoctorGate>
        <div className="space-y-6">
          <PageHeader
            title="Clinical Consultations"
            subtitle="Review draft intakes and completed practitioner notes."
            actions={
              <Link to="/doctor/consultations/new">
                <Button variant="dark" leftIcon={<FilePlus2 className="h-4 w-4" />}>
                  Start Consultation
                </Button>
              </Link>
            }
          />

          <Card>
            <CardContent className="p-4 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
              <form onSubmit={handleSearch} className="flex flex-1 gap-2 max-w-md">
                <div className="relative flex-1">
                  <Search className="h-4 w-4 text-[#627580] absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="search"
                    aria-label="Search consultations"
                    placeholder="Search patient, complaints, notes..."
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
                {(['ALL', 'DRAFT', 'COMPLETED'] as const).map((tab) => (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => {
                      setStatusFilter(tab);
                      setPage(1);
                    }}
                    className={`px-3.5 py-1.5 text-xs font-medium rounded-full transition-colors cursor-pointer ${
                      statusFilter === tab
                        ? 'dark-charcoal-gradient text-white'
                        : 'text-[#627580] hover:text-[#202E35]'
                    }`}
                  >
                    {tab === 'ALL' ? 'All' : tab === 'DRAFT' ? 'Drafts' : 'Completed'}
                  </button>
                ))}
              </div>
            </CardContent>
          </Card>

          {loading ? (
            <Card>
              <CardContent>
                <LoadingSkeleton rows={5} />
              </CardContent>
            </Card>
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
            <Card className="overflow-hidden">
              <div className="divide-y divide-[#E5E9E7]">
                {items.map((c) => {
                  const patientName = c.patientProfile?.fullName || 'Patient';
                  return (
                    <div
                      key={c.id}
                      className="p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 hover:bg-white/45 transition-colors"
                    >
                      <div className="flex items-start gap-3.5 min-w-0">
                        <PatientAvatar name={patientName} size="md" />
                        <div className="space-y-1 min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <Link
                              to={`/doctor/consultations/${c.id}`}
                              className="text-sm font-semibold text-[#202E35] hover:text-[#28654D]"
                            >
                              {patientName}
                            </Link>
                            <Badge variant={c.status === 'COMPLETED' ? 'success' : 'lavender'} dot>
                              {c.status}
                            </Badge>
                            <span className="text-xs text-[#627580]">
                              {formatShortDate(c.consultationDate)}
                            </span>
                          </div>
                          <p className="text-sm text-[#627580] line-clamp-2">{c.chiefComplaints}</p>
                          {c.followUpDate && (
                            <p className="text-xs text-[#98A29E]">
                              Target Follow-up: {formatShortDate(c.followUpDate)}
                            </p>
                          )}
                        </div>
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
                          <Button size="sm" variant="secondary">
                            {c.status === 'DRAFT' ? 'Continue Draft' : 'View / Update'}
                          </Button>
                        </Link>
                      </div>
                    </div>
                  );
                })}
              </div>

              {pagination.totalPages > 1 && (
                <div className="px-5 py-3.5 border-t border-[#202E35]/10 flex items-center justify-between text-xs text-[#627580] bg-white/60/50">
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
