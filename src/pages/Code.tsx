import { useEffect, useState, type FormEvent } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { ChevronLeft, ChevronRight, Download, Check, ExternalLink, Loader2 } from 'lucide-react';
import * as repo from '../data/repo';
import { useAsync, Loading, PageHeader, Unavailable } from '../components/ui';
import ShareButton from '../components/ShareButton';
import { decodeSlug } from '../lib/slug';

export default function CodePage() {
  const slug = decodeSlug(useParams().slug);
  const [params, setParams] = useSearchParams();
  const page = Math.max(1, Number(params.get('page')) || 1);
  const navigate = useNavigate();
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [number, setNumber] = useState('');

  const { data, loading, reload } = useAsync(async () => {
    const code = await repo.getCode(slug);
    if (!code) return null;
    let state = await repo.getCacheState(code.id);
    let loadError: unknown;
    if (!state.complete) {
      try {
        await repo.downloadCode(code.id);
        state = await repo.getCacheState(code.id);
      } catch (e) {
        loadError = e;
      }
    } else await repo.markUsed(code.id);
    return { code, state, loadError, articles: await repo.getArticles(code.id, page) };
  }, [slug, page]);

  useEffect(() => { setMessage(''); }, [slug]);

  if (!data) return loading ? <Loading /> : <p className="p-10 text-center">القانون غير موجود</p>;
  const { code, state, articles, loadError } = data;
  const last = Math.max(1, Math.ceil(code.total_articles / 50));

  const togglePin = async () => {
    setBusy(true);
    setMessage('');
    try {
      await repo.setCodePinned(code.id, !state.pinned);
      reload();
    } catch {
      setMessage('تعذّر الحفظ: تحقّق من اتصالك بالإنترنت');
    } finally {
      setBusy(false);
    }
  };

  const goTo = async (e: FormEvent) => {
    e.preventDefault();
    const found = await repo.findArticleByNumber(code.id, number.trim());
    if (found) navigate(`/codes/${code.slug}/المادة-${found.number}`);
    else setMessage('لا توجد مادة بهذا الرقم');
  };

  return (
    <div>
      <PageHeader title={code.title_ar} subtitle={`${code.total_articles} مادة${code.promulgation_date ? ` — سنة ${new Date(code.promulgation_date).getFullYear()}` : ''}`}>
        <ShareButton title={code.title_ar} />
      </PageHeader>
      <div className="max-w-5xl mx-auto px-4 py-5">
        <div className="flex flex-wrap gap-2 mb-4">
          <button onClick={togglePin} disabled={busy}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium ${state.pinned ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-blue-600 text-white'}`}>
            {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : state.pinned ? <Check className="w-4 h-4" /> : <Download className="w-4 h-4" />}
            {state.pinned ? 'محفوظ دون إنترنت' : 'حفظ للقراءة دون إنترنت'}
          </button>
          <Link to={`/search?code=${code.id}`} className="flex items-center gap-1.5 text-sm bg-slate-100 px-3 py-2.5 rounded-xl">
            بحث في هذا القانون
          </Link>
          {code.source_url && (
            <a href={code.source_url} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1.5 text-sm bg-slate-100 px-3 py-2.5 rounded-xl">
              النص الرسمي <ExternalLink className="w-3.5 h-3.5" />
            </a>
          )}
        </div>
        <form onSubmit={goTo} className="flex gap-2 mb-4">
          <input value={number} onChange={(e) => setNumber(e.target.value)} inputMode="numeric" placeholder="انتقل إلى المادة رقم…"
            className="flex-1 px-4 py-2.5 text-sm border border-slate-200 rounded-xl bg-white" />
          <button className="px-5 bg-blue-600 text-white rounded-xl text-sm">انتقال</button>
        </form>
        {message && <p className="text-sm text-red-600 mb-3">{message}</p>}
        {loadError ? <Unavailable error={loadError} onRetry={reload}><p className="text-sm mt-1">أرقام المواد متاحة أدناه، ونصوصها تُحمّل عند الاتصال.</p></Unavailable> : null}

        <div className="space-y-3">
          {articles.map((a) => (
            <Link key={a.id} to={`/codes/${code.slug}/المادة-${a.number}`} className="flex items-start gap-3 bg-white rounded-xl border border-slate-200 px-4 py-3.5">
              <span className="shrink-0 text-[11px] font-bold text-blue-700 bg-blue-50 px-2 py-0.5 rounded-lg whitespace-nowrap">م. {a.number}</span>
              <p className="flex-1 min-w-0 text-slate-600 text-[13px] text-arabic line-clamp-3">{a.content_ar?.slice(0, 160)}</p>
              <ChevronLeft className="w-4 h-4 text-slate-300 shrink-0 mt-1" />
            </Link>
          ))}
        </div>

        {last > 1 && (
          <div className="flex items-center justify-center gap-4 mt-6 text-sm">
            <button disabled={page <= 1} onClick={() => setParams({ page: String(page - 1) })} className="flex items-center gap-1 px-4 py-2 bg-white border border-slate-200 rounded-lg disabled:opacity-30">
              <ChevronRight className="w-4 h-4" /> السابق
            </button>
            <span>{page} / {last}</span>
            <button disabled={page >= last} onClick={() => setParams({ page: String(page + 1) })} className="flex items-center gap-1 px-4 py-2 bg-white border border-slate-200 rounded-lg disabled:opacity-30">
              التالي <ChevronLeft className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
