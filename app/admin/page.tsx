'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  FileText,
  ArrowRight,
  MessageSquareWarning,
  Loader2,
  Atom,
} from 'lucide-react';
import { createClient } from '@/lib/supabase/client';

export default function AdminDashboardPage() {
  const supabase = createClient();

  const [stats, setStats] = useState({
    totalMaterials: 0,
    supportCount: 0,
  });
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      try {
        const [materialsRes, supportRes] = await Promise.all([
          supabase.from('materials').select('id', { count: 'exact', head: true }),
          supabase.from('support_messages').select('id', { count: 'exact', head: true }),
        ]);

        setStats({
          totalMaterials: materialsRes.count || 0,
          supportCount: supportRes.count || 0,
        });
      } catch (err) {
        console.error('Error loading admin data:', err);
      } finally {
        setIsLoading(false);
      }
    }

    loadData();
  }, [supabase]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-volya-grid flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-[#1E56FF]" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-volya-grid py-10 sm:py-14">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Шапка адмін-панелі */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-white border border-[#E2E8F4] rounded-3xl p-6 sm:p-8 shadow-xs">
          <div className="space-y-1">
            <span className="text-xs font-mono-math font-bold text-[#1E56FF] bg-[#EFF4FF] border border-[#D5E2FF] px-3 py-1 rounded-lg">
              Volya Academy • Фізика та математика
            </span>
            <h1 className="font-display font-black text-2xl sm:text-3xl text-[#0D1117] mt-2">
              Керування платформою
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Link
              href="/physics-interactive"
              className="inline-flex items-center gap-1.5 font-display font-bold text-xs px-4 py-2.5 rounded-xl bg-[#EFF4FF] border border-[#D5E2FF] text-[#1E56FF] hover:border-[#1E56FF] transition-all"
            >
              <Atom className="w-3.5 h-3.5" />
              Інтерактивна фізика
            </Link>
            <Link
              href="/"
              className="font-display font-bold text-xs px-4 py-2.5 rounded-xl bg-[#F7F9FD] border border-[#E2E8F4] text-[#0D1117] hover:border-[#1E56FF] transition-all"
            >
              На головну сайту →
            </Link>
          </div>
        </div>

        {/* Статистика */}
        <div className="grid grid-cols-2 gap-4">
          <div className="border-2 border-[#1E56FF]/30 bg-[#EFF4FF]/40 rounded-2xl p-5 space-y-1 shadow-2xs">
            <span className="text-[11px] font-mono-math text-[#1E56FF] font-bold uppercase tracking-wider">
              Матеріалів
            </span>
            <p className="font-display font-black text-2xl sm:text-3xl text-[#1E56FF]">
              {stats.totalMaterials}
            </p>
          </div>

          <div className="bg-white border border-[#E2E8F4] rounded-2xl p-5 space-y-1 shadow-2xs">
            <span className="text-[11px] font-mono-math text-[#5E687E] uppercase tracking-wider">
              Звернень у підтримку
            </span>
            <p className="font-display font-black text-2xl sm:text-3xl text-amber-600">
              {stats.supportCount}
            </p>
          </div>
        </div>

        {/* Основні картки керування */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {/* МАТЕРІАЛИ УРОКІВ */}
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
                  Фізика та математика: симуляції, ігри, тести, презентації й
                  контрольні (5–11 класи та НМТ).
                </p>
              </div>
            </div>

            <div className="pt-6 mt-6 border-t border-[#F1F4FA] flex items-center justify-between text-xs font-display font-bold text-[#1E56FF]">
              <span>Керувати ({stats.totalMaterials})</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </div>
          </Link>

          {/* ПІДТРИМКА */}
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
                  Звернення від учнів та вчителів із форми на сайті.
                </p>
              </div>
            </div>

            <div className="pt-6 mt-6 border-t border-[#F1F4FA] flex items-center justify-between text-xs font-display font-bold text-amber-600">
              <span>Звернення ({stats.supportCount})</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </div>
          </Link>
        </div>
      </div>
    </div>
  );
}