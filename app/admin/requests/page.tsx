'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { 
  ArrowLeft, 
  Loader2, 
  Check, 
  X, 
  Clock, 
  MapPin, 
  School, 
  ShieldAlert,
  Send,
  Mail,
  Phone,
  RefreshCw
} from 'lucide-react';
import { createClient } from '@/lib/supabase/client';

export default function AdminRequestsPage() {
  const supabase = createClient();

  const [requests, setRequests] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [filterStatus, setFilterStatus] = useState<'all' | 'pending' | 'approved' | 'rejected'>('all');

  const loadRequests = async () => {
    setLoading(true);
    setErrorMessage(null);
    try {
      // 1. Отримуємо заявки без примусового join
      const { data: reqData, error: reqError } = await supabase
        .from('access_requests')
        .select('*')
        .order('created_at', { ascending: false });

      if (reqError) throw reqError;

      // 2. Отримуємо довідник класів для зіставлення
      const { data: gradesData } = await supabase
        .from('grades')
        .select('id, name');

      const gradesMap = new Map((gradesData || []).map((g: any) => [g.id, g.name]));

      const enriched = (reqData || []).map((item: any) => ({
        ...item,
        grade_name: item.grade_id ? gradesMap.get(item.grade_id) || null : null,
      }));

      setRequests(enriched);
    } catch (err: any) {
      console.error('Помилка завантаження заявок:', err);
      setErrorMessage(err.message || 'Не вдалося завантажити заявки');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadRequests();
  }, []);

  const updateStatus = async (id: string, newStatus: 'approved' | 'rejected') => {
    try {
      const { error } = await supabase
        .from('access_requests')
        .update({ status: newStatus })
        .eq('id', id);

      if (error) throw error;

      setRequests((prev) =>
        prev.map((r) => (r.id === id ? { ...r, status: newStatus } : r))
      );
    } catch (err: any) {
      console.error('Помилка оновлення статусу:', err);
      alert('Не вдалося оновити статус: ' + err.message);
    }
  };

  const filtered = requests.filter((r) => {
    if (filterStatus === 'all') return true;
    return r.status === filterStatus;
  });

  return (
    <div className="min-h-screen bg-volya-grid py-8 sm:py-12">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <Link
              href="/admin"
              className="inline-flex items-center gap-1.5 text-xs font-mono-math text-[#5E687E] hover:text-[#1E56FF] mb-2 transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              До адмін-панелі
            </Link>
            <h1 className="font-display font-black text-2xl sm:text-3xl text-[#0D1117]">
              Заявки на доступ до платформи ({requests.length})
            </h1>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={loadRequests}
              className="p-2 rounded-xl border border-[#E2E8F4] bg-white text-[#5E687E] hover:text-[#0D1117] transition-colors cursor-pointer"
              title="Оновити список"
            >
              <RefreshCw className="w-4 h-4" />
            </button>

            <div className="flex items-center gap-1 bg-white border border-[#E2E8F4] p-1 rounded-2xl">
              {(['all', 'pending', 'approved', 'rejected'] as const).map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setFilterStatus(st)}
                  className={`font-display font-bold text-xs px-3 py-1.5 rounded-xl transition-all cursor-pointer ${
                    filterStatus === st
                      ? 'bg-[#1E56FF] text-white'
                      : 'text-[#5E687E] hover:text-[#0D1117]'
                  }`}
                >
                  {st === 'all' && 'Усі'}
                  {st === 'pending' && 'Очікують'}
                  {st === 'approved' && 'Схвалені'}
                  {st === 'rejected' && 'Відхилені'}
                </button>
              ))}
            </div>
          </div>
        </div>

        {errorMessage && (
          <div className="p-4 rounded-2xl bg-red-50 border border-red-200 text-xs text-red-600 font-mono-math">
            Помилка: {errorMessage}
          </div>
        )}

        {loading ? (
          <div className="py-24 flex flex-col items-center justify-center gap-3 text-[#5E687E]">
            <Loader2 className="w-8 h-8 animate-spin text-[#1E56FF]" />
            <span className="text-xs font-mono-math">Завантаження заявок...</span>
          </div>
        ) : filtered.length > 0 ? (
          <div className="space-y-4">
            {filtered.map((req) => {
              const isPending = req.status === 'pending';
              const isApproved = req.status === 'approved';

              return (
                <div
                  key={req.id}
                  className={`bg-white border rounded-3xl p-6 transition-all shadow-2xs space-y-4 ${
                    req.is_frontline_or_tot
                      ? 'border-blue-200 bg-blue-50/20'
                      : 'border-[#E2E8F4]'
                  }`}
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#F1F4FA] pb-4">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span className="font-display font-black text-lg text-[#0D1117]">
                        {req.full_name || 'Без імені'}
                      </span>

                      <span className="px-2.5 py-0.5 rounded-lg bg-[#EFF4FF] border border-[#D5E2FF] text-[#1E56FF] font-mono-math font-bold text-[10px]">
                        {req.role_type === 'teacher' ? 'Викладач' : 'Учень'}
                      </span>

                      {req.grade_name && (
                        <span className="px-2.5 py-0.5 rounded-lg bg-[#0D1117] text-white font-display font-bold text-[10px]">
                          {req.grade_name}
                        </span>
                      )}

                      {req.is_frontline_or_tot && (
                        <span className="px-2.5 py-0.5 rounded-lg bg-blue-100 border border-blue-300 text-[#1E56FF] font-mono-math font-bold text-[10px] inline-flex items-center gap-1">
                          <ShieldAlert className="w-3 h-3" />
                          Прифронтова громада
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-2">
                      <span
                        className={`text-[11px] font-mono-math font-bold px-2.5 py-1 rounded-lg inline-flex items-center gap-1 ${
                          isApproved
                            ? 'bg-emerald-50 text-[#00BA7C] border border-emerald-200'
                            : isPending
                            ? 'bg-amber-50 text-amber-700 border border-amber-200'
                            : 'bg-red-50 text-red-600 border border-red-200'
                        }`}
                      >
                        <Clock className="w-3 h-3" />
                        {isApproved ? 'Схвалено' : isPending ? 'Очікує розгляду' : 'Відхилено'}
                      </span>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3 text-xs text-[#5E687E]">
                    <div className="flex items-center gap-2">
                      <Mail className="w-4 h-4 text-[#94A3B8] shrink-0" />
                      <a href={`mailto:${req.email}`} className="hover:text-[#1E56FF] font-mono-math truncate">
                        {req.email}
                      </a>
                    </div>

                    {req.contact_phone && (
                      <div className="flex items-center gap-2">
                        <Phone className="w-4 h-4 text-[#94A3B8] shrink-0" />
                        <span className="font-mono-math">{req.contact_phone}</span>
                      </div>
                    )}

                    {req.telegram_handle && (
                      <div className="flex items-center gap-2">
                        <Send className="w-4 h-4 text-[#94A3B8] shrink-0" />
                        <span className="font-mono-math truncate">{req.telegram_handle}</span>
                      </div>
                    )}

                    <div className="flex items-center gap-2">
                      <MapPin className="w-4 h-4 text-[#94A3B8] shrink-0" />
                      <span className="truncate">{req.city_community}</span>
                    </div>

                    <div className="flex items-center gap-2 sm:col-span-2">
                      <School className="w-4 h-4 text-[#94A3B8] shrink-0" />
                      <span className="truncate">{req.school_name}</span>
                    </div>
                  </div>

                  {req.reason && (
                    <div className="p-3.5 bg-[#F7F9FD] border border-[#E2E8F4] rounded-2xl text-xs text-[#0D1117] leading-relaxed">
                      <strong className="text-[#5E687E] font-medium block mb-1">Причина / Коментар:</strong>
                      {req.reason}
                    </div>
                  )}

                  <div className="flex items-center justify-end gap-2 pt-2">
                    {!isApproved && (
                      <button
                        type="button"
                        onClick={() => updateStatus(req.id, 'approved')}
                        className="font-display font-bold text-xs px-4 py-2 rounded-xl bg-emerald-600 text-white hover:bg-emerald-700 transition-colors inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <Check className="w-3.5 h-3.5" />
                        Схвалити доступ
                      </button>
                    )}

                    {req.status !== 'rejected' && (
                      <button
                        type="button"
                        onClick={() => updateStatus(req.id, 'rejected')}
                        className="font-display font-bold text-xs px-4 py-2 rounded-xl border border-red-200 text-red-600 hover:bg-red-50 transition-colors inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <X className="w-3.5 h-3.5" />
                        Відхилити
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="bg-white border border-[#E2E8F4] rounded-3xl p-12 text-center text-xs font-mono-math text-[#5E687E]">
            Заявок у цій категорії наразі немає.
          </div>
        )}
      </div>
    </div>
  );
}