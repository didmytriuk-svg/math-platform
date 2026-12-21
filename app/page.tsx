'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  Search,
  Sparkles,
  Check,
  Send,
  X,
  Headphones,
  Loader2,
  Atom,
  Calculator,
  BookOpen,
  ArrowRight,
  Snowflake,
  Gift,
} from 'lucide-react';
import { MathParticles } from '@/components/ui/MathParticles';
import { SnowParticles } from '@/components/ui/SnowParticles';
import { createClient } from '@/lib/supabase/client';

export default function HomePage({
  grades = [],
  dbMaterials = [],
}: {
  grades?: any[];
  dbMaterials?: any[];
}) {
  const supabase = createClient();

  const [isSupportOpen, setIsSupportOpen] = useState(false);
  const [supportName, setSupportName] = useState('');
  const [supportContact, setSupportContact] = useState('');
  const [supportMessage, setSupportMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const fallbackMaterials = [
    {
      id: 'demo-1',
      title: 'Інтерактивний тренажер: Додавання та віднімання дробів',
      description:
        'Веб-гра для швидкого відпрацювання усного рахунку та зведення до спільного знаменника.',
      grades: { name: '5 клас' },
      material_types: { name: 'Гра' },
      subject: 'Математика 5 клас',
      is_interactive: true,
    },
    {
      id: 'demo-2',
      title: 'Симуляція: Рівномірний та рівноприскорений рух',
      description:
        'Інтерактивна модель із графіками координати й швидкості для наочного пояснення кінематики.',
      grades: { name: '7 клас' },
      material_types: { name: 'Симуляція' },
      subject: 'Фізика',
      is_interactive: true,
    },
    {
      id: 'demo-3',
      title: 'Самостійна робота: Властивості лінійної функції',
      description:
        'Роздатковий матеріал на 2 варіанти з критеріями оцінювання та відповідями для вчителя.',
      grades: { name: '7 клас' },
      material_types: { name: 'Самостійна робота' },
      subject: 'Алгебра',
      is_interactive: false,
    },
    {
      id: 'demo-4',
      title: 'Контрольна робота: Закон Ома та послідовне зʼєднання',
      description:
        'Підсумкова перевірка знань у 4 варіантах зі шкалою балів та детальними розвʼязками.',
      grades: { name: '8 клас' },
      material_types: { name: 'Контрольна робота' },
      subject: 'Фізика',
      is_interactive: false,
    },
    {
      id: 'demo-5',
      title: 'Гра-квест: Тригонометричні формули та коло',
      description:
        'Інтерактивна вікторина для закріплення радіанної міри кутів та значень sin, cos, tg.',
      grades: { name: '10 клас' },
      material_types: { name: 'Гра' },
      subject: 'Алгебра і початки аналізу',
      is_interactive: true,
    },
    {
      id: 'demo-6',
      title: 'Підготовка до НМТ: Інтеграли та задачі з фізики',
      description:
        'Практикум із типовими завданнями тестування минулих років та покроковими коментарями.',
      grades: { name: 'НМТ' },
      material_types: { name: 'Тести до уроку' },
      subject: 'Математика / Фізика НМТ',
      is_interactive: false,
    },
  ];

  const displayMaterials =
    dbMaterials.length > 0 ? dbMaterials : fallbackMaterials;

  const gradeCardsData = [
    { num: 5, subtitle: 'Математика: дроби' },
    { num: 6, subtitle: 'Математика: пропорції' },
    { num: 7, subtitle: 'Алгебра, геометрія, фізика' },
    { num: 8, subtitle: 'Рівняння та електрика' },
    { num: 9, subtitle: 'Функції, магнетизм, оптика' },
    { num: 10, subtitle: 'Похідна, стереометрія, МКТ' },
    { num: 11, subtitle: 'Інтеграли, квант, НМТ' },
  ];

  const materialTypesData = [
    { title: 'Презентації', slug: 'presentation' },
    { title: 'Інтерактивні ігри', slug: 'game' },
    { title: 'Симуляції', slug: 'simulation' },
    { title: 'Самостійні роботи', slug: 'worksheet' },
    { title: 'Контрольні роботи', slug: 'control' },
    { title: 'Тести до уроку', slug: 'test' },
  ];

  const handleSendSupport = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setIsSubmitting(true);

    try {
      const { error } = await supabase.from('support_messages').insert({
        name: supportName.trim(),
        contact: supportContact.trim(),
        message: supportMessage.trim(),
      });

      if (error) throw error;

      setIsSuccess(true);
      setSupportName('');
      setSupportContact('');
      setSupportMessage('');
    } catch (err: any) {
      console.error('Support message error:', err);
      setErrorMsg(
        err.message ||
          'Не вдалося надіслати повідомлення. Перевірте підключення до бази даних.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="bg-volya-grid min-h-screen space-y-16 sm:space-y-24 py-8 sm:py-16 relative">
      <MathParticles />
      <SnowParticles />

      {/* 1. HERO СЕКЦІЯ */}
      <section className="relative max-w-5xl mx-auto px-4 sm:px-6 text-center space-y-8 min-h-[420px] flex flex-col justify-center items-center z-10">
        <div className="space-y-8 w-full">
          <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-3">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#EFF4FF] border border-[#D5E2FF] text-[#1E56FF] text-xs font-mono-math font-bold shadow-2xs">
              <Snowflake className="w-3.5 h-3.5" />
              <span>ЗИМОВЕ ОНОВЛЕННЯ • ВІДКРИТА ПЛАТФОРМА</span>
            </div>
          </div>

          <div className="space-y-4 max-w-4xl mx-auto">
            <h1 className="font-display font-black text-4xl sm:text-6xl text-[#0D1117] tracking-tight leading-[1.1]">
              Фізика та математика, які хочеться{' '}
              <span className="text-[#1E56FF]">вивчати</span>
            </h1>
            <p className="text-sm sm:text-base text-[#5E687E] max-w-2xl mx-auto leading-relaxed">
              Усі матеріали у вільному доступі: симуляції, презентації, ігри,
              тести, контрольні та святкові адвент-календарі для 5–11 класів.
            </p>
          </div>

          <div className="max-w-2xl mx-auto w-full space-y-4">
            <form
              action="/catalog"
              method="GET"
              className="flex items-center gap-2 p-2 bg-white border border-[#0D1117] rounded-2xl shadow-sm transition-all"
            >
              <div className="flex items-center gap-3 pl-3 grow text-left text-sm text-[#94A3B8]">
                <Search className="w-5 h-5 text-[#94A3B8] shrink-0" />
                <input
                  type="text"
                  name="q"
                  placeholder="Що ви шукаєте? (наприклад: кінематика, рівняння, 8 клас...)"
                  className="w-full text-xs sm:text-sm text-[#0D1117] outline-none bg-transparent placeholder:text-[#94A3B8]"
                />
              </div>
              <button
                type="submit"
                className="font-display font-bold text-xs sm:text-sm px-6 py-3 bg-[#1E56FF] hover:bg-[#0D33B3] text-white rounded-xl transition-all shadow-xs shrink-0 cursor-pointer"
              >
                Знайти
              </button>
            </form>

            <div className="flex flex-wrap items-center justify-center gap-3 text-xs pt-1">
              <Link
                href="/advent"
                className="font-display font-bold text-xs px-4 py-2 rounded-xl bg-[#1E56FF] hover:bg-[#0D33B3] text-white transition-all shadow-xs inline-flex items-center gap-1.5"
              >
                <Gift className="w-3.5 h-3.5" />
                <span>Відкрити адвент-календар</span>
              </Link>

              <Link
                href="/catalog"
                className="font-display font-bold text-xs text-[#5E687E] hover:text-[#0D1117] inline-flex items-center gap-1.5 py-2 px-3 rounded-xl hover:bg-white/80 transition-all"
              >
                <BookOpen className="w-3.5 h-3.5 text-[#1E56FF]" />
                <span>Весь каталог</span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* БАНЕР: РІЗДВЯНІ АДВЕНТ-КАЛЕНДАРІ ДЛЯ УЧНІВ */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="relative overflow-hidden bg-gradient-to-r from-[#EFF4FF] via-white to-[#F0F7FF] border-2 border-[#D5E2FF] rounded-3xl p-6 sm:p-8 shadow-xs flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-2xl bg-[#1E56FF] text-white flex items-center justify-center shrink-0 shadow-xs">
              <Gift className="w-6 h-6" />
            </div>
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[10px] font-mono-math font-bold uppercase tracking-wider text-[#1E56FF] bg-white border border-[#D5E2FF] px-2.5 py-0.5 rounded-md inline-flex items-center gap-1">
                  <Snowflake className="w-3 h-3" />
                  Різдвяний марафон
                </span>
                <span className="text-xs font-mono-math font-bold text-[#00BA7C] bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-md">
                  За бажанням
                </span>
              </div>
              <h2 className="font-display font-black text-lg sm:text-xl text-[#0D1117]">
                Адвент-календарі для учнів з фізики та математики
              </h2>
              <p className="text-xs sm:text-sm text-[#5E687E] max-w-2xl leading-relaxed">
                Щоденні міні-задачі, щоб тримати мозок у тонусі під час зимових
                канікул. Обирайте свій календар і відкривайте нові віконця щодня.
              </p>
            </div>
          </div>

          <Link
            href="/advent"
            className="w-full md:w-auto px-6 py-3.5 rounded-xl bg-[#0D1117] text-white hover:bg-[#1E56FF] font-display font-bold text-xs sm:text-sm transition-all inline-flex items-center justify-center gap-2 shrink-0 shadow-xs cursor-pointer"
          >
            <span>До адвент-календарів</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>

      {/* 2. РОЗДІЛЕННЯ НА ФІЗИКУ ТА МАТЕМАТИКУ */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6 relative z-10">
        <div>
          <h2 className="font-display font-black text-2xl sm:text-3xl text-[#0D1117]">
            Оберіть предмет
          </h2>
          <p className="text-xs sm:text-sm text-[#5E687E] mt-0.5">
            Окремі розділи для зручної навігації між фізикою та математикою
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Картка: Фізика */}
          <div className="bg-white border-2 border-[#1E56FF]/30 hover:border-[#1E56FF] rounded-3xl p-7 shadow-xs transition-all flex flex-col justify-between space-y-6">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="w-12 h-12 rounded-2xl bg-[#EFF4FF] text-[#1E56FF] flex items-center justify-center">
                  <Atom className="w-6 h-6" />
                </div>
                <span className="text-[11px] font-mono-math font-bold text-[#1E56FF] bg-[#EFF4FF] border border-[#D5E2FF] px-3 py-1 rounded-full">
                  7–11 класи та НМТ
                </span>
              </div>
              <div>
                <h3 className="font-display font-black text-2xl text-[#0D1117]">
                  Фізика
                </h3>
                <p className="text-xs sm:text-sm text-[#5E687E] mt-1.5 leading-relaxed">
                  Інтерактивні симуляції, задачі з кінематики, динаміки,
                  електрики, оптики, лабораторні та тренажери НМТ.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 pt-2 border-t border-[#F1F4FA]">
              <Link
                href="/physics-interactive"
                className="font-display font-bold text-xs px-4 py-2.5 rounded-xl bg-[#1E56FF] text-white hover:bg-[#0D33B3] transition-colors inline-flex items-center gap-1.5"
              >
                Інтерактивна фізика
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
              <Link
                href="/catalog?subject=physics"
                className="font-display font-bold text-xs px-4 py-2.5 rounded-xl bg-[#F7F9FD] border border-[#E2E8F4] text-[#0D1117] hover:border-[#1E56FF] transition-colors"
              >
                Усі матеріали з фізики
              </Link>
            </div>
          </div>

          {/* Картка: Математика */}
          <div className="bg-white border-2 border-[#E2E8F4] hover:border-[#1E56FF] rounded-3xl p-7 shadow-xs transition-all flex flex-col justify-between space-y-6">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="w-12 h-12 rounded-2xl bg-[#F7F9FD] text-[#0D1117] border border-[#E2E8F4] flex items-center justify-center">
                  <Calculator className="w-6 h-6 text-[#1E56FF]" />
                </div>
                <span className="text-[11px] font-mono-math font-bold text-[#5E687E] bg-[#F7F9FD] border border-[#E2E8F4] px-3 py-1 rounded-full">
                  5–11 класи та НМТ
                </span>
              </div>
              <div>
                <h3 className="font-display font-black text-2xl text-[#0D1117]">
                  Математика
                </h3>
                <p className="text-xs sm:text-sm text-[#5E687E] mt-1.5 leading-relaxed">
                  Арифметика, алгебра, геометрія, презентації, ігри, самостійні
                  й контрольні роботи та підготовка до НМТ.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 pt-2 border-t border-[#F1F4FA]">
              <Link
                href="/catalog?subject=math"
                className="font-display font-bold text-xs px-4 py-2.5 rounded-xl bg-[#0D1117] text-white hover:bg-[#1E56FF] transition-colors inline-flex items-center gap-1.5"
              >
                Перейти до математики
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
              <Link
                href="/catalog?grade=nmt"
                className="font-display font-bold text-xs px-4 py-2.5 rounded-xl bg-[#F7F9FD] border border-[#E2E8F4] text-[#0D1117] hover:border-[#1E56FF] transition-colors"
              >
                Тренажери НМТ
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 3. ОБЕРІТЬ КЛАС ТА НМТ */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6 relative z-10">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-display font-black text-2xl sm:text-3xl text-[#0D1117]">
              Оберіть клас або напрямок
            </h2>
            <p className="text-xs sm:text-sm text-[#5E687E] mt-0.5">
              Швидкий перехід до програми потрібної паралелі чи підготовки до
              іспитів
            </p>
          </div>
          <Link
            href="/catalog"
            className="font-display font-bold text-xs sm:text-sm text-[#1E56FF] hover:underline inline-flex items-center gap-1"
          >
            Усі класи →
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3 sm:gap-4">
          <Link
            href="/catalog?grade=nmt"
            className="group bg-white border-2 border-[#1E56FF] hover:border-[#0D1117] rounded-2xl p-5 text-left transition-all duration-200 shadow-2xs hover:shadow-sm flex flex-col justify-between min-h-[170px]"
          >
            <div>
              <span className="font-display font-black text-2xl sm:text-3xl text-[#1E56FF] block leading-none tracking-tight">
                НМТ
              </span>
              <span className="text-xs font-display font-bold text-[#0D1117] block mt-1">
                іспит
              </span>
            </div>
            <p className="text-[11px] text-[#5E687E] leading-snug">
              Тести і тренажери
            </p>
          </Link>

          {gradeCardsData.map((item) => {
            const matchedDbGrade = grades.find((g: any) => g.number === item.num);
            const gradeUrlParam = matchedDbGrade?.id || item.num;

            return (
              <Link
                key={item.num}
                href={`/catalog?grade=${gradeUrlParam}`}
                className="group bg-white border border-[#E2E8F4] hover:border-[#1E56FF] rounded-2xl p-5 text-left transition-all duration-200 shadow-2xs hover:shadow-sm flex flex-col justify-between min-h-[170px]"
              >
                <div>
                  <span className="font-display font-black text-3xl sm:text-4xl text-[#0D1117] block leading-none">
                    {item.num}
                  </span>
                  <span className="text-xs font-display font-bold text-[#0D1117] block mt-1">
                    клас
                  </span>
                </div>
                <p className="text-[11px] text-[#5E687E] leading-snug mt-3">
                  {item.subtitle}
                </p>
              </Link>
            );
          })}
        </div>
      </section>

      {/* 4. ТИПИ НАВЧАЛЬНИХ МАТЕРІАЛІВ */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="bg-white border border-[#E2E8F4] rounded-3xl p-6 sm:p-10 shadow-xs space-y-6">
          <div>
            <h2 className="font-display font-black text-xl sm:text-2xl text-[#0D1117]">
              Типи навчальних матеріалів
            </h2>
            <p className="text-xs sm:text-sm text-[#5E687E] mt-0.5">
              Обирайте формат відповідно до плану вашого заняття
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            {materialTypesData.map((t, idx) => (
              <Link
                key={idx}
                href={`/catalog?type=${t.slug}`}
                className="bg-[#F7F9FD] hover:bg-[#EFF4FF] border border-[#E2E8F4] hover:border-[#1E56FF] rounded-2xl p-4 text-center font-display font-bold text-xs sm:text-sm text-[#0D1117] hover:text-[#1E56FF] transition-all flex items-center justify-center min-h-[72px]"
              >
                {t.title}
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 5. НОВІ НАДХОДЖЕННЯ */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6 relative z-10">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-display font-black text-2xl sm:text-3xl text-[#0D1117]">
              Нові надходження
            </h2>
            <p className="text-xs sm:text-sm text-[#5E687E] mt-0.5">
              Останні розробки з фізики та математики, готові до використання
              на уроці
            </p>
          </div>
          <Link
            href="/catalog"
            className="font-display font-bold text-xs sm:text-sm px-4 py-2 rounded-xl bg-[#0D1117] text-white hover:bg-[#1E56FF] transition-colors inline-flex items-center gap-1.5 shadow-xs"
          >
            Весь каталог →
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {displayMaterials.map((m: any) => (
            <div
              key={m.id}
              className="group bg-white border border-[#E2E8F4] hover:border-[#1E56FF] rounded-3xl p-6 transition-all duration-200 shadow-2xs hover:shadow-sm flex flex-col justify-between"
            >
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    {m.grades?.name && (
                      <span className="px-3 py-1 rounded-lg bg-[#1E56FF] text-white font-display font-black text-xs">
                        {m.grades.name}
                      </span>
                    )}
                    <span className="text-xs font-mono-math text-[#5E687E]">
                      {m.subject || 'Фізика / Математика'}
                    </span>
                  </div>

                  {m.material_types?.name && (
                    <span className="px-2.5 py-1 rounded-lg bg-[#EFF4FF] border border-[#D5E2FF] text-[#1E56FF] font-mono-math font-bold text-xs">
                      {m.material_types.name}
                    </span>
                  )}
                </div>

                <div>
                  <h3 className="font-display font-black text-base sm:text-lg text-[#0D1117] group-hover:text-[#1E56FF] transition-colors leading-snug line-clamp-2">
                    {m.title}
                  </h3>
                  {m.description && (
                    <p className="text-xs text-[#5E687E] mt-2 line-clamp-2 leading-relaxed">
                      {m.description}
                    </p>
                  )}
                </div>
              </div>

              <div className="pt-6 mt-6 border-t border-[#F1F4FA] flex items-center justify-between">
                <span className="flex items-center gap-1.5 text-xs font-mono-math font-semibold text-[#00BA7C]">
                  Відкрито
                </span>

                <Link
                  href={
                    m.id.startsWith('demo-') ? '/catalog' : `/material/${m.id}`
                  }
                  className="font-display font-bold text-xs text-[#0D1117] group-hover:text-[#1E56FF] transition-colors inline-flex items-center gap-1"
                >
                  Відкрити →
                </Link>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ФІКСОВАНА ПЛАВАЮЧА КНОПКА ПІДТРИМКИ */}
      <div className="fixed bottom-6 right-6 z-50">
        <button
          type="button"
          onClick={() => {
            setIsSuccess(false);
            setIsSupportOpen(true);
          }}
          className="group relative inline-flex items-center gap-2.5 px-5 py-3.5 rounded-full bg-[#1E56FF] text-white font-display font-bold text-xs shadow-xl hover:bg-[#0D33B3] transition-all hover:scale-105 cursor-pointer border border-blue-400/30"
        >
          <span className="absolute -top-1 -right-1 w-3 h-3 bg-[#00BA7C] rounded-full animate-ping" />
          <span className="absolute -top-1 -right-1 w-3 h-3 bg-[#00BA7C] rounded-full" />
          <Headphones className="w-4 h-4" />
          <span>Підтримка / Помилка</span>
        </button>
      </div>

      {/* МОДАЛЬНЕ ВІКНО ПІДТРИМКИ */}
      {isSupportOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0D1117]/60 backdrop-blur-sm animate-in fade-in">
          <div className="relative w-full max-w-lg bg-white border border-[#E2E8F4] rounded-3xl p-6 sm:p-8 shadow-2xl space-y-6 max-h-[90vh] overflow-y-auto">
            <button
              type="button"
              onClick={() => setIsSupportOpen(false)}
              className="absolute top-5 right-5 p-2 rounded-xl text-[#5E687E] hover:text-[#0D1117] hover:bg-[#F7F9FD] transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div>
              <span className="text-[10px] font-mono-math font-bold text-[#1E56FF] uppercase tracking-wider bg-[#EFF4FF] px-2.5 py-1 rounded-md">
                Служба підтримки
              </span>
              <h3 className="font-display font-black text-xl sm:text-2xl text-[#0D1117] mt-2">
                Повідомити про помилку або написати
              </h3>
              <p className="text-xs text-[#5E687E] mt-1">
                Зв&apos;яжіться з нами в месенджерах або залиште запит.
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-[#F7F9FD] border border-[#E2E8F4] space-y-2">
              <p className="text-xs font-display font-bold text-[#0D1117]">
                💬 Написати в особисті:
              </p>
              <div className="flex flex-wrap gap-2 pt-1">
                <a
                  href="https://t.me/380990430875"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-4 py-2 rounded-xl bg-[#1E56FF] text-white font-display font-bold text-xs hover:bg-[#0D33B3] transition-all inline-flex items-center gap-1.5"
                >
                  Telegram (+380 99 043 0875)
                </a>
                <a
                  href="viber://chat?number=%2B380990430875"
                  className="px-4 py-2 rounded-xl bg-[#7360F2] text-white font-display font-bold text-xs hover:bg-[#5b48d9] transition-all inline-flex items-center gap-1.5"
                >
                  Viber (+380 99 043 0875)
                </a>
              </div>
            </div>

            <div className="relative flex py-2 items-center">
              <div className="flex-grow border-t border-[#E2E8F4]"></div>
              <span className="flex-shrink mx-4 text-[10px] uppercase font-mono text-[#5E687E]">
                або заповніть форму
              </span>
              <div className="flex-grow border-t border-[#E2E8F4]"></div>
            </div>

            {isSuccess ? (
              <div className="py-6 text-center space-y-4">
                <div className="w-14 h-14 rounded-full bg-emerald-50 text-[#00BA7C] flex items-center justify-center mx-auto border border-emerald-200">
                  <Check className="w-8 h-8" />
                </div>
                <div className="space-y-1">
                  <h4 className="font-display font-bold text-lg text-[#0D1117]">
                    Повідомлення надіслано!
                  </h4>
                  <p className="text-xs text-[#5E687E] max-w-sm mx-auto leading-relaxed">
                    Дякуємо! Ми перевіримо інформацію та зв&apos;яжемося з вами
                    найближчим часом.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setIsSupportOpen(false)}
                  className="font-display font-bold text-xs px-6 py-3 rounded-xl bg-[#1E56FF] text-white hover:bg-[#0D33B3] transition-all cursor-pointer"
                >
                  Зрозуміло
                </button>
              </div>
            ) : (
              <form onSubmit={handleSendSupport} className="space-y-3.5">
                {errorMsg && (
                  <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs">
                    {errorMsg}
                  </div>
                )}

                <div>
                  <label className="block text-[10px] font-mono uppercase tracking-wider font-bold text-[#5E687E] mb-1">
                    Ваше ім&apos;я *
                  </label>
                  <input
                    type="text"
                    value={supportName}
                    onChange={(e) => setSupportName(e.target.value)}
                    placeholder="Оксана Коваленко"
                    className="w-full text-xs sm:text-sm px-3.5 py-2.5 bg-[#F7F9FD] border border-[#E2E8F4] rounded-xl outline-none focus:border-[#1E56FF]"
                    required
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-mono uppercase tracking-wider font-bold text-[#5E687E] mb-1">
                    Email або телефон для зв&apos;язку *
                  </label>
                  <input
                    type="text"
                    value={supportContact}
                    onChange={(e) => setSupportContact(e.target.value)}
                    placeholder="teacher@school.edu.ua або +380..."
                    className="w-full text-xs sm:text-sm px-3.5 py-2.5 bg-[#F7F9FD] border border-[#E2E8F4] rounded-xl outline-none focus:border-[#1E56FF]"
                    required
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-mono uppercase tracking-wider font-bold text-[#5E687E] mb-1">
                    Опишіть помилку чи питання *
                  </label>
                  <textarea
                    value={supportMessage}
                    onChange={(e) => setSupportMessage(e.target.value)}
                    placeholder="Знайшли помилку у матеріалі або маєте пропозицію..."
                    rows={4}
                    className="w-full text-xs sm:text-sm px-3.5 py-2.5 bg-[#F7F9FD] border border-[#E2E8F4] rounded-xl outline-none focus:border-[#1E56FF] resize-none"
                    required
                  />
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full py-3.5 px-4 rounded-xl font-display font-bold text-xs sm:text-sm bg-[#1E56FF] text-white hover:bg-[#0D33B3] transition-all disabled:opacity-50 shadow-xs cursor-pointer inline-flex items-center justify-center gap-1.5 mt-2"
                >
                  {isSubmitting ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Send className="w-4 h-4" />
                  )}
                  Надіслати повідомлення
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}