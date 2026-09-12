'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { 
  FileText, 
  Users, 
  ArrowRight, 
  CalendarDays,
  MessageSquareWarning,
  Loader2,
  ShieldAlert,
  GraduationCap
} from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { useRouter } from 'next/navigation';

export default function AdminDashboardPage() {
  const router = useRouter();
  const supabase = createClient();

  const [stats, setStats] = useState({
    totalMaterials: 0,
    activeUsers: 0,
    totalGrades: 7,
    totalPlans: 0,
    supportCount: 0,
    pendingRequestsCount: 0,
    frontlineCount: 0,
  });
  const [recentAccessRequests, setRecentAccessRequests] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function checkAdminAndLoadData() {
      try {
        const { data: { user } } = await supabase.auth.getUser();

        if (!user || !user.email) {
          router.push('/admin/login');
          return;
        }

        const cleanEmail = user.email.trim().toLowerCase();
        const masterAdminEmail = 'didmytriuk@gmail.com';

        if (cleanEmail !== masterAdminEmail) {
          router.push('/dashboard');
          return;
        }

        const [
          materialsRes,
          subsRes,
          gradesRes,
          plansRes,
          supportRes,
          accessPendingRes,
          subRequestsRes,
          frontlinePendingRes,
          recentReqsRes
        ] = await Promise.all([
          supabase.from('materials').select('id', { count: 'exact', head: true }),
          supabase.from('user_subscriptions').select('id', { count: 'exact', head: true }).eq('is_active', true),
          supabase.from('grades').select('id', { count: 'exact', head: true }),
          supabase.from('calendar_plans').select('id', { count: 'exact', head: true }).eq('is_published', true),
          supabase.from('support_messages').select('id', { count: 'exact', head: true }),
          supabase.from('access_requests').select('id', { count: 'exact', head: true }).eq('status', 'pending'),
          supabase.from('subscription_requests').select('id', { count: 'exact', head: true }),
          supabase.from('access_requests').select('id', { count: 'exact', head: true }).eq('status', 'pending').eq('is_frontline_or_tot', true),
          supabase.from('access_requests').select('*').eq('status', 'pending').order('created_at', { ascending: false }).limit(5),
        ]);

        const totalPending = (accessPendingRes.count || 0) + (subRequestsRes.count || 0);

        setStats({
          totalMaterials: materialsRes.count || 0,
          activeUsers: subsRes.count || 0,
          totalGrades: gradesRes.count || 7,
          totalPlans: plansRes.count || 0,
          supportCount: supportRes.count || 0,
          pendingRequestsCount: totalPending,
          frontlineCount: frontlinePendingRes.count || 0,
        });

        setRecentAccessRequests(recentReqsRes.data || []);
      } catch (err) {
        console.error('Error loading admin data:', err);
      } finally {
        setIsLoading(false);
      }
    }

    checkAdminAndLoadData();
  }, [supabase, router]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-volya-grid flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-[#1E56FF]" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-volya-grid py-10 sm:py-14">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        
        {/* Шапка адмін-панелі */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-white border border-[#E2E8F4] rounded-3xl p-6 sm:p-8 shadow-xs">
          <div className="space-y-1">
            <span className="text-xs font-mono-math font-bold text-[#1E56FF] bg-[#EFF4FF] border border-[#D5E2FF] px-3 py-1 rounded-lg">
              Адміністративна панель Volya Academy
            </span>
            <h1 className="font-display font-black text-2xl sm:text-3xl text-[#0D1117] mt-2">
              Керування платформою
            </h1>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="font-display font-bold text-xs px-4 py-2.5 rounded-xl bg-[#F7F9FD] border border-[#E2E8F4] text-[#0D1117] hover:border-[#1E56FF] transition-all"
            >
              На головну сайту →
            </Link>
          </div>
        </div>

        {/* Статистика (Матеріали перші у списку) */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-4">
          <div className="bg-white border-2 border-[#1E56FF]/30 bg-[#EFF4FF]/20 rounded-2xl p-5 space-y-1 shadow-2xs">
            <span className="text-[11px] font-mono-math text-[#1E56FF] font-bold uppercase tracking-wider">Матеріалів</span>
            <p className="font-display font-black text-2xl sm:text-3xl text-[#1E56FF]">{stats.totalMaterials}</p>
          </div>

          <div className="bg-white border border-[#E2E8F4] rounded-2xl p-5 space-y-1 shadow-2xs">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-mono-math text-[#5E687E] uppercase tracking-wider">Нових заявок</span>
              {stats.frontlineCount > 0 && (
                <span className="text-[10px] font-mono-math font-bold text-blue-700 bg-blue-100 px-1.5 py-0.5 rounded">
                  {stats.frontlineCount} прифронт
                </span>
              )}
            </div>
            <p className="font-display font-black text-2xl sm:text-3xl text-[#0D1117]">{stats.pendingRequestsCount}</p>
          </div>

          <div className="bg-white border border-[#E2E8F4] rounded-2xl p-5 space-y-1 shadow-2xs">
            <span className="text-[11px] font-mono-math text-[#5E687E] uppercase tracking-wider">Активних доступів</span>
            <p className="font-display font-black text-2xl sm:text-3xl text-[#00BA7C]">{stats.activeUsers}</p>
          </div>

          <div className="bg-white border border-[#E2E8F4] rounded-2xl p-5 space-y-1 shadow-2xs">
            <span className="text-[11px] font-mono-math text-[#5E687E] uppercase tracking-wider">КТП плани</span>
            <p className="font-display font-black text-2xl sm:text-3xl text-[#0D1117]">{stats.totalPlans}</p>
          </div>

          <div className="bg-white border border-[#E2E8F4] rounded-2xl p-5 space-y-1 shadow-2xs col-span-2 sm:col-span-1">
            <span className="text-[11px] font-mono-math text-[#5E687E] uppercase tracking-wider">Звернень</span>
            <p className="font-display font-black text-2xl sm:text-3xl text-amber-600">{stats.supportCount}</p>
          </div>
        </div>

        {/* 4 основні картки керування (МАТЕРІАЛИ ПЕРШІ) */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
          
          {/* КАРТКА 1: МАТЕРІАЛИ УРОКІВ (ПЕРША В СПИСКУ) */}
          <Link
            href="/admin/materials"
            className="group bg-white border-2 border-[#1E56FF] hover:shadow-md rounded-3xl p-6 transition-all shadow-xs flex flex-col justify-between"
          >
            <div className="space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-[#EFF4FF] text-[#1E56FF] flex items-center justify-center">
                <FileText className="w-6 h-6" />
              </div>
              <div className="space-y-1">
                <h2 className="font-display font-black text-lg text-[#0D1117]">
                  Матеріали уроків
                </h2>
                <p className="text-xs text-[#5E687E] leading-relaxed">
                  Презентації, ігри, контрольні та тести 5–11 класів.
                </p>
              </div>
            </div>

            <div className="pt-6 mt-6 border-t border-[#F1F4FA] flex items-center justify-between text-xs font-display font-bold text-[#1E56FF]">
              <span>Керувати ({stats.totalMaterials})</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </div>
          </Link>

          {/* КАРТКА 2: КОРИСТУВАЧІ ТА ДОСТУПИ */}
          <Link
            href="/admin/subscriptions"
            className="group bg-white border border-[#E2E8F4] hover:border-[#1E56FF] rounded-3xl p-6 transition-all shadow-xs flex flex-col justify-between"
          >
            <div className="space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-[#EFF4FF] text-[#1E56FF] flex items-center justify-center">
                <Users className="w-6 h-6" />
              </div>
              <div className="space-y-1">
                <h2 className="font-display font-black text-lg text-[#0D1117]">
                  Користувачі та доступи
                </h2>
                <p className="text-xs text-[#5E687E] leading-relaxed">
                  Опрацювання заявок (платних і прифронтових), видача паролів вчителям та учням.
                </p>
              </div>
            </div>

            <div className="pt-6 mt-6 border-t border-[#F1F4FA] flex items-center justify-between text-xs font-display font-bold text-[#1E56FF]">
              <span>
                {stats.pendingRequestsCount > 0 
                  ? `Опрацювати (${stats.pendingRequestsCount})` 
                  : 'Керувати доступами'}
              </span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </div>
          </Link>

          {/* КАРТКА 3: КАЛЕНДАРНІ ПЛАНИ (КТП) */}
          <Link
            href="/admin/calendar-plans"
            className="group bg-white border border-[#E2E8F4] hover:border-[#1E56FF] rounded-3xl p-6 transition-all shadow-xs flex flex-col justify-between"
          >
            <div className="space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-[#EFF4FF] text-[#1E56FF] flex items-center justify-center">
                <CalendarDays className="w-6 h-6" />
              </div>
              <div className="space-y-1">
                <h2 className="font-display font-black text-lg text-[#0D1117]">
                  Календарні плани
                </h2>
                <p className="text-xs text-[#5E687E] leading-relaxed">
                  Завантаження та керування планами (КТП) на рік.
                </p>
              </div>
            </div>

            <div className="pt-6 mt-6 border-t border-[#F1F4FA] flex items-center justify-between text-xs font-display font-bold text-[#1E56FF]">
              <span>Керувати КТП</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </div>
          </Link>

          {/* КАРТКА 4: ПІДТРИМКА */}
          <Link
            href="/admin/support"
            className="group bg-white border border-[#E2E8F4] hover:border-[#1E56FF] rounded-3xl p-6 transition-all shadow-xs flex flex-col justify-between"
          >
            <div className="space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center">
                <MessageSquareWarning className="w-6 h-6" />
              </div>
              <div className="space-y-1">
                <h2 className="font-display font-black text-lg text-[#0D1117]">
                  Підтримка
                </h2>
                <p className="text-xs text-[#5E687E] leading-relaxed">
                  Звернення від вчителів із форми на сайті.
                </p>
              </div>
            </div>

            <div className="pt-6 mt-6 border-t border-[#F1F4FA] flex items-center justify-between text-xs font-display font-bold text-amber-600">
              <span>Звернення ({stats.supportCount})</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </div>
          </Link>

        </div>

        {/* Блок останніх вхідних заявок */}
        <div className="bg-white border border-[#E2E8F4] rounded-3xl p-6 sm:p-8 shadow-xs space-y-4">
          <div className="flex items-center justify-between border-b border-[#F1F4FA] pb-4">
            <div>
              <h3 className="font-display font-black text-lg text-[#0D1117]">
                Останні вхідні заявки
              </h3>
              <p className="text-xs text-[#5E687E] mt-0.5">
                Звернення від учнів та викладачів, що очікують підтвердження
              </p>
            </div>
            <Link
              href="/admin/subscriptions"
              className="font-display font-bold text-xs text-[#1E56FF] hover:underline inline-flex items-center gap-1"
            >
              Перейти до опрацювання →
            </Link>
          </div>

          {recentAccessRequests.length > 0 ? (
            <div className="space-y-3">
              {recentAccessRequests.map((req: any) => (
                <div 
                  key={req.id} 
                  className={`p-4 rounded-2xl border transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                    req.is_frontline_or_tot
                      ? 'bg-blue-50/30 border-blue-200'
                      : 'bg-[#F7F9FD] border-[#E2E8F4]'
                  }`}
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-display font-bold text-sm text-[#0D1117]">
                        {req.full_name || 'Без імені'}
                      </span>
                      <span className="px-2 py-0.5 rounded bg-white border border-[#E2E8F4] text-[#1E56FF] font-mono-math font-bold text-[10px] inline-flex items-center gap-1">
                        <GraduationCap className="w-3 h-3" />
                        {req.role_type === 'teacher' ? 'Викладач' : 'Учень'}
                      </span>
                      {req.is_frontline_or_tot && (
                        <span className="px-2 py-0.5 rounded bg-blue-100 border border-blue-300 text-[#1E56FF] font-mono-math font-bold text-[10px] inline-flex items-center gap-1">
                          <ShieldAlert className="w-3 h-3" />
                          Прифронт
                        </span>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-3 text-xs text-[#5E687E]">
                      <span className="font-mono-math">{req.email}</span>
                      {req.city_community && <span>• {req.city_community}</span>}
                      {req.school_name && <span>• {req.school_name}</span>}
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <span className="text-[11px] font-mono-math text-[#5E687E]">
                      {new Date(req.created_at).toLocaleDateString('uk-UA')}
                    </span>
                    <Link
                      href="/admin/subscriptions"
                      className="font-display font-bold text-xs px-3 py-1.5 rounded-xl bg-white border border-[#E2E8F4] hover:border-[#1E56FF] text-[#0D1117] transition-all"
                    >
                      Опрацювати
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-xs text-[#5E687E] py-8 text-center italic">
              Нових неопрацьованих заявок наразі немає.
            </p>
          )}
        </div>

      </div>
    </div>
  );
}