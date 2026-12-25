import { Link } from 'react-router-dom';
import { Trash2 } from 'lucide-react';
import * as repo from '../data/repo';
import DecisionCard from '../components/DecisionCard';
import { useAsync, Loading, PageHeader } from '../components/ui';

const size = (b: number) => (b < 1024 * 1024 ? `${Math.ceil(b / 1024)} كيلوبايت` : `${(b / 1048576).toFixed(1)} ميغابايت`);

export default function Saved() {
  const { data, reload } = useAsync(repo.getSaved, []);
  if (!data) return <Loading />;
  const { codes, decisions, cachedDecisions } = data;
  const total = codes.reduce((s, c) => s + c.bytes, 0) + cachedDecisions.bytes + decisions.reduce((s, d) => s + 2 * (d.subject?.length ?? 0), 0);
  return (
    <div>
      <PageHeader title="المحمّلة" subtitle={`الحجم المشغول تقريباً: ${size(total)}`} />
      <div className="max-w-4xl mx-auto px-4 py-5 space-y-3">
        {!codes.length && !decisions.length && <p className="text-center py-10 text-slate-400">لم تحفظ أي قانون أو قرار بعد</p>}
        {codes.map((c) => (
          <div key={c.id} className="flex items-center gap-3 bg-white border border-slate-200 rounded-xl p-4">
            <Link to={`/codes/${c.slug}`} className="flex-1 min-w-0">
              <p className="font-bold text-sm">{c.title_ar}</p>
              <p className="text-xs text-slate-400 mt-1">{c.pinned ? 'محفوظ' : 'مخزّن مؤقتاً'} — {size(c.bytes)}</p>
            </Link>
            <button aria-label="حذف" onClick={async () => { await repo.removeCode(c.id); reload(); }} className="p-3 text-slate-400"><Trash2 className="w-4 h-4" /></button>
          </div>
        ))}
        {decisions.map((d) => (
          <div key={d.id}>
            <DecisionCard d={d} />
            <button onClick={async () => { await repo.setDecisionPinned(d.id, false); reload(); }} className="flex items-center gap-1 text-xs text-slate-500 mt-1 px-2">
              <Trash2 className="w-3.5 h-3.5" /> إزالة من المحفوظات
            </button>
          </div>
        ))}
        {cachedDecisions.n > 0 && <p className="text-xs text-slate-400 text-center">{cachedDecisions.n} قرار مخزّن مؤقتاً للبحث دون إنترنت</p>}
      </div>
    </div>
  );
}
