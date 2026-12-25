import CodesGrid from '../components/CodesGrid';
import { getCodes, getCodeTypes } from '../data/repo';
import { useAsync, Loading, PageHeader, Unavailable } from '../components/ui';

export default function Codes() {
  const { data, error, reload } = useAsync(() => Promise.all([getCodes(), getCodeTypes()]), []);
  if (error) return <Unavailable error={error} onRetry={reload} />;
  if (!data) return <Loading />;
  const [codes, types] = data;
  const total = codes.reduce((s, c) => s + c.total_articles, 0);
  return (
    <div>
      <PageHeader title="جميع القوانين والمدونات"
        subtitle={<>{codes.filter((c) => c.total_articles).length} قانون ومدونة تضم أكثر من <b>{total.toLocaleString('en')}</b> مادة قانونية — المصدر: الجريدة الرسمية المغربية</>} />
      <div className="max-w-5xl mx-auto px-4 py-6">
        <CodesGrid codes={codes} codeTypes={types} />
      </div>
    </div>
  );
}
