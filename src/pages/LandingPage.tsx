import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Menu, X } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const gradientHero = 'bg-gradient-to-br from-emerald-500 to-black';
const gradientCTA = 'bg-gradient-to-r from-emerald-500 to-emerald-600';
const gradientCard = 'bg-gradient-to-b from-neutral-900 to-black';

const FEATURES: { title: string; desc: string; icon: string }[] = [
  {
    title: 'Prakriti Assessment',
    desc: 'A structured 18-question prototype quiz to estimate your dominant Vata, Pitta, or Kapha score.',
    icon: '🌿',
  },
  {
    title: 'AI Chat Guidance',
    desc: 'Ask lifestyle, diet, and routine questions. Get streaming educational answers powered by Gemini.',
    icon: '🤖',
  },
  {
    title: 'Daily Routines (Dinacharya)',
    desc: 'Explore morning & evening wellness concepts grounded in classical Ayurveda.',
    icon: '🌅',
  },
  {
    title: 'Food & Herbs',
    desc: 'Learn general dosha-friendly diet principles to discuss with an Ayurvedic practitioner.',
    icon: '🥗',
  },
];

const STEPS = [
  { id: 1, text: 'Sign in or create your account' },
  { id: 2, text: 'Answer 18 structured questions' },
  { id: 3, text: 'See your dominant dosha score' },
  { id: 4, text: 'Chat with Prakriti AI for educational guidance' },
];

const TESTIMONIALS = [
  {
    name: 'Aarav',
    quote: 'Clear, calm interface for exploring Ayurvedic constitution concepts.',
    tag: 'Designer',
  },
  {
    name: 'Meera',
    quote: 'Streaming chatbot responses feel responsive and grounded.',
    tag: 'Student',
  },
  {
    name: 'Rahul',
    quote: 'Subtle animations + clean UI. Took the quiz in a few minutes.',
    tag: 'Engineer',
  },
  {
    name: 'Ishita',
    quote: 'Modern green/black design that makes Ayurveda approachable.',
    tag: 'Founder',
  },
];

const FAQS = [
  {
    q: 'Is this medical advice?',
    a: 'No. Prakriti Parikshan is an educational prototype and does not provide medical diagnoses or treatment. Consult a licensed clinician for health concerns.',
  },
  {
    q: 'Is the assessment clinically validated?',
    a: 'No. The current 18-question scorer is an unvalidated prototype computing dominant raw counts across Vata, Pitta, and Kapha.',
  },
  {
    q: 'Is my data private?',
    a: 'Authentication uses encrypted transit and hashed passwords. Avoid entering sensitive personal health identifiers.',
  },
  {
    q: 'Do I need an account?',
    a: 'Yes. Sign in or create an account to access the assessment workspace and streaming AI chatbot.',
  },
];

gsap.registerPlugin(ScrollTrigger);

const useReveal = (ref: React.RefObject<HTMLElement>, vars?: gsap.TweenVars) => {
  useLayoutEffect(() => {
    if (!ref.current) return;
    const el = ref.current;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        el.querySelectorAll('[data-reveal]'),
        { autoAlpha: 0, y: 24 },
        {
          autoAlpha: 1,
          y: 0,
          duration: 0.8,
          ease: 'power3.out',
          stagger: 0.08,
          scrollTrigger: {
            trigger: el,
            start: 'top 80%',
          },
          ...vars,
        }
      );
    }, ref);
    return () => ctx.revert();
  }, [ref, vars]);
};

