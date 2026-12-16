import React, { useMemo, useState } from 'react';
import { CalendarPlus, ChevronLeft, ChevronRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { AppointmentItem, AppointmentStatus } from '../../types/clinical';
import { Badge } from '../ui/Badge';
import { Button } from '../ui/Button';
import { Card, CardContent } from '../ui/Card';

const WEEKDAYS = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];

function toDateKey(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function getStatusDotColor(status: AppointmentStatus): string {
  if (status === 'COMPLETED') return 'bg-[#24C78E]';
  if (status === 'SCHEDULED') return 'bg-[#35C4D8]';
  return 'bg-[#EF6464]';
}

export const CalendarWidget: React.FC<{
  appointments: AppointmentItem[];
  onSelectDate?: (dateKey: string) => void;
}> = ({ appointments, onSelectDate }) => {
  const today = useMemo(() => new Date(), []);
  const todayKey = toDateKey(today);

  const [viewMonth, setViewMonth] = useState(
    () => new Date(today.getFullYear(), today.getMonth(), 1)
  );
  const [selectedKey, setSelectedKey] = useState<string>(todayKey);

  const appointmentsByDate = useMemo(() => {
    const map = new Map<string, AppointmentItem[]>();
    for (const appt of appointments) {
      const dt = new Date(appt.scheduledAt);
      if (Number.isNaN(dt.getTime())) continue;
      const key = toDateKey(dt);
      const list = map.get(key) || [];
      list.push(appt);
      map.set(key, list);
    }
    return map;
  }, [appointments]);

  const calendarCells = useMemo(() => {
    const year = viewMonth.getFullYear();
    const month = viewMonth.getMonth();
    const firstWeekday = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const prevMonthDays = new Date(year, month, 0).getDate();

    const cells: Array<{
      date: Date;
      key: string;
      day: number;
      inMonth: boolean;
    }> = [];

    for (let i = firstWeekday - 1; i >= 0; i--) {
      const d = new Date(year, month - 1, prevMonthDays - i);
      cells.push({ date: d, key: toDateKey(d), day: d.getDate(), inMonth: false });
    }
    for (let day = 1; day <= daysInMonth; day++) {
      const d = new Date(year, month, day);
      cells.push({ date: d, key: toDateKey(d), day, inMonth: true });
    }
    const remaining = (7 - (cells.length % 7)) % 7;
    for (let day = 1; day <= remaining; day++) {
      const d = new Date(year, month + 1, day);
      cells.push({ date: d, key: toDateKey(d), day, inMonth: false });
    }
    return cells;
  }, [viewMonth]);

  const selectedAppointments = appointmentsByDate.get(selectedKey) || [];
  const monthLabel = viewMonth.toLocaleDateString(undefined, {
    month: 'short',
    year: 'numeric',
  });

  const handleSelectDay = (key: string) => {
    setSelectedKey(key);
    onSelectDate?.(key);
  };

  return (
    <Card className="h-full flex flex-col">
      <CardContent className="p-6 flex-1 flex flex-col justify-between gap-5">
        <div>
          <div className="flex items-center justify-between mb-4">
            <button
              type="button"
              aria-label="Previous month"
              onClick={() =>
                setViewMonth((d) => new Date(d.getFullYear(), d.getMonth() - 1, 1))
              }
              className="h-8 w-8 rounded-full border border-white/75 bg-white/70 flex items-center justify-center text-[#627580] hover:bg-white hover:text-[#202E35] transition-colors cursor-pointer"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <h3 className="text-sm font-semibold text-[#202E35]">{monthLabel}</h3>
            <button
              type="button"
              aria-label="Next month"
              onClick={() =>
                setViewMonth((d) => new Date(d.getFullYear(), d.getMonth() + 1, 1))
              }
              className="h-8 w-8 rounded-full border border-white/75 bg-white/70 flex items-center justify-center text-[#627580] hover:bg-white hover:text-[#202E35] transition-colors cursor-pointer"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>

          <div className="grid grid-cols-7 gap-y-1 text-center mb-2">
            {WEEKDAYS.map((wd, idx) => (
              <span
                key={`${wd}-${idx}`}
                className="text-[11px] font-medium text-[#627580] py-1"
              >
                {wd}
              </span>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-y-1 text-center">
            {calendarCells.map((cell) => {
              const dayAppts = appointmentsByDate.get(cell.key) || [];
              const isToday = cell.key === todayKey;
              const isSelected = cell.key === selectedKey;
              const isSunday = cell.date.getDay() === 0;

              return (
                <button
                  key={cell.key}
                  type="button"
                  onClick={() => handleSelectDay(cell.key)}
                  className={`relative mx-auto flex h-9 w-9 flex-col items-center justify-center rounded-full text-xs transition-all cursor-pointer ${
                    isSelected
                      ? 'dark-charcoal-gradient text-white font-semibold'
                      : isToday
                      ? 'ring-1.5 ring-[#EABF52] bg-white/60 text-[#202E35] font-semibold'
                      : !cell.inMonth
                      ? 'text-[#627580]/55 hover:bg-white/50'
                      : isSunday
                      ? 'text-[#D64949] hover:bg-white/60'
                      : 'text-[#202E35] hover:bg-white/70'
                  }`}
                >
                  <span>{cell.day}</span>
                  {dayAppts.length > 0 && (
                    <span className="absolute bottom-1 flex gap-0.5" aria-hidden="true">
                      {dayAppts.slice(0, 3).map((a) => (
                        <span
                          key={a.id}
                          className={`h-1 w-1 rounded-full ${getStatusDotColor(a.status)}`}
                        />
                      ))}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Selected Day Schedule Summary */}
        <div className="border-t border-[#202E35]/10 pt-4 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-semibold text-[#202E35]">
              {selectedKey === todayKey
                ? "Today's Schedule"
                : new Date(`${selectedKey}T12:00:00`).toLocaleDateString(undefined, {
                    month: 'short',
                    day: 'numeric',
                  })}
            </p>
            <Link to="/doctor/appointments?new=1">
              <Button size="sm" variant="secondary" leftIcon={<CalendarPlus className="h-3.5 w-3.5" />}>
                Schedule
              </Button>
            </Link>
          </div>

          {selectedAppointments.length > 0 ? (
            <div className="space-y-2 max-h-40 overflow-y-auto pr-1">
              {selectedAppointments.map((appt) => (
                <Link
                  key={appt.id}
                  to={`/doctor/patients/${appt.patientProfileId}`}
                  className="flex items-center justify-between gap-2 rounded-2xl bg-white/80 hover:bg-white px-3 py-2 text-xs transition-colors border border-white/80"
                >
                  <div className="min-w-0">
                    <p className="font-medium text-[#202E35] truncate">
                      {appt.patientProfile?.fullName || 'Patient'}
                    </p>
                    <p className="text-[11px] text-[#627580] truncate">{appt.reason}</p>
                  </div>
                  <div className="text-right shrink-0 space-y-0.5">
                    <p className="font-medium text-[#202E35] tabular-nums">
                      {new Date(appt.scheduledAt).toLocaleTimeString(undefined, {
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </p>
                    <Badge
                      variant={
                        appt.status === 'COMPLETED'
                          ? 'success'
                          : appt.status === 'CANCELLED'
                          ? 'error'
                          : 'info'
                      }
                    >
                      {appt.status}
                    </Badge>
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <p className="text-xs text-[#627580]">No appointments on this date.</p>
          )}
        </div>
      </CardContent>
    </Card>
  );
};
