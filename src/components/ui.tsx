import { useCallback, useEffect, useState, type ReactNode } from 'react';
import { WifiOff, Loader2 } from 'lucide-react';
import { OfflineError } from '../data/remote';

export function useAsync<T>(load: () => Promise<T>, deps: unknown[]) {
  const [state, setState] = useState<{ data?: T; error?: unknown; loading: boolean }>({ loading: true });
  const [turn, setTurn] = useState(0);
  useEffect(() => {
    let alive = true;
    setState((s) => ({ data: s.data, loading: true }));
    load().then(
      (data) => alive && setState({ data, loading: false }),
      (error) => { console.error(error); if (alive) setState({ error, loading: false }); },
    );
    return () => { alive = false; };
  }, [...deps, turn]);
  const reload = useCallback(() => setTurn((t) => t + 1), []);
  return { ...state, reload };
}

export const Loading = () => (
  <div className="py-16 flex justify-center text-slate-400"><Loader2 className="w-6 h-6 animate-spin" /></div>
);

export function Unavailable({ error, onRetry, children }: { error?: unknown; onRetry?: () => void; children?: ReactNode }) {
  const offline = !error || error instanceof OfflineError;
  return (
    <div className="py-12 px-4 text-center text-slate-500">
      <WifiOff className="w-10 h-10 mx-auto mb-3 opacity-40" />
      <p className="font-bold">{offline ? 'غير متوفر دون إنترنت' : 'تعذّر تحميل المحتوى'}</p>
      {children}
      {onRetry && (
        <button onClick={onRetry} className="mt-4 bg-blue-600 text-white px-5 py-2.5 rounded-xl text-sm font-medium">
          إعادة المحاولة
        </button>
      )}
    </div>
  );
}

export const PageHeader = ({ title, subtitle, className = 'from-blue-800 to-blue-900', children }:
  { title: string; subtitle?: ReactNode; className?: string; children?: ReactNode }) => (
  <div className={`bg-gradient-to-l ${className} text-white py-8 px-4`}>
    <div className="max-w-5xl mx-auto">
      <div className="flex items-start gap-3">
        <h1 className="font-kufi text-2xl font-bold flex-1 leading-snug">{title}</h1>
        {children}
      </div>
      {subtitle && <p className="text-white/80 text-sm mt-2 leading-relaxed">{subtitle}</p>}
    </div>
  </div>
);

export const Disclaimer = () => (
  <div className="mt-5 p-4 bg-amber-50 border border-amber-100 rounded-xl text-xs text-amber-800 leading-relaxed">
    ⚠️ هذا النص للمعلومات العامة فقط — <strong>لا يُعدّ مرجعاً قانونياً رسمياً</strong>. يُرجى الرجوع إلى النص الرسمي في الجريدة الرسمية للمملكة المغربية{' '}
    <a href="https://www.sgg.gov.ma" target="_blank" rel="noopener noreferrer" className="underline font-medium">(sgg.gov.ma)</a>{' '}
    أو استشارة محامٍ مؤهّل. التطبيق غير تابع لأي جهة حكومية.
  </div>
);