const BackgroundOrbs: React.FC = () => {
  const orbRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!orbRef.current) return;
    const q = gsap.utils.selector(orbRef);
    const tl = gsap.timeline({ repeat: -1, defaults: { duration: 6, ease: 'sine.inOut' } });
    tl.to(q('.orb1'), { y: -20, x: 10 }).to(q('.orb1'), { y: 0, x: 0 });
    tl.to(q('.orb2'), { y: -14, x: -12 }, 0).to(q('.orb2'), { y: 0, x: 0 });
    tl.to(q('.orb3'), { y: -18, x: 6 }, 0.5).to(q('.orb3'), { y: 0, x: 0 });
    return () => {
      tl.kill();
    };
  }, []);

  return (
    <div ref={orbRef} className="pointer-events-none absolute inset-0 overflow-hidden">
      <div
        className="orb1 absolute -top-10 -left-10 h-56 w-56 rounded-full blur-3xl opacity-50"
        style={{ background: 'radial-gradient(circle at 30% 30%, #22c55e, transparent 60%)' }}
      />
      <div
        className="orb2 absolute top-20 -right-10 h-48 w-48 rounded-full blur-3xl opacity-40"
        style={{ background: 'radial-gradient(circle at 70% 70%, #84cc16, transparent 60%)' }}
      />
      <div
        className="orb3 absolute bottom-0 left-1/3 h-64 w-64 rounded-full blur-3xl opacity-30"
        style={{ background: 'radial-gradient(circle at 50% 50%, #22c55e, transparent 60%)' }}
      />
    </div>
  );
};

const SectionHeading: React.FC<{ title: string; subtitle?: string }> = ({ title, subtitle }) => (
  <div className="mb-10 text-center">
    <h2
      data-reveal
      className="text-3xl md:text-4xl font-extrabold tracking-tight bg-gradient-to-r from-emerald-300 via-lime-300 to-white bg-clip-text text-transparent"
    >
      {title}
    </h2>
    {subtitle && <p data-reveal className="mt-2 text-white/70 max-w-2xl mx-auto">{subtitle}</p>}
  </div>
);

const FeatureCard: React.FC<{ title: string; desc: string; icon: string }> = ({
  title,
  desc,
  icon,
}) => (
  <div
    data-reveal
    className={`rounded-2xl p-5 ${gradientCard} border border-white/10 shadow-lg hover:shadow-emerald-500/10 transition-shadow`}
  >
    <div className="text-2xl mb-3">{icon}</div>
    <h3 className="text-lg font-semibold text-white">{title}</h3>
    <p className="mt-1 text-white/70 text-sm">{desc}</p>
  </div>
);

