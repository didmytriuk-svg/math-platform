'use client';

import { useState, Suspense } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Loader2, ArrowLeft, LogIn } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';

function StudentAuthContent() {
  const router = useRouter();
  const supabase = createClient();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setLoading(true);

    const trimmedEmail = email.trim().toLowerCase();
    const inputPassword = password.trim();

    try {
      // 1. Шукаємо активний доступ у таблиці user_subscriptions
      const { data: sub, error: subError } = await supabase
        .from('user_subscriptions')
        .select('*')
        .ilike('email', trimmedEmail)
        .maybeSingle();

      if (subError) throw subError;

      if (!sub) {
        throw new Error('Користувача з такою електронною поштою не знайдено.');
      }

      // 2. Перевіряємо пароль
      if (sub.temp_password !== inputPassword) {
        throw new Error('Невірний пароль. Перевірте правильність введених символів.');
      }

      // 3. Перевіряємо активність та термін дії
      if (!sub.is_active) {
        throw new Error('Ваш доступ наразі деактивовано. Зверніться до адміністратора.');
      }

      if (sub.expires_at && new Date(sub.expires_at) < new Date()) {
        throw new Error('Термін дії доступу закінчився.');
      }

      // 4. Зберігаємо дані сесії учня локально
      if (typeof window !== 'undefined') {
        localStorage.setItem(
          'math_hub_student_session',
          JSON.stringify({
            email: sub.email,
            tier: sub.tier,
            expires_at: sub.expires_at,
            loginTime: new Date().toISOString(),
          })
        );
        // Записуємо cookie для middleware / перевірок сторінок
        document.cookie = `student_auth=true; path=/; max-age=${60 * 60 * 24 * 30}; SameSite=Lax`;
      }

      router.push('/student');
      router.refresh();
    } catch (err: any) {
      setErrorMsg(err.message || 'Помилка авторизації. Спробуйте ще раз.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-volya-grid flex flex-col justify-center py-12 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md px-4">
        <Link
          href="/catalog"
          className="inline-flex items-center gap-1.5 text-xs font-mono-math text-[#5E687E] hover:text-[#1E56FF] mb-6 transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Повернутися до каталогу
        </Link>

        <div className="bg-white border border-[#E2E8F4] rounded-3xl p-8 shadow-xs">
          <div className="text-center mb-6">
            <h2 className="font-display font-black text-2xl text-[#0D1117]">
              Кабінет учня
            </h2>
            <p className="text-xs text-[#5E687E] mt-1">
              Увійдіть для доступу до своїх закладок та матеріалів
            </p>
          </div>

          {errorMsg && (
            <div className="mb-5 p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-600 font-mono-math leading-relaxed">
              {errorMsg}
            </div>
          )}

          <form onSubmit={handleAuth} className="space-y-4">
            <div>
              <label className="block text-[11px] font-mono-math uppercase font-bold text-[#5E687E] mb-1">
                Email
              </label>
              <input
                type="text"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="student@example.com"
                className="w-full text-xs sm:text-sm px-3.5 py-2.5 bg-[#F7F9FD] border border-[#E2E8F4] rounded-xl outline-none focus:border-[#1E56FF] focus:bg-white transition font-mono-math"
              />
            </div>

            <div>
              <label className="block text-[11px] font-mono-math uppercase font-bold text-[#5E687E] mb-1">
                Пароль
              </label>
              <input
                type="text"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Введіть отриманий пароль"
                className="w-full text-xs sm:text-sm px-3.5 py-2.5 bg-[#F7F9FD] border border-[#E2E8F4] rounded-xl outline-none focus:border-[#1E56FF] focus:bg-white transition font-mono-math"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full mt-2 font-display font-bold text-xs py-3 rounded-xl bg-[#1E56FF] text-white hover:bg-[#0D33B3] transition-colors flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
            >
              {loading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <>
                  <LogIn className="w-4 h-4" />
                  Увійти
                </>
              )}
            </button>
          </form>

          <div className="mt-6 pt-5 border-t border-[#F1F4FA] text-center">
            <p className="text-[11px] text-[#5E687E]">
              Доступ наразі доступний лише для учнів з прифронтових громад України
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function StudentLoginPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-volya-grid flex items-center justify-center font-mono-math text-xs text-[#5E687E]">Завантаження...</div>}>
      <StudentAuthContent />
    </Suspense>
  );
}