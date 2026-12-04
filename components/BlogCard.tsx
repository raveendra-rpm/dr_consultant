import Image from 'next/image';
import Link from 'next/link';
import type { BlogCardArticle } from '@/lib/blogArticles';
import { stripHtmlToText } from '@/lib/blogContent';

const articleDateFormat = new Intl.DateTimeFormat('en-IN', {
  timeZone: 'Asia/Kolkata',
  year: 'numeric',
  month: 'long',
  day: 'numeric',
});

export function BlogArticleDate({ article }: { article: BlogCardArticle }) {
  const articleDate = article.publishedAt ?? article.createdAt;
  if (!articleDate && !article.readMins) return null;

  return (
    <p className="blog-card-date">
      {articleDate && <i className="far fa-calendar-alt" aria-hidden="true" />}
      {articleDate && <time dateTime={new Date(articleDate).toISOString()}>{articleDateFormat.format(new Date(articleDate))}</time>}
      {articleDate && article.readMins ? ' · ' : null}
      {article.readMins ? `${article.readMins} min read` : null}
    </p>
  );
}

export default function BlogCard({ article, heading: Heading = 'h3' }: { article: BlogCardArticle; heading?: 'h2' | 'h3' }) {
  const guideIcon = article.tag === 'Pregnancy' ? 'fa-baby' : article.tag === 'PCOS' ? 'fa-venus' : 'fa-heart';

  return (
    <Link href={`/blog/${article.slug}`} className="blog-card">
      <div className="blog-card-img">
        {article.coverImage ? (
          <Image
            src={article.coverImage}
            fill
            sizes="(max-width: 600px) 90vw, (max-width: 900px) 45vw, 350px"
            alt={article.title}
            unoptimized={article.coverImage.startsWith('/images/uploads/')}
          />
        ) : (
          <div className="blog-guide-cover" data-topic={article.tag} aria-hidden="true">
            <i className={`fas ${guideIcon}`} />
          </div>
        )}
        <span className="blog-card-tag">{article.tag}</span>
      </div>
      <div className="blog-card-body">
        <BlogArticleDate article={article} />
        <Heading>{article.title}</Heading>
        <p>{stripHtmlToText(article.excerpt)}</p>
        <span className="blog-card-link">Read Article <i className="fas fa-arrow-right" aria-hidden="true" /></span>
      </div>
    </Link>
  );
}
