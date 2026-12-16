import { ArrowRight, Flame, Mountain, ShieldCheck, Wind } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from '../../components/ui/Button';
import { useAuth } from '../../context/AuthContext';
import { PatientLayout } from '../../layouts/PatientLayout';

const DOSHA_CARDS = [
  {
    name: 'Vata',
    element: 'Ether & Air',
    icon: Wind,
    iconBg: 'bg-[#E3F6F9] text-[#177483] border-[#35C4D8]/30',
    accentDot: 'bg-[#35C4D8]',
    desc: 'Movement, lightness, creative energy, and variable patterns in body and mind.',
  },
  {
    name: 'Pitta',
    element: 'Fire & Water',
    icon: Flame,
    iconBg: 'bg-[#FDF4DC] text-[#8F650D] border-[#EABF52]/35',
    accentDot: 'bg-[#EABF52]',
    desc: 'Transformation, digestion, focus, warmth, and structured intensity.',
  },
  {
    name: 'Kapha',
    element: 'Earth & Water',
    icon: Mountain,
    iconBg: 'bg-[#E3F7EE] text-[#157350] border-[#24C78E]/30',
    accentDot: 'bg-[#24C78E]',
    desc: 'Stability, endurance, calmness, nourishment, and grounded strength.',
  },
] as const;

export default function PatientDashboard() {
  const { user } = useAuth();
  const displayName = user?.fullName || user?.username || 'Patient';

  return (
    <PatientLayout title="Overview" breadcrumb="Patient Portal / Overview">
      <div className="space-y-6">
        {/* Section A: Compact Greeting Header */}
        <section className="px-1">
          <h1 className="text-[26px] sm:text-[30px] font-semibold tracking-tight text-[#202E35] leading-tight">
            Welcome back, {displayName}
          </h1>
          <p className="mt-1.5 text-sm text-[#627580] max-w-2xl">
            Understand your Ayurvedic constitution through the 18-parameter Prakriti questionnaire.
          </p>
        </section>

        {/* Section B: Full-Width Horizontal Dark Charcoal Gradient Feature Card */}
        <section
          aria-label="Prakriti assessment"
          className="dark-charcoal-gradient relative overflow-hidden rounded-[24px] p-6 sm:p-8 text-white shadow-[0_14px_36px_rgba(24,49,46,0.2)] border border-white/15"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-white/30 to-transparent"
          />

          <div className="grid md:grid-cols-12 items-center gap-6">
            <div className="md:col-span-8 space-y-3.5 min-w-0">
              <span className="inline-flex items-center rounded-full bg-white/10 border border-white/15 px-3 py-1 text-[11px] font-medium uppercase tracking-wider text-[#9ADBB9]">
                Educational Assessment
              </span>

              <h2 className="text-2xl sm:text-[28px] font-semibold tracking-tight text-white leading-snug">
                Discover your Prakriti
              </h2>

              <p className="text-sm text-white/80 max-w-xl leading-relaxed">
                Answer 18 structured visual and functional questions to explore how Vata, Pitta, and Kapha characteristics express in your constitution.
              </p>

              <div className="pt-1 flex flex-wrap items-center gap-4">
                <Link to="/app/assessment">
                  <Button
                    variant="secondary"
                    size="lg"
                    className="!bg-white !text-[#18312E] hover:!bg-[#E6EFE8] border-0 shadow-[0_6px_18px_rgba(0,0,0,0.14)]"
                    rightIcon={<ArrowRight className="h-4 w-4" />}
                  >
                    Start Assessment
                  </Button>
                </Link>
                <span className="text-xs text-white/65">
                  18 questions • Educational exploration only
                </span>
              </div>
            </div>

            {/* Minimalist Botanical / Dosha Geometry Graphic (decorative only) */}
            <div className="hidden md:flex md:col-span-4 items-center justify-end" aria-hidden="true">
              <svg
                viewBox="0 0 220 180"
                className="w-48 h-40 text-white/85"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <circle cx="110" cy="90" r="68" stroke="rgba(154,219,185,0.22)" strokeWidth="1.2" />
                <circle cx="110" cy="90" r="46" stroke="rgba(255,255,255,0.16)" strokeWidth="1" strokeDasharray="4 4" />
                <path
                  d="M110 38C129 58 134 86 110 132C86 86 91 58 110 38Z"
                  fill="rgba(101,198,154,0.14)"
                  stroke="rgba(154,219,185,0.65)"
                  strokeWidth="1.5"
                />
                <path
                  d="M110 56V132M110 84L126 70M110 100L94 86"
                  stroke="rgba(154,219,185,0.65)"
                  strokeWidth="1.3"
                  strokeLinecap="round"
                />
                <circle cx="110" cy="22" r="4.5" fill="#24C78E" fillOpacity="0.85" />
                <circle cx="51" cy="124" r="4.5" fill="#35C4D8" fillOpacity="0.85" />
                <circle cx="169" cy="124" r="4.5" fill="#EABF52" fillOpacity="0.85" />
              </svg>
            </div>
          </div>
        </section>

        {/* Section C: Symmetrical 3-Column Frosted Glass Dosha Cards */}
        <section aria-label="Ayurvedic Doshas overview" className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {DOSHA_CARDS.map((dosha) => {
            const Icon = dosha.icon;
            return (
              <div
                key={dosha.name}
                className="glass-surface p-6 flex flex-col justify-between gap-4 transition-transform duration-150 hover:-translate-y-0.5"
              >
                <div className="space-y-3.5">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <span
                        className={`h-10 w-10 rounded-2xl border flex items-center justify-center ${dosha.iconBg}`}
                      >
                        <Icon className="h-5 w-5" aria-hidden="true" />
                      </span>
                      <div>
                        <h3 className="text-[15px] font-semibold text-[#202E35]">{dosha.name}</h3>
                        <p className="text-xs text-[#627580]">{dosha.element}</p>
                      </div>
                    </div>
                    <span className={`h-2.5 w-2.5 rounded-full ${dosha.accentDot}`} aria-hidden="true" />
                  </div>
                  <p className="text-[13px] text-[#627580] leading-relaxed">{dosha.desc}</p>
                </div>
              </div>
            );
          })}
        </section>

        {/* Section D: Compact Educational Scope Strip */}
        <section
          aria-label="Educational scope notice"
          className="glass-surface px-5 py-4 flex items-start sm:items-center gap-3.5"
        >
          <div className="h-9 w-9 rounded-xl bg-[#E3F7EE] text-[#28654D] flex items-center justify-center shrink-0">
            <ShieldCheck className="h-4.5 w-4.5" aria-hidden="true" />
          </div>
          <p className="text-xs sm:text-[13px] text-[#627580] leading-relaxed">
            <span className="font-semibold text-[#202E35]">Educational Scope: </span>
            Prakriti assessments and Ayurvedic AI conversations are designed for general constitutional education and wellness exploration, not clinical diagnosis or emergency care.
          </p>
        </section>
      </div>
    </PatientLayout>
  );
}
