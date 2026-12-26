import { useState, type FormEvent } from 'react';
import { siteApi, OfflineError } from '../data/remote';

export interface Field { name: string; label: string; type?: 'email' | 'url' | 'area'; required?: boolean; placeholder?: string }

/** Formulaire envoyé à l'API du site, sans quitter l'application. */
export default function SiteForm({ path, fields, done }: { path: string; fields: Field[]; done: string }) {
  const [values, setValues] = useState<Record<string, string>>({});
  const [openedAt] = useState(() => Date.now()); // anti-robot côté serveur
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent'>('idle');
  const [error, setError] = useState('');

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setStatus('sending');
    try {
      // Le serveur ignore en silence un envoi fait moins de 3 s après l'ouverture
      await new Promise((r) => setTimeout(r, Math.max(0, openedAt + 3100 - Date.now())));
      await siteApi(path, { ...values, _hp: '', _ts: openedAt });
      setStatus('sent');
      setValues({});
    } catch (err) {
      setError(err instanceof OfflineError ? 'يتطلب الإرسال اتصالاً بالإنترنت' : (err as Error).message);
      setStatus('idle');
    }
  };

  if (status === 'sent') {
    return (
      <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-6 text-center">
        <p className="text-emerald-800 font-medium mb-3">{done}</p>
        <button onClick={() => setStatus('idle')} className="text-sm text-blue-600 underline">إرسال آخر</button>
      </div>
    );
  }
  return (
    <form onSubmit={submit} className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4">
      {fields.map((f) => {
        const props = {
          required: f.required,
          placeholder: f.placeholder,
          value: values[f.name] ?? '',
          onChange: (e: { target: { value: string } }) => setValues((v) => ({ ...v, [f.name]: e.target.value })),
          className: 'mt-1.5 w-full px-4 py-2.5 text-sm border border-slate-200 rounded-xl bg-slate-50',
        };
        return (
          <label key={f.name} className="block text-sm font-medium text-slate-700">
            {f.label} {f.required && <span className="text-red-500">*</span>}
            {f.type === 'area'
              ? <textarea rows={4} maxLength={3000} {...props} />
              : <input type={f.type ?? 'text'} maxLength={300} dir={f.type ? 'ltr' : 'rtl'} {...props} />}
          </label>
        );
      })}
      {error && <p className="text-sm text-red-600">{error}</p>}
      <button disabled={status === 'sending'} className="w-full bg-blue-600 text-white py-3 rounded-xl text-sm font-medium disabled:opacity-60">
        {status === 'sending' ? 'جاري الإرسال…' : 'إرسال'}
      </button>
    </form>
  );
}
