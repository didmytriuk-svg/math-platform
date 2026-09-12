'use client';

import { useState, useEffect, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { 
  Search, 
  Loader2, 
  SearchX, 
  X, 
  GraduationCap, 
  LogOut,
  CheckCircle2,
  Clock,
  Circle,
  FileText,
  PlaySquare,
  Gamepad2,
  HelpCircle,
  ChevronDown,
  ChevronUp,
  ArrowRight,
  BookOpen,
  Bookmark,
  ExternalLink,
  Calculator,
  Compass,
  Layers,
  Sparkles
} from 'lucide-react';
import { createClient } from '@/lib/supabase/client';

type StudyStatus = 'not_started' | 'in_progress' | 'completed';

interface TopicGroup {
  id: string;
  title: string;
  grade_id: string;
  grade_name: string;
  description: string;
  order: number;
  materials: {
    theory: any[];
    presentation: any[];
    practice: any[];
    assessment: any[];
    other: any[];
  };
}

const FORMULAS_DATA = [
  {
    category: 'Скорочене множення',
    items: [
      { name: 'Квадрат суми', formula: '(a + b)² = a² + 2ab + b²' },
      { name: 'Квадрат різниці', formula: '(a - b)² = a² - 2ab + b²' },
      { name: 'Різниця квадратів', formula: 'a² - b² = (a - b)(a + b)' },
      { name: 'Куб суми', formula: '(a + b)³ = a³ + 3a²b + 3ab² + b³' },
      { name: 'Різниця кубів', formula: 'a³ - b³ = (a - b)(a² + ab + b²)' },
    ],
  },
  {
    category: 'Степені та корені',
    items: [
      { name: 'Множення степенів', formula: 'aⁿ · aᵐ = aⁿ⁺ᵐ' },
      { name: 'Ділення степенів', formula: 'aⁿ / aᵐ = aⁿ⁻ᵐ' },
      { name: 'Піднесення до степеня', formula: '(aⁿ)ᵐ = aⁿᵐ' },
      { name: 'Відʼємний степінь', formula: 'a⁻ⁿ = 1 / aⁿ (a ≠ 0)' },
      { name: 'Дробовий степінь', formula: 'a^(m/n) = ⁿ√(aᵐ)' },
    ],
  },
  {
    category: 'Квадратні рівняння',
    items: [
      { name: 'Дискримінант', formula: 'D = b² - 4ac' },
      { name: 'Корені рівняння', formula: 'x₁,₂ = (-b ± √D) / (2a)' },
      { name: 'Теорема Вієта (сума)', formula: 'x₁ + x₂ = -b / a' },
      { name: 'Теорема Вієта (добуток)', formula: 'x₁ · x₂ = c / a' },
      { name: 'Вершина параболи', formula: 'x₀ = -b / (2a); y₀ = -D / (4a)' },
    ],
  },
  {
    category: 'Планіметрія (Геометрія)',
    items: [
      { name: 'Теорема Піфагора', formula: 'c² = a² + b²' },
      { name: 'Площа трикутника', formula: 'S = ½ · a · h = ½ · a · b · sin(γ)' },
      { name: 'Площа прямокутника', formula: 'S = a · b' },
      { name: 'Площа круга / довжина', formula: 'S = πr²;  C = 2πr' },
      { name: 'Площа трапеції', formula: 'S = ((a + b) / 2) · h' },
    ],
  },
  {
    category: 'Тригонометрія',
    items: [
      { name: 'Основна тотожність', formula: 'sin²(α) + cos²(α) = 1' },
      { name: 'Тангенс кута', formula: 'tg(α) = sin(α) / cos(α)' },
      { name: 'Синус подвійного кута', formula: 'sin(2α) = 2 sin(α) cos(α)' },
      { name: 'Косинус подвійного кута', formula: 'cos(2α) = cos²(α) - sin²(α)' },
    ],
  },
];

const USEFUL_RESOURCES = [
  {
    title: 'GeoGebra Калькулятор',
    desc: 'Побудова 2D і 3D графіків функцій, перетин ліній та вектори',
    url: 'https://www.geogebra.org/graphing',
    icon: Compass,
  },
  {
    title: 'Desmos Онлайн-графік',
    desc: 'Швидка перевірка коренів та поведінки функцій онлайн',
    url: 'https://www.desmos.com/calculator',
    icon: Calculator,
  },
  {
    title: 'Таблиця квадратів 10–99',
    desc: 'Швидка шпаргалка для обчислення коренів без калькулятора',
    url: 'https://uk.wikipedia.org/wiki/%D0%A2%D0%B0%D0%B1%D0%BB%D0%B8%D1%86%D1%8F_%D0%BA%D0%B2%D0%B0%D0%B4%D1%80%D0%B0%D1%82%D1%96%D0%B2',
    icon: Layers,
  },
  {
    title: 'Довідкові матеріали НМТ',
    desc: 'Офіційні формули УЦОЯО, дозволені під час тестування',
    url: 'https://testportal.gov.ua',
    icon: Bookmark,
  },
];

export default function StudentDashboardPage() {
  const router = useRouter();
  const supabase = createClient();

  const [loading, setLoading] = useState(true);
  const [profile, setProfile] = useState<any>(null);

  const [grades, setGrades] = useState<any[]>([]);
  const [topicsList, setTopicsList] = useState<TopicGroup[]>([]);

  // Фільтри учня (пошук та клас)
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedGrade, setSelectedGrade] = useState('');

  // Стан прогресу
  const [progressMap, setProgressMap] = useState<Record<string, StudyStatus>>({});
  // Відкрита тема
  const [expandedTopicId, setExpandedTopicId] = useState<string | null>(null);

  // Стан розгортання блоків формул та ресурсів
  const [isFormulasSectionOpen, setIsFormulasSectionOpen] = useState(false);
  const [isResourcesSectionOpen, setIsResourcesSectionOpen] = useState(false);

  // Модальне вікно формул
  const [isFormulasModalOpen, setIsFormulasModalOpen] = useState(false);
  const [activeFormulaCategory, setActiveFormulaCategory] = useState<string>('Скорочене множення');

  useEffect(() => {
    try {
      const savedProgress = localStorage.getItem('math_hub_student_progress');
      if (savedProgress) {
        setProgressMap(JSON.parse(savedProgress));
      }
    } catch (e) {
      console.error('Не вдалося зчитати прогрес з localStorage', e);
    }
  }, []);

  const updateTopicStatus = (topicId: string, newStatus: StudyStatus, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    const updated = { ...progressMap, [topicId]: newStatus };
    setProgressMap(updated);
    try {
      localStorage.setItem('math_hub_student_progress', JSON.stringify(updated));
    } catch (err) {
      console.error('Не вдалося зберегти прогрес', err);
    }
  };

  useEffect(() => {
    async function loadStudentAndTopics() {
      setLoading(true);
      try {
        const { data: authData } = await supabase.auth.getUser();

        if (authData?.user) {
          const { data: prof } = await supabase
            .from('profiles')
            .select('*, grades(*)')
            .eq('id', authData.user.id)
            .maybeSingle();

          setProfile(prof || { full_name: 'Учень' });
          if (prof?.grade_id) setSelectedGrade(prof.grade_id);
        } else {
          const rawLocalSession = typeof window !== 'undefined' ? localStorage.getItem('math_hub_student_session') : null;
          if (rawLocalSession) {
            const parsed = JSON.parse(rawLocalSession);
            setProfile({ full_name: parsed.email.split('@')[0] || 'Учень' });
          } else {
            router.push('/student/login');
            return;
          }
        }

        const [mRes, gRes, tRes] = await Promise.all([
          supabase.from('materials').select('*').eq('is_published', true),
          supabase.from('grades').select('*'),
          supabase.from('material_types').select('*'),
        ]);

        const rawMaterials = mRes.data || [];
        const rawGrades = gRes.data || [];
        const rawTypes = tRes.data || [];

        const sortedGrades = [...rawGrades].sort((a: any, b: any) => {
          const numA = parseInt(a.name?.replace(/\D/g, '') || '0', 10);
          const numB = parseInt(b.name?.replace(/\D/g, '') || '0', 10);
          return (a.order ?? numA) - (b.order ?? numB);
        });

        setGrades(sortedGrades);

        const gradesMap = new Map(rawGrades.map((g: any) => [g.id, g.name]));
        const typesMap = new Map(rawTypes.map((t: any) => [t.id, t]));

        const enrichedMaterials = rawMaterials
          .map((m: any) => ({
            ...m,
            grade_name: gradesMap.get(m.grade_id) || 'Математика',
            type_info: typesMap.get(m.material_type_id) || null,
          }))
          .filter((m: any) => {
            const title = String(m.title || '').toLowerCase();
            const desc = String(m.description || '').toLowerCase();
            return !title.includes('фізик') && !desc.includes('фізик');
          });

        const normalizeTopicName = (rawTitle: string): string => {
          return rawTitle
            .replace(/^(Конспект|Презентація|Гра|Самостійна робота|Контрольна робота|Тест|Тести до уроку|Домашнє завдання)[\.\:\s\-]+/gi, '')
            .trim();
        };

        const groupsMap = new Map<string, TopicGroup>();

        enrichedMaterials.forEach((m: any) => {
          const cleanTopicTitle = m.topic_title || normalizeTopicName(m.title) || 'Тема уроку';
          const topicKey = `${m.grade_id || 'no-grade'}_${cleanTopicTitle.toLowerCase()}`;

          if (!groupsMap.has(topicKey)) {
            groupsMap.set(topicKey, {
              id: topicKey,
              title: cleanTopicTitle,
              grade_id: m.grade_id,
              grade_name: m.grade_name,
              description: m.description || '',
              order: new Date(m.created_at || 0).getTime(),
              materials: {
                theory: [],
                presentation: [],
                practice: [],
                assessment: [],
                other: [],
              }
            });
          }

          const group = groupsMap.get(topicKey)!;
          const typeSlug = (m.type_info?.slug || '').toLowerCase();
          const typeName = (m.type_info?.name || m.title || '').toLowerCase();

          if (typeSlug === 'notes' || typeName.includes('конспект') || typeName.includes('теорія')) {
            group.materials.theory.push(m);
          } else if (typeSlug === 'presentation' || typeName.includes('презентація')) {
            group.materials.presentation.push(m);
          } else if (typeSlug === 'game' || typeName.includes('гра') || typeName.includes('тренажер')) {
            group.materials.practice.push(m);
          } else if (
            typeSlug === 'test' || 
            typeSlug === 'worksheet' || 
            typeSlug === 'control' || 
            typeSlug === 'homework' || 
            typeName.includes('самостійна') || 
            typeName.includes('контрольна') || 
            typeName.includes('тест')
          ) {
            group.materials.assessment.push(m);
          } else {
            group.materials.other.push(m);
          }
        });

        const list = Array.from(groupsMap.values()).sort((a, b) => a.order - b.order);
        setTopicsList(list);

      } catch (err) {
        console.error('Помилка завантаження кабінету учня:', err);
      } finally {
        setLoading(false);
      }
    }

    loadStudentAndTopics();
  }, [supabase, router]);

  const handleLogout = async () => {
    try {
      await supabase.auth.signOut();
    } catch {}
    if (typeof window !== 'undefined') {
      localStorage.removeItem('math_hub_student_session');
      document.cookie = 'student_auth=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT';
    }
    router.push('/catalog');
    router.refresh();
  };

  const filteredTopics = useMemo(() => {
    return topicsList.filter((topic) => {
      const matchesQuery = searchQuery.trim()
        ? topic.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
          topic.description.toLowerCase().includes(searchQuery.toLowerCase())
        : true;

      const matchesGrade = selectedGrade ? topic.grade_id === selectedGrade : true;

      return matchesQuery && matchesGrade;
    });
  }, [topicsList, searchQuery, selectedGrade]);

  const resetFilters = () => {
    setSearchQuery('');
    setSelectedGrade(profile?.grade_id || '');
  };

  const hasActiveFilters = searchQuery || (selectedGrade !== (profile?.grade_id || ''));

  if (loading) {
    return (
      <div className="min-h-screen bg-volya-grid flex items-center justify-center">
        <div className="flex items-center gap-2 font-display font-bold text-sm text-[#0D1117]">
          <Loader2 className="w-5 h-5 animate-spin text-[#1E56FF]" />
          Завантаження навчальної програми...
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-volya-grid py-8 sm:py-12">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        
        {/* Шапка профілю учня */}
        <div className="bg-white border border-[#E2E8F4] rounded-3xl p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-6 shadow-xs">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-[#EFF4FF] border border-[#D5E2FF] flex items-center justify-center text-[#1E56FF] shrink-0">
              <GraduationCap className="w-7 h-7" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="font-display font-black text-2xl text-[#0D1117]">
                  Привіт, {profile?.full_name || 'Учень'}!
                </h1>
                <span className="px-2.5 py-0.5 rounded-md bg-emerald-50 border border-emerald-200 text-[#00BA7C] text-[10px] font-mono-math font-bold">
                  Повний учнівський доступ
                </span>
              </div>
              <p className="text-xs font-mono-math text-[#5E687E] mt-1">
                Твій особистий простір: формули, інтерактивні інструменти та теми уроків по кроках.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            className="font-display font-bold text-xs px-4 py-2.5 rounded-xl border border-red-200 text-red-600 hover:bg-red-50 transition-colors inline-flex items-center justify-center gap-1.5 cursor-pointer shrink-0"
          >
            <LogOut className="w-3.5 h-3.5" />
            Вийти
          </button>
        </div>

        {/* РОЗГОРТАЛЬНІ БЛОКИ: ФОРМУЛИ ТА КОРИСНІ РЕСУРСИ */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          
          {/* БЛОК 1: ВСІ ФОРМУЛИ ЗА ТЕМАМИ */}
          <div className="bg-white border border-[#E2E8F4] rounded-3xl p-5 shadow-xs transition-all duration-200">
            <div 
              onClick={() => setIsFormulasSectionOpen(!isFormulasSectionOpen)}
              className="flex items-center justify-between cursor-pointer select-none"
            >
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-2xl bg-[#EFF4FF] text-[#1E56FF] flex items-center justify-center shrink-0">
                  <Sparkles className="w-4 h-4" />
                </div>
                <div>
                  <h2 className="font-display font-black text-sm sm:text-base text-[#0D1117]">
                    Всі формули за темами
                  </h2>
                  <p className="text-[11px] text-[#5E687E]">
                    {isFormulasSectionOpen ? 'Натисніть, щоб сховати' : 'Тотожності, властивості, теореми (натисніть, щоб розгорнути)'}
                  </p>
                </div>
              </div>

              <div className="w-8 h-8 rounded-full bg-[#F7F9FD] border border-[#E2E8F4] flex items-center justify-center text-[#0D1117] shrink-0">
                {isFormulasSectionOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
              </div>
            </div>

            {isFormulasSectionOpen && (
              <div className="mt-4 pt-4 border-t border-[#F1F4FA] space-y-3 animate-in fade-in duration-200">
                <div className="flex flex-wrap gap-1.5">
                  {FORMULAS_DATA.map((cat) => (
                    <button
                      key={cat.category}
                      type="button"
                      onClick={() => setActiveFormulaCategory(cat.category)}
                      className={`px-2.5 py-1 rounded-xl text-xs font-mono-math transition-all cursor-pointer ${
                        activeFormulaCategory === cat.category
                          ? 'bg-[#1E56FF] text-white font-bold'
                          : 'bg-[#F7F9FD] border border-[#E2E8F4] text-[#5E687E] hover:text-[#0D1117]'
                      }`}
                    >
                      {cat.category}
                    </button>
                  ))}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                  {(FORMULAS_DATA.find((c) => c.category === activeFormulaCategory)?.items || []).slice(0, 4).map((f, i) => (
                    <div key={i} className="p-3 rounded-2xl bg-[#F7F9FD] border border-[#E2E8F4] space-y-1">
                      <span className="text-[10px] font-mono-math uppercase tracking-wider text-[#5E687E] font-bold block">
                        {f.name}
                      </span>
                      <span className="text-xs font-mono-math font-bold text-[#1E56FF] block truncate">
                        {f.formula}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="pt-2 flex items-center justify-between">
                  <button
                    type="button"
                    onClick={() => setIsFormulasModalOpen(true)}
                    className="text-xs font-display font-bold text-[#1E56FF] hover:underline cursor-pointer"
                  >
                    Відкрити повну шпаргалку формул →
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* БЛОК 2: КОРИСНІ РЕСУРСИ */}
          <div className="bg-white border border-[#E2E8F4] rounded-3xl p-5 shadow-xs transition-all duration-200">
            <div 
              onClick={() => setIsResourcesSectionOpen(!isResourcesSectionOpen)}
              className="flex items-center justify-between cursor-pointer select-none"
            >
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-2xl bg-emerald-50 text-[#00BA7C] flex items-center justify-center shrink-0">
                  <Bookmark className="w-4 h-4" />
                </div>
                <div>
                  <h2 className="font-display font-black text-sm sm:text-base text-[#0D1117]">
                    Корисні матеріали та сервіси
                  </h2>
                  <p className="text-[11px] text-[#5E687E]">
                    {isResourcesSectionOpen ? 'Натисніть, щоб сховати' : 'GeoGebra, Desmos, таблиці (натисніть, щоб розгорнути)'}
                  </p>
                </div>
              </div>

              <div className="w-8 h-8 rounded-full bg-[#F7F9FD] border border-[#E2E8F4] flex items-center justify-center text-[#0D1117] shrink-0">
                {isResourcesSectionOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
              </div>
            </div>

            {isResourcesSectionOpen && (
              <div className="mt-4 pt-4 border-t border-[#F1F4FA] space-y-2 animate-in fade-in duration-200">
                {USEFUL_RESOURCES.map((item, idx) => {
                  const IconComp = item.icon;
                  return (
                    <a
                      key={idx}
                      href={item.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-2.5 rounded-2xl bg-[#F7F9FD] border border-[#E2E8F4] hover:border-[#1E56FF] hover:bg-white flex items-center justify-between gap-3 transition-all group"
                    >
                      <div className="flex items-center gap-2.5 overflow-hidden">
                        <div className="w-7 h-7 rounded-xl bg-white border border-[#E2E8F4] group-hover:border-[#1E56FF] flex items-center justify-center text-[#1E56FF] shrink-0">
                          <IconComp className="w-3.5 h-3.5" />
                        </div>
                        <div className="overflow-hidden">
                          <span className="font-display font-bold text-xs text-[#0D1117] group-hover:text-[#1E56FF] block truncate">
                            {item.title}
                          </span>
                          <span className="text-[10px] text-[#5E687E] block truncate">
                            {item.desc}
                          </span>
                        </div>
                      </div>
                      <ExternalLink className="w-3.5 h-3.5 text-[#94A3B8] group-hover:text-[#1E56FF] shrink-0 mr-1" />
                    </a>
                  );
                })}
              </div>
            )}
          </div>

        </div>

        {/* Панель пошуку та вибору класу (без розділу) */}
        <div className="bg-white border border-[#E2E8F4] rounded-3xl p-5 sm:p-6 shadow-xs space-y-4">
          <div className="flex flex-col md:flex-row items-stretch md:items-center gap-3">
            <div className="relative grow">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#94A3B8]" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Пошук теми уроку..."
                className="w-full text-xs sm:text-sm pl-11 pr-4 py-3 bg-[#F7F9FD] border border-[#E2E8F4] rounded-2xl outline-none focus:border-[#1E56FF] focus:bg-white transition"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#94A3B8] hover:text-[#0D1117]"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={resetFilters}
                className="font-display font-bold text-xs px-4 py-3 rounded-2xl border border-[#E2E8F4] hover:border-red-300 text-[#5E687E] hover:text-red-600 transition-colors inline-flex items-center justify-center gap-2 cursor-pointer shrink-0"
              >
                <X className="w-3.5 h-3.5" />
                Скинути
              </button>
            )}
          </div>

          <div className="pt-3 border-t border-[#F1F4FA]">
            <div>
              <label className="block text-[10px] font-mono-math uppercase tracking-wider font-bold text-[#5E687E] mb-1.5">
                Паралель / Клас
              </label>
              <select
                value={selectedGrade}
                onChange={(e) => setSelectedGrade(e.target.value)}
                className="w-full text-xs sm:text-sm px-3.5 py-2.5 bg-[#F7F9FD] border border-[#E2E8F4] rounded-xl outline-none focus:border-[#1E56FF] font-medium cursor-pointer"
              >
                <option value="">Усі класи</option>
                {grades.map((g) => (
                  <option key={g.id} value={g.id}>
                    {g.name}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Список тем уроків */}
        <div className="space-y-4">
          <div className="flex items-center justify-between text-xs font-mono-math text-[#5E687E] px-1">
            <span>
              Тем у програмі: <strong className="text-[#0D1117] font-bold">{filteredTopics.length}</strong>
            </span>
            <span className="text-[11px] text-[#94A3B8]">
              Натисніть на тему, щоб відкрити покрокові матеріали
            </span>
          </div>

          {filteredTopics.length > 0 ? (
            <div className="space-y-4">
              {filteredTopics.map((topic) => {
                const status = progressMap[topic.id] || 'not_started';
                const isExpanded = expandedTopicId === topic.id;

                const totalMaterialsCount = 
                  topic.materials.theory.length + 
                  topic.materials.presentation.length + 
                  topic.materials.practice.length + 
                  topic.materials.assessment.length +
                  topic.materials.other.length;

                return (
                  <div
                    key={topic.id}
                    className={`bg-white border rounded-3xl transition-all duration-200 overflow-hidden shadow-2xs ${
                      isExpanded ? 'border-[#1E56FF] ring-1 ring-[#1E56FF]' : 'border-[#E2E8F4] hover:border-[#1E56FF]/60'
                    }`}
                  >
                    {/* Заголовок теми */}
                    <div
                      onClick={() => setExpandedTopicId(isExpanded ? null : topic.id)}
                      className="p-6 cursor-pointer flex flex-col md:flex-row md:items-center justify-between gap-4 select-none"
                    >
                      <div className="space-y-2 grow">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="px-2.5 py-0.5 rounded-lg bg-[#1E56FF] text-white font-display font-black text-xs">
                            {topic.grade_name}
                          </span>

                          {/* Бейдж стану вивчення */}
                          <div className="flex items-center gap-1 ml-auto sm:ml-0">
                            {status === 'completed' && (
                              <span className="px-2.5 py-0.5 rounded-lg bg-emerald-50 border border-emerald-200 text-[#00BA7C] font-mono-math font-bold text-[11px] inline-flex items-center gap-1">
                                <CheckCircle2 className="w-3.5 h-3.5" />
                                Вивчено
                              </span>
                            )}
                            {status === 'in_progress' && (
                              <span className="px-2.5 py-0.5 rounded-lg bg-blue-50 border border-blue-200 text-[#1E56FF] font-mono-math font-bold text-[11px] inline-flex items-center gap-1">
                                <Clock className="w-3.5 h-3.5" />
                                У процесі
                              </span>
                            )}
                            {status === 'not_started' && (
                              <span className="px-2.5 py-0.5 rounded-lg bg-gray-50 border border-gray-200 text-[#5E687E] font-mono-math font-medium text-[11px] inline-flex items-center gap-1">
                                <Circle className="w-3 h-3 text-[#94A3B8]" />
                                Не почато
                              </span>
                            )}
                          </div>
                        </div>

                        <div>
                          <h3 className="font-display font-black text-lg sm:text-xl text-[#0D1117] hover:text-[#1E56FF] transition-colors leading-snug">
                            {topic.title}
                          </h3>
                          {topic.description && (
                            <p className="text-xs text-[#5E687E] mt-1 line-clamp-2 leading-relaxed">
                              {topic.description}
                            </p>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center justify-between md:justify-end gap-4 shrink-0 pt-2 md:pt-0 border-t md:border-t-0 border-[#F1F4FA]">
                        <span className="text-xs font-mono-math text-[#5E687E]">
                          {totalMaterialsCount} {totalMaterialsCount === 1 ? 'матеріал' : 'матеріалів'}
                        </span>
                        
                        <div className="w-8 h-8 rounded-full bg-[#F7F9FD] border border-[#E2E8F4] flex items-center justify-center text-[#0D1117] transition-transform">
                          {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                        </div>
                      </div>
                    </div>

                    {/* Покроковий блок матеріалів теми */}
                    {isExpanded && (
                      <div className="p-6 bg-[#FAFCFF] border-t border-[#EDF2FA] space-y-6 animate-in fade-in duration-200">
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-[#E2E8F4]">
                          <span className="font-display font-bold text-xs uppercase tracking-wider text-[#0D1117] flex items-center gap-2">
                            <BookOpen className="w-4 h-4 text-[#1E56FF]" />
                            Послідовність вивчення теми
                          </span>

                          <div className="flex items-center gap-2">
                            <span className="text-[11px] font-mono-math text-[#5E687E]">Мій прогрес:</span>
                            <div className="flex rounded-xl bg-white border border-[#E2E8F4] p-0.5">
                              {(['not_started', 'in_progress', 'completed'] as StudyStatus[]).map((st) => (
                                <button
                                  key={st}
                                  type="button"
                                  onClick={(e) => updateTopicStatus(topic.id, st, e)}
                                  className={`text-[10px] font-mono-math font-bold px-2.5 py-1 rounded-lg transition-all cursor-pointer ${
                                    status === st
                                      ? st === 'completed'
                                        ? 'bg-emerald-500 text-white'
                                        : st === 'in_progress'
                                        ? 'bg-[#1E56FF] text-white'
                                        : 'bg-gray-200 text-[#0D1117]'
                                      : 'text-[#5E687E] hover:text-[#0D1117]'
                                  }`}
                                >
                                  {st === 'not_started' && 'Не почато'}
                                  {st === 'in_progress' && 'У процесі'}
                                  {st === 'completed' && 'Вивчено'}
                                </button>
                              ))}
                            </div>
                          </div>
                        </div>

                        {/* КРОК 1: ТЕОРІЯ ТА ПОЯСНЕННЯ */}
                        {topic.materials.theory.length > 0 && (
                          <div className="space-y-2.5">
                            <div className="flex items-center gap-2 text-xs font-display font-bold text-[#0D1117]">
                              <span className="w-5 h-5 rounded-full bg-[#1E56FF] text-white flex items-center justify-center text-[11px]">1</span>
                              <span>Теорія та короткий конспект</span>
                            </div>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pl-7">
                              {topic.materials.theory.map((item) => (
                                <Link
                                  key={item.id}
                                  href={`/material/${item.id}`}
                                  onClick={() => updateTopicStatus(topic.id, 'in_progress')}
                                  className="p-3.5 bg-white border border-[#E2E8F4] hover:border-[#1E56FF] rounded-2xl flex items-center justify-between group transition-all"
                                >
                                  <div className="flex items-center gap-3 overflow-hidden">
                                    <FileText className="w-4 h-4 text-[#1E56FF] shrink-0" />
                                    <span className="text-xs font-medium text-[#0D1117] group-hover:text-[#1E56FF] truncate">
                                      {item.title}
                                    </span>
                                  </div>
                                  <ArrowRight className="w-3.5 h-3.5 text-[#94A3B8] group-hover:text-[#1E56FF] shrink-0 ml-2" />
                                </Link>
                              ))}
                            </div>
                          </div>
                        )}

                        {/* КРОК 2: НАОЧНІСТЬ ТА ПРЕЗЕНТАЦІЯ */}
                        {topic.materials.presentation.length > 0 && (
                          <div className="space-y-2.5">
                            <div className="flex items-center gap-2 text-xs font-display font-bold text-[#0D1117]">
                              <span className="w-5 h-5 rounded-full bg-[#1E56FF] text-white flex items-center justify-center text-[11px]">2</span>
                              <span>Презентація та приклади з розбором</span>
                            </div>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pl-7">
                              {topic.materials.presentation.map((item) => (
                                <Link
                                  key={item.id}
                                  href={`/material/${item.id}`}
                                  onClick={() => updateTopicStatus(topic.id, 'in_progress')}
                                  className="p-3.5 bg-white border border-[#E2E8F4] hover:border-[#1E56FF] rounded-2xl flex items-center justify-between group transition-all"
                                >
                                  <div className="flex items-center gap-3 overflow-hidden">
                                    <PlaySquare className="w-4 h-4 text-[#1E56FF] shrink-0" />
                                    <span className="text-xs font-medium text-[#0D1117] group-hover:text-[#1E56FF] truncate">
                                      {item.title}
                                    </span>
                                  </div>
                                  <ArrowRight className="w-3.5 h-3.5 text-[#94A3B8] group-hover:text-[#1E56FF] shrink-0 ml-2" />
                                </Link>
                              ))}
                            </div>
                          </div>
                        )}

                        {/* КРОК 3: ПРАКТИКА ТА ТРЕНАЖЕР / ГРА */}
                        {topic.materials.practice.length > 0 && (
                          <div className="space-y-2.5">
                            <div className="flex items-center gap-2 text-xs font-display font-bold text-[#0D1117]">
                              <span className="w-5 h-5 rounded-full bg-[#1E56FF] text-white flex items-center justify-center text-[11px]">3</span>
                              <span>Практика та інтерактивні тренажери</span>
                            </div>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pl-7">
                              {topic.materials.practice.map((item) => (
                                <Link
                                  key={item.id}
                                  href={`/material/${item.id}`}
                                  onClick={() => updateTopicStatus(topic.id, 'in_progress')}
                                  className="p-3.5 bg-white border border-[#E2E8F4] hover:border-[#1E56FF] rounded-2xl flex items-center justify-between group transition-all"
                                >
                                  <div className="flex items-center gap-3 overflow-hidden">
                                    <Gamepad2 className="w-4 h-4 text-[#1E56FF] shrink-0" />
                                    <span className="text-xs font-medium text-[#0D1117] group-hover:text-[#1E56FF] truncate">
                                      {item.title}
                                    </span>
                                  </div>
                                  <ArrowRight className="w-3.5 h-3.5 text-[#94A3B8] group-hover:text-[#1E56FF] shrink-0 ml-2" />
                                </Link>
                              ))}
                            </div>
                          </div>
                        )}

                        {/* КРОК 4: САМОПЕРЕВІРКА ТА ТЕСТИ */}
                        {topic.materials.assessment.length > 0 && (
                          <div className="space-y-2.5">
                            <div className="flex items-center gap-2 text-xs font-display font-bold text-[#0D1117]">
                              <span className="w-5 h-5 rounded-full bg-[#00BA7C] text-white flex items-center justify-center text-[11px]">4</span>
                              <span>Самоперевірка, тести та завдання</span>
                            </div>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pl-7">
                              {topic.materials.assessment.map((item) => (
                                <Link
                                  key={item.id}
                                  href={`/material/${item.id}`}
                                  onClick={() => updateTopicStatus(topic.id, 'in_progress')}
                                  className="p-3.5 bg-white border border-[#E2E8F4] hover:border-[#00BA7C] rounded-2xl flex items-center justify-between group transition-all"
                                >
                                  <div className="flex items-center gap-3 overflow-hidden">
                                    <HelpCircle className="w-4 h-4 text-[#00BA7C] shrink-0" />
                                    <span className="text-xs font-medium text-[#0D1117] group-hover:text-[#00BA7C] truncate">
                                      {item.title}
                                    </span>
                                  </div>
                                  <ArrowRight className="w-3.5 h-3.5 text-[#94A3B8] group-hover:text-[#00BA7C] shrink-0 ml-2" />
                                </Link>
                              ))}
                            </div>
                          </div>
                        )}

                        {/* ДОДАТКОВІ МАТЕРІАЛИ */}
                        {topic.materials.other.length > 0 && (
                          <div className="space-y-2.5">
                            <div className="flex items-center gap-2 text-xs font-display font-bold text-[#5E687E]">
                              <span>Додаткові матеріали теми</span>
                            </div>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pl-7">
                              {topic.materials.other.map((item) => (
                                <Link
                                  key={item.id}
                                  href={`/material/${item.id}`}
                                  className="p-3.5 bg-white border border-[#E2E8F4] hover:border-[#1E56FF] rounded-2xl flex items-center justify-between group transition-all"
                                >
                                  <span className="text-xs font-medium text-[#0D1117] group-hover:text-[#1E56FF] truncate">
                                    {item.title}
                                  </span>
                                  <ArrowRight className="w-3.5 h-3.5 text-[#94A3B8] group-hover:text-[#1E56FF] shrink-0 ml-2" />
                                </Link>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="bg-white border border-[#E2E8F4] rounded-3xl p-12 text-center space-y-4 max-w-md mx-auto my-8">
              <div className="w-12 h-12 rounded-2xl bg-[#EFF4FF] text-[#1E56FF] flex items-center justify-center mx-auto">
                <SearchX className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-display font-black text-lg text-[#0D1117]">
                  Тем не знайдено
                </h3>
                <p className="text-xs text-[#5E687E] mt-1">
                  За обраними параметрами тем наразі немає. Спробуйте змінити клас або скинути пошук.
                </p>
              </div>
              <button
                type="button"
                onClick={resetFilters}
                className="font-display font-bold text-xs px-5 py-2.5 rounded-xl bg-[#1E56FF] text-white hover:bg-[#0D33B3] transition-colors inline-flex items-center gap-2 cursor-pointer"
              >
                Скинути пошук
              </button>
            </div>
          )}
        </div>

      </div>

      {/* МОДАЛЬНЕ ВІКНО: ПОВНА ШПАРГАЛКА ФОРМУЛ */}
      {isFormulasModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0D1117]/60 backdrop-blur-sm animate-in fade-in">
          <div className="relative w-full max-w-3xl bg-white border border-[#E2E8F4] rounded-3xl p-6 sm:p-8 shadow-2xl space-y-6 max-h-[85vh] overflow-y-auto">
            <button
              type="button"
              onClick={() => setIsFormulasModalOpen(false)}
              className="absolute top-5 right-5 p-2 rounded-xl text-[#5E687E] hover:text-[#0D1117] hover:bg-[#F7F9FD] transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div>
              <span className="text-[10px] font-mono-math font-bold text-[#1E56FF] uppercase tracking-wider bg-[#EFF4FF] px-2.5 py-1 rounded-md">
                Довідник учня
              </span>
              <h3 className="font-display font-black text-xl sm:text-2xl text-[#0D1117] mt-2">
                Математичні формули 5–11 класів
              </h3>
              <p className="text-xs text-[#5E687E] mt-1">
                Зручна шпаргалка для повторення тем та розв'язування вправ.
              </p>
            </div>

            <div className="space-y-6">
              {FORMULAS_DATA.map((cat, idx) => (
                <div key={idx} className="space-y-2.5">
                  <h4 className="font-display font-bold text-sm text-[#0D1117] flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-[#1E56FF]" />
                    {cat.category}
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {cat.items.map((f, fIdx) => (
                      <div key={fIdx} className="p-3 rounded-2xl bg-[#F7F9FD] border border-[#E2E8F4] space-y-1">
                        <span className="text-[10px] font-mono-math uppercase tracking-wider text-[#5E687E] font-bold block">
                          {f.name}
                        </span>
                        <span className="text-xs sm:text-sm font-mono-math font-bold text-[#1E56FF] block">
                          {f.formula}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            <div className="pt-4 border-t border-[#F1F4FA] flex justify-end">
              <button
                type="button"
                onClick={() => setIsFormulasModalOpen(false)}
                className="font-display font-bold text-xs px-6 py-2.5 rounded-xl bg-[#1E56FF] text-white hover:bg-[#0D33B3] transition-all cursor-pointer"
              >
                Закрити довідник
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}