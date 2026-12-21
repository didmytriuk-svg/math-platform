'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import {
  ArrowLeft,
  Check,
  Gift,
  Lightbulb,
  Snowflake,
  Sparkles,
  X,
  RotateCcw,
  Star,
} from 'lucide-react';
import { SnowParticles } from '@/components/ui/SnowParticles';
import { ADVENT_CALENDARS, AdventDay } from '@/lib/adventData';

const GARLAND_COLORS = [
  'bg-red-500 shadow-red-400/70',
  'bg-amber-400 shadow-amber-300/70',
  'bg-emerald-500 shadow-emerald-400/70',
  'bg-[#1E56FF] shadow-blue-400/70',
];

export default function AdventCalendarPage() {
  const params = useParams();
  const slug = String(params?.slug || '');
  const calendar = ADVENT_CALENDARS[slug];

  const storageKey = `volya_advent_done_${slug}`;
  const [completedDays, setCompletedDays] = useState<number[]>([]);
  const [activeDay, setActiveDay] = useState<AdventDay | null>(null);
  const [userAnswer, setUserAnswer] = useState('');
  const [showHint, setShowHint] = useState(false);
  const [feedback, setFeedback] = useState<'correct' | 'wrong' | null>(null);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(storageKey);
      if (saved) setCompletedDays(JSON.parse(saved));
    } catch {
      // ignore
    }
  }, [storageKey]);

  const markDayComplete = (dayNum: number) => {
    setCompletedDays((prev) => {
      if (prev.includes(dayNum)) return prev;
      const updated = [...prev, dayNum];
      try {
        localStorage.setItem(storageKey, JSON.stringify(updated));
      } catch {
        // ignore
      }
      return updated;
    });
  };

  const resetProgress = () => {
    setCompletedDays([]);
    try {
      localStorage.removeItem(storageKey);
    } catch {
      // ignore
    }
  };

  const openDay = (day: AdventDay) => {
    setActiveDay(day);
    setUserAnswer('');
    setShowHint(false);
    setFeedback(null);
  };

  const checkValue = (value: string) => {
    if (!activeDay) return;
    const normalizedUser = value.trim().replace(',', '.').toLowerCase();
    const normalizedCorrect = activeDay.answer
      .trim()
      .replace(',', '.')
      .toLowerCase();

    if (normalizedUser === normalizedCorrect) {
      setFeedback('correct');
      markDayComplete(activeDay.day);
    } else {
      setFeedback('wrong');
    }
  };

  const handleSubmitInput = (e: React.FormEvent) => {
    e.preventDefault();
    checkValue(userAnswer);
  };

  if (!calendar) {
    return (
      <div className="min-h-screen bg-volya-grid flex flex-col items-center justify-center p-6 text-center space-y-4">
        <h1 className="font-display font-black text-2xl text-[#0D1117]">
          Календар не знайдено
        </h1>
        <Link
          href="/advent"
          className="px-5 py-2.5 rounded-xl bg-[#1E56FF] text-white font-display font-bold text-xs"
        >
          ← Повернутися до вибору
        </Link>
      </div>
    );
  }

  const progressPercent = Math.round(
    (completedDays.length / calendar.days.length) * 100
  );

  const typeLabel: Record<AdventDay['type'], string> = {
    input: 'Задачка',
    quiz: 'Квіз',
    truefalse: 'Правда / Міф',
  };

  return (
    <div className="bg-volya-grid min-h-screen py-10 sm:py-14 relative overflow-hidden">
      <SnowParticles />

      {/* М'яке святкове сяйво на фоні */}
      <div className="pointer-events-none absolute top-0 left-1/4 w-96 h-96 rounded-full bg-red-100/40 blur-3xl" />
      <div className="pointer-events-none absolute top-20 right-1/4 w-96 h-96 rounded-full bg-amber-100/45 blur-3xl" />

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8 relative z-10">
        {/* Шапка зі святковою гірляндою */}
        <div className="relative overflow-hidden bg-white border border-[#E2E8F4] rounded-3xl shadow-xs">
          {/* Гірлянда вздовж верхнього краю */}
          <div className="flex items-center justify-around px-4 py-2.5 bg-gradient-to-r from-red-50 via-amber-50/70 to-emerald-50 border-b border-[#E2E8F4]">
            {Array.from({ length: 16 }).map((_, idx) => (
              <span
                key={idx}
                className={`w-2.5 h-2.5 rounded-full shadow-sm animate-pulse ${
                  GARLAND_COLORS[idx % GARLAND_COLORS.length]
                }`}
                style={{ animationDelay: `${idx * 180}ms` }}
              />
            ))}
          </div>

          <div className="p-6 sm:p-8 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <Link
                href="/advent"
                className="inline-flex items-center gap-1.5 text-xs font-mono-math font-bold text-[#5E687E] hover:text-[#1E56FF] transition-colors"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                Усі класи
              </Link>

              {completedDays.length > 0 && (
                <button
                  type="button"
                  onClick={resetProgress}
                  className="inline-flex items-center gap-1.5 text-[11px] font-mono-math text-[#5E687E] hover:text-red-600 cursor-pointer transition-colors"
                >
                  <RotateCcw className="w-3 h-3" />
                  Почати заново
                </button>
              )}
            </div>

            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
              <div className="space-y-2">
                <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-red-50 border border-red-200 text-red-700 text-[11px] font-mono-math font-bold">
                  <Snowflake className="w-3.5 h-3.5" />
                  <span>{calendar.grade} • Різдвяний адвент</span>
                </div>
                <h1 className="font-display font-black text-2xl sm:text-4xl text-[#0D1117] tracking-tight">
                  {calendar.title}
                </h1>
                <p className="text-xs sm:text-sm text-[#5E687E]">
                  {calendar.semesterNote}
                </p>
              </div>

              {/* Прогрес у вигляді різдвяних зірок */}
              <div className="w-full md:w-72 space-y-2.5 bg-gradient-to-br from-amber-50/70 to-[#F7F9FD] border border-amber-200/80 rounded-2xl p-4">
                <div className="flex items-center justify-between text-xs font-mono-math">
                  <span className="inline-flex items-center gap-1.5 text-[#0D1117] font-bold">
                    <Star className="w-4 h-4 text-amber-500 fill-amber-400" />
                    Зібрано зірок
                  </span>
                  <span className="font-bold text-red-600">
                    {completedDays.length} / {calendar.days.length}
                  </span>
                </div>
                <div className="h-2.5 w-full rounded-full bg-white border border-amber-200 overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-red-500 via-amber-400 to-[#00BA7C] rounded-full transition-all duration-500"
                    style={{ width: `${progressPercent}%` }}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Сітка святкових віконець 1–14 */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-7 gap-4">
          {calendar.days.map((d) => {
            const isDone = completedDays.includes(d.day);
            const isHolidayDay = d.day === 2 || d.day === 8 || d.day === 14;

            return (
              <button
                key={d.day}
                type="button"
                onClick={() => openDay(d)}
                className={`group relative overflow-hidden rounded-3xl p-5 border-2 text-left transition-all duration-200 flex flex-col justify-between min-h-[168px] cursor-pointer shadow-2xs hover:shadow-md hover:-translate-y-0.5 ${
                  isDone
                    ? 'bg-gradient-to-br from-emerald-50 to-white border-emerald-400 hover:border-emerald-600'
                    : isHolidayDay
                    ? 'bg-gradient-to-br from-red-50/80 via-white to-amber-50/90 border-red-200 hover:border-red-400'
                    : 'bg-white border-[#E2E8F4] hover:border-[#1E56FF]'
                }`}
              >
                {/* Декоративна стрічка зверху */}
                <span
                  className={`absolute top-0 left-0 right-0 h-1.5 ${
                    isDone
                      ? 'bg-gradient-to-r from-emerald-400 to-[#00BA7C]'
                      : isHolidayDay
                      ? 'bg-gradient-to-r from-red-500 via-amber-400 to-red-500'
                      : 'bg-gradient-to-r from-[#1E56FF]/20 via-[#93C5FD]/40 to-[#1E56FF]/20 group-hover:from-[#1E56FF] group-hover:to-[#1E56FF]'
                  }`}
                />

                <div className="flex items-start justify-between pt-1">
                  <span
                    className={`font-display font-black text-3xl leading-none ${
                      isDone
                        ? 'text-[#00BA7C]'
                        : isHolidayDay
                        ? 'text-red-600'
                        : 'text-[#0D1117] group-hover:text-[#1E56FF] transition-colors'
                    }`}
                  >
                    {d.day}
                  </span>

                  {isDone ? (
                    <span className="w-7 h-7 rounded-full bg-[#00BA7C] text-white flex items-center justify-center shadow-xs">
                      <Check className="w-4 h-4 stroke-[3]" />
                    </span>
                  ) : (
                    <span
                      className={`w-7 h-7 rounded-xl flex items-center justify-center transition-all group-hover:scale-110 ${
                        isHolidayDay
                          ? 'bg-red-100 text-red-600 border border-red-200'
                          : 'bg-[#EFF4FF] text-[#1E56FF]'
                      }`}
                    >
                      <Gift className="w-4 h-4" />
                    </span>
                  )}
                </div>

                <div className="space-y-1.5 mt-4">
                  <span
                    className={`inline-block text-[9px] font-mono-math font-bold uppercase tracking-wider px-2 py-0.5 rounded-md ${
                      isDone
                        ? 'bg-emerald-100 text-emerald-700'
                        : isHolidayDay
                        ? 'bg-amber-100 text-amber-800'
                        : 'bg-[#EFF4FF] text-[#1E56FF]'
                    }`}
                  >
                    {typeLabel[d.type]}
                  </span>
                  <p className="font-display font-bold text-xs text-[#0D1117] line-clamp-2 leading-snug">
                    {d.title}
                  </p>
                  <p className="text-[10px] font-mono-math text-[#5E687E]">
                    {d.dateLabel}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Модальне вікно інтерактивного завдання */}
      {activeDay && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0D1117]/50 backdrop-blur-sm">
          <div className="relative overflow-hidden w-full max-w-lg bg-white text-[#0D1117] rounded-3xl shadow-2xl max-h-[90vh] overflow-y-auto border border-[#E2E8F4]">
            {/* Святкова смужка в модалці */}
            <div className="h-2 w-full bg-gradient-to-r from-red-500 via-amber-400 to-emerald-500" />

            <div className="p-6 sm:p-8 space-y-5 relative">
              <button
                type="button"
                onClick={() => setActiveDay(null)}
                className="absolute top-5 right-5 p-2 rounded-xl text-[#5E687E] hover:text-[#0D1117] hover:bg-[#F7F9FD] cursor-pointer transition-colors"
              >
                <X className="w-5 h-5" />
              </button>

              <div className="space-y-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="px-3 py-1 rounded-lg bg-red-600 text-white font-display font-black text-xs">
                    День {activeDay.day}
                  </span>
                  <span className="text-[11px] font-mono-math font-bold text-[#1E56FF] bg-[#EFF4FF] border border-[#D5E2FF] px-2.5 py-1 rounded-lg">
                    {typeLabel[activeDay.type]}
                  </span>
                  <span className="text-[11px] font-mono-math text-[#5E687E]">
                    {activeDay.dateLabel}
                  </span>
                </div>
                <h2 className="font-display font-black text-xl sm:text-2xl text-[#0D1117] pt-1">
                  {activeDay.title}
                </h2>
              </div>

              <div className="p-4 rounded-2xl bg-[#F7F9FD] border border-[#E2E8F4] text-sm sm:text-base text-[#0D1117] leading-relaxed">
                {activeDay.task}
              </div>

              {/* Підказка */}
              <div>
                <button
                  type="button"
                  onClick={() => setShowHint((v) => !v)}
                  className="inline-flex items-center gap-1.5 text-xs font-display font-bold text-amber-700 hover:underline cursor-pointer"
                >
                  <Lightbulb className="w-3.5 h-3.5 text-amber-500" />
                  {showHint ? 'Сховати підказку' : 'Потрібна підказка?'}
                </button>
                {showHint && (
                  <p className="mt-2 p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900 leading-relaxed">
                    {activeDay.hint}
                  </p>
                )}
              </div>

              {/* Квіз */}
              {activeDay.type === 'quiz' && activeDay.options && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {activeDay.options.map((opt) => (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => checkValue(opt)}
                      className="p-3.5 rounded-2xl border border-[#E2E8F4] bg-white hover:border-[#1E56FF] hover:bg-[#EFF4FF] text-left font-display font-bold text-xs sm:text-sm text-[#0D1117] transition-all cursor-pointer"
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              )}

              {/* Правда / Міф */}
              {activeDay.type === 'truefalse' && (
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => checkValue('true')}
                    className="p-4 rounded-2xl border border-[#E2E8F4] bg-[#F7F9FD] hover:border-[#00BA7C] hover:bg-emerald-50 font-display font-black text-sm text-[#0D1117] transition-all cursor-pointer"
                  >
                    Правда
                  </button>
                  <button
                    type="button"
                    onClick={() => checkValue('false')}
                    className="p-4 rounded-2xl border border-[#E2E8F4] bg-[#F7F9FD] hover:border-red-400 hover:bg-red-50 font-display font-black text-sm text-[#0D1117] transition-all cursor-pointer"
                  >
                    Міф
                  </button>
                </div>
              )}

              {/* Ввід числа */}
              {activeDay.type === 'input' && (
                <form onSubmit={handleSubmitInput} className="space-y-2.5">
                  <label className="block text-[10px] font-mono-math font-bold uppercase tracking-wider text-[#5E687E]">
                    Твоя відповідь {activeDay.unit ? `(${activeDay.unit})` : ''}
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={userAnswer}
                      onChange={(e) => {
                        setUserAnswer(e.target.value);
                        setFeedback(null);
                      }}
                      placeholder="Введи число..."
                      className="grow text-sm px-4 py-3 bg-[#F7F9FD] border border-[#E2E8F4] rounded-xl outline-none focus:border-[#1E56FF]"
                      required
                    />
                    <button
                      type="submit"
                      className="px-5 py-3 rounded-xl bg-[#1E56FF] hover:bg-[#0D33B3] text-white font-display font-bold text-xs sm:text-sm cursor-pointer shrink-0 transition-colors"
                    >
                      Перевірити
                    </button>
                  </div>
                </form>
              )}

              {feedback === 'correct' && (
                <div className="p-4 rounded-2xl bg-gradient-to-r from-emerald-50 to-amber-50/70 border border-emerald-200 space-y-1.5">
                  <div className="flex items-center gap-2 text-emerald-800 text-sm font-display font-bold">
                    <Sparkles className="w-4 h-4 text-amber-500 shrink-0" />
                    <span>Чудово! +1 різдвяна зірка ⭐</span>
                  </div>
                  <p className="text-xs text-emerald-800 leading-relaxed">
                    {activeDay.explanation}
                  </p>
                </div>
              )}

              {feedback === 'wrong' && (
                <div className="p-3.5 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-xs sm:text-sm">
                  Не зовсім так. Спробуй ще раз або відкрий підказку.
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}