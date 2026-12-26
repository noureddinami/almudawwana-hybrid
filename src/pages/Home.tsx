import { Link } from 'react-router-dom';
import { Search, BookOpen, ChevronLeft, Gavel, Shield, CheckCircle } from 'lucide-react';
import { getCodes, getCodeTypes } from '../data/repo';
import { useAsync, Loading } from '../components/ui';
import { COLOR_PALETTE, FALLBACK_PALETTE, getTypeIcon } from '../lib/codeTypeUtils';

export default function Home() {
  const { data } = useAsync(() => Promise.all([getCodes(), getCodeTypes()]), []);
  if (!data) return <Loading />;
  const [codes, types] = data;
  const totalArticles = codes.reduce((s, c) => s + c.total_articles, 0);

  return (
    <div>
      <section className="bg-gradient-to-br from-blue-900 via-blue-800 to-blue-700 text-white pt-10 pb-12 px-4 text-center">
        <div className="w-16 h-16 mx-auto mb-4 bg-white/10 rounded-2xl flex items-center justify-center border border-white/20">
          <img src="./logo.svg" alt="المدوّنة" className="w-10 h-10" />
        </div>
        <div className="inline-block bg-white/10 border border-white/20 text-blue-100 text-[11px] px-3 py-1 rounded-full mb-3">
          موسوعتك القانونية المغربية — مجانية وشاملة
        </div>
        <h1 className="font-kufi text-4xl sm:text-6xl font-bold mb-3">المدوّنة</h1>
        <p className="text-blue-100 mb-2">الوصول السهل إلى القانون والاجتهاد القضائي المغربي</p>
        <p className="text-blue-200 text-sm max-w-2xl mx-auto leading-relaxed">
          ابحث وتصفّح أكثر من <span className="font-bold text-white text-base">{totalArticles.toLocaleString('en')}</span> مادة قانونية وآلاف القرارات القضائية — مجاناً
        </p>
        <Link to="/search" className="mt-6 max-w-xl mx-auto flex items-center gap-3 px-4 py-3.5 bg-white/10 border border-white/25 rounded-2xl text-right text-blue-100">
          <Search className="w-5 h-5 text-blue-200 shrink-0" />
          <span className="text-sm flex-1">ابحث في القوانين المغربية...</span>
          <span className="text-xs bg-white/20 px-2 py-1 rounded-lg">ابحث الآن</span>
        </Link>
        <div className="mt-6 grid grid-cols-2 gap-2.5 max-w-xl mx-auto">
          {[[String(codes.length), 'قانون ومدونة'], [totalArticles.toLocaleString('en'), 'مادة قانونية']].map(([value, label]) => (
            <Link key={label} to="/codes" className="bg-white/10 px-4 py-2.5 rounded-xl border border-white/15">
              <div className="font-bold text-xl font-kufi">{value}</div>
              <div className="text-blue-200 text-[10px] mt-0.5">{label}</div>
            </Link>
          ))}
        </div>
      </section>

      <section className="max-w-6xl mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-6">
          <h2 className="font-kufi text-xl font-bold">القوانين المتاحة</h2>
          <Link to="/codes" className="flex items-center gap-1 text-sm text-blue-600">عرض الكل <ChevronLeft className="w-4 h-4" /></Link>
        </div>
        <div className="grid grid-cols-3 sm:grid-cols-4 lg:grid-cols-6 gap-3">
          {types.map((ct) => {
            const count = codes.filter((c) => c.type === ct.slug).length;
            if (!count) return null;
            const palette = COLOR_PALETTE[ct.color] ?? FALLBACK_PALETTE;
            const Icon = getTypeIcon(ct.slug, ct.name_ar);
            return (
              <Link key={ct.slug} to={`/codes?type=${encodeURIComponent(ct.slug)}`}
                className={`flex flex-col items-center gap-2 p-3 bg-white rounded-2xl border-2 ${palette.border}`}>
                <div className={`w-11 h-11 rounded-full flex items-center justify-center ${palette.iconBg}`}>
                  <Icon className={`w-5 h-5 ${palette.iconText}`} />
                </div>
                <span className="font-kufi text-[11px] font-bold text-center leading-tight">{ct.name_ar}</span>
                <span className={`text-[10px] font-semibold px-1.5 py-0.5 rounded-full ${palette.badge} ${palette.badgeText}`}>{count}</span>
              </Link>
            );
          })}
        </div>
      </section>

      <section className="py-10 px-4 bg-gradient-to-l from-purple-900 via-purple-800 to-indigo-900 text-white text-center">
        <Gavel className="w-10 h-10 mx-auto mb-3" />
        <h2 className="font-kufi text-2xl font-bold">الاجتهاد القضائي</h2>
        <p className="text-purple-200 text-sm mt-1 mb-5">قرارات محكمة النقض المغربية</p>
        <Link to="/jurisprudence" className="inline-flex items-center gap-2 bg-white text-purple-800 font-bold text-sm px-6 py-3 rounded-xl">
          تصفّح القرارات <ChevronLeft className="w-4 h-4" />
        </Link>
      </section>

      <section className="max-w-4xl mx-auto px-4 py-10 grid sm:grid-cols-3 gap-3">
        {[
          [BookOpen, 'تصفّح شامل للقوانين', 'جميع المدونات والقوانين مرتبة ومصنّفة بوضوح مع مواد مرقّمة'],
          [CheckCircle, 'القراءة دون إنترنت', 'ما قرأته أو حفظته يبقى متاحاً دون اتصال'],
          [Shield, 'مصادر رسمية', 'النصوص مُستخرجة من الجريدة الرسمية للمملكة المغربية عبر sgg.gov.ma'],
        ].map(([Icon, title, desc]: any) => (
          <div key={title} className="bg-white rounded-xl border border-slate-200 p-4">
            <Icon className="w-6 h-6 text-blue-600 mb-2" />
            <h3 className="font-bold text-sm mb-1">{title}</h3>
            <p className="text-slate-500 text-sm leading-relaxed">{desc}</p>
          </div>
        ))}
      </section>
    </div>
  );
}
