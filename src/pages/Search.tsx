import { useState, type FormEvent } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Search as SearchIcon, BookOpen, Hash, ChevronLeft } from 'lucide-react';
import * as repo from '../data/repo';
import { siteApi, OfflineError } from '../data/remote';
import { matches } from '../lib/search-text';
import { useAsync, Loading, Unavailable } from '../components/ui';

interface Hit { id: string; number: string; content_ar: string | null; code: { slug: string; title_ar: string } }
interface Result { hits: Hit[]; last: number; total: number; offline: boolean }

const EXAMPLES = ['القتل العمد', 'الحضانة', 'العقد الباطل', 'التطليق'];

/** Extrait centré sur le premier mot trouvé, comme sur le site. */
function around(text: string, query: string, max = 280) {
  const found = query.split(/[,،\-\s]+/).filter((w) => w.length >= 2).map((w) => text.indexOf(w)).filter((i) => i >= 0);
  const start = text.length <= max || !found.length ? 0 : Math.max(0, Math.min(...found) - 80);
  return (start ? '…' : '') + text.slice(start, start + max) + (start + max < text.length ? '…' : '');
}

async function searchArticles(q: string, codeId: string, page: number, byNumber: boolean): Promise<Result> {
  try {
    const res = await siteApi<{ results: { data: Hit[]; last_page: number; total: number } }>(
      `/api/search?q=${encodeURIComponent(q)}&page=${page}${codeId ? `&code=${encodeURIComponent(codeId)}` : ''}`);
    return { hits: res.results.data, last: res.results.last_page, total: res.results.total, offline: false };
  } catch (e) {
    if (!(e instanceof OfflineError)) throw e;
    const hits = await repo.searchCachedArticles(q, codeId, byNumber);
    return { hits, last: 1, total: hits.length, offline: true };
  }
}

