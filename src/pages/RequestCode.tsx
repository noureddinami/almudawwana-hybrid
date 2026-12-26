import SiteForm from '../components/SiteForm';
import { FilePlus2 } from 'lucide-react';

export default function RequestCode() {
  return (
    <div>
      <div className="bg-gradient-to-l from-emerald-700 to-emerald-900 text-white py-10 px-4">
        <h1 className="flex items-center gap-3 font-kufi text-2xl font-bold mb-2"><FilePlus2 className="w-6 h-6" /> طلب إضافة نص قانوني</h1>
        <p className="text-emerald-200 text-sm">ساهم في إثراء المدوّنة! اقترح نصاً قانونياً لإضافته إلى الموسوعة</p>
      </div>
      <div className="max-w-2xl mx-auto px-4 py-6 space-y-4">
        <div className="bg-emerald-50 border border-emerald-100 rounded-2xl p-5">
          <p className="text-sm font-bold text-emerald-800 mb-3">كيف يتم ذلك؟</p>
          <ol className="list-decimal ps-5 space-y-2 text-xs text-emerald-700">
            <li>أرسل لنا اسم النص القانوني ورابطه الرسمي</li>
            <li>يراجع فريقنا الطلب ويتحقق من المصدر</li>
            <li>يُضاف النص إلى الموسوعة خلال أيام</li>
          </ol>
        </div>
        <SiteForm path="/api/code-requests" done="تم إرسال طلبك بنجاح! سنراجعه ونعمل على إضافة النص."
          fields={[
            { name: 'codeTitle', label: 'عنوان النص القانوني', required: true, placeholder: 'مثال: مدونة الأسرة...' },
            { name: 'codeLink', label: 'رابط النص (اختياري)', type: 'url', placeholder: 'https://...' },
            { name: 'name', label: 'الاسم', required: true },
            { name: 'email', label: 'البريد الإلكتروني', type: 'email', required: true },
            { name: 'notes', label: 'ملاحظات إضافية', type: 'area' },
          ]} />
      </div>
    </div>
  );
}
