'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  Atom,
  BookOpen,
  Calculator,
  Check,
  Printer,
  RotateCcw,
  Sparkles,
  Zap,
} from 'lucide-react';

interface Flashcard {
  title: string;
  formula: string;
  tip: string;
}

interface QuizQuestion {
  q: string;
  options: string[];
  correct: number;
  explanation: string;
}

const TABS = [
  { id: 0, label: '0. Про НМТ і База' },
  { id: 1, label: '1. Кінематика' },
  { id: 2, label: '2. Динаміка і Рідини' },
  { id: 3, label: '3. Закони збереження' },
  { id: 4, label: '4. МКТ і Гази' },
  { id: 5, label: '5. Термодинаміка' },
  { id: 6, label: '6. Тренажер і Пам’ять' },
];

const FLASHCARDS: Flashcard[] = [
  {
    title: 'Середня швидкість (2 половини шляху)',
    formula: 'v_сер = 2v₁v₂ / (v₁ + v₂)',
    tip: 'Працює саме для рівних ділянок шляху! Для рівних інтервалів часу: (v₁ + v₂)/2.',
  },
  {
    title: 'Рівноприскорений рух',
    formula: 'sₓ = v₀ₓt + aₓt²/2 = (vₓ² − v₀ₓ²) / 2aₓ',
    tip: 'На графіку vₓ(t) переміщення = площа під лінією, а прискорення = нахил.',
  },
  {
    title: 'Рух по колу',
    formula: 'a_дц = v²/R = ω²R,  v = 2πR/T',
    tip: 'На спільній осі однакові ω і T; на ремінній передачі однакова лінійна v.',
  },
  {
    title: 'Похила площина',
    formula: 'N = mg·cos α,  F_скоч = mg·sin α',
    tip: 'КОсинус — КОнтакт з опорою; СІНус — З’Їжджає вниз.',
  },
  {
    title: 'Сила Архімеда',
    formula: 'F_Арх = ρ_рід · g · V_зан',
    tip: 'Якщо тіло плаває на поверхні, F_Арх = mg незалежно від густини рідини!',
  },
  {
    title: 'Механічна робота і потужність',
    formula: 'A = F·s·cos α,  N = A/t = F·v·cos α',
    tip: 'Якщо сила перпендикулярна до руху (α = 90°), робота A = 0.',
  },
  {
    title: 'Кінетична енергія та імпульс',
    formula: 'E_k = mv²/2 = p² / (2m)',
    tip: 'За однакового імпульсу p більшу енергію має тіло з МЕНШОЮ масою.',
  },
  {
    title: 'Імпульс сили та відбивання',
    formula: 'F·Δt = Δp,  |Δp_стіна| = 2mv',
    tip: 'Імпульс — вектор! При пружному відбиванні назад зміна подвоюється.',
  },
  {
    title: 'Менделєєва — Клапейрона',
    formula: 'pV = νRT = (m/M)RT,  p = nkT',
    tip: 'Температура T ЗАВЖДИ в Кельвінах: T = t°C + 273.',
  },
  {
    title: 'Відносна вологість повітря',
    formula: 'φ = (ρ/ρ_н)·100% = (p/p_н)·100%',
    tip: 'Тиск насиченої пари p_н залежить ТІЛЬКИ від температури, а не від об’єму.',
  },
  {
    title: 'Перший закон термодинаміки',
    formula: 'Q = ΔU + A,  U = (3/2)νRT',
    tip: 'Для одноатомного газу при p = const працює пропорція ΔU : A : Q = 3 : 2 : 5.',
  },
  {
    title: 'ККД теплового двигуна',
    formula: 'η = 1 − |Q₂|/Q₁,  η_max = 1 − T₂/T₁',
    tip: 'T₁ — температура нагрівника, T₂ — холодильника (обов’язково в Кельвінах!).',
  },
];

const QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    q: '1. [Кінематика] Автомобіль першу половину шляху їхав зі швидкістю 60 км/год, а другу половину шляху — зі швидкістю 40 км/год. Яка середня швидкість автомобіля на всьому шляху?',
    options: ['А) 50 км/год', 'Б) 48 км/год', 'В) 45 км/год', 'Г) 52 км/год'],
    correct: 1,
    explanation:
      'Правильно: Б. Оскільки рівні саме половини ШЛЯХУ, використовуємо v_сер = 2v₁v₂ / (v₁ + v₂) = (2·60·40)/(60+40) = 48 км/год.',
  },
  {
    q: '2. [Кінематика] Координата тіла змінюється за законом x = 10 + 4t − 3t² (у СІ). Чому дорівнює проекція прискорення aₓ?',
    options: ['А) −3 м/с²', 'Б) 3 м/с²', 'В) −6 м/с²', 'Г) 4 м/с²'],
    correct: 2,
    explanation:
      'Правильно: В. Перед t² стоїть половина прискорення: aₓ/2 = −3 ⇒ aₓ = −6 м/с².',
  },
  {
    q: '3. [Динаміка] Пружину жорсткістю k розрізали навпіл на дві однакові частини. Якою стала жорсткість кожної половини?',
    options: ['А) k / 2', 'Б) k', 'В) 2k', 'Г) 4k'],
    correct: 2,
    explanation:
      'Правильно: В. З формули k = ES/l₀: зменшили довжину вдвічі — жорсткість зросла у 2 рази (2k).',
  },
  {
    q: '4. [Рідини] Дерев’яний брусок плаває на поверхні води. Потім його перенесли в гас (густина менша), де він теж плаває на поверхні. Як змінилася сила Архімеда?',
    options: [
      'А) Зменшилася',
      'Б) Збільшилася',
      'В) Не змінилася',
      'Г) Спочатку зменшилася, потім збільшилася',
    ],
    correct: 2,
    explanation:
      'Правильно: В. Поки тіло плаває на поверхні, F_Арх = mg. Маса не змінилася — отже й сила Архімеда не змінилася.',
  },
  {
    q: '5. [Робота і Енергія] Штучний супутник рухається коловою орбітою зі сталою за модулем швидкістю. Чому дорівнює робота сили тяжіння за чверть оберту?',
    options: [
      'А) Додатна',
      'Б) Дорівнює нулю (F ⊥ s)',
      'В) Від’ємна',
      'Г) Дорівнює зміні кінетичної енергії',
    ],
    correct: 1,
    explanation:
      'Правильно: Б. Сила тяжіння напрямлена до центра, а переміщення — по дотичній (α = 90°, cos 90° = 0 ⇒ A = 0).',
  },
  {
    q: '6. [Імпульс] М’яч масою m підлітає перпендикулярно до стіни зі швидкістю v і пружно відбивається назад із тією ж швидкістю. Який модуль зміни імпульсу?',
    options: ['А) 0', 'Б) mv / 2', 'В) mv', 'Г) 2mv'],
    correct: 3,
    explanation:
      'Правильно: Г. Імпульс — вектор: Δpₓ = −mv − mv = −2mv, тому |Δp| = 2mv.',
  },
  {
    q: '7. [ЗЗІ та ЗЗЕ] Легка куля та важка вантажівка мають однаковий за модулем імпульс. У якого тіла кінетична енергія більша?',
    options: [
      'А) У кулі',
      'Б) У вантажівки',
      'В) Однакові',
      'Г) Неможливо визначити',
    ],
    correct: 0,
    explanation:
      'Правильно: А. З E_k = p²/(2m): за однакового імпульсу більшу енергію має тіло з МЕНШОЮ масою.',
  },
  {
    q: '8. [МКТ] Насичену водяну пару під поршнем ізотермічно (T = const) стиснули у 2 рази. Як змінився тиск пари?',
    options: [
      'А) Збільшився у 2 рази',
      'Б) Зменшився у 2 рази',
      'В) Не змінився',
      'Г) Збільшився у 4 рази',
    ],
    correct: 2,
    explanation:
      'Правильно: В. Тиск насиченої пари залежить ТІЛЬКИ від температури. Частина пари просто сконденсується.',
  },
  {
    q: '9. [Термодинаміка] Одноатомний ідеальний газ ізобарно отримав 200 Дж теплоти. Яку роботу виконав газ?',
    options: ['А) 200 Дж', 'Б) 120 Дж', 'В) 80 Дж', 'Г) 100 Дж'],
    correct: 2,
    explanation:
      'Правильно: В (80 Дж). За пропорцією ΔU : A : Q = 3 : 2 : 5 робота становить 40% від Q: 0,4 · 200 = 80 Дж.',
  },
  {
    q: '10. [Тепловий баланс] У термосі змішали 1 кг води (20 °C) і 1 кг льоду (0 °C). Яка температура встановиться?',
    options: ['А) 10 °C', 'Б) 0 °C', 'В) 5 °C', 'Г) −5 °C'],
    correct: 1,
    explanation:
      'Правильно: Б. Вода віддасть лише 84 кДж, а для плавлення всього льоду потрібно 330 кДж. Лід розтане не весь — буде 0 °C.',
  },
];

