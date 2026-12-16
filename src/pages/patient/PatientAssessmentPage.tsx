import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, MessageSquare, RotateCcw } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Card, CardContent } from '../../components/ui/Card';
import { PatientLayout } from '../../layouts/PatientLayout';

type Dosha = 'Vata' | 'Pitta' | 'Kapha';

interface Option {
  label: string;
  dosha: Dosha;
  weight?: number;
}

interface Question {
  id: number;
  section: 'Darshan' | 'Prashna-Functional' | 'Prashna-Psychological';
  parameter: string;
  question: string;
  options: Option[];
}

const questions: Question[] = [
  {
    id: 1,
    section: 'Darshan',
    parameter: 'Shariram (Body Structure)',
    question: 'Select the characteristic that best matches Body Structure:',
    options: [
      { label: 'Apachit shariram (Underdeveloped body)', dosha: 'Vata' },
      { label: 'Shariramadhya (Medium build)', dosha: 'Pitta' },
      { label: 'Sanhat shariram (Compact body)', dosha: 'Kapha' },
    ],
  },
  {
    id: 2,
    section: 'Darshan',
    parameter: 'Avayavam (Body Parts)',
    question: 'Select the characteristic that best matches Body Parts:',
    options: [
      { label: 'Bahu kandara, sira, pratanah (Prominent tendons/veins)', dosha: 'Vata' },
      { label: 'Shithil mridu sandhi mans (Loose soft joints and muscles)', dosha: 'Pitta' },
      { label: 'Prithupina vaksh (Broad chest)', dosha: 'Kapha' },
    ],
  },
  {
    id: 3,
    section: 'Darshan',
    parameter: 'Dat (Teeth)',
    question: 'Select the characteristic that best matches Teeth:',
    options: [
      { label: 'Parush dashnam (Rough teeth)', dosha: 'Vata' },
      { label: 'Dant vishuddh varna (Clean colored teeth)', dosha: 'Pitta' },
      { label: 'Dirgh nakhah (Long nails) — use Kapha trait from nails as proxy', dosha: 'Kapha' },
    ],
  },
  {
    id: 4,
    section: 'Darshan',
    parameter: 'Netram (Eyes)',
    question: 'Select the characteristic that best matches Eyes:',
    options: [
      { label: 'Chal drishti (Moving gaze)', dosha: 'Vata' },
      { label: 'Tamra nayanam (Copper colored eyes)', dosha: 'Pitta' },
      { label: 'Vishal/dirghakshah (Large/elongated eyes)', dosha: 'Kapha' },
    ],
  },
  {
    id: 5,
    section: 'Darshan',
    parameter: 'Twacha/Varnah (Skin/Complexion)',
    question: 'Select the characteristic that best matches Skin/Complexion:',
    options: [
      { label: 'Parush ang (Rough limbs/skin)', dosha: 'Vata' },
      { label: 'Tejasvi (Radiant)', dosha: 'Pitta' },
      { label: 'Susnigdh varnah (Very smooth complexion)', dosha: 'Kapha' },
    ],
  },
  {
    id: 6,
    section: 'Darshan',
    parameter: 'Kesh/Lom/Shmashruh (Hair/Body hair/Beard)',
    question: 'Select the characteristic that best matches Hair:',
    options: [
      { label: 'Parush kesh (Rough hair)', dosha: 'Vata' },
      { label: 'Kshipra palityam (Early graying)', dosha: 'Pitta' },
      { label: 'Ghan keshah (Thick hair)', dosha: 'Kapha' },
    ],
  },
  {
    id: 7,
    section: 'Darshan',
    parameter: 'Nakham (Nails)',
    question: 'Select the characteristic that best matches Nails:',
    options: [
      { label: 'Parush nakh tanu ruksh (Rough, thin, dry nails)', dosha: 'Vata' },
      { label: 'Tamra nakham (Copper colored nails)', dosha: 'Pitta' },
      { label: 'Dirgh nakhah (Long nails)', dosha: 'Kapha' },
    ],
  },
  {
    id: 8,
    section: 'Darshan',
    parameter: 'Sandhih (Joints)',
    question: 'Select the characteristic that best matches Joints:',
    options: [
      { label: 'Satat sandhi shabd (Constant joint sounds)', dosha: 'Vata' },
      { label: 'Prashithil sandhi (Loose joints/ligaments)', dosha: 'Pitta' },
      { label: 'Snigdha/shalishtha sandhi (Smooth/sticky joints)', dosha: 'Kapha' },
    ],
  },
  {
    id: 9,
    section: 'Prashna-Functional',
    parameter: 'Kshut (Appetite)',
    question: 'Select the characteristic that best matches Appetite:',
    options: [
      { label: 'Bahu bhukam (Eats frequently)', dosha: 'Vata' },
      { label: 'Tikshna kshudhah (Sharp appetite)', dosha: 'Pitta' },
      { label: 'Alpa kshutah (Low appetite)', dosha: 'Kapha' },
    ],
  },
  {
    id: 10,
    section: 'Prashna-Functional',
    parameter: 'Trit (Thirst)',
    question: 'Select the characteristic that best matches Thirst:',
    options: [
      { label: '— Less defined for Vata; pick closest overall', dosha: 'Vata' },
      { label: 'Pipasavantah (Thirsty, drinks a lot)', dosha: 'Pitta' },
      { label: 'Alpa trishna (Low thirst)', dosha: 'Kapha' },
    ],
  },
  {
    id: 11,
    section: 'Prashna-Functional',
    parameter: 'Cheshta Gati (Movement/Activity)',
    question: 'Select the characteristic that best matches Movement/Activity:',
    options: [
      { label: 'Chapal/Drut gati (Restless/Fast movement)', dosha: 'Vata' },
      { label: '— Neutral option', dosha: 'Pitta' },
      { label: 'Mand cheshta (Slow activity, stable movement)', dosha: 'Kapha' },
    ],
  },
  {
    id: 12,
    section: 'Prashna-Functional',
    parameter: 'Vani/Swara (Speech/Voice)',
    question: 'Select the characteristic that best matches Speech/Voice:',
    options: [
      { label: 'Kshamah/Jarjarah (Weak/broken)', dosha: 'Vata' },
      { label: 'Bhavy uccharah (Clear pronunciation)', dosha: 'Pitta' },
      { label: 'Gambhir shabdah (Deep/pleasant voice)', dosha: 'Kapha' },
    ],
  },
  {
    id: 13,
    section: 'Prashna-Functional',
    parameter: 'Nidra (Sleep)',
    question: 'Select the characteristic that best matches Sleep:',
    options: [
      { label: 'Alpa nidra (Less sleep)', dosha: 'Vata' },
      { label: '— Neutral option', dosha: 'Pitta' },
      { label: 'Nidralu / likes sleep and drowsiness', dosha: 'Kapha' },
    ],
  },
  {
    id: 14,
    section: 'Prashna-Psychological',
    parameter: 'Buddhih/Smriti (Intelligence/Memory)',
    question: 'Select the characteristic that best matches Intelligence/Memory:',
    options: [
      { label: 'Quick to learn but poor memory / unstable mind', dosha: 'Vata' },
      { label: 'Medhavi / Nipun mati (Intelligent, sharp mind)', dosha: 'Pitta' },
      { label: 'Smritiman / Dridh shastra mati (Good/firm memory)', dosha: 'Kapha' },
    ],
  },
  {
    id: 15,
    section: 'Prashna-Psychological',
    parameter: 'Swabhav (Temperament)',
    question: 'Select the characteristic that best matches Temperament:',
    options: [
      { label: 'Quick to change, quick to fear/anger (lability)', dosha: 'Vata' },
      { label: 'Brave/honorable/clean but can get angry/jealous', dosha: 'Pitta' },
      { label: 'Gentle, tolerant, forgiving, stable', dosha: 'Kapha' },
    ],
  },
  {
    id: 16,
    section: 'Prashna-Psychological',
    parameter: 'Sohadam (Friendship)',
    question: 'Select the characteristic that best matches Friendship:',
    options: [
      { label: 'Fickle / unstable friendship', dosha: 'Vata' },
      { label: '— Neutral option', dosha: 'Pitta' },
      { label: 'Stable friends', dosha: 'Kapha' },
    ],
  },
  {
    id: 17,
    section: 'Prashna-Psychological',
    parameter: 'Vikarah (Disease susceptibility)',
    question: 'Select the characteristic that best matches Disease susceptibility:',
    options: [
      { label: 'Cold/trembling/stiffness common', dosha: 'Vata' },
      { label: 'Skin/moles/pimples/freckles common', dosha: 'Pitta' },
      { label: 'Few diseases, slow to develop', dosha: 'Kapha' },
    ],
  },
  {
    id: 18,
    section: 'Prashna-Psychological',
    parameter: 'Anukatvam (Animal resemblance) — heuristic',
    question: 'Pick the closest resemblance (heuristic):',
    options: [
      { label: 'Shvanah/Kakah (Dog/Crow) — light, restless', dosha: 'Vata' },
      { label: 'Vyaghrah (Tiger) — sharp, intense', dosha: 'Pitta' },
      { label: 'Gajah (Elephant) — stable, robust', dosha: 'Kapha' },
    ],
  },
];

