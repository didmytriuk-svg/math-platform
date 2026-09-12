'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { 
  ArrowLeft, 
  Plus, 
  Trash2, 
  CheckCircle2, 
  AlertCircle, 
  Loader2,
  Copy,
  Check,
  Clock,
  FileText,
  ShieldAlert,
  GraduationCap,
  School,
  MapPin,
  BookOpen
} from 'lucide-react';
import { createClient } from '@/lib/supabase/client';

export default function AdminSubscriptionsPage() {
  const supabase = createClient();

  const [subscriptions, setSubscriptions] = useState<any[]>([]);
  const [allIncomingRequests, setAllIncomingRequests] = useState<any[]>([]);
  const [grades, setGrades] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Поля форми
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [contact, setContact] = useState('');
  const [tier, setTier] = useState('pro_all');
  const [roleType, setRoleType] = useState<'teacher' | 'student'>('teacher');
  const [selectedGradeId, setSelectedGradeId] = useState<string>('');
  const [currentRequestId, setCurrentRequestId] = useState<string | null>(null);
  const [currentRequestSource, setCurrentRequestSource] = useState<'subscription' | 'access' | null>(null);
  
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [createdDetails, setCreatedDetails] = useState<any | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const loadData = async () => {
    setIsLoading(true);
    try {
      const [subRes, reqRes, accessRes, gradesRes] = await Promise.all([
        supabase
          .from('user_subscriptions')
          .select('*')
          .order('created_at', { ascending: false }),
        supabase
          .from('subscription_requests')
          .select('*')
          .order('created_at', { ascending: false }),
        supabase
          .from('access_requests')
          .select('*')
          .eq('status', 'pending')
          .order('created_at', { ascending: false }),
        supabase.from('grades').select('*')
      ]);

      const sortedGrades = (gradesRes.data || []).sort((a: any, b: any) => {
        const numA = parseInt(a.name?.replace(/\D/g, '') || '0', 10);
        const numB = parseInt(b.name?.replace(/\D/g, '') || '0', 10);
        return (a.order ?? numA) - (b.order ?? numB);
      });
      setGrades(sortedGrades);

      const gradesMap = new Map(sortedGrades.map((g: any) => [g.id, g.name]));

      // Прив'язуємо назву класу до активних підписок
      const enrichedSubs = (subRes.data || []).map((s: any) => ({
        ...s,
        grade_name: s.grade_id ? gradesMap.get(s.grade_id) || null : null,
      }));
      setSubscriptions(enrichedSubs);

      // 1. Платні замовлення
      const formattedPaidRequests = (reqRes.data || []).map((item: any) => ({
        id: item.id,
        source: 'subscription',
        full_name: item.full_name || 'Невідомий',
        email: item.email,
        contact: item.contact || '',
        tier: item.tier || 'pro_all',
        grade_id: item.grade_id || null,
        is_frontline: false,
        role_type: 'teacher',
        grade_name: item.grade_id ? gradesMap.get(item.grade_id) || null : null,
        created_at: item.created_at,
        details_label: item.tier && item.tier.startsWith('Окрема покупка КТП:') ? item.tier : null,
      }));

      // 2. Прифронтові заявки
      const formattedAccessRequests = (accessRes.data || []).map((item: any) => ({
        id: item.id,
        source: 'access',
        full_name: item.full_name || 'Невідомий',
        email: item.email,
        contact: item.contact_phone || item.telegram_handle || '',
        tier: 'free_frontline',
        grade_id: item.grade_id || null,
        is_frontline: !!item.is_frontline_or_tot,
        role_type: item.role_type || 'teacher',
        grade_name: item.grade_id ? gradesMap.get(item.grade_id) || null : null,
        school_name: item.school_name || null,
        city_community: item.city_community || null,
        reason: item.reason || null,
        created_at: item.created_at,
      }));

      const unified = [...formattedPaidRequests, ...formattedAccessRequests].sort(
        (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
      );

      setAllIncomingRequests(unified);
    } catch (err) {
      console.error('Error loading data:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const formatTierName = (tierCode: string) => {
    if (!tierCode) return 'Не вказано';
    if (tierCode.startsWith('Окрема покупка КТП:')) return tierCode;
    
    switch (tierCode) {
      case 'free_frontline':
        return 'Пільговий доступ (Прифронтові громади — 0 грн)';
      case 'early_access':
        return 'На період розробки (Ранній доступ — 500 грн)';
      case 'single_grade':
        return 'Pro — один клас (290 грн)';
      case 'pro_all':
      case 'all_access':
        return 'Pro — весь каталог (1 250 грн)';
      case 'calendar_plans':
      case 'calendar_plans_single':
        return 'Календарні плани (Безліміт / КТП)';
      case 'school_b2b':
        return 'School (B2B) — 3 900 грн';
      default:
        return tierCode;
    }
  };

  // Перевірка, чи потрібен вибір конкретного класу
  const requiresGradeSelection = tier === 'single_grade' || roleType === 'student';

  const handleFillFromRequest = (req: any) => {
    setFullName(req.full_name || '');
    setEmail(req.email || '');
    setContact(req.contact || '');
    setTier(req.tier || (req.is_frontline ? 'free_frontline' : 'pro_all'));
    setRoleType(req.role_type === 'student' ? 'student' : 'teacher');
    setSelectedGradeId(req.grade_id || '');
    setCurrentRequestId(req.id);
    setCurrentRequestSource(req.source);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDeleteRequest = async (req: any) => {
    if (!confirm('Видалити цю заявку зі списку?')) return;

    if (req.source === 'subscription') {
      const { error } = await supabase
        .from('subscription_requests')
        .delete()
        .eq('id', req.id);

      if (!error) {
        setAllIncomingRequests((prev) => prev.filter((r) => !(r.id === req.id && r.source === 'subscription')));
      }
    } else {
      const { error } = await supabase
        .from('access_requests')
        .update({ status: 'rejected' })
        .eq('id', req.id);

      if (!error) {
        setAllIncomingRequests((prev) => prev.filter((r) => !(r.id === req.id && r.source === 'access')));
      }
    }
  };

  const handleCreateSubscription = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setCreatedDetails(null);

    const trimmedEmail = email.trim().toLowerCase();

    if (!trimmedEmail || !trimmedEmail.includes('@')) {
      setErrorMsg('Введіть коректну електронну пошту користувача.');
      return;
    }

    if (requiresGradeSelection && !selectedGradeId) {
      setErrorMsg('Будь ласка, оберіть клас для цього типу доступу.');
      return;
    }

    setIsSubmitting(true);

    try {
      const generatedPassword = 'math' + Math.random().toString(36).slice(-6) + '-v7';
      const expiresDate = new Date();
      expiresDate.setFullYear(expiresDate.getFullYear() + 1);

      const dummyUserId = '00000000-0000-0000-0000-000000000000';

      const { data: existingSub } = await supabase
        .from('user_subscriptions')
        .select('id')
        .ilike('email', trimmedEmail)
        .maybeSingle();

      const payload = {
        tier: tier,
        grade_id: requiresGradeSelection ? selectedGradeId : null,
        is_active: true,
        expires_at: expiresDate.toISOString(),
        temp_password: generatedPassword,
      };

      let subError = null;

      if (existingSub) {
        const { error } = await supabase
          .from('user_subscriptions')
          .update(payload)
          .eq('id', existingSub.id);
        subError = error;
      } else {
        const { error } = await supabase
          .from('user_subscriptions')
          .insert({
            user_id: dummyUserId,
            email: trimmedEmail,
            ...payload,
          });
        subError = error;
      }

      if (subError) throw subError;

      if (currentRequestId && currentRequestSource === 'access') {
        await supabase
          .from('access_requests')
          .update({ status: 'approved' })
          .eq('id', currentRequestId);
      } else if (currentRequestId && currentRequestSource === 'subscription') {
        await supabase
          .from('subscription_requests')
          .delete()
          .eq('id', currentRequestId);
      } else {
        await Promise.all([
          supabase.from('subscription_requests').delete().ilike('email', trimmedEmail),
          supabase.from('access_requests').update({ status: 'approved' }).ilike('email', trimmedEmail)
        ]);
      }

      const selectedGradeObj = grades.find((g) => g.id === selectedGradeId);

      setCreatedDetails({
        fullName: fullName.trim() || (roleType === 'teacher' ? 'Викладач' : 'Учень'),
        email: trimmedEmail,
        password: generatedPassword,
        tierName: formatTierName(tier),
        roleName: roleType === 'teacher' ? 'Викладач' : 'Учень',
        gradeName: selectedGradeObj?.name || null,
        expiresAt: expiresDate.toLocaleDateString('uk-UA'),
      });

      setFullName('');
      setEmail('');
      setContact('');
      setSelectedGradeId('');
      setCurrentRequestId(null);
      setCurrentRequestSource(null);
      
      await loadData();
    } catch (err: any) {
      setErrorMsg(err.message || 'Сталася помилка при збереженні доступу.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteSub = async (subId: string) => {
    if (!confirm('Впевнені, що хочете видалити цей доступ?')) return;

    const { error } = await supabase
      .from('user_subscriptions')
      .delete()
      .eq('id', subId);

    if (!error) {
      setSubscriptions((prev) => prev.filter((s) => s.id !== subId));
    } else {
      alert('Помилка видалення: ' + error.message);
    }
  };

  const handleCopySingle = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <div className="min-h-screen bg-volya-grid py-10 sm:py-14">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        
        <div className="flex items-center justify-between">
          <Link
            href="/admin"
            className="inline-flex items-center gap-2 text-xs font-display font-bold text-[#5E687E] hover:text-[#1E56FF] transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Назад до адмін-панелі
          </Link>
          <span className="text-xs font-mono-math font-semibold text-[#1E56FF] bg-[#EFF4FF] border border-[#D5E2FF] px-3 py-1 rounded-lg">
            Управління доступами та заявками
          </span>
        </div>

        {/* БЛОК ЗАЯВОК З САЙТУ */}
        {allIncomingRequests.length > 0 && (
          <div className="bg-amber-50/60 border border-amber-200 rounded-3xl p-6 sm:p-7 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Clock className="w-5 h-5 text-amber-600" />
                <h3 className="font-display font-black text-lg text-[#0D1117]">
                  Нові замовлення та заявки з сайту ({allIncomingRequests.length})
                </h3>
              </div>
              <span className="text-xs text-[#5E687E]">Перевірте оплату або підтвердіть прифронтовий доступ</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {allIncomingRequests.map((req) => {
                const isKtpSingle = req.tier && req.tier.startsWith('Окрема покупка КТП:');
                const isFrontline = req.is_frontline;
                const readableTier = formatTierName(req.tier);

                return (
                  <div key={`${req.source}-${req.id}`} className="bg-white border border-amber-200 rounded-2xl p-4 shadow-2xs space-y-3 flex flex-col justify-between">
                    <div className="space-y-2">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <span className="font-display font-bold text-xs text-[#0D1117] block">
                            {req.full_name}
                          </span>
                          <span className="font-mono text-[11px] text-[#1E56FF] break-all">
                            {req.email}
                          </span>
                        </div>
                        <span className="text-[10px] font-mono text-[#5E687E] shrink-0">
                          {new Date(req.created_at).toLocaleDateString('uk-UA')}
                        </span>
                      </div>
                      
                      <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                        <span className="px-2 py-0.5 rounded-md bg-[#EFF4FF] border border-[#D5E2FF] text-[#1E56FF] font-mono-math font-bold text-[10px] inline-flex items-center gap-1">
                          <GraduationCap className="w-3 h-3" />
                          {req.role_type === 'student' ? 'Учень' : 'Викладач'}
                        </span>

                        {req.grade_name && (
                          <span className="px-2 py-0.5 rounded-md bg-[#0D1117] text-white font-display font-bold text-[10px]">
                            {req.grade_name}
                          </span>
                        )}

                        {isFrontline && (
                          <span className="px-2 py-0.5 rounded-md bg-blue-100 border border-blue-300 text-[#1E56FF] font-mono-math font-bold text-[10px] inline-flex items-center gap-1">
                            <ShieldAlert className="w-3 h-3" />
                            Прифронт
                          </span>
                        )}
                      </div>

                      <div className={`p-2.5 rounded-xl border text-xs space-y-1 ${
                        isFrontline 
                          ? 'bg-blue-50/50 border-blue-200 text-[#1E56FF]' 
                          : isKtpSingle 
                          ? 'bg-blue-50/50 border-blue-200 text-[#1E56FF]' 
                          : 'bg-emerald-50/50 border-emerald-200 text-emerald-700'
                      }`}>
                        <div className="flex items-center gap-1.5 font-bold">
                          {isKtpSingle ? (
                            <FileText className="w-3.5 h-3.5 shrink-0" />
                          ) : isFrontline ? (
                            <ShieldAlert className="w-3.5 h-3.5 shrink-0" />
                          ) : (
                            <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                          )}
                          <span className="leading-tight">{readableTier}</span>
                        </div>

                        {isKtpSingle && (
                          <p className="text-[10px] text-[#5E687E] italic">
                            💡 Надішліть цей файл на пошту викладача протягом до 20 хвилин.
                          </p>
                        )}

                        {req.city_community && (
                          <div className="text-[11px] text-[#0D1117] flex items-center gap-1 pt-0.5">
                            <MapPin className="w-3 h-3 text-[#5E687E] shrink-0" />
                            <span className="truncate">{req.city_community}</span>
                          </div>
                        )}

                        {req.school_name && (
                          <div className="text-[11px] text-[#0D1117] flex items-center gap-1">
                            <School className="w-3 h-3 text-[#5E687E] shrink-0" />
                            <span className="truncate">{req.school_name}</span>
                          </div>
                        )}

                        {req.contact && <p className="text-[11px] text-[#0D1117] pt-0.5">Контакт: {req.contact}</p>}
                      </div>
                    </div>

                    <div className="pt-2 border-t border-[#F1F4FA] flex items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => handleFillFromRequest(req)}
                        className="flex-1 text-center py-2 px-3 rounded-xl bg-[#1E56FF] text-white font-display font-bold text-xs hover:bg-[#0D33B3] transition-all cursor-pointer"
                      >
                        Опрацювати →
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteRequest(req)}
                        className="p-2 text-red-500 hover:bg-red-50 rounded-xl transition-colors cursor-pointer"
                        title="Відхилити або видалити заявку"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          
          {/* Форма видачі доступу */}
          <div className="space-y-6">
            <div className="bg-white border border-[#E2E8F4] rounded-3xl p-6 sm:p-8 shadow-xs space-y-6">
              <div className="border-b border-[#F1F4FA] pb-4">
                <h2 className="font-display font-black text-xl text-[#0D1117]">
                  Видати або оновити доступ
                </h2>
                <p className="text-xs text-[#5E687E] mt-0.5">
                  Реєстрація доступу для викладача або учня
                </p>
              </div>

              {errorMsg && (
                <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{errorMsg}</span>
                </div>
              )}

              {createdDetails && (
                <div className="p-5 rounded-2xl bg-[#F0FDF4] border border-[#BBF7D0] space-y-4">
                  <div className="flex items-center gap-2 text-[#00BA7C] font-display font-bold text-xs">
                    <CheckCircle2 className="w-4 h-4" />
                    Доступ успішно створено!
                  </div>
                  <div className="p-4 rounded-xl bg-white border border-[#E2E8F4] text-xs space-y-1.5 font-mono text-[#0D1117]">
                    <p>🌐 <strong>Сайт:</strong> {typeof window !== 'undefined' ? window.location.origin : ''}/login</p>
                    <p>🎓 <strong>Роль:</strong> {createdDetails.roleName}</p>
                    {createdDetails.gradeName && <p>📚 <strong>Клас:</strong> {createdDetails.gradeName}</p>}
                    <p>👤 <strong>Ім'я:</strong> {createdDetails.fullName}</p>
                    <p>📧 <strong>Логін:</strong> {createdDetails.email}</p>
                    <p>🔑 <strong>Пароль:</strong> {createdDetails.password}</p>
                    <p>⭐ <strong>Тариф:</strong> {createdDetails.tierName}</p>
                    <p>📅 <strong>Діє до:</strong> {createdDetails.expiresAt}</p>
                  </div>
                </div>
              )}

              <form onSubmit={handleCreateSubscription} className="space-y-4">
                {/* Вибір ролі */}
                <div>
                  <label className="block font-display font-bold text-xs text-[#0D1117] uppercase tracking-wider mb-2">
                    Роль користувача
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setRoleType('teacher')}
                      className={`py-2 text-xs font-display font-bold rounded-xl border transition-all cursor-pointer ${
                        roleType === 'teacher'
                          ? 'bg-[#1E56FF] text-white border-[#1E56FF]'
                          : 'bg-[#F7F9FD] border-[#E2E8F4] text-[#5E687E] hover:text-[#0D1117]'
                      }`}
                    >
                      Викладач
                    </button>
                    <button
                      type="button"
                      onClick={() => setRoleType('student')}
                      className={`py-2 text-xs font-display font-bold rounded-xl border transition-all cursor-pointer ${
                        roleType === 'student'
                          ? 'bg-[#1E56FF] text-white border-[#1E56FF]'
                          : 'bg-[#F7F9FD] border-[#E2E8F4] text-[#5E687E] hover:text-[#0D1117]'
                      }`}
                    >
                      Учень
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block font-display font-bold text-xs text-[#0D1117] uppercase tracking-wider mb-2">
                    Ім'я та прізвище
                  </label>
                  <input
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Оксана Коваленко"
                    className="w-full text-sm bg-[#F7F9FD] border border-[#E2E8F4] text-[#0D1117] rounded-xl px-4 py-3 outline-none focus:border-[#1E56FF]"
                  />
                </div>

                <div>
                  <label className="block font-display font-bold text-xs text-[#0D1117] uppercase tracking-wider mb-2">
                    Email користувача *
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="user@school.edu.ua"
                    className="w-full text-sm bg-[#F7F9FD] border border-[#E2E8F4] text-[#0D1117] rounded-xl px-4 py-3 outline-none focus:border-[#1E56FF]"
                    required
                  />
                </div>

                <div>
                  <label className="block font-display font-bold text-xs text-[#0D1117] uppercase tracking-wider mb-2">
                    Телефон або Telegram
                  </label>
                  <input
                    type="text"
                    value={contact}
                    onChange={(e) => setContact(e.target.value)}
                    placeholder="@username або +380..."
                    className="w-full text-sm bg-[#F7F9FD] border border-[#E2E8F4] text-[#0D1117] rounded-xl px-4 py-3 outline-none focus:border-[#1E56FF]"
                  />
                </div>

                <div>
                  <label className="block font-display font-bold text-xs text-[#0D1117] uppercase tracking-wider mb-2">
                    Тарифний план або тип доступу *
                  </label>
                  <input
                    type="text"
                    value={tier}
                    onChange={(e) => setTier(e.target.value)}
                    placeholder="single_grade, pro_all, free_frontline"
                    className="w-full text-sm bg-[#F7F9FD] border border-[#E2E8F4] text-[#0D1117] rounded-xl px-4 py-3 outline-none focus:border-[#1E56FF]"
                    required
                  />
                  <div className="flex flex-wrap gap-1.5 mt-2">
                    {[
                      { code: 'single_grade', label: 'Один клас' },
                      { code: 'pro_all', label: 'Весь каталог' },
                      { code: 'free_frontline', label: 'Прифронт (0 грн)' },
                    ].map((btn) => (
                      <button
                        key={btn.code}
                        type="button"
                        onClick={() => setTier(btn.code)}
                        className={`text-[11px] px-2.5 py-1 rounded-lg border font-mono transition-all cursor-pointer ${
                          tier === btn.code
                            ? 'bg-[#1E56FF] text-white border-[#1E56FF]'
                            : 'bg-white border-[#E2E8F4] text-[#5E687E] hover:border-[#1E56FF]'
                        }`}
                      >
                        {btn.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* БЛОК ВИБОРУ КЛАСУ (З'являється для single_grade або для учнів) */}
                {requiresGradeSelection && (
                  <div className="p-4 rounded-2xl bg-blue-50/60 border border-blue-200 space-y-2 animate-in fade-in">
                    <label className="block font-display font-bold text-xs text-[#1E56FF] uppercase tracking-wider">
                      Оберіть клас доступу *
                    </label>
                    <select
                      value={selectedGradeId}
                      onChange={(e) => setSelectedGradeId(e.target.value)}
                      className="w-full text-sm bg-white border border-blue-200 text-[#0D1117] rounded-xl px-4 py-3 outline-none focus:border-[#1E56FF] cursor-pointer"
                      required
                    >
                      <option value="">Оберіть клас (5–11)...</option>
                      {grades.map((g) => (
                        <option key={g.id} value={g.id}>
                          {g.name}
                        </option>
                      ))}
                    </select>
                    <p className="text-[11px] text-[#5E687E]">
                      Користувач матиме відкритий доступ до всіх матеріалів цього класу.
                    </p>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full font-display font-bold text-xs sm:text-sm py-3.5 bg-[#1E56FF] hover:bg-[#0D33B3] text-white rounded-xl transition-all shadow-xs inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 mt-2"
                >
                  {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
                  Підтвердити та зберегти доступ
                </button>
              </form>
            </div>
          </div>

          {/* Список користувачів з паролями */}
          <div className="space-y-6">
            <div className="bg-white border border-[#E2E8F4] rounded-3xl p-6 sm:p-8 shadow-xs space-y-4">
              <div className="border-b border-[#F1F4FA] pb-4 flex items-center justify-between">
                <div>
                  <h3 className="font-display font-black text-xl text-[#0D1117]">
                    Активні користувачі ({subscriptions.length})
                  </h3>
                  <p className="text-xs text-[#5E687E] mt-0.5">
                    Викладачі та учні з діючими доступами
                  </p>
                </div>
                <button 
                  onClick={loadData}
                  className="text-xs font-display font-bold text-[#1E56FF] hover:underline cursor-pointer"
                >
                  Оновити
                </button>
              </div>

              {isLoading ? (
                <div className="py-12 flex items-center justify-center text-[#5E687E]">
                  <Loader2 className="w-6 h-6 animate-spin text-[#1E56FF]" />
                </div>
              ) : subscriptions.length > 0 ? (
                <div className="space-y-3">
                  {subscriptions.map((sub) => (
                    <div key={sub.id} className="p-4 rounded-2xl bg-[#F7F9FD] border border-[#E2E8F4] space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <p className="font-mono text-xs font-bold text-[#0D1117] truncate">
                            {sub.email}
                          </p>
                          {sub.grade_name && (
                            <span className="px-2 py-0.5 rounded-md bg-[#0D1117] text-white font-display font-bold text-[10px] inline-flex items-center gap-1 shrink-0">
                              <BookOpen className="w-3 h-3" />
                              {sub.grade_name}
                            </span>
                          )}
                        </div>
                        <button
                          type="button"
                          onClick={() => handleDeleteSub(sub.id)}
                          className="text-red-500 hover:text-red-700 p-1 cursor-pointer shrink-0"
                          title="Видалити доступ"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>

                      {sub.temp_password && (
                        <div className="flex items-center justify-between text-xs bg-white border border-[#E2E8F4] px-3 py-2 rounded-xl">
                          <span className="font-mono text-[#1E56FF]">
                            Пароль: <strong>{sub.temp_password}</strong>
                          </span>
                          <button
                            type="button"
                            onClick={() => handleCopySingle(sub.temp_password, sub.id)}
                            className="text-[11px] font-bold text-[#00BA7C] hover:underline inline-flex items-center gap-1 cursor-pointer"
                          >
                            {copiedId === sub.id ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                            {copiedId === sub.id ? 'Скопійовано' : 'Копіювати'}
                          </button>
                        </div>
                      )}

                      <div className="flex items-center justify-between text-[11px] text-[#5E687E] pt-1">
                        <span className="font-bold text-[#1E56FF] truncate max-w-[220px]">
                          {formatTierName(sub.tier)}
                        </span>
                        <span>
                          До: {sub.expires_at ? new Date(sub.expires_at).toLocaleDateString('uk-UA') : 'Безстроково'}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-[#5E687E] py-12 text-center italic">
                  Користувачів поки що немає в базі даних.
                </p>
              )}
            </div>
          </div>

        </div>

      </div>
    </div>
  );
}