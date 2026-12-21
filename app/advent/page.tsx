'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  Atom,
  Calculator,
  ArrowRight,
  Snowflake,
  Gift,
  CalendarDays,
} from 'lucide-react';
import { SnowParticles } from '@/components/ui/SnowParticles';
import { ADVENT_CALENDARS } from '@/lib/adventData';

export default function AdventHubPage() {
  const [subject, setSubject] = useState<'all' | 'physics' | 'math'>('all');

  const calendars = Object.values(ADVENT_CALENDARS).filter((c) =>
    subject === 'all' ? true : c.subject === subject
  );

  return (
    <div className="bg-volya-grid min-h-screen py-12 sm:py-16 relative">
      <SnowParticles />

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10 relative z-10">
        {/* Заголовок */}
        <div className="text-center space-y-4">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#EFF4FF] border border-[#D5E2FF] text-[#1E56FF] text-xs font-mono-math font-bold">
            <Snowflake className="w-3.5 h-3.5" />
            <span>ПІДСУМКИ 1 СЕМЕСТРУ • 24.12 – 07.01</span>
          </div>

          <h1 className="font-display font-black text-3xl sm:text-5xl text-[#0D1117] tracking-tight">
            Різдвяні <span className="text-[#1E56FF]">адвент-календарі</span> по класах
          </h1>

          <p className="text-sm sm:text-base text-[#5E687E] max-w-2xl mx-auto leading-relaxed">
            Обирайте свій предмет і клас — усередині інтерактивні квізи,
            «Правда чи міф» і короткі задачі за 1 семестр. Участь повністю за
            бажанням.
          </p>
        </div>

        {/* Фільтр по предметах */}
        <div className="flex flex-wrap items-center justify-center gap-2">
          {(
            [
              { id: 'all', label: 'Усі предмети' },
              { id: 'physics', label: 'Фізика' },
              { id: 'math', label: 'Математика' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setSubject(tab.id)}
              className={`inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full font-display font-bold text-xs sm:text-sm transition-all cursor-pointer ${
                subject === tab.id
                  ? 'bg-[#1E56FF] text-white shadow-sm'
                  : 'bg-white border border-[#E2E8F4] text-[#5E687E] hover:border-[#1E56FF] hover:text-[#1E56FF]'
              }`}
            >
              {tab.id === 'physics' && <Atom className="w-4 h-4" />}
              {tab.id === 'math' && <Calculator className="w-4 h-4" />}
              {tab.label}
            </button>
          ))}
        </div>

        {/* Сітка календарів по класах */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {calendars.map((cal) => {
            const isPhysics = cal.subject === 'physics';
            return (
              <Link
                key={cal.slug}
                href={`/advent/${cal.slug}`}
                className="group bg-white border-2 border-[#E2E8F4] hover:border-[#1E56FF] rounded-3xl p-6 shadow-xs hover:shadow-md transition-all flex flex-col justify-between space-y-5"
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div
                      className={`w-11 h-11 rounded-2xl flex items-center justify-center ${
                        isPhysics
                          ? 'bg-[#EFF4FF] text-[#1E56FF]'
                          : 'bg-[#F7F9FD] border border-[#E2E8F4] text-[#1E56FF]'
                      }`}
                    >
                      {isPhysics ? (
                        <Atom className="w-5 h-5" />
                      ) : (
                        <Calculator className="w-5 h-5" />
                      )}
                    </div>
                    <span className="text-[11px] font-mono-math font-bold text-[#1E56FF] bg-[#EFF4FF] border border-[#D5E2FF] px-3 py-1 rounded-full">
                      {cal.grade}
                    </span>
                  </div>

                  <div>
                    <h2 className="font-display font-black text-xl text-[#0D1117] group-hover:text-[#1E56FF] transition-colors">
                      {cal.title}
                    </h2>
                    <p className="text-xs text-[#5E687E] mt-1.5 leading-relaxed">
                      {cal.semesterNote}
                    </p>
                  </div>
                </div>

                <div className="pt-4 border-t border-[#F1F4FA] flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 text-xs font-mono-math font-bold text-[#00BA7C]">
                    <Gift className="w-3.5 h-3.5" />
                    {cal.days.length} інтерактивних днів
                  </span>
                  <span className="font-display font-bold text-xs text-[#0D1117] group-hover:text-[#1E56FF] inline-flex items-center gap-1">
                    Відкрити
                    <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                  </span>
                </div>
              </Link>
            );
          })}
        </div>

        {/* Коротке нагадування */}
        <div className="bg-white border border-[#E2E8F4] rounded-3xl p-5 sm:p-6 shadow-xs flex flex-col sm:flex-row items-start sm:items-center gap-4">
          <div className="w-10 h-10 rounded-2xl bg-[#EFF4FF] text-[#1E56FF] flex items-center justify-center shrink-0">
            <CalendarDays className="w-5 h-5" />
          </div>
          <p className="text-xs sm:text-sm text-[#5E687E]">
            Увесь прогрес зберігається прямо в браузері кожного учня — без
            реєстрації та паролів.
          </p>
        </div>
      </div>
    </div>
  );
}