const PrakritiLanding: React.FC = () => {
  const heroRef = useRef<HTMLDivElement>(null);
  const featRef = useRef<HTMLDivElement>(null);
  const stepsRef = useRef<HTMLDivElement>(null);
  const tRef = useRef<HTMLDivElement>(null);
  const faqRef = useRef<HTMLDivElement>(null);
  const marqueeRef = useRef<HTMLDivElement>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();

  const handleStart = () => {
    navigate(isAuthenticated ? '/home' : '/signin');
  };

  const scrollToSection = (sectionId: string) => {
    setMobileMenuOpen(false);
    document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
  };

  useLayoutEffect(() => {
    if (!heroRef.current) return;
    const ctx = gsap.context(() => {
      const tl = gsap.timeline();
      tl.from('.hero-kicker, .hero-title, .hero-sub, .hero-cta', {
        autoAlpha: 0,
        y: 20,
        stagger: 0.12,
        duration: 0.6,
        ease: 'power3.out',
      });
      tl.from('.hero-card', { autoAlpha: 0, y: 24, duration: 0.6, ease: 'power3.out' }, '<');
    }, heroRef);
    return () => ctx.revert();
  }, []);

  useReveal(featRef);
  useReveal(stepsRef);
  useReveal(tRef);
  useReveal(faqRef);

  useEffect(() => {
    if (!marqueeRef.current) return;
    const width = marqueeRef.current.scrollWidth;
    const tl = gsap.to(marqueeRef.current, {
      x: -width / 2,
      duration: 20,
      ease: 'none',
      repeat: -1,
    });
    return () => {
      tl.kill();
    };
  }, []);

  return (
    <div id="top" className={`min-h-screen text-white ${gradientHero} relative overflow-x-clip`}>
      <header ref={heroRef} className="relative">
        <BackgroundOrbs />
        <nav className="fixed top-0 left-0 right-0 z-40 backdrop-blur supports-[backdrop-filter]:bg-black/40 bg-black/30 border-b border-white/10">
          <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <img src="/logo.png" alt="Prakriti AI logo" className="w-12 h-10 object-contain" />
              <span className="font-semibold">Prakriti AI</span>
            </div>

            <div className="hidden md:flex items-center gap-6 text-sm text-white/85">
              <button type="button" onClick={() => scrollToSection('top')} className="hover:text-white transition">
                Home
              </button>
              <button type="button" onClick={handleStart} className="hover:text-white transition">
                Assessment
              </button>
              <button type="button" onClick={() => scrollToSection('features')} className="hover:text-white transition">
                Features
              </button>
              <button type="button" onClick={() => scrollToSection('faq')} className="hover:text-white transition">
                About
              </button>
              <button
                type="button"
                onClick={handleStart}
                className={`rounded-lg px-3 py-1.5 text-sm font-medium ${gradientCTA} text-black shadow`}
              >
                {isAuthenticated ? 'Open Workspace' : 'Login'}
              </button>
            </div>

            <div className="flex md:hidden items-center gap-2">
              <button
                type="button"
                onClick={handleStart}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${gradientCTA} text-black shadow`}
              >
                {isAuthenticated ? 'Workspace' : 'Login'}
              </button>
              <button
                type="button"
                aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
                onClick={() => setMobileMenuOpen((prev) => !prev)}
                className="p-2 rounded-lg border border-white/20 bg-black/30 text-white"
              >
                {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
              </button>
            </div>
          </div>

          {mobileMenuOpen && (
            <div className="md:hidden border-t border-white/10 bg-black/90 px-4 py-3 flex flex-col gap-3 text-sm">
              <button type="button" onClick={() => scrollToSection('top')} className="text-left text-white/90 py-1">
                Home
              </button>
              <button type="button" onClick={handleStart} className="text-left text-white/90 py-1">
                Assessment
              </button>
              <button type="button" onClick={() => scrollToSection('features')} className="text-left text-white/90 py-1">
                Features
              </button>
              <button type="button" onClick={() => scrollToSection('faq')} className="text-left text-white/90 py-1">
                About & FAQ
              </button>
            </div>
          )}
        </nav>

        <section className="relative pt-28 md:pt-36 pb-16 md:pb-24">
          <div className="max-w-7xl mx-auto px-4 grid md:grid-cols-2 gap-10 items-center">
            <div>
              <p className="hero-kicker text-emerald-200/90 text-sm font-medium tracking-wide">
                Holistic • Modern • Educational Prototype
              </p>
              <h1 className="hero-title mt-3 text-4xl md:text-6xl font-black leading-tight">
                Discover your{' '}
                <span className="bg-gradient-to-r from-emerald-200 via-lime-200 to-white bg-clip-text text-transparent">
                  Ayurvedic Constitution
                </span>
              </h1>
              <p className="hero-sub mt-4 text-white/80 max-w-xl">
                Take a structured 18-question assessment and chat with an AI educational guide powered by Google Gemini.
              </p>
              <div className="hero-cta mt-6 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={handleStart}
                  className="rounded-xl px-5 py-3 font-semibold border border-white/20 bg-black/30 hover:bg-black/40"
                >
                  Start Assessment
                </button>
              </div>
            </div>
            <div className="hero-card relative">
              <div className="rounded-3xl border border-white/10 bg-black/30 p-5 shadow-2xl">
                <div className="text-sm text-white/70">Assessment Preview</div>
                <div className="mt-3 space-y-3">
                  {STEPS.map((s, i) => (
                    <div key={s.id} className="rounded-2xl p-4 bg-neutral-900/60 border border-white/10">
                      <div className="flex items-center gap-3">
                        <div className="h-8 w-8 rounded-full grid place-items-center bg-emerald-600/30 border border-emerald-500/30 text-emerald-200">
                          {i + 1}
                        </div>
                        <div className="font-semibold">{s.text}</div>
                      </div>
                      <div className="mt-3 h-2 w-full bg-white/10 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-gradient-to-r from-emerald-400 to-lime-400"
                          style={{ width: `${(i + 1) * 25}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>
      </header>

      <section id="features" ref={featRef} className="relative py-16 md:py-24 border-t border-white/10 bg-black/30">
        <div className="max-w-7xl mx-auto px-4">
          <SectionHeading
            title="Everything you need to begin"
            subtitle="Grounded in Ayurveda, elevated by design & AI."
          />
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-5">
            {FEATURES.map((f) => (
              <FeatureCard key={f.title} {...f} />
            ))}
          </div>
        </div>
      </section>

      <section ref={stepsRef} className="relative py-16 md:py-24">
        <div className="max-w-7xl mx-auto px-4">
          <SectionHeading title="How Prakriti AI Works" />
          <div className="grid lg:grid-cols-2 gap-10 items-stretch">
            <div data-reveal className="rounded-3xl p-6 border border-white/10 bg-neutral-950">
              <h3 className="text-xl font-bold">Fast Assessment</h3>
              <p className="text-white/70 mt-2">
                Focused questions across Darshan and Prashna domains estimate your dominant dosha tally.
              </p>
              <ul className="mt-4 space-y-2 text-sm text-white/80 list-disc pl-5">
                <li>18 structured questions</li>
                <li>Color-coded options: Vata (blue), Pitta (red), Kapha (green)</li>
                <li>Prototype educational tally (not clinical diagnosis)</li>
              </ul>
            </div>
            <div data-reveal className="rounded-3xl p-6 border border-white/10 bg-neutral-950">
              <h3 className="text-xl font-bold">Guided Next Steps</h3>
              <p className="text-white/70 mt-2">
                Use the chatbot to explore daily routines, foods to try, and educational Ayurveda concepts.
              </p>
              <div className="mt-4 grid grid-cols-2 gap-3 text-sm">
                <div className="rounded-xl p-4 bg-black/40 border border-white/10">🥗 Food ideas</div>
                <div className="rounded-xl p-4 bg-black/40 border border-white/10">🧘 Routines</div>
                <div className="rounded-xl p-4 bg-black/40 border border-white/10">💤 Sleep tips</div>
                <div className="rounded-xl p-4 bg-black/40 border border-white/10">🏃 Movement</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section ref={tRef} className="relative py-16 md:py-24 border-y border-white/10 bg-black/40 overflow-hidden">
        <div className="max-w-7xl mx-auto px-4">
          <SectionHeading title="People feel calmer and clearer" />
        </div>
        <div className="relative">
          <div ref={marqueeRef} className="flex gap-4 w-[200%] px-4">
            {[...TESTIMONIALS, ...TESTIMONIALS].map((t, i) => (
              <div
                key={i}
                data-reveal
                className="min-w-[320px] max-w-sm rounded-2xl p-5 bg-neutral-950 border border-white/10"
              >
                <div className="text-white/80">"{t.quote}"</div>
                <div className="mt-3 text-sm text-white/60">— {t.name}, {t.tag}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="faq" ref={faqRef} className="relative py-16 md:py-24">
        <div className="max-w-5xl mx-auto px-4">
          <SectionHeading title="Questions, answered" />
          <div className="space-y-3">
            {FAQS.map((f, idx) => (
              <details key={idx} data-reveal className="group rounded-2xl border border-white/10 bg-neutral-950 p-4">
                <summary className="cursor-pointer list-none flex items-center justify-between">
                  <span className="font-semibold">{f.q}</span>
                  <span className="ml-4 text-white/50 group-open:rotate-45 transition">＋</span>
                </summary>
                <p className="mt-2 text-white/70">{f.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <footer className="relative py-10 border-t border-white/10 bg-black/50">
        <div className="max-w-7xl mx-auto px-4 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <img src="/logo.png" alt="Prakriti AI logo" className="w-14 h-12 object-contain" />
            <span className="text-white/80">Prakriti AI</span>
          </div>
          <p className="text-xs text-white/50">
            © {new Date().getFullYear()} Prakriti AI. Unvalidated educational prototype only. Not medical advice.
          </p>
        </div>
      </footer>
    </div>
  );
};

export default PrakritiLanding;
