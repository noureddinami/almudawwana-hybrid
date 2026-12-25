import { Link } from 'react-router-dom';
import { Calendar } from 'lucide-react';
import { caseTypeColor, resultColor, type Decision } from '../lib/jurisprudence-types';

export const formatDate = (d: string | null) =>
  d ? new Date(d).toLocaleDateString('ar-MA', { year: 'numeric', month: 'long', day: 'numeric' }) : null;

export function Badges({ d }: { d: Decision }) {
  const tc = caseTypeColor(d.case_type);
  const rc = resultColor(d.result);
  return (
    <div className="flex items-center gap-2 flex-wrap">
      {d.case_type && <span className={`text-xs px-2.5 py-1 rounded-full border font-medium ${tc.bg} ${tc.text} ${tc.border}`}>{d.case_type}</span>}
      {d.result && <span className={`text-xs px-2.5 py-1 rounded-full border ${rc.bg} ${rc.text} ${rc.border}`}>{d.result}</span>}
    </div>
  );
}

export default function DecisionCard({ d }: { d: Decision }) {
  return (
    <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
      <div className={`h-1 ${caseTypeColor(d.case_type).bar}`} />
      <Link to={`/jurisprudence/${d.id}`} className="block p-4">
        <div className="flex items-start justify-between gap-3 mb-3 flex-wrap">
          <Badges d={d} />
          <span className="text-xs text-slate-400 flex items-center gap-1"><Calendar className="w-3 h-3" />{formatDate(d.decision_date)}</span>
        </div>
        <div className="flex gap-3 mb-2 text-xs text-slate-500 font-mono">
          <span>{d.file_number}</span><span className="text-brand font-medium">{d.case_number}</span>
        </div>
        <p className="text-sm text-slate-700 leading-relaxed font-amiri line-clamp-3">{d.subject}</p>
        <span className="text-[11px] text-brand mt-1 inline-block">عرض القرار ←</span>
      </Link>
    </div>
  );
}
