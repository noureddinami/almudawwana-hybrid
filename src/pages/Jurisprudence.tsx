import { useEffect, useState } from 'react';
import { Search, X } from 'lucide-react';
import { siteApi, OfflineError } from '../data/remote';
import { cacheDecisions, searchCachedDecisions } from '../data/repo';
import type { Decision } from '../lib/jurisprudence-types';
import DecisionCard from '../components/DecisionCard';
import { useAsync, Loading, PageHeader, Unavailable } from '../components/ui';

const EMPTY = { subject: '', case_type: '', result: '', date_from: '', date_to: '' };
const field = 'w-full px-3 py-2.5 text-sm border border-slate-200 rounded-xl bg-white';

export default function Jurisprudence() {
  const [filters, setFilters] = useState(EMPTY);
  const [query, setQuery] = useState(EMPTY);
  const [page, setPage] = useState(1);

  useEffect(() => {
    const t = setTimeout(() => { setQuery(filters); setPage(1); }, 400);
    return () => clearTimeout(t);
  }, [filters]);

  const options = useAsync(() => siteApi<{ types: string[]; results: string[] }>('/api/jurisprudence/filters'), []);
  const { data, loading, error, reload } = useAsync(async () => {
    const qs = new URLSearchParams({ page: String(page) });
    for (const [k, v] of Object.entries(query)) if (v) qs.set(k, v);
    try {
      const res = await siteApi<{ data: Decision[]; total: number; last_page: number }>(`/api/jurisprudence?${qs}`);
      await cacheDecisions(res.data);
      return { ...res, offline: false };
    } catch (e) {
      if (!(e instanceof OfflineError)) throw e;
      const local = (await searchCachedDecisions(query.subject)).filter((d) =>
        (!query.case_type || d.case_type === query.case_type) && (!query.result || d.result === query.result) &&
        (!query.date_from || (d.decision_date ?? '') >= query.date_from) && (!query.date_to || (d.decision_date ?? '') <= query.date_to));
      return { data: local.slice((page - 1) * 10, page * 10), total: local.length, last_page: Math.max(1, Math.ceil(local.length / 10)), offline: true };
    }
  }, [query, page]);

  const set = (key: keyof typeof EMPTY) => (e: { target: { value: string } }) => setFilters((f) => ({ ...f, [key]: e.target.value }));
  const active = Object.values(filters).some(Boolean);

  return (
    <div>
      <PageHeader title="الاجتهاد القضائي" subtitle="قرارات محكمة النقض المغربية" className="from-purple-900 to-indigo-900" />
      <div className="max-w-4xl mx-auto px-4 py-5 space-y-3">
        <div className="relative">
          <Search className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input value={filters.subject} onChange={set('subject')} placeholder="ابحث في موضوع القرار…" className={`${field} pr-11`} />
        </div>
        <div className="grid grid-cols-2 gap-2">
          <select value={filters.case_type} onChange={set('case_type')} className={field}>
            <option value="">كل أنواع القضايا</option>
            {options.data?.types.map((t) => <option key={t}>{t}</option>)}
          </select>
          <select value={filters.result} onChange={set('result')} className={field}>
            <option value="">كل النتائج</option>
            {options.data?.results.map((t) => <option key={t}>{t}</option>)}
          </select>
          <label className="text-xs text-slate-500">من<input type="date" value={filters.date_from} onChange={set('date_from')} className={field} /></label>
          <label className="text-xs text-slate-500">إلى<input type="date" value={filters.date_to} onChange={set('date_to')} className={field} /></label>
        </div>
        {active && <button onClick={() => setFilters(EMPTY)} className="flex items-center gap-1 text-sm text-slate-500"><X className="w-4 h-4" /> مسح</button>}

        {error ? <Unavailable error={error} onRetry={reload} /> : loading ? <Loading /> : data && (
          <>
            {data.offline && (
              <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 text-sm text-amber-800 flex justify-between items-center gap-2">
                <span>دون إنترنت: البحث في القرارات المحفوظة على الجهاز فقط</span>
                <button onClick={reload} className="underline">إعادة المحاولة</button>
              </div>
            )}
            {data.data.length === 0 && (data.offline ? <Unavailable onRetry={reload} /> : <p className="text-center py-10 text-slate-400">لا توجد نتائج</p>)}
            {data.data.map((d) => <DecisionCard key={d.id} d={d} />)}
            {data.last_page > 1 && (
              <div className="flex justify-center items-center gap-4 text-sm">
                <button disabled={page <= 1} onClick={() => setPage(page - 1)} className="px-4 py-2 bg-white border rounded-lg disabled:opacity-30">السابق</button>
                <span>{page} / {data.last_page}</span>
                <button disabled={page >= data.last_page} onClick={() => setPage(page + 1)} className="px-4 py-2 bg-white border rounded-lg disabled:opacity-30">التالي</button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
