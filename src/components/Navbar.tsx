import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Search, Menu, X, FilePlus2, Mail, BookOpen, Gavel } from 'lucide-react';
import { SITE_URL } from '../config';

/** Les liens « external » ouvrent le site dans le navigateur (formulaires hors application). */
const NAV_LINKS = [
  { href: '/',                          label: 'الرئيسية',            external: false },
  { href: '/about',                     label: 'حول المدوّنة',          external: false },
  { href: '/codes',                     label: 'النصوص القانونية',    external: false },
  { href: '/jurisprudence',             label: 'الاجتهاد القضائي',    external: false },
  { href: `${SITE_URL}/request-code`,   label: 'طلب إضافة نص قانوني', external: true  },
  { href: `${SITE_URL}/contact`,        label: 'تواصل معنا',          external: true  },
];

// ── Styles des liens mis en valeur ────────────────────────────────────────────
function linkClass(href: string, active: boolean): string {
  if (href === '/codes') {
    return active
      ? 'bg-blue-600 text-white shadow-sm shadow-blue-200'
      : 'bg-blue-50 text-blue-700 hover:bg-blue-600 hover:text-white hover:shadow-sm hover:shadow-blue-200'
  }
  if (href === '/jurisprudence') {
    return active
      ? 'bg-purple-600 text-white shadow-sm shadow-purple-200'
      : 'bg-purple-50 text-purple-700 hover:bg-purple-600 hover:text-white hover:shadow-sm hover:shadow-purple-200'
  }
  if (href.endsWith('/request-code')) {
    return active
      ? 'bg-emerald-50 text-emerald-700'
      : 'text-emerald-600 hover:text-emerald-700 hover:bg-emerald-50'
  }
  return active
    ? 'bg-slate-100 text-slate-900'
    : 'text-slate-600 hover:text-blue-600 hover:bg-slate-50'
}

function mobileLinkClass(href: string, active: boolean): string {
  if (href === '/codes') {
    return active
      ? 'bg-blue-600 text-white font-bold'
      : 'bg-blue-50 text-blue-700 font-bold hover:bg-blue-100'
  }
  if (href === '/jurisprudence') {
    return active
      ? 'bg-purple-600 text-white font-bold'
      : 'bg-purple-50 text-purple-700 font-bold hover:bg-purple-100'
  }
  if (href.endsWith('/request-code')) {
    return active
      ? 'bg-emerald-50 text-emerald-700 font-medium'
      : 'text-emerald-600 hover:text-emerald-700 hover:bg-emerald-50'
  }
  return active
    ? 'bg-slate-100 text-slate-900 font-medium'
    : 'text-slate-700 hover:text-blue-600 hover:bg-slate-50'
}