export default function NmtPhysicsGuidePage() {
  const [activeTab, setActiveTab] = useState(0);
  const [highlightedCard, setHighlightedCard] = useState<number | null>(null);
  const [answered, setAnswered] = useState<(number | null)[]>(
    Array(QUIZ_QUESTIONS.length).fill(null)
  );

  // Симулятор балістичного маятника
  const [mGrams, setMGrams] = useState(20);
  const [v0, setV0] = useState(400);
  const [blockMass, setBlockMass] = useState(1.98);

  const m = mGrams / 1000;
  const g = 10;
  const u = (m * v0) / (m + blockMass);
  const h = (u * u) / (2 * g);
  const ek0 = 0.5 * m * v0 * v0;
  const ekAfter = 0.5 * (m + blockMass) * u * u;
  const qLost = ek0 - ekAfter;
  const qPercent = ek0 > 0 ? ((qLost / ek0) * 100).toFixed(1) : '0.0';

  const score = answered.reduce<number>(
    (acc, ans, i) => acc + (ans === QUIZ_QUESTIONS[i].correct ? 1 : 0),
    0
  );

  const selectAnswer = (qIdx: number, oIdx: number) => {
    if (answered[qIdx] !== null) return;
    setAnswered((prev) => prev.map((v, i) => (i === qIdx ? oIdx : v)));
  };

  const resetQuiz = () => {
    setAnswered(Array(QUIZ_QUESTIONS.length).fill(null));
  };

  return (
    <div className="bg-volya-grid min-h-screen py-8 sm:py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        {/* Шапка */}
        <div className="bg-white border border-[#E2E8F4] rounded-3xl p-6 sm:p-8 shadow-xs space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <Link
              href="/physics-interactive"
              className="inline-flex items-center gap-1.5 text-xs font-mono-math font-bold text-[#5E687E] hover:text-[#1E56FF] transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              До інтерактивної фізики
            </Link>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setActiveTab(6)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#EFF4FF] border border-[#D5E2FF] text-[#1E56FF] font-display font-bold text-xs hover:bg-[#DCE7FF] transition-colors cursor-pointer"
              >
                <Zap className="w-3.5 h-3.5" />
                Шпаргалка
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#0D1117] text-white font-display font-bold text-xs hover:bg-[#1E56FF] transition-colors cursor-pointer"
              >
                <Printer className="w-3.5 h-3.5" />
                Друк / PDF
              </button>
            </div>
          </div>

          <div className="space-y-2">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#EFF4FF] border border-[#D5E2FF] text-[#1E56FF] text-[11px] font-mono-math font-bold">
              <Sparkles className="w-3.5 h-3.5" />
              <span>НМТ • ФІЗИКА • РОЗДІЛИ 1.1 – 1.2</span>
            </div>
            <h1 className="font-display font-black text-2xl sm:text-4xl text-[#0D1117] tracking-tight">
              Стратегія НМТ, Механіка та Молекулярна фізика
            </h1>
            <p className="text-xs sm:text-sm text-[#5E687E] max-w-3xl">
              Інтерактивний конспект: структура тесту, ключові формули, пастки,
              зведена шпаргалка, міні-тренажер та симулятор балістичного маятника.
            </p>
          </div>

          {/* Навігація по розділах */}
          <div className="flex flex-wrap gap-1.5 p-1.5 bg-[#F7F9FD] rounded-2xl border border-[#E2E8F4]">
            {TABS.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => {
                  setActiveTab(t.id);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className={`px-3.5 py-2 rounded-xl text-xs font-display font-bold transition-all cursor-pointer ${
                  activeTab === t.id
                    ? 'bg-[#0D1117] text-white shadow-xs'
                    : 'text-[#5E687E] hover:text-[#0D1117] hover:bg-white'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>

        {/* ================= ВКЛАДКА 0: ПРО НМТ І БАЗА ================= */}
        {activeTab === 0 && (
          <div className="space-y-6">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              {[
                { num: '20', label: 'завдань у тесті' },
                { num: '32', label: 'макс. тестових балів' },
                { num: '5', label: 'балів — поріг складання' },
                { num: '~55%', label: 'тесту — Механіка + МКТ' },
              ].map((s) => (
                <div
                  key={s.label}
                  className="bg-white border border-[#E2E8F4] rounded-2xl p-5 shadow-2xs"
                >
                  <div className="font-display font-black text-2xl sm:text-3xl text-[#1E56FF]">
                    {s.num}
                  </div>
                  <div className="text-xs text-[#5E687E] mt-1">{s.label}</div>
                </div>
              ))}
            </div>

            <div className="bg-white border border-[#E2E8F4] rounded-3xl p-6 sm:p-8 space-y-5">
              <h2 className="font-display font-black text-xl text-[#0D1117]">
                Структура тесту з фізики (20 завдань / 32 бали)
              </h2>
              <div className="overflow-x-auto rounded-2xl border border-[#E2E8F4]">
                <table className="w-full text-left border-collapse text-xs sm:text-sm">
                  <thead className="bg-[#F7F9FD] border-b border-[#E2E8F4]">
                    <tr>
                      <th className="p-3.5 font-display font-bold">Номери</th>
                      <th className="p-3.5 font-display font-bold">Формат</th>
                      <th className="p-3.5 font-display font-bold">Оцінювання</th>
                      <th className="p-3.5 font-display font-bold">Макс.</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E2E8F4]">
                    <tr>
                      <td className="p-3.5 font-bold text-[#1E56FF]">№ 1 – 12</td>
                      <td className="p-3.5">Вибір 1 відповіді з 4 (А, Б, В, Г)</td>
                      <td className="p-3.5 text-[#5E687E]">1 бал за правильну</td>
                      <td className="p-3.5 font-bold">12 балів</td>
                    </tr>
                    <tr>
                      <td className="p-3.5 font-bold text-[#1E56FF]">№ 13 – 14</td>
                      <td className="p-3.5">Логічні пари (4 рядки до 5 варіантів)</td>
                      <td className="p-3.5 text-[#5E687E]">1 бал за кожну пару</td>
                      <td className="p-3.5 font-bold">8 балів</td>
                    </tr>
                    <tr>
                      <td className="p-3.5 font-bold text-[#1E56FF]">№ 15 – 20</td>
                      <td className="p-3.5">Коротка числова відповідь</td>
                      <td className="p-3.5 text-[#5E687E]">2 бали за точне число</td>
                      <td className="p-3.5 font-bold">12 балів</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div className="bg-white border border-[#E2E8F4] rounded-3xl p-6 space-y-2.5 text-xs sm:text-sm text-[#5E687E]">
                <h3 className="font-display font-black text-base text-[#0D1117]">
                  Позасистемні одиниці (часті пастки СІ)
                </h3>
                <ul className="space-y-1.5 font-mono-math text-xs text-[#0D1117]">
                  <li>• 1 см² = 10⁻⁴ м² | 1 мм² = 10⁻⁶ м²</li>
                  <li>• 1 л = 1 дм³ = 10⁻³ м³ | 1 см³ = 10⁻⁶ м³</li>
                  <li>• 1 г = 10⁻³ кг | 1 т = 10³ кг</li>
                  <li>• 1 атм ≈ 10⁵ Па = 100 кПа = 760 мм рт. ст.</li>
                  <li>• 1 кВт·год = 3,6·10⁶ Дж = 3,6 МДж</li>
                  <li>• 1 еВ = 1,6·10⁻¹⁹ Дж</li>
                </ul>
              </div>

              <div className="bg-white border border-[#E2E8F4] rounded-3xl p-6 space-y-2.5 text-xs sm:text-sm text-[#5E687E]">
                <h3 className="font-display font-black text-base text-[#0D1117]">
                  Фундаментальні константи НМТ
                </h3>
                <ul className="space-y-1.5 font-mono-math text-xs text-[#0D1117]">
                  <li>• g = 9,8 м/с² (зазвичай беруть 10 м/с²)</li>
                  <li>• G = 6,67·10⁻¹¹ Н·м²/кг²</li>
                  <li>• Nₐ = 6,02·10²³ моль⁻¹</li>
                  <li>• k = 1,38·10⁻²³ Дж/К</li>
                  <li>• R = 8,31 Дж/(моль·К)</li>
                  <li>• T₀ = 273 К (0 °C = 273 К)</li>
                </ul>
              </div>
            </div>
          </div>
        )}

        {/* ================= ВКЛАДКА 1: КІНЕМАТИКА ================= */}
        {activeTab === 1 && (
          <div className="bg-white border border-[#E2E8F4] rounded-3xl p-6 sm:p-8 space-y-6">
            <h2 className="font-display font-black text-2xl text-[#0D1117]">
              1. Кінематика: опис механічного руху
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
              <div className="p-4 rounded-2xl bg-[#F7F9FD] border border-[#E2E8F4]">
                <strong className="text-[#1E56FF] block mb-1">
                  Шлях (l) — скаляр
                </strong>
                Довжина траєкторії. Завжди l ≥ 0, може тільки зростати.
              </div>
              <div className="p-4 rounded-2xl bg-[#F7F9FD] border border-[#E2E8F4]">
                <strong className="text-[#1E56FF] block mb-1">
                  Переміщення (s⃗) — вектор
                </strong>
                Відрізок від початку до кінця. На замкненій траєкторії |s⃗| = 0.
              </div>
            </div>

            <div className="p-5 rounded-2xl bg-[#EFF4FF] border border-[#D5E2FF] space-y-2 text-sm font-mono-math text-[#0D1117]">
              <div>• Середня швидкість (для половин шляху): v_сер = 2v₁v₂ / (v₁ + v₂)</div>
              <div>• Рівноприскорений рух: vₓ = v₀ₓ + aₓt | sₓ = v₀ₓt + aₓt²/2</div>
              <div>• Без часу: sₓ = (vₓ² − v₀ₓ²) / (2aₓ)</div>
              <div>• Вільне падіння (v₀ = 0): h = gt²/2 | t = √(2h/g) | v = √(2gh)</div>
              <div>• Рух по колу: T = 1/ν | ω = 2π/T | v = ωR | a_дц = v²/R = ω²R</div>
            </div>

            <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-xs sm:text-sm text-amber-900">
              <strong>Фішка НМТ:</strong> у рівнянні x = x₀ + v₀ₓt + (aₓ/2)t²
              перед t² стоїть <strong>половина прискорення</strong>. А для
              переведення км/год у м/с — діли на <strong>3,6</strong> (36 км/год =
              10 м/с, 72 км/год = 20 м/с).
            </div>
          </div>
        )}

        {/* ================= ВКЛАДКА 2: ДИНАМІКА І РІДИНИ ================= */}
        {activeTab === 2 && (
          <div className="bg-white border border-[#E2E8F4] rounded-3xl p-6 sm:p-8 space-y-6">
            <h2 className="font-display font-black text-2xl text-[#0D1117]">
              2. Динаміка, Статика та Механіка рідин
            </h2>

            <div className="p-5 rounded-2xl bg-[#EFF4FF] border border-[#D5E2FF] space-y-2 text-sm font-mono-math text-[#0D1117]">
              <div>• ІІ закон Ньютона: F_рівнод = m·a</div>
              <div>• Всесвітнє тяжіння: F = G·m₁m₂ / r² | v₁ = √(gR) ≈ 7,9 км/с</div>
              <div>• Закон Гука: F_пруж = k|x| | Тертя ковзання: F_тер = μN</div>
              <div>• Похила площина: N = mg·cos α | F_скоч = mg·sin α | a = g(sin α − μ·cos α)</div>
              <div>• Ліфт: вгору P = m(g + a) | вниз P = m(g − a) | вільне падіння P = 0</div>
              <div>• Гідростатика: p = ρgh | Прес: F₁/S₁ = F₂/S₂ | Архімед: F_Арх = ρ_рід·g·V_зан</div>
            </div>

            <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-xs sm:text-sm text-emerald-900">
              <strong>Пам’ятка:</strong> поки тіло <strong>плаває на поверхні</strong>{' '}
              (не тоне!), сила Архімеда завжди дорівнює силі тяжіння (F_Арх = mg),
              навіть якщо перенести його в іншу рідину!
            </div>
          </div>
        )}

        {/* ================= ВКЛАДКА 3: ЗАКОНИ ЗБЕРЕЖЕННЯ ================= */}
        {activeTab === 3 && (
          <div className="bg-white border border-[#E2E8F4] rounded-3xl p-6 sm:p-8 space-y-6">
            <h2 className="font-display font-black text-2xl text-[#0D1117]">
              3. Закони збереження: Робота, Енергія, Імпульс
            </h2>

            <div className="p-5 rounded-2xl bg-[#EFF4FF] border border-[#D5E2FF] space-y-2 text-sm font-mono-math text-[#0D1117]">
              <div>• Робота: A = F·s·cos α | Потужність: N = A/t = F·v·cos α</div>
              <div>• Енергія: E_k = mv²/2 = p²/(2m) | E_p = mgh | E_пруж = kx²/2</div>
              <div>• Теорема про E_k: ΔE_k = A_рівнод (працює навіть із тертям)</div>
              <div>• Імпульс: p = mv | F·Δt = Δp | Відбивання від стіни: |Δp| = 2mv</div>
              <div>• Балістичний маятник: 1) mv₀ = (m+M)u (ЗЗІ) | 2) u²/2 = gh (ЗЗЕ)</div>
            </div>
          </div>
        )}

        {/* ================= ВКЛАДКА 4: МКТ І ГАЗИ ================= */}
        {activeTab === 4 && (
          <div className="bg-white border border-[#E2E8F4] rounded-3xl p-6 sm:p-8 space-y-6">
            <h2 className="font-display font-black text-2xl text-[#0D1117]">
              4. МКТ, Ідеальний газ, Вологість і Натяг
            </h2>

            <div className="p-5 rounded-2xl bg-[#EFF4FF] border border-[#D5E2FF] space-y-2 text-sm font-mono-math text-[#0D1117]">
              <div>• Кількість речовини: ν = N/N_A = m/M | Концентрація: n = N/V</div>
              <div>• Температура: T = t°C + 273 (ΔT = Δt)</div>
              <div>• Основне рівняння МКТ: p = nkT | E_k = (3/2)kT</div>
              <div>• Менделєєва — Клапейрона: pV = νRT = (m/M)RT</div>
              <div>• Ізопроцеси: T=const (pV=const) | p=const (V/T=const) | V=const (p/T=const)</div>
              <div>• Вологість: φ = (p/p_н)·100% | Натяг: F = σl | Капіляр: h = 2σ/(ρgr)</div>
            </div>
          </div>
        )}

        {/* ================= ВКЛАДКА 5: ТЕРМОДИНАМІКА ================= */}
        {activeTab === 5 && (
          <div className="bg-white border border-[#E2E8F4] rounded-3xl p-6 sm:p-8 space-y-6">
            <h2 className="font-display font-black text-2xl text-[#0D1117]">
              5. Основи термодинаміки та Тепловий баланс
            </h2>

            <div className="p-5 rounded-2xl bg-[#EFF4FF] border border-[#D5E2FF] space-y-2 text-sm font-mono-math text-[#0D1117]">
              <div>• Одноатомний газ: U = (3/2)νRT = (3/2)pV | ΔU = (3/2)νRΔT</div>
              <div>• Робота газу: A = p·ΔV = площа під графіком p(V)</div>
              <div>• І закон термодинаміки: Q = ΔU + A</div>
              <div>• Ізобара (одноатомний газ): ΔU : A : Q = 3 : 2 : 5 (60% / 40% / 100%)</div>
              <div>• ККД: η = (Q₁ − |Q₂|)/Q₁ | Карно: η_max = 1 − T₂/T₁ (тільки Кельвіни!)</div>
              <div>• Теплота: Q = cmΔt | ±λm | ±Lm | qm</div>
            </div>
          </div>
        )}

        {/* ================= ВКЛАДКА 6: ТРЕНАЖЕР І ШПАРГАЛКА ================= */}
        {activeTab === 6 && (
          <div className="space-y-6">
            {/* Зведена шпаргалка */}
            <div className="bg-white border border-[#E2E8F4] rounded-3xl p-6 sm:p-8 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-display font-black text-xl sm:text-2xl text-[#0D1117]">
                  Зведена шпаргалка формул
                </h2>
                <span className="text-xs text-[#5E687E]">
                  Натисни на картку, щоб підсвітити підказку
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {FLASHCARDS.map((card, i) => (
                  <button
                    key={card.title}
                    type="button"
                    onClick={() =>
                      setHighlightedCard(highlightedCard === i ? null : i)
                    }
                    className={`text-left rounded-2xl border p-4 transition-all cursor-pointer ${
                      highlightedCard === i
                        ? 'bg-[#EFF4FF] border-[#1E56FF] shadow-sm'
                        : 'bg-[#F7F9FD] border-[#E2E8F4] hover:border-[#1E56FF]'
                    }`}
                  >
                    <p className="text-xs font-display font-bold text-[#1E56FF]">
                      {card.title}
                    </p>
                    <p className="my-3 text-center font-mono-math font-bold text-xs sm:text-sm text-[#0D1117]">
                      {card.formula}
                    </p>
                    <p className="text-[11px] text-[#5E687E] border-t border-[#E2E8F4] pt-2">
                      {card.tip}
                    </p>
                  </button>
                ))}
              </div>
            </div>

            {/* Міні-тренажер на 10 пасток НМТ */}
            <div className="bg-white border border-[#E2E8F4] rounded-3xl p-6 sm:p-8 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="font-display font-black text-xl sm:text-2xl text-[#0D1117]">
                  Міні-тренажер «10 пасток НМТ»
                </h2>
                <div className="flex items-center gap-3">
                  <span className="px-3.5 py-1.5 rounded-xl bg-[#EFF4FF] border border-[#D5E2FF] text-xs font-mono-math font-bold text-[#1E56FF]">
                    Результат: {score} / {QUIZ_QUESTIONS.length}
                  </span>
                  <button
                    type="button"
                    onClick={resetQuiz}
                    className="inline-flex items-center gap-1 text-xs font-display font-bold px-3 py-1.5 rounded-xl bg-[#F7F9FD] border border-[#E2E8F4] text-[#5E687E] hover:text-[#0D1117] cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    Скинути
                  </button>
                </div>
              </div>

              <div className="space-y-4">
                {QUIZ_QUESTIONS.map((item, qIdx) => {
                  const chosen = answered[qIdx];
                  const isCorrect = chosen === item.correct;
                  return (
                    <div
                      key={qIdx}
                      className="rounded-2xl border border-[#E2E8F4] bg-[#F7F9FD]/60 p-5 space-y-3"
                    >
                      <p className="font-display font-bold text-xs sm:text-sm text-[#0D1117]">
                        {item.q}
                      </p>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {item.options.map((opt, oIdx) => {
                          let style =
                            'bg-white border-[#E2E8F4] hover:border-[#1E56FF] text-[#0D1117]';
                          if (chosen !== null) {
                            if (oIdx === item.correct) {
                              style =
                                'bg-emerald-50 border-emerald-500 text-emerald-900 font-bold';
                            } else if (oIdx === chosen && !isCorrect) {
                              style = 'bg-red-50 border-red-400 text-red-900';
                            } else {
                              style = 'bg-white border-[#E2E8F4] opacity-55';
                            }
                          }
                          return (
                            <button
                              key={oIdx}
                              type="button"
                              disabled={chosen !== null}
                              onClick={() => selectAnswer(qIdx, oIdx)}
                              className={`text-left p-3 rounded-xl border text-xs sm:text-sm transition-all cursor-pointer disabled:cursor-default ${style}`}
                            >
                              {opt}
                            </button>
                          );
                        })}
                      </div>
                      {chosen !== null && (
                        <div
                          className={`p-3 rounded-xl text-xs sm:text-sm flex items-start gap-2 ${
                            isCorrect
                              ? 'bg-emerald-50 border border-emerald-200 text-emerald-900'
                              : 'bg-amber-50 border border-amber-200 text-amber-900'
                          }`}
                        >
                          {isCorrect && (
                            <Check className="w-4 h-4 text-[#00BA7C] shrink-0 mt-0.5" />
                          )}
                          <span>{item.explanation}</span>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Симулятор балістичного маятника */}
            <div className="bg-white border border-[#E2E8F4] rounded-3xl p-6 sm:p-8 space-y-5">
              <div className="flex items-center gap-2">
                <Calculator className="w-5 h-5 text-[#1E56FF]" />
                <h2 className="font-display font-black text-xl sm:text-2xl text-[#0D1117]">
                  Симулятор балістичного маятника
                </h2>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-5 bg-[#F7F9FD] p-5 rounded-2xl border border-[#E2E8F4]">
                <div>
                  <label className="block text-xs font-bold text-[#0D1117] mb-1.5">
                    Маса кулі m: <span className="text-[#1E56FF] font-mono-math">{mGrams} г</span>
                  </label>
                  <input
                    type="range"
                    min={5}
                    max={100}
                    step={5}
                    value={mGrams}
                    onChange={(e) => setMGrams(Number(e.target.value))}
                    className="w-full accent-[#1E56FF] cursor-pointer"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#0D1117] mb-1.5">
                    Швидкість кулі v₀: <span className="text-[#1E56FF] font-mono-math">{v0} м/с</span>
                  </label>
                  <input
                    type="range"
                    min={50}
                    max={800}
                    step={10}
                    value={v0}
                    onChange={(e) => setV0(Number(e.target.value))}
                    className="w-full accent-[#1E56FF] cursor-pointer"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#0D1117] mb-1.5">
                    Маса бруска M: <span className="text-[#1E56FF] font-mono-math">{blockMass.toFixed(2)} кг</span>
                  </label>
                  <input
                    type="range"
                    min={0.5}
                    max={5}
                    step={0.02}
                    value={blockMass}
                    onChange={(e) => setBlockMass(Number(e.target.value))}
                    className="w-full accent-[#1E56FF] cursor-pointer"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="p-4 rounded-2xl bg-[#EFF4FF] border border-[#D5E2FF]">
                  <div className="text-xs font-semibold text-[#1E56FF]">
                    Швидкість після удару (u)
                  </div>
                  <div className="font-display font-black text-xl text-[#0D1117] mt-1">
                    {u.toFixed(2)} м/с
                  </div>
                </div>
                <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200">
                  <div className="text-xs font-semibold text-emerald-800">
                    Висота підйому (h)
                  </div>
                  <div className="font-display font-black text-xl text-[#0D1117] mt-1">
                    {h.toFixed(2)} м
                  </div>
                </div>
                <div className="p-4 rounded-2xl bg-[#F7F9FD] border border-[#E2E8F4]">
                  <div className="text-xs font-semibold text-[#5E687E]">
                    Початкова енергія (E_k0)
                  </div>
                  <div className="font-display font-black text-xl text-[#0D1117] mt-1">
                    {ek0.toFixed(1)} Дж
                  </div>
                </div>
                <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200">
                  <div className="text-xs font-semibold text-amber-800">
                    Виділилося теплоти (Q)
                  </div>
                  <div className="font-display font-black text-xl text-amber-900 mt-1">
                    {qLost.toFixed(1)} Дж ({qPercent}%)
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
