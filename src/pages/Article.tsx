import { Link, useParams } from 'react-router-dom';
import { ChevronLeft } from 'lucide-react';
import * as repo from '../data/repo';
import { useAsync, Loading, Unavailable, Disclaimer } from '../components/ui';
import ArticleReader from '../components/ArticleReader';
import Comments from '../components/Comments';
import { decodeSlug } from '../lib/slug';

const STATUS: Record<string, { label: string; cls: string }> = {
  in_force: { label: 'سارية المفعول', cls: 'text-emerald-700 border-emerald-200' },
  amended: { label: 'مُعدَّلة', cls: 'text-amber-700 border-amber-200' },
  repealed: { label: 'ملغاة', cls: 'text-red-700 border-red-200' },
};

export default function ArticlePage() {
  const params = useParams();
  const slug = decodeSlug(params.slug);
  const key = decodeSlug(params.articleSlug);

  const { data, loading, reload } = useAsync(async () => {
    const code = await repo.getCode(slug);
    if (!code) return null;
    let found = await repo.getArticle(code.id, key);
    if (!found) return null;
    let loadError: unknown;
    if (found.article.content_ar === null) {
      try {
        await repo.downloadCode(code.id);
        found = (await repo.getArticle(code.id, key))!;
      } catch (e) {
        loadError = e;
      }
    } else await repo.markUsed(code.id);
    return { code, ...found, loadError };
  }, [slug, key]);

  if (!data) return loading ? <Loading /> : <p className="p-10 text-center">المادة غير موجودة</p>;
  const { code, article, prev, next, loadError } = data;

  return (
    <div className="max-w-4xl mx-auto sm:px-4 sm:py-6 w-full">
      <nav className="flex items-center gap-1.5 text-xs text-slate-500 flex-wrap px-4 py-2.5">
        <Link to="/codes">القوانين</Link>
        <ChevronLeft className="w-3 h-3" />
        <Link to={`/codes/${code.slug}`} className="truncate max-w-[180px]">{code.title_ar}</Link>
        <ChevronLeft className="w-3 h-3" />
        <span className="font-medium text-slate-800">م. {article.number}</span>
      </nav>
      {article.content_ar === null ? (
        <Unavailable error={loadError} onRetry={reload} />
      ) : (
        <>
          <ArticleReader key={article.id} article={{ ...article, status: article.status }} codeName={code.title_ar} codeSlug={code.slug}
            statusMeta={STATUS[article.status] ?? { label: 'للاطلاع', cls: 'text-slate-600 border-slate-200' }} prev={prev} next={next} />
          <div className="px-4 sm:px-0 pb-6">
            <Disclaimer />
            <Comments articleId={article.id} />
            <div className="flex items-center justify-between mt-6 text-sm text-slate-500">
              <Link to={`/codes/${code.slug}`}>العودة إلى {code.title_ar}</Link>
              <Link to={`/search?code=${code.id}`} className="shrink-0">بحث في القوانين ←</Link>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
