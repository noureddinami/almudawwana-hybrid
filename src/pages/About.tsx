import { Link } from 'react-router-dom';
import ShareButton from '../components/ShareButton';
import {
  Scale, BookOpen, Search, Shield, Smartphone, Zap,
  Globe, ChevronLeft,
} from 'lucide-react';

export default function AboutPage() {
  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-b from-slate-50 to-white" dir="rtl">

      {/* ── Hero ──────────────────────────────────────────────── */}
      <section className="relative overflow-hidden bg-gradient-to-bl from-blue-900 via-blue-800 to-indigo-900 text-white">
        {/* Decorative circles */}
        <div className="absolute inset-0 opacity-10">
          <div className="absolute -top-20 -right-20 w-96 h-96 rounded-full bg-white/20" />
          <div className="absolute -bottom-32 -left-32 w-[500px] h-[500px] rounded-full bg-blue-400/20" />
        </div>

        <div className="relative max-w-5xl mx-auto px-4 py-16 sm:py-24 text-center">
          <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-sm border border-white/20
                          rounded-full px-4 py-1.5 text-sm mb-6">
            <Scale className="w-4 h-4" />
            منصة قانونية مغربية مجانية
          </div>

          <h1 className="font-kufi text-3xl sm:text-5xl font-bold leading-tight mb-4">
            المدوّنة
          </h1>
          <p className="text-lg sm:text-xl text-blue-100 max-w-2xl mx-auto leading-relaxed mb-2">
            الموسوعة القانونية المغربية الشاملة
          </p>
          <p className="text-blue-200 max-w-xl mx-auto mb-8">
            تصفّح جميع القوانين والمدونات المغربية مجاناً — من الدستور إلى المراسيم التنظيمية
          </p>

          <div className="flex flex-wrap justify-center gap-3">
            <Link to="/codes"
              className="inline-flex items-center gap-2 bg-white text-blue-900 font-semibold
                         px-6 py-3 rounded-xl hover:bg-blue-50 transition-colors shadow-lg">
              <BookOpen className="w-5 h-5" />
              تصفّح النصوص القانونية
            </Link>
            <Link to="/codes"
              className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-sm border border-white/30
                         text-white font-medium px-6 py-3 rounded-xl hover:bg-white/20 transition-colors">
              <Search className="w-5 h-5" />
              ابحث في القوانين
            </Link>
          </div>
        </div>
      </section>

      {/* ── What is Al-Mudawwana ──────────────────────────────── */}
      <section className="max-w-5xl mx-auto px-4 py-12 sm:py-16">
        <div className="text-center mb-10">
          <h2 className="font-kufi text-2xl sm:text-3xl font-bold text-slate-900 mb-3">ما هي المدوّنة؟</h2>
          <p className="text-slate-600 max-w-2xl mx-auto leading-relaxed">
            المدوّنة هي منصة رقمية مجانية تهدف إلى تسهيل الوصول إلى النصوص القانونية المغربية.
            تجمع المنصة بين البساطة والشمولية، وتتيح للطلبة والمحامين والباحثين والمواطنين
            تصفّح القوانين والبحث فيها بسهولة.
          </p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {[
            { icon: BookOpen, title: 'نصوص قانونية شاملة', desc: 'الدستور، المدونات، القوانين التنظيمية، المراسيم والنصوص التنظيمية' },
            { icon: Search, title: 'بحث متقدم', desc: 'بحث بالكلمات المفتاحية أو برقم المادة مع تصفية حسب القانون' },
            { icon: Zap, title: 'سريعة وخفيفة', desc: 'تصميم عصري وسريع يعمل على جميع الأجهزة بدون تحميل' },
            { icon: Globe, title: 'متاحة للجميع', desc: 'مجانية ومفتوحة — لا تسجيل مطلوب لتصفّح النصوص' },
            { icon: Shield, title: 'مصدر موثوق', desc: 'جميع النصوص مصدرها الجريدة الرسمية للمملكة المغربية' },
            { icon: Smartphone, title: 'تطبيق على هاتفك', desc: 'ما قرأته أو حفظته يبقى متاحاً دون إنترنت' },
          ].map((f, i) => (
            <div key={i} className="bg-white border border-slate-200 rounded-2xl p-5
                                    hover:shadow-md hover:border-blue-200 transition-all">
              <div className="w-10 h-10 bg-blue-50 rounded-xl flex items-center justify-center mb-3">
                <f.icon className="w-5 h-5 text-blue-600" />
              </div>
              <h3 className="font-semibold text-slate-900 mb-1">{f.title}</h3>
              <p className="text-sm text-slate-500 leading-relaxed">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── Legal Disclaimer ──────────────────────────────────── */}
      <section className="max-w-5xl mx-auto px-4 py-12">
        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-6">
          <div className="flex items-start gap-3">
            <Shield className="w-6 h-6 text-amber-600 shrink-0 mt-0.5" />
            <div>
              <h3 className="font-bold text-amber-900 mb-2">تنبيه قانوني</h3>
              <p className="text-sm text-amber-800 leading-relaxed">
                منصة المدوّنة للمعلومات العامة فقط ولا تغني عن النصوص الرسمية المنشورة في الجريدة
                الرسمية للمملكة المغربية. لا تُعدّ المنصة استشارة قانونية. المصدر الرسمي الوحيد
                للنصوص القانونية هو{' '}
                <a href="https://www.sgg.gov.ma" target="_blank" rel="noopener noreferrer"
                   className="underline font-medium hover:text-amber-900">
                  الأمانة العامة للحكومة (sgg.gov.ma)
                </a>.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ── CTA ───────────────────────────────────────────────── */}
      <section className="bg-gradient-to-l from-blue-600 to-indigo-700 text-white">
        <div className="max-w-4xl mx-auto px-4 py-10 sm:py-14 text-center">
          <h2 className="font-kufi text-2xl sm:text-3xl font-bold mb-3">ابدأ باستكشاف القوانين المغربية</h2>
          <p className="text-blue-100 mb-6">تصفّح، ابحث، واستشهد — مجاناً وبدون تسجيل</p>
          <div className="flex flex-wrap justify-center gap-3">
            <Link to="/codes"
              className="inline-flex items-center gap-2 bg-white text-blue-700 font-semibold
                         px-6 py-3 rounded-xl hover:bg-blue-50 transition-colors shadow-lg">
              <BookOpen className="w-5 h-5" />
              النصوص القانونية
              <ChevronLeft className="w-4 h-4" />
            </Link>
            <ShareButton
              title="المدوّنة — الموسوعة القانونية المغربية"
              text="اكتشف المدوّنة — الموسوعة القانونية المغربية الشاملة"
            />
          </div>
        </div>
      </section>

    </div>
  );
}
