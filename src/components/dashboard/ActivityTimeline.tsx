import React, { useMemo, useState } from 'react';
import { Calendar } from 'lucide-react';
import { Link } from 'react-router-dom';
import { formatDateTime } from '../../types/clinical';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/Card';
import { PatientAvatar } from '../ui/PatientAvatar';
import { EmptyState } from '../ui/States';

export type TimelineCategory = 'ALL' | 'PATIENT' | 'CONSULTATION' | 'APPOINTMENT' | 'FOLLOW_UP';

export interface TimelineEventItem {
  id: string;
  category: Exclude<TimelineCategory, 'ALL'>;
  title: string;
  patientName: string;
  patientId?: string;
  timestamp: string;
  detail?: string;
  to?: string;
}

const CATEGORY_DOT: Record<Exclude<TimelineCategory, 'ALL'>, string> = {
  PATIENT: 'bg-[#24C78E]',
  CONSULTATION: 'bg-[#A78BFA]',
  APPOINTMENT: 'bg-[#35C4D8]',
  FOLLOW_UP: 'bg-[#EABF52]',
};

const CATEGORY_BADGE: Record<Exclude<TimelineCategory, 'ALL'>, string> = {
  PATIENT: 'bg-[#E8FAF3] text-[#157350]',
  CONSULTATION: 'bg-[#F3F0FF] text-[#6143BA]',
  APPOINTMENT: 'bg-[#E8F8FB] text-[#177483]',
  FOLLOW_UP: 'bg-[#FDF6E2] text-[#8F650D]',
};

const CATEGORY_LABELS: Array<{ id: TimelineCategory; label: string }> = [
  { id: 'ALL', label: 'All' },
  { id: 'PATIENT', label: 'Patients' },
  { id: 'CONSULTATION', label: 'Consultations' },
  { id: 'APPOINTMENT', label: 'Appointments' },
  { id: 'FOLLOW_UP', label: 'Follow-ups' },
];

export const ActivityTimeline: React.FC<{
  events: TimelineEventItem[];
  title?: string;
}> = ({ events, title = 'Activity Timeline' }) => {
  const [filter, setFilter] = useState<TimelineCategory>('ALL');

  const counts = useMemo(() => {
    const map: Record<TimelineCategory, number> = {
      ALL: events.length,
      PATIENT: 0,
      CONSULTATION: 0,
      APPOINTMENT: 0,
      FOLLOW_UP: 0,
    };
    for (const ev of events) {
      map[ev.category] += 1;
    }
    return map;
  }, [events]);

  const filtered = useMemo(
    () => (filter === 'ALL' ? events : events.filter((e) => e.category === filter)).slice(0, 8),
    [events, filter]
  );

  return (
    <Card className="h-full flex flex-col">
      <CardHeader className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <CardTitle>{title}</CardTitle>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {CATEGORY_LABELS.map((cat) => {
            const active = filter === cat.id;
            const count = counts[cat.id];
            const pillClass =
              cat.id === 'ALL'
                ? 'bg-[#F0F3F2] text-[#202927]'
                : CATEGORY_BADGE[cat.id];
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setFilter(cat.id)}
                className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-medium transition-all cursor-pointer border ${
                  active
                    ? 'border-[#203032] bg-[#203032] text-white'
                    : 'border-[#E5E9E7] bg-white text-[#737E7A] hover:text-[#202927]'
                }`}
              >
                <span
                  className={`inline-flex h-4 min-w-[16px] items-center justify-center rounded-full px-1 text-[10px] font-semibold ${
                    active ? 'bg-white/20 text-white' : pillClass
                  }`}
                >
                  {count}
                </span>
                <span>{cat.label}</span>
              </button>
            );
          })}
        </div>
      </CardHeader>

      <CardContent className="flex-1">
        {filtered.length === 0 ? (
          <EmptyState
            title="No clinical activity yet"
            description="Patient registrations, consultations, appointments, and follow-ups appear chronologically here."
          />
        ) : (
          <ol className="relative space-y-5 before:absolute before:left-[7px] before:top-2 before:bottom-2 before:w-px before:bg-[#E5E9E7]">
            {filtered.map((ev) => (
              <li key={ev.id} className="relative pl-7">
                <span
                  aria-hidden="true"
                  className={`absolute left-0 top-1.5 h-3.5 w-3.5 rounded-full ring-4 ring-white ${
                    CATEGORY_DOT[ev.category]
                  }`}
                />
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                  <div className="min-w-0 space-y-1.5">
                    {ev.to ? (
                      <Link
                        to={ev.to}
                        className="text-sm font-semibold text-[#202927] hover:text-[#28654D] block truncate"
                      >
                        {ev.title}
                      </Link>
                    ) : (
                      <p className="text-sm font-semibold text-[#202927] truncate">{ev.title}</p>
                    )}

                    <div className="flex flex-wrap items-center gap-2">
                      <span className="inline-flex items-center gap-1.5 rounded-lg bg-[#203032] px-2.5 py-1 text-[11px] font-medium text-white">
                        <Calendar className="h-3 w-3 text-[#98A29E]" aria-hidden="true" />
                        {formatDateTime(ev.timestamp)}
                      </span>
                      {ev.patientId ? (
                        <Link
                          to={`/doctor/patients/${ev.patientId}`}
                          className="inline-flex items-center gap-1.5 text-xs text-[#737E7A] hover:text-[#202927]"
                        >
                          <PatientAvatar name={ev.patientName} size="sm" className="h-6 w-6 text-[10px]" />
                          <span className="truncate max-w-[160px]">{ev.patientName}</span>
                        </Link>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 text-xs text-[#737E7A]">
                          <PatientAvatar name={ev.patientName} size="sm" className="h-6 w-6 text-[10px]" />
                          <span className="truncate max-w-[160px]">{ev.patientName}</span>
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </li>
            ))}
          </ol>
        )}
      </CardContent>
    </Card>
  );
};
