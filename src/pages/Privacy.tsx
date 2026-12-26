const CONTACT = 'modawanamaroc@gmail.com';

export default function Privacy() {
  const h = 'mt-6 mb-2 text-lg font-bold';
  return (
    <div className="mx-auto max-w-3xl px-4 py-8 leading-8 text-slate-800">
      <h1 className="mb-2 text-2xl font-bold text-brand">سياسة الخصوصية — تطبيق المدوّنة</h1>
      <p className="text-sm text-slate-500">آخر تحديث: 26 دجنبر 2026</p>
      <h2 className={h}>1. لا حسابات</h2>
      <p>لا يتطلب التطبيق إنشاء حساب ولا يطلب رقم هاتفك أو موقعك أو جهات اتصالك. لا يُطلب اسمك وبريدك إلا إذا اخترت مراسلتنا أو طلب إضافة نص.</p>
      <h2 className={h}>2. البيانات التي قد تُرسل</h2>
      <ul className="list-disc pe-6">
        <li>التعليقات والبلاغات التي ترسلها طوعاً (النص، الاسم المستعار إن أدخلته، سبب البلاغ)، وتُراجَع قبل النشر.</li>
        <li>معرّف تثبيت عشوائي مجهول يُرفق بالتعليقات للحد من الإساءة.</li>
        <li>الاسم والبريد الإلكتروني ومحتوى الرسالة أو الطلب عند استعمال «تواصل معنا» أو «طلب إضافة نص قانوني»، للرد عليك.</li>
        <li>كلمات البحث في المواد وفي الاجتهاد القضائي تُرسل إلى الخادم لإرجاع النتائج.</li>
        <li>سجلات تقنية لدى مزوّدي الخدمة (عنوان IP، وقت الطلب) لأغراض الأمان.</li>
      </ul>
      <p>لا يعرض التطبيق إعلانات في هذه النسخة، ولا يتضمن أدوات تتبّع أو تحليلات.</p>
      <h2 className={h}>3. العمل دون إنترنت</h2>
      <p>ما تقرأه أو تحفظه يُخزَّن على جهازك. يتحقّق التطبيق من التحديثات مرة في اليوم على الأكثر.</p>
      <h2 className={h}>4. المشاركة</h2>
      <p>لا نبيع بياناتك. تُعالج البيانات لدى مزوّدي الاستضافة: Vercel وSupabase وGitHub.</p>
      <h2 className={h}>5. حقوقك</h2>
      <p>طبقاً للقانون رقم 09-08 يمكنك طلب الاطلاع على معطياتك أو تصحيحها أو حذفها: <a className="text-brand underline" href={`mailto:${CONTACT}`}>{CONTACT}</a>. إلغاء تثبيت التطبيق يحذف كل البيانات المحلية.</p>
      <h2 className={h}>6. إخلاء المسؤولية</h2>
      <p>المحتوى للاطلاع فقط ولا يغني عن النسخة الرسمية بالجريدة الرسمية (sgg.gov.ma). التطبيق مستقل وغير تابع لأي جهة حكومية.</p>
      <section dir="ltr" lang="fr" className="text-left mt-8 border-t pt-6">
        <h2 className="text-lg font-bold">Résumé en français</h2>
        <p>Application sans compte, sans publicité et sans outil d’analyse. Seuls sont envoyés : les commentaires et signalements volontaires (avec un identifiant d’installation aléatoire), le nom, l’e-mail et le message saisis dans « Contact » ou « Demande de texte », les mots recherchés (articles et jurisprudence), et les journaux techniques des hébergeurs (Vercel, Supabase, GitHub). Contact : {CONTACT}. Application indépendante, non affiliée à une administration.</p>
      </section>
    </div>
  );
}
