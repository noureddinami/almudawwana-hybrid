import { Share } from '@capacitor/share';
import { Share2 } from 'lucide-react';
import { useLocation } from 'react-router-dom';
import { SITE_URL } from '../config';

/** Partage le lien public de la page courante. */
export default function ShareButton({ title, text, className = '' }: { title?: string; text?: string; className?: string; variant?: 'icon' | 'button' }) {
  const { pathname } = useLocation();
  const share = async () => {
    const url = SITE_URL + (pathname === '/' ? '' : pathname);
    try {
      await Share.share({ title, text: text ?? title, url });
    } catch {
      await navigator.clipboard?.writeText(url).catch(() => {});
    }
  };
  return (
    <button onClick={share} aria-label="مشاركة" title="مشاركة"
      className={`p-2 rounded-lg bg-white/15 text-current hover:bg-white/25 ${className}`}>
      <Share2 className="w-4 h-4" />
    </button>
  );
}
