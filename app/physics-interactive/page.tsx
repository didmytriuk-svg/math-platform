'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { 
  Atom, 
  Search, 
  Filter, 
  AlertCircle, 
  Loader2, 
  ArrowRight,
  Sparkles,
  Layers
} from 'lucide-react';
import { createClient } from '@/lib/supabase/client';

interface PhysicsMaterial {
  id: string;
  title: string;
  description: string | null;
  content: string | null;
  preview_url: string | null;
  file_url: string | null;
  external_url: string | null;
  is_interactive: boolean;
  subject_id: string | null;
  grades?: { id: string; name: string } | null;
  material_types?: { id: string; name: string } | null;
}

const PHYSICS_SUBJECT_ID = 'a36b53d1-c2e1-43ce-a4bb-6aee08ee5d44';

export default function PhysicsInteractivePage() {
  const [materials, setMaterials] = useState<PhysicsMaterial[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const [selectedGrade, setSelectedGrade] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

  const supabase = createClient();

  useEffect(() => {
    async function loadPhysicsMaterials() {
      setLoading(true);
      setErrorMessage(null);

      try {
        const { data, error } = await supabase
          .from('materials')
          .select(`
            id,
            title,
            description,
            content,
            preview_url,
            file_url,
            external_url,
            is_interactive,
            subject_id,
            grades ( id, name ),
            material_types ( id, name )
          `)
          .eq('subject_id', PHYSICS_SUBJECT_ID)
          .order('created_at', { ascending: false });

        if (error) {
          console.error('Помилка Supabase:', error);
          setErrorMessage(`Помилка бази даних: ${error.message}`);
        } else {
          setMaterials((data as unknown as PhysicsMaterial[]) || []);
        }
      } catch (err: any) {
        console.error('Непередбачена помилка:', err);
        setErrorMessage(err.message || 'Сталася помилка.');
      } finally {
        setLoading(false);
      }
    }

    loadPhysicsMaterials();
  }, [supabase]);

  const filteredMaterials = materials.filter((item) => {
    const matchesGrade = selectedGrade === null || item.grades?.name?.includes(selectedGrade);
    const matchesSearch =
      searchQuery.trim() === '' ||
      item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (item.description && item.description.toLowerCase().includes(searchQuery.toLowerCase()));

    return matchesGrade && matchesSearch;
  });

  const availableGrades = ['7', '8', '9', '10', '11'];

  return (
    <div className="min-h-screen bg-[#F8FAFC] pb-20">
      {/* Шапка розділу */}
      <div className="bg-white border-b border-[#E2E8F4]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6">
            <div className="max-w-2xl">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#EFF4FF] border border-[#D5E2FF] text-[#1E56FF] text-xs font-semibold uppercase tracking-wider mb-3">
                <Atom className="w-4 h-4" />
                <span>Віртуальні моделі та симулятори</span>
              </div>
              <h1 className="text-3xl sm:text-4xl font-display font-black text-[#0D1117] tracking-tight">
                Інтерактивна фізика
              </h1>
              <p className="mt-2 text-sm sm:text-base text-[#5E687E] leading-relaxed">
                Навчальні симуляції, віртуальні лабораторії та інтерактивні моделі для 7–11 класів.
              </p>
            </div>

            <div className="w-full md:w-80">
              <div className="relative">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#5E687E]" />
                <input
                  type="text"
                  placeholder="Шукати дослід або тему..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 bg-[#F8FAFC] border border-[#E2E8F4] rounded-2xl text-sm text-[#0D1117] placeholder:text-[#94A3B8] focus:outline-hidden focus:border-[#1E56FF] focus:bg-white transition-all"
                />
              </div>
            </div>
          </div>

          {/* Фільтри класів */}
          <div className="mt-8 flex flex-wrap items-center gap-2 pt-6 border-t border-[#F1F5F9]">
            <span className="text-xs font-bold text-[#5E687E] mr-2 flex items-center gap-1.5">
              <Filter className="w-3.5 h-3.5" /> Клас:
            </span>
            <button
              type="button"
              onClick={() => setSelectedGrade(null)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-display font-bold transition-all cursor-pointer ${
                selectedGrade === null
                  ? 'bg-[#0D1117] text-white shadow-xs'
                  : 'bg-[#F1F5F9] text-[#5E687E] hover:bg-[#E2E8F4]'
              }`}
            >
              Всі класи
            </button>
            {availableGrades.map((grade) => (
              <button
                key={grade}
                type="button"
                onClick={() => setSelectedGrade(grade)}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-display font-bold transition-all cursor-pointer ${
                  selectedGrade === grade
                    ? 'bg-[#1E56FF] text-white shadow-xs'
                    : 'bg-[#F1F5F9] text-[#5E687E] hover:bg-[#E2E8F4]'
                }`}
              >
                {grade} клас
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Сітка матеріалів */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-8">
        {errorMessage && (
          <div className="mb-6 p-4 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-sm flex items-center gap-3">
            <AlertCircle className="w-5 h-5 shrink-0" />
            <span>{errorMessage}</span>
          </div>
        )}

        {loading ? (
          <div className="flex items-center justify-center py-20 text-[#5E687E]">
            <Loader2 className="w-6 h-6 animate-spin text-[#1E56FF] mr-2" />
            <span>Завантаження матеріалів...</span>
          </div>
        ) : filteredMaterials.length === 0 ? (
          <div className="text-center py-20 bg-white rounded-3xl border border-[#E2E8F4] px-4">
            <div className="w-16 h-16 rounded-2xl bg-[#EFF4FF] flex items-center justify-center mx-auto mb-4 text-[#1E56FF]">
              <Atom className="w-8 h-8" />
            </div>
            <h3 className="text-lg font-display font-bold text-[#0D1117]">
              Матеріалів не знайдено
            </h3>
            <p className="mt-1 text-sm text-[#5E687E] max-w-sm mx-auto">
              Спробуйте змінити параметри пошуку або обраний клас.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredMaterials.map((item) => (
              <Link
                key={item.id}
                href={`/material/${item.id}`}
                className="group bg-white rounded-3xl border border-[#E2E8F4] overflow-hidden hover:border-[#1E56FF] hover:shadow-xl hover:shadow-[#1E56FF]/6 transition-all duration-300 flex flex-col cursor-pointer block"
              >
                {/* Світла обкладинка картки */}
                <div className="relative aspect-[16/10] w-full bg-[#F6F8FC] border-b border-[#E2E8F4] overflow-hidden p-5 flex flex-col justify-between group-hover:bg-[#F0F4FA] transition-colors">
                  {item.preview_url ? (
                    <img
                      src={item.preview_url}
                      alt={item.title}
                      className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  ) : (
                    <>
                      {/* Верхній ряд бейджів */}
                      <div className="flex items-center justify-between w-full">
                        {item.grades && (
                          <span className="px-3 py-1 rounded-xl bg-white text-xs font-mono-math font-bold text-[#0D1117] shadow-2xs border border-[#E2E8F4]">
                            {item.grades.name}
                          </span>
                        )}
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#EFF4FF] border border-[#D5E2FF] text-[10px] font-mono-math font-bold uppercase tracking-wider text-[#1E56FF]">
                          <Layers className="w-3 h-3" />
                          <span>Інтерактив</span>
                        </span>
                      </div>

                      {/* Центральна мінімалістична іконка */}
                      <div className="flex items-center justify-center my-auto">
                        <div className="w-14 h-14 rounded-2xl bg-white border border-[#E2E8F4] flex items-center justify-center text-[#1E56FF] shadow-2xs group-hover:scale-110 group-hover:border-[#1E56FF] group-hover:shadow-md transition-all duration-300">
                          <Atom className="w-7 h-7 stroke-[1.75]" />
                        </div>
                      </div>

                      {/* Нижній непомітний рядок */}
                      <div className="flex items-center justify-between text-[11px] font-mono-math text-[#5E687E]">
                        <span>Фізична модель</span>
                        <span className="text-[#1E56FF] font-semibold group-hover:translate-x-0.5 transition-transform inline-flex items-center gap-1">
                          Переглянути <ArrowRight className="w-3 h-3" />
                        </span>
                      </div>
                    </>
                  )}
                </div>

                {/* Текстова частина */}
                <div className="p-5 flex-1 flex flex-col justify-between">
                  <div>
                    <div className="text-[11px] font-mono-math font-bold text-[#1E56FF] uppercase tracking-wider mb-2 flex items-center gap-1.5">
                      <Sparkles className="w-3 h-3" />
                      <span>{item.material_types?.name || 'Інтерактивна розробка'}</span>
                    </div>

                    <h3 className="text-base font-display font-bold text-[#0D1117] group-hover:text-[#1E56FF] transition-colors line-clamp-2">
                      {item.title}
                    </h3>

                    {item.description && (
                      <p className="mt-2 text-xs text-[#5E687E] line-clamp-2 leading-relaxed">
                        {item.description}
                      </p>
                    )}
                  </div>

                  <div className="mt-4 pt-3 border-t border-[#F1F4FA] flex items-center justify-between">
                    <span className="text-xs font-display font-bold text-[#1E56FF] inline-flex items-center gap-1 group-hover:translate-x-0.5 transition-transform">
                      Відкрити матеріал <ArrowRight className="w-3.5 h-3.5" />
                    </span>
                    <span className="text-[11px] font-mono-math text-[#94A3B8]">
                      7–11 класи
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}