const DOSHA_BADGE_CLASSES: Record<Dosha, string> = {
  Vata: 'bg-[#EBF3F7] border-[#C4DCE8] text-[#2C5D78]',
  Pitta: 'bg-[#FDF1E8] border-[#F3D1B8] text-[#9A4E22]',
  Kapha: 'bg-[#EAF4EE] border-[#C1DFCD] text-[#28654D]',
};

export default function PatientAssessmentPage() {
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<number, Dosha>>({});
  const [advancing, setAdvancing] = useState(false);
  const advanceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (advanceTimerRef.current) clearTimeout(advanceTimerRef.current);
    };
  }, []);

  const totalQuestions = questions.length;
  const finished = index >= totalQuestions;
  const answeredCount = Object.keys(answers).length;
  const progress = Math.round((index / totalQuestions) * 100);

  const selectAnswer = (dosha: Dosha) => {
    if (advancing || finished) return;
    const q = questions[index];
    setAnswers((prev) => ({ ...prev, [q.id]: dosha }));
    setAdvancing(true);
    advanceTimerRef.current = setTimeout(() => {
      setIndex((i) => Math.min(i + 1, totalQuestions));
      setAdvancing(false);
    }, 150);
  };

  const prev = () => {
    if (advancing || index <= 0) return;
    setIndex((i) => i - 1);
  };

  const tallies = useMemo(() => {
    const tally = { Vata: 0, Pitta: 0, Kapha: 0 };
    Object.entries(answers).forEach(([qid, d]) => {
      const weight =
        questions.find((q) => q.id === Number(qid))?.options.find((o) => o.dosha === d)?.weight ?? 1;
      tally[d] += weight;
    });
    return tally;
  }, [answers]);

  const result = useMemo(() => {
    const entries = Object.entries(tallies) as Array<[Dosha, number]>;
    const sorted = entries.sort((a, b) => b[1] - a[1]);
    return sorted[0][0];
  }, [tallies]);

  return (
    <PatientLayout title="Prakriti Assessment" breadcrumb="Patient Portal / Prakriti Assessment">
      <div className="max-w-2xl mx-auto space-y-5">
        <div className="rounded-xl border border-[#F6D7A7] bg-[#FEF5E7] px-4 py-3 text-xs text-[#9A5B13]">
          <strong>Unvalidated Prototype:</strong> Educational assessment demo only (single dominant-score tally; results are not yet persisted). Not clinically validated and not medical advice.
        </div>

        <Card>
          <CardContent className="p-6 sm:p-8 space-y-6">
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <Badge variant="sage">
                  {questions[Math.min(index, totalQuestions - 1)].section}
                </Badge>
                <span className="text-xs font-medium text-[#64756B]">
                  {finished
                    ? `${answeredCount} of ${totalQuestions} answered`
                    : `${index} of ${totalQuestions} answered`}
                </span>
              </div>

              <div className="w-full bg-[#E6EFE8] rounded-full h-2 overflow-hidden">
                <div
                  className="bg-[#28654D] h-2 transition-all duration-200"
                  style={{ width: `${finished ? 100 : progress}%` }}
                />
              </div>

              <p className="text-xs text-[#64756B]">
                Parameter: {questions[Math.min(index, totalQuestions - 1)].parameter}
              </p>
            </div>

            {!finished ? (
              <div className="space-y-5">
                <h2 className="text-lg font-semibold text-[#20332B]">
                  {questions[index].question}
                </h2>

                <div className="space-y-3">
                  {questions[index].options.map((opt, i) => {
                    const active = answers[questions[index].id] === opt.dosha;
                    return (
                      <button
                        key={i}
                        type="button"
                        disabled={advancing}
                        onClick={() => selectAnswer(opt.dosha)}
                        className={`w-full rounded-[10px] border px-4 py-3.5 text-left transition-colors text-sm ${
                          active
                            ? 'border-[#28654D] bg-[#E6EFE8] text-[#20332B] font-medium'
                            : 'border-[#DCE5DE] bg-white text-[#20332B] hover:bg-[#F7F9F6]'
                        }`}
                      >
                        <span>{opt.label}</span>
                        <span className="ml-2 text-xs text-[#64756B]">({opt.dosha})</span>
                      </button>
                    );
                  })}
                </div>

                <div className="pt-2 flex justify-between items-center">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={prev}
                    disabled={index === 0 || advancing}
                    leftIcon={<ArrowLeft className="h-4 w-4" />}
                  >
                    Previous
                  </Button>
                </div>
              </div>
            ) : (
              <div className="space-y-6 text-center py-2">
                <div className="space-y-2">
                  <p className="text-xs uppercase tracking-wider text-[#64756B] font-medium">
                    Prototype Assessment Result
                  </p>
                  <div
                    className={`inline-flex items-center px-4 py-1.5 rounded-full border text-base font-semibold ${DOSHA_BADGE_CLASSES[result]}`}
                  >
                    Dominant Prakriti: {result}
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-3 max-w-md mx-auto">
                  <div className="rounded-lg border border-[#C4DCE8] bg-[#EBF3F7] p-3">
                    <p className="text-xs text-[#2C5D78]">Vata</p>
                    <p className="text-lg font-semibold text-[#20332B]">{tallies.Vata}</p>
                  </div>
                  <div className="rounded-lg border border-[#F3D1B8] bg-[#FDF1E8] p-3">
                    <p className="text-xs text-[#9A4E22]">Pitta</p>
                    <p className="text-lg font-semibold text-[#20332B]">{tallies.Pitta}</p>
                  </div>
                  <div className="rounded-lg border border-[#C1DFCD] bg-[#EAF4EE] p-3">
                    <p className="text-xs text-[#28654D]">Kapha</p>
                    <p className="text-lg font-semibold text-[#20332B]">{tallies.Kapha}</p>
                  </div>
                </div>

                <p className="text-sm text-[#64756B] max-w-lg mx-auto">
                  This prototype tally indicates your highest raw option count. For medical or clinical evaluation, consult a qualified Ayurvedic practitioner.
                </p>

                <div className="flex flex-wrap justify-center gap-3">
                  <Button
                    variant="outline"
                    onClick={() => {
                      setAnswers({});
                      setIndex(0);
                    }}
                    leftIcon={<RotateCcw className="h-4 w-4" />}
                  >
                    Retake
                  </Button>
                  <Link to="/app/ai">
                    <Button leftIcon={<MessageSquare className="h-4 w-4" />}>
                      Discuss with AI Assistant
                    </Button>
                  </Link>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </PatientLayout>
  );
}
