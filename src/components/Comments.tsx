import { useState, type FormEvent } from 'react';
import { MessageSquare, Send, User, Clock, Loader2 } from 'lucide-react';
import { siteApi, OfflineError } from '../data/remote';
import { deviceId } from '../data/device';
import { useAsync } from './ui';

interface Comment { id: string; content_ar: string; author_name: string | null; created_at: string }

function timeAgo(date: string): string {
  const m = Math.floor((Date.now() - new Date(date).getTime()) / 60000);
  if (m < 1) return 'الآن';
  if (m < 60) return `منذ ${m} دقيقة`;
  const h = Math.floor(m / 60);
  if (h < 24) return `منذ ${h} ساعة`;
  const d = Math.floor(h / 24);
  return d < 30 ? `منذ ${d} يوم` : `منذ ${Math.floor(d / 30)} شهر`;
}

/** Présentation du site ; sans compte, chaque commentaire est modéré avant publication. */
export default function Comments({ articleId }: { articleId: string }) {
  const { data, error, loading } = useAsync(() => siteApi<Comment[]>(`/api/v1/comments?article_id=${articleId}`), [articleId]);
  const [name, setName] = useState('');
  const [text, setText] = useState('');
  const [failure, setFailure] = useState('');
  const [sent, setSent] = useState(false);
  const [sending, setSending] = useState(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setSending(true);
    setFailure('');
    try {
      await siteApi('/api/v1/comments', { article_id: articleId, content_ar: text.trim(), author_name: name, device_id: await deviceId() });
      setSent(true);
      setText('');
    } catch (err) {
      setFailure(err instanceof OfflineError ? 'يتطلب التعليق اتصالاً بالإنترنت' : (err as Error).message);
    } finally {
      setSending(false);
    }
  };

  return (
    <section className="mt-8 space-y-5">
      <div className="flex items-center gap-2 border-b border-slate-200 pb-3">
        <MessageSquare className="w-5 h-5 text-slate-500" />
        <h2 className="text-base font-bold text-slate-800">التعليقات{data?.length ? <span className="mr-2 text-sm font-normal text-slate-400">({data.length})</span> : null}</h2>
      </div>

      {sent ? (
        <div className="bg-green-50 border border-green-200 rounded-xl p-4 text-sm text-green-800 text-center">✅ تم إرسال تعليقك — سيظهر بعد مراجعته من قِبَل الإدارة.</div>
      ) : (
        <form onSubmit={submit} className="space-y-3">
          <input value={name} onChange={(e) => setName(e.target.value)} maxLength={60} placeholder="الاسم (اختياري)"
            className="w-full px-4 py-2.5 text-sm border border-slate-300 rounded-xl bg-white" />
          <textarea value={text} onChange={(e) => setText(e.target.value)} rows={3} maxLength={2000} placeholder="شاركنا ملاحظتك أو تعليقك على هذه المادة..."
            className="w-full px-4 py-3 text-sm border border-slate-300 rounded-xl resize-none bg-white focus:outline-none focus:ring-2 focus:ring-blue-500" />
          <div className="flex items-center justify-between">
            <span className="text-xs text-slate-400">{text.length}/2000</span>
            <button disabled={sending || text.trim().length < 10} className="flex items-center gap-2 px-5 py-2.5 bg-blue-600 text-white text-sm font-medium rounded-lg disabled:opacity-50">
              {sending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />} إرسال التعليق
            </button>
          </div>
          {failure && <p className="text-sm text-red-600">{failure}</p>}
        </form>
      )}

      {loading ? <div className="flex justify-center py-6"><Loader2 className="w-5 h-5 animate-spin text-slate-400" /></div>
        : error ? <p className="text-sm text-slate-400 text-center py-4">التعليقات غير متوفرة دون إنترنت</p>
        : !data?.length ? <p className="text-sm text-slate-400 text-center py-6">لا توجد تعليقات بعد — كن أول من يعلّق!</p>
        : data.map((c) => (
          <div key={c.id} className="bg-white border border-slate-200 rounded-xl px-4 py-4">
            <div className="flex items-center gap-2 mb-2">
              <div className="w-7 h-7 bg-blue-100 rounded-full flex items-center justify-center shrink-0"><User className="w-3.5 h-3.5 text-blue-600" /></div>
              <span className="text-sm font-medium text-slate-700">{c.author_name ?? 'زائر'}</span>
              <span className="text-xs text-slate-400 flex items-center gap-1 mr-auto"><Clock className="w-3 h-3" />{timeAgo(c.created_at)}</span>
            </div>
            <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-wrap">{c.content_ar}</p>
          </div>
        ))}
    </section>
  );
}
