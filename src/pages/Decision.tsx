import { Link, useParams } from 'react-router-dom';
import { Check, ChevronLeft, Download, ExternalLink } from 'lucide-react';
import { getDecision, setDecisionPinned } from '../data/repo';
import { Badges, formatDate } from '../components/DecisionCard';
import ShareButton from '../components/ShareButton';
import { useAsync, Loading, Unavailable, Disclaimer } from '../components/ui';
import { decodeSlug } from '../lib/slug';

export default function DecisionPage() {
  const id = decodeSlug(useParams().id);
  const { data: d, loading, error, reload } = useAsync(() => getDecision(id), [id]);
  if (error) return <Unavailable error={error} onRetry={reload} />;
  if (!d) return loading ? <Loading /> : <p className="p-10 text-center">القرار غير موجود</p>;
  return (
    <div className="max-w-3xl mx-auto px-4 py-5">
      <Link to="/jurisprudence" className="flex items-center gap-1 text-sm text-slate-500 mb-3"><ChevronLeft className="w-4 h-4 rotate-180" /> الاجتهاد القضائي</Link>
      <article className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4">
        <div className="flex justify-between items-start gap-2">
          <Badges d={d} />
          <ShareButton title={`قرار ${d.case_number}`} className="!bg-slate-100" />
        </div>
        <h1 className="font-kufi text-xl font-bold">قرار رقم {d.case_number}</h1>
        <p className="text-sm text-slate-500">ملف {d.file_number} — {formatDate(d.decision_date)}</p>
        <p className="text-arabic whitespace-pre-wrap select-text">{d.subject}</p>
        <div className="flex flex-wrap gap-2">
          <button onClick={async () => { await setDecisionPinned(d.id, !d.pinned); reload(); }}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium ${d.pinned ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-blue-600 text-white'}`}>
            {d.pinned ? <Check className="w-4 h-4" /> : <Download className="w-4 h-4" />}
            {d.pinned ? 'محفوظ دون إنترنت' : 'حفظ للقراءة دون إنترنت'}
          </button>
          {d.pdf_url && (
            <a href={d.pdf_url} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1.5 text-sm bg-slate-100 px-4 py-2.5 rounded-xl">
              ملف PDF (يتطلب الإنترنت) <ExternalLink className="w-3.5 h-3.5" />
            </a>
          )}
        </div>
      </article>
      <Disclaimer />
    </div>
  );
}
