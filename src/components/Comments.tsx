import { useState, type FormEvent } from 'react';
import { MessageSquare } from 'lucide-react';
import { siteApi, OfflineError } from '../data/remote';
import { deviceId } from '../data/device';
import { useAsync } from './ui';

interface Comment { id: string; content_ar: string; author_name: string | null; created_at: string }

export default function Comments({ articleId }: { articleId: string }) {
  const { data, error } = useAsync(() => siteApi<Comment[]>(`/api/v1/comments?article_id=${articleId}`), [articleId]);
  const [name, setName] = useState('');
  const [content, setContent] = useState('');
  const [message, setMessage] = useState('');
  const [sending, setSending] = useState(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setSending(true);
    try {
      const res = await siteApi<{ message: string }>('/api/v1/comments', {
        article_id: articleId, content_ar: content, author_name: name, device_id: await deviceId(),
      });
      setMessage(res.message);
      setContent('');
    } catch (err) {
      setMessage(err instanceof OfflineError ? 'يتطلب التعليق اتصالاً بالإنترنت' : (err as Error).message);
    } finally {
      setSending(false);
    }
  };

  return (
    <section className="mt-6 bg-white border border-slate-200 rounded-2xl p-4">
      <h3 className="flex items-center gap-2 font-bold text-sm mb-3"><MessageSquare className="w-4 h-4 text-blue-600" /> التعليقات</h3>
      {error ? <p className="text-xs text-slate-400 mb-3">التعليقات غير متوفرة دون إنترنت</p> : null}
      {data?.map((c) => (
        <div key={c.id} className="border-b border-slate-100 py-2">
          <p className="text-xs font-medium text-slate-500">{c.author_name ?? 'زائر'}</p>
          <p className="text-sm whitespace-pre-wrap">{c.content_ar}</p>
        </div>
      ))}
      <form onSubmit={submit} className="space-y-2 mt-3">
        <input value={name} onChange={(e) => setName(e.target.value)} maxLength={60} placeholder="الاسم (اختياري)"
          className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl" />
        <textarea value={content} onChange={(e) => setContent(e.target.value)} minLength={10} maxLength={2000} required rows={3}
          placeholder="أضف تعليقك… (يظهر بعد المراجعة)" className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl" />
        <button disabled={sending} className="bg-blue-600 text-white px-5 py-2.5 rounded-xl text-sm font-medium disabled:opacity-50">إرسال</button>
        {message && <p className="text-xs text-slate-600">{message}</p>}
      </form>
    </section>
  );
}
