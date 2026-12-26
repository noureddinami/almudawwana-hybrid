import SiteForm from '../components/SiteForm';
import { Mail, MapPin } from 'lucide-react';

export default function Contact() {
  return (
    <div>
      <div className="bg-gradient-to-l from-blue-800 to-blue-900 text-white py-10 px-4">
        <h1 className="flex items-center gap-3 font-kufi text-2xl font-bold mb-2"><Mail className="w-6 h-6" /> تواصل معنا</h1>
        <p className="text-blue-200 text-sm">هل لديك سؤال أو اقتراح أو تريد الإبلاغ عن خطأ؟ نسعد بالتواصل معك</p>
      </div>
      <div className="max-w-2xl mx-auto px-4 py-6 space-y-4">
        {([[Mail, 'البريد الإلكتروني', '9anoni@gmail.com', 'نرد خلال 24 ساعة'], [MapPin, 'الموقع', 'المملكة المغربية', 'خدمة رقمية متاحة للجميع']] as const).map(([Icon, title, value, sub]) => (
          <div key={title} className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm flex gap-3">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center bg-blue-50 text-blue-600"><Icon className="w-5 h-5" /></div>
            <div><p className="text-xs text-slate-500">{title}</p><p className="font-semibold text-sm">{value}</p><p className="text-xs text-slate-400">{sub}</p></div>
          </div>
        ))}
        <SiteForm path="/api/contact" done="تم الإرسال بنجاح! سنرد على رسالتك في أقرب وقت."
          fields={[
            { name: 'name', label: 'الاسم الكامل', required: true, placeholder: 'محمد الأمين' },
            { name: 'email', label: 'البريد الإلكتروني', type: 'email', required: true },
            { name: 'subject', label: 'موضوع الرسالة', placeholder: 'اقتراح / خطأ / سؤال...' },
            { name: 'message', label: 'الرسالة', type: 'area', required: true, placeholder: 'اكتب رسالتك هنا...' },
          ]} />
      </div>
    </div>
  );
}
