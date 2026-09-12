'use client';

import { useState, useEffect, Suspense } from 'react';
import Link from 'next/link';
import { 
  ArrowLeft, 
  CheckCircle2, 
  Loader2, 
  Send, 
  GraduationCap, 
  BookOpen, 
  HeartHandshake 
} from 'lucide-react';
import { createClient } from '@/lib/supabase/client';

function RequestAccessContent() {
  const supabase = createClient();

  const [roleType, setRoleType] = useState<'student' | 'teacher'>('student');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [contactPhone, setContactPhone] = useState('');
  const [telegramHandle, setTelegramHandle] = useState('');
  const [cityCommunity, setCityCommunity] = useState('');
  const [schoolName, setSchoolName] = useState('');
  const [gradeId, setGradeId] = useState('');
  const [reason, setReason] = useState('');
  const [isFrontline, setIsFrontline] = useState(false);

  const [grades, setGrades] = useState<any[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    async function loadGrades() {
      const { data } = await supabase.from('grades').select('*');
      if (data) {
        const sorted = [...data].sort((a: any, b: any) => {
          const numA = parseInt(a.name?.replace(/\D/g, '') || '0', 10);
          const numB = parseInt(b.name?.replace(/\D/g, '') || '0', 10);
          return (a.order ?? numA) - (b.order ?? numB);
        });
        setGrades(sorted);
      }
    }
    loadGrades();
  }, [supabase]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setIsSubmitting(true);

    try {
      const { error } = await supabase.from('access_requests').insert({
        role_type: roleType,
        full_name: fullName.trim(),
        email: email.trim(),
        contact_phone: contactPhone.trim() || null,
        telegram_handle: telegramHandle.trim() || null,
        city_community: cityCommunity.trim(),
        school_name: schoolName.trim(),
        grade_id: roleType === 'student' && gradeId ? gradeId : null,
        reason: reason.trim() || null,
        is_frontline_or_tot: isFrontline,
        status: 'pending',
      });

      if (error) throw error;
      setIsSuccess(true);
    } catch (err: any) {
      console.error('Submission error:', err);
      setErrorMessage(err.message || 'Не вдалося надіслати заявку. Спробуйте пізніше.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-volya-grid py-12 px-4 sm:px-6 lg:px-8 flex flex-col justify-center">
      <div className="max-w-2xl mx-auto w-full space-y-6">
        <Link
          href="/catalog"
          className="inline-flex items-center gap-1.5 text-xs font-mono-math text-[#5E687E] hover:text-[#1E56FF] transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Повернутися до каталогу матеріалів
        </Link>

        <div className="bg-white border border-[#E2E8F4] rounded-3xl p-6 sm:p-10 shadow-xs">
          {isSuccess ? (
            <div className="py-8 text-center space-y-4">
              <div className="w-16 h-16 rounded-2xl bg-emerald-50 border border-emerald-200 text-[#00BA7C] flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-8 h-8" />
              </div>

              <div className="space-y-2">
                <h2 className="font-display font-black text-2xl text-[#0D1117]">
                  Заявку успішно надіслано!
                </h2>
                <p className="text-sm text-[#5E687E] max-w-md mx-auto leading-relaxed">
                  Дякуємо! Ми перевіримо інформацію та відкриємо доступ. Якщо ви вказали контактний телефон або Telegram, ми зв'яжемося з вами.
                </p>
              </div>

              <div className="pt-4 flex flex-col sm:flex-row items-center justify-center gap-3">
                <Link
                  href="/catalog"
                  className="font-display font-bold text-xs px-5 py-3 rounded-xl bg-[#1E56FF] text-white hover:bg-[#0D33B3] transition-colors inline-flex items-center gap-2"
                >
                  Перейти до бібліотеки
                </Link>
                <button
                  type="button"
                  onClick={() => {
                    setIsSuccess(false);
                    setFullName('');
                    setEmail('');
                    setContactPhone('');
                    setTelegramHandle('');
                    setCityCommunity('');
                    setSchoolName('');
                    setReason('');
                    setIsFrontline(false);
                  }}
                  className="font-display font-bold text-xs px-5 py-3 rounded-xl border border-[#E2E8F4] text-[#5E687E] hover:text-[#0D1117] transition-colors"
                >
                  Надіслати ще одну заявку
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-6">
              <div className="space-y-2">
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-[#EFF4FF] border border-[#D5E2FF] text-[#1E56FF] font-mono-math font-bold text-xs">
                  <HeartHandshake className="w-3.5 h-3.5" />
                  Соціальна підтримка та доступ
                </div>
                <h1 className="font-display font-black text-2xl sm:text-3xl text-[#0D1117] tracking-tight">
                  Запит на доступ до матеріалів
                </h1>
                <p className="text-xs sm:text-sm text-[#5E687E] leading-relaxed">
                  Учні та викладачі з прифронтових громад отримують <strong>повний безкоштовний доступ</strong> до всіх розробок платформи.
                </p>
              </div>

              {errorMessage && (
                <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-xs text-red-600 font-medium">
                  {errorMessage}
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-5">
                <div>
                  <label className="block text-[11px] font-mono-math uppercase font-bold text-[#5E687E] mb-2">
                    Хто подає заявку?
                  </label>
                  <div className="grid grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => setRoleType('student')}
                      className={`p-3 rounded-2xl border text-left transition-all flex items-center gap-3 cursor-pointer ${
                        roleType === 'student'
                          ? 'border-[#1E56FF] bg-[#EFF4FF] text-[#0D1117]'
                          : 'border-[#E2E8F4] bg-[#F7F9FD] text-[#5E687E] hover:border-[#CAD5E8]'
                      }`}
                    >
                      <GraduationCap className={`w-5 h-5 ${roleType === 'student' ? 'text-[#1E56FF]' : 'text-[#94A3B8]'}`} />
                      <div>
                        <div className="font-display font-bold text-xs sm:text-sm">Я учень / учениця</div>
                        <div className="text-[10px] text-[#5E687E]">Для власного навчання</div>
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => setRoleType('teacher')}
                      className={`p-3 rounded-2xl border text-left transition-all flex items-center gap-3 cursor-pointer ${
                        roleType === 'teacher'
                          ? 'border-[#1E56FF] bg-[#EFF4FF] text-[#0D1117]'
                          : 'border-[#E2E8F4] bg-[#F7F9FD] text-[#5E687E] hover:border-[#CAD5E8]'
                      }`}
                    >
                      <BookOpen className={`w-5 h-5 ${roleType === 'teacher' ? 'text-[#1E56FF]' : 'text-[#94A3B8]'}`} />
                      <div>
                        <div className="font-display font-bold text-xs sm:text-sm">Я викладач / вчитель</div>
                        <div className="text-[10px] text-[#5E687E]">Для проведення уроків</div>
                      </div>
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[11px] font-mono-math uppercase font-bold text-[#5E687E] mb-1.5">
                      Прізвище та ім'я <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Олена Коваль"
                      className="w-full text-xs sm:text-sm px-3.5 py-2.5 bg-[#F7F9FD] border border-[#E2E8F4] rounded-xl outline-none focus:border-[#1E56FF] focus:bg-white transition"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-mono-math uppercase font-bold text-[#5E687E] mb-1.5">
                      Email <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="olena@example.com"
                      className="w-full text-xs sm:text-sm px-3.5 py-2.5 bg-[#F7F9FD] border border-[#E2E8F4] rounded-xl outline-none focus:border-[#1E56FF] focus:bg-white transition"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[11px] font-mono-math uppercase font-bold text-[#5E687E] mb-1.5">
                      Номер телефону / Viber
                    </label>
                    <input
                      type="tel"
                      value={contactPhone}
                      onChange={(e) => setContactPhone(e.target.value)}
                      placeholder="+380..."
                      className="w-full text-xs sm:text-sm px-3.5 py-2.5 bg-[#F7F9FD] border border-[#E2E8F4] rounded-xl outline-none focus:border-[#1E56FF] focus:bg-white transition"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-mono-math uppercase font-bold text-[#5E687E] mb-1.5">
                      Telegram (нікнейм)
                    </label>
                    <input
                      type="text"
                      value={telegramHandle}
                      onChange={(e) => setTelegramHandle(e.target.value)}
                      placeholder="@username"
                      className="w-full text-xs sm:text-sm px-3.5 py-2.5 bg-[#F7F9FD] border border-[#E2E8F4] rounded-xl outline-none focus:border-[#1E56FF] focus:bg-white transition"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[11px] font-mono-math uppercase font-bold text-[#5E687E] mb-1.5">
                      Населений пункт / Громада <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={cityCommunity}
                      onChange={(e) => setCityCommunity(e.target.value)}
                      placeholder="м. Нікополь / Куп'янська ТГ..."
                      className="w-full text-xs sm:text-sm px-3.5 py-2.5 bg-[#F7F9FD] border border-[#E2E8F4] rounded-xl outline-none focus:border-[#1E56FF] focus:bg-white transition"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-mono-math uppercase font-bold text-[#5E687E] mb-1.5">
                      Заклад освіти (Школа / Ліцей) <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={schoolName}
                      onChange={(e) => setSchoolName(e.target.value)}
                      placeholder="Ліцей №1, гімназія..."
                      className="w-full text-xs sm:text-sm px-3.5 py-2.5 bg-[#F7F9FD] border border-[#E2E8F4] rounded-xl outline-none focus:border-[#1E56FF] focus:bg-white transition"
                    />
                  </div>
                </div>

                {roleType === 'student' && (
                  <div>
                    <label className="block text-[11px] font-mono-math uppercase font-bold text-[#5E687E] mb-1.5">
                      Ваш клас
                    </label>
                    <select
                      value={gradeId}
                      onChange={(e) => setGradeId(e.target.value)}
                      className="w-full text-xs sm:text-sm px-3.5 py-2.5 bg-[#F7F9FD] border border-[#E2E8F4] rounded-xl outline-none focus:border-[#1E56FF] cursor-pointer font-medium"
                    >
                      <option value="">Оберіть клас зі списку...</option>
                      {grades.map((g) => (
                        <option key={g.id} value={g.id}>
                          {g.name}
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                {/* Позначка прифронтової громади */}
                <div className="p-4 rounded-2xl bg-[#F7F9FD] border border-[#E2E8F4] space-y-2">
                  <label className="flex items-start gap-3 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={isFrontline}
                      onChange={(e) => setIsFrontline(e.target.checked)}
                      className="mt-0.5 w-4 h-4 rounded text-[#1E56FF] focus:ring-0 cursor-pointer"
                    />
                    <div className="text-xs">
                      <span className="font-display font-bold text-[#0D1117] block">
                        Я знаходжуся у прифронтовій громаді
                      </span>
                      <span className="text-[#5E687E] block mt-0.5">
                        Позначте цей пункт для отримання пріоритетного безкоштовного соціального доступу.
                      </span>
                    </div>
                  </label>
                </div>

                <div>
                  <label className="block text-[11px] font-mono-math uppercase font-bold text-[#5E687E] mb-1.5">
                    Чому вам потрібна підтримка платформи?
                  </label>
                  <textarea
                    rows={3}
                    value={reason}
                    onChange={(e) => setReason(e.target.value)}
                    placeholder="Наприклад: навчання дистанційне, часто немає світла, бракує підручників та якісних завдань..."
                    className="w-full text-xs sm:text-sm p-3.5 bg-[#F7F9FD] border border-[#E2E8F4] rounded-xl outline-none focus:border-[#1E56FF] focus:bg-white transition resize-none leading-relaxed"
                  />
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full font-display font-bold text-xs sm:text-sm py-3.5 rounded-xl bg-[#1E56FF] text-white hover:bg-[#0D33B3] transition-colors flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60 shadow-xs"
                >
                  {isSubmitting ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <>
                      <Send className="w-4 h-4" />
                      Надіслати запит на доступ
                    </>
                  )}
                </button>
              </form>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function RequestAccessPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-volya-grid flex items-center justify-center">Завантаження...</div>}>
      <RequestAccessContent />
    </Suspense>
  );
}