export default function Search() {
  const [params, setParams] = useSearchParams();
  const q = params.get('q') ?? '';
  const codeId = params.get('code') ?? '';
  const page = Math.max(1, Number(params.get('page')) || 1);
  const tab = params.get('tab') === 'article' ? 'article' : 'text';
  const [input, setInput] = useState(q);

  const codes = useAsync(() => repo.getCodes(), []);
  const articles = useAsync(() => (q ? searchArticles(q, codeId, page, tab === 'article') : Promise.resolve(null)), [q, codeId, page, tab]);

  const update = (next: { tab?: string; q?: string; code?: string; page?: number }) => {
    const all = { tab, q, code: codeId, page: 1, ...next };
    setParams({ ...(all.tab === 'article' && { tab: all.tab }), ...(all.q && { q: all.q }), ...(all.code && { code: all.code }), ...(all.page > 1 && { page: String(all.page) }) }, { replace: true });
  };
  const submit = (e: FormEvent) => {
    e.preventDefault();
    (document.activeElement as HTMLElement | null)?.blur();
    update({ q: input.trim() });
  };

  const titles = q && !codeId && tab === 'text' ? (codes.data ?? []).filter((c) => matches(`${c.title_ar} ${c.title_fr ?? ''} ${c.official_number ?? ''} ${c.keywords.join(' ')}`, q)) : [];
  const result = articles.data;

  const tabs = [
    { id: 'text', label: 'بحث بالكلمات المفتاحية', icon: <SearchIcon className="w-4 h-4" /> },
    { id: 'article', label: 'بحث برقم المادة', icon: <Hash className="w-4 h-4" /> },
  ];

  return (
    <div>
      <div className="max-w-4xl mx-auto px-4 py-8">
        <h1 className="font-kufi text-2xl font-bold text-slate-900 mb-6">البحث في القوانين</h1>
        <div className="flex gap-1 bg-white border border-slate-200 rounded-xl p-1 mb-4">
          {tabs.map((t) => (
            <button key={t.id} onClick={() => update({ tab: t.id })}
              className={`flex-1 flex items-center justify-center gap-2 text-xs font-medium py-2.5 px-2 rounded-lg ${tab === t.id ? 'bg-blue-600 text-white shadow-sm' : 'text-slate-500'}`}>
              {t.icon}<span>{t.label}</span>
            </button>
          ))}
        </div>
        <form onSubmit={submit} className="space-y-3 mb-6">
          <div className="flex gap-3">
            <input value={input} onChange={(e) => setInput(e.target.value)} type="search" enterKeyHint="search"
              inputMode={tab === 'article' ? 'numeric' : 'search'}
              placeholder={tab === 'article' ? 'رقم الفصل / المادة — مثال: 1 أو 25' : 'ابحث بكلمة أو عدة كلمات مفتاحية...'}
              className="flex-1 min-w-0 px-4 py-3.5 text-sm border border-slate-300 rounded-xl bg-white shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
            <button className="px-5 bg-blue-600 text-white rounded-xl text-sm font-semibold shrink-0">بحث</button>
          </div>
          <select value={codeId} onChange={(e) => update({ code: e.target.value })} className="w-full px-4 py-3 text-sm border border-slate-300 rounded-xl bg-white">
            <option value="">— جميع القوانين —</option>
            {(codes.data ?? []).filter((c) => c.total_articles).map((c) => <option key={c.id} value={c.id}>{c.title_ar} ({c.total_articles} مادة)</option>)}
          </select>
          <p className="text-xs text-slate-400">
            {tab === 'article' ? 'يعرض المادة المطلوبة + المواد المشابهة (مثال: 1 → 1, 1-1, 1.1, 1-2…)' : 'يعرض المواد التي تحتوي على 50% على الأقل من الكلمات المُدخلة. يمكنك إدخال عدة كلمات مفتاحية.'}
          </p>
          {!q && tab === 'text' && (
            <div className="bg-blue-50 border border-blue-100 rounded-xl p-4">
              <p className="font-medium mb-2 text-xs text-blue-600">أمثلة :</p>
              <div className="flex flex-wrap gap-2">
                {EXAMPLES.map((ex) => (
                  <button type="button" key={ex} onClick={() => { setInput(ex); update({ q: ex }); }}
                    className="bg-white rounded-lg px-3 py-1.5 border border-blue-100 text-xs text-blue-800">{ex}</button>
                ))}
              </div>
            </div>
          )}
        </form>

        {titles.length > 0 && (
          <div className="mb-6 space-y-2">
            <h2 className="font-bold text-sm">قوانين ({titles.length})</h2>
            {titles.map((c) => (
              <Link key={c.id} to={`/codes/${c.slug}`} className="flex items-center gap-2 bg-white border border-slate-200 rounded-xl px-4 py-3 text-sm">
                <BookOpen className="w-4 h-4 text-blue-600 shrink-0" /> {c.title_ar}
              </Link>
            ))}
          </div>
        )}

        {articles.loading ? <Loading /> : articles.error ? <Unavailable error={articles.error} onRetry={articles.reload} /> : result && (
          <div className="space-y-3">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <p className="text-sm text-slate-600">
                {result.total ? <><b>{result.total}</b> نتيجة {tab === 'article' ? 'للمادة رقم' : 'لـ'} </> : 'لا توجد نتائج لـ '}<b>"{q}"</b>
              </p>
              <span className="text-xs bg-slate-100 text-slate-500 px-3 py-1 rounded-full border border-slate-200">{tab === 'article' ? 'بحث برقم' : 'بحث نصي (50%)'}</span>
            </div>
            {result.offline && <p className="text-xs text-amber-700">دون إنترنت: البحث في النصوص المحمّلة على هاتفك فقط</p>}
            {result.hits.map((a) => (
              <Link key={a.id} to={`/codes/${a.code.slug}/المادة-${a.number}`} className="flex items-start gap-3 bg-white rounded-xl border border-slate-200 px-4 py-4">
                <span className="shrink-0 text-xs font-bold text-blue-700 bg-blue-50 px-2.5 py-1 rounded-lg mt-0.5 whitespace-nowrap">م. {a.number}</span>
                <div className="flex-1 min-w-0">
                  <p className="text-xs text-slate-400 mb-1 truncate">{a.code.title_ar}</p>
                  <p className="text-slate-700 text-sm leading-relaxed text-arabic line-clamp-3">{around(a.content_ar ?? '', q)}</p>
                </div>
                <ChevronLeft className="w-4 h-4 text-slate-300 shrink-0 mt-1" />
              </Link>
            ))}
            {result.last > 1 && (
              <div className="flex items-center justify-center gap-4 pt-2 text-sm">
                <button disabled={page <= 1} onClick={() => update({ page: page - 1 })} className="px-4 py-2 bg-white border border-slate-200 rounded-lg disabled:opacity-30">السابق</button>
                <span>{page} / {result.last}</span>
                <button disabled={page >= result.last} onClick={() => update({ page: page + 1 })} className="px-4 py-2 bg-white border border-slate-200 rounded-lg disabled:opacity-30">التالي</button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
