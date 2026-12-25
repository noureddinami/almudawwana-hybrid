import { useState } from 'react';
import { Flag } from 'lucide-react';
import { siteApi, OfflineError } from '../data/remote';

const REASONS = [
  ['spelling_error', 'خطأ إملائي'], ['outdated', 'نص غير محيّن'], ['numbering_error', 'خطأ في الترقيم'],
  ['incomplete', 'نص ناقص'], ['conflict', 'تعارض'], ['other', 'سبب آخر'],
];

export default function ReportButton({ articleId }: { articleId: string; articleNumber?: string }) {
  const [open, setOpen] = useState(false);
  const [message, setMessage] = useState('');
  const send = async (reason: string) => {
    setOpen(false);
    try {
      await siteApi('/api/reports', { article_id: articleId, reason });
      setMessage('تم إرسال البلاغ، شكراً');
    } catch (e) {
      setMessage(e instanceof OfflineError ? 'يتطلب الإبلاغ اتصالاً بالإنترنت' : 'تعذّر الإرسال');
    }
  };
  return (
    <span className="flex flex-wrap items-center gap-2">
      <button onClick={() => setOpen((o) => !o)} className="flex items-center gap-1 text-xs hover:text-red-600">
        <Flag className="w-3.5 h-3.5" /> إبلاغ عن خطأ
      </button>
      {open && REASONS.map(([id, label]) => (
        <button key={id} onClick={() => send(id)} className="px-3 py-1 rounded-full border border-slate-200 bg-white text-slate-700">{label}</button>
      ))}
      {message && <span>{message}</span>}
    </span>
  );
}