export default function Navbar() {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [searchQ, setSearchQ] = useState('');
  const [menuOpen, setMenuOpen] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => { setMenuOpen(false); }, [pathname]);

  const handleSearch = (e: FormEvent) => {
    e.preventDefault();
    if (!searchQ.trim()) return;
    navigate(`/codes?q=${encodeURIComponent(searchQ.trim())}`);
    setSearchQ('');
    setMenuOpen(false);
  };

  const isActive = (href: string) =>
    href === '/' ? pathname === '/' : pathname.startsWith(href);

  const renderLink = (link: (typeof NAV_LINKS)[number], mobile: boolean) => {
    const active = isActive(link.href);
    const isCodes = link.href === '/codes';
    const isJuris = link.href === '/jurisprudence';
    const icon = mobile ? 'w-5 h-5 shrink-0' : 'w-3.5 h-3.5 shrink-0';
    const className = mobile
      ? `flex items-center gap-3 px-3 py-3 text-sm rounded-xl transition-colors ${mobileLinkClass(link.href, active)}`
      : `flex items-center gap-1.5 px-3 py-2 rounded-lg transition-all duration-150 whitespace-nowrap text-sm ${isCodes || isJuris ? 'font-bold' : 'font-medium'} ${linkClass(link.href, active)}`;
    const content = (
      <>
        {isCodes && <BookOpen className={icon} />}
        {isJuris && <Gavel className={icon} />}
        {link.href.endsWith('/request-code') && <FilePlus2 className="w-3.5 h-3.5 shrink-0" />}
        {mobile && link.href.endsWith('/contact') && <Mail className="w-4 h-4 shrink-0" />}
        {link.label}
      </>
    );
    return link.external ? (
      <a key={link.href} href={link.href} target="_blank" rel="noopener noreferrer" className={className}>{content}</a>
    ) : (
      <Link key={link.href} to={link.href} className={className}>{content}</Link>
    );
  };

  return (
    <header dir="rtl" className="sticky top-0 z-50 hidden sm:block">
      {/* Bandeau disclaimer */}
      <div className="bg-blue-900 text-blue-100 text-center py-1.5 text-xs hidden md:block">
        📋 النصوص الرسمية متاحة على{' '}
        <a href="https://www.sgg.gov.ma" target="_blank" rel="noopener noreferrer"
           className="underline hover:text-white">sgg.gov.ma</a>
        {' '}— المدوّنة للمعلومات العامة فقط
      </div>

      <nav className="bg-white/95 backdrop-blur-lg border-b border-slate-200 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center h-14 sm:h-16 gap-3">

            {/* Logo */}
            <Link to="/" className="flex items-center gap-2 shrink-0">
              <svg className="w-8 h-8" viewBox="0 0 200 200" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M28 68 L28 132 L70 162 L70 38 Z" fill="#2152cc"/>
                <path d="M172 68 L172 132 L130 162 L130 38 Z" fill="#2152cc"/>
                <path d="M70 36 L100 20 L130 36 L130 164 L100 180 L70 164 Z" fill="#4a7fd4"/>
                <rect x="98" y="72" width="4" height="80" rx="2" fill="white"/>
                <path d="M96.5 72 Q100 63 103.5 72" fill="white"/>
                <path d="M50 94 Q100 87 150 94" stroke="white" strokeWidth="3.5" strokeLinecap="round" fill="none"/>
                <circle cx="54" cy="94" r="3.5" fill="white"/>
                <circle cx="146" cy="94" r="3.5" fill="white"/>
                <line x1="54" y1="97" x2="48" y2="116" stroke="white" strokeWidth="2.2" strokeLinecap="round"/>
                <line x1="66" y1="97" x2="72" y2="116" stroke="white" strokeWidth="2.2" strokeLinecap="round"/>
                <path d="M46 116 Q59 112 74 116" stroke="white" strokeWidth="2.5" strokeLinecap="round" fill="none"/>
                <line x1="146" y1="97" x2="140" y2="116" stroke="white" strokeWidth="2.2" strokeLinecap="round"/>
                <line x1="134" y1="97" x2="128" y2="116" stroke="white" strokeWidth="2.2" strokeLinecap="round"/>
                <path d="M126 116 Q139 112 154 116" stroke="white" strokeWidth="2.5" strokeLinecap="round" fill="none"/>
                <ellipse cx="100" cy="152" rx="13" ry="4.5" fill="white" opacity="0.9"/>
              </svg>
              <span className="font-kufi text-lg sm:text-xl font-bold text-slate-900 tracking-wide">
                المدوّنة
              </span>
            </Link>

            <div className="hidden lg:block w-px h-6 bg-slate-200 mx-1" />

            {/* Nav links (desktop) */}
            <div className="hidden lg:flex items-center gap-1 flex-1">
              {NAV_LINKS.map((link) => renderLink(link, false))}
            </div>

            {/* Search (desktop) */}
            <form ref={formRef} onSubmit={handleSearch} className="hidden sm:flex max-w-xs w-full mr-auto">
              <div className="relative w-full">
                <input
                  type="text" value={searchQ}
                  onChange={e => setSearchQ(e.target.value)}
                  placeholder="ابحث في القوانين..."
                  className="w-full pr-4 pl-10 py-2 text-sm border border-slate-300 rounded-full
                             bg-slate-50 focus:outline-none focus:ring-2 focus:ring-blue-500
                             focus:border-transparent placeholder:text-slate-400"
                />
                <button type="submit"
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-blue-600">
                  <Search className="w-4 h-4" />
                </button>
              </div>
            </form>

            {/* Hamburger */}
            <button
              className="lg:hidden text-slate-600 p-1.5 rounded-lg hover:bg-slate-100 transition-colors"
              onClick={() => setMenuOpen((o) => !o)}
              aria-label="القائمة"
            >
              {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>

          {/* Tablet collapse menu */}
          <div className={`lg:hidden overflow-hidden transition-all duration-200 ease-in-out ${menuOpen ? 'max-h-[700px] opacity-100' : 'max-h-0 opacity-0'}`}>
            <div className="py-3 border-t border-slate-100 pb-4 space-y-1.5">
              {NAV_LINKS.map((link) => renderLink(link, true))}
            </div>
          </div>
        </div>
      </nav>
    </header>
  );
}
