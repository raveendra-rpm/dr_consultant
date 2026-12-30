import Image from 'next/image';
import Link from 'next/link';
import type { BlogCardArticle } from '@/lib/blogArticles';
import { stripHtmlToText } from '@/lib/blogContent';
import { BUILTIN_GUIDE_HINDI, translateBlogTag } from '@/lib/blogHindi';
import { T } from './LanguageProvider';

const articleDateFormatEn = new Intl.DateTimeFormat('en-IN', {
  timeZone: 'Asia/Kolkata',
  year: 'numeric',
  month: 'short',
  day: 'numeric',
});

const articleDateFormatHi = new Intl.DateTimeFormat('hi-IN', {
  timeZone: 'Asia/Kolkata',
  year: 'numeric',
  month: 'short',
  day: 'numeric',
});

export function BlogArticleDate({ article }: { article: BlogCardArticle }) {
  const articleDate = article.publishedAt ?? article.createdAt;
  if (!articleDate && !article.readMins) return null;
  const parsedDate = articleDate ? new Date(articleDate) : null;

  return (
    <p className="blog-card-date">
      {parsedDate && <i className="far fa-calendar-alt" aria-hidden="true" />}
      {parsedDate && (
        <time dateTime={parsedDate.toISOString()}>
          <T en={articleDateFormatEn.format(parsedDate)} hi={articleDateFormatHi.format(parsedDate)} />
        </time>
      )}
      {parsedDate && article.readMins ? ' · ' : null}
      {article.readMins ? (
        <T en={`${article.readMins} min read`} hi={`${article.readMins} मिनट में पढ़ें`} />
      ) : null}
    </p>
  );
}

export default function BlogCard({
  article,
  heading: Heading = 'h3',
  featured = false,
}: {
  article: BlogCardArticle;
  heading?: 'h2' | 'h3';
  featured?: boolean;
}) {
  const guideIcon = article.tag === 'Pregnancy' ? 'fa-baby' : article.tag === 'PCOS' ? 'fa-venus' : 'fa-heart';
  const articleDate = article.publishedAt ?? article.createdAt;
  const parsedDate = articleDate ? new Date(articleDate) : null;
  const hindiGuide = BUILTIN_GUIDE_HINDI[article.slug];
  const plainExcerpt = stripHtmlToText(article.excerpt);

  return (
    <Link
      href={`/blog/${article.slug}`}
      className={`blog-card${featured ? ' blog-card--featured' : ''}`}
    >
      <div className="blog-card-img">
        {article.coverImage ? (
          <Image
            src={article.coverImage}
            fill
            sizes={
              featured
                ? '(max-width: 900px) 95vw, 760px'
                : '(max-width: 600px) 90vw, (max-width: 900px) 45vw, 380px'
            }
            alt={article.title}
            unoptimized={article.coverImage.startsWith('/images/uploads/')}
          />
        ) : (
          <div className="blog-guide-cover" data-topic={article.tag} aria-hidden="true">
            <i className={`fas ${guideIcon}`} />
          </div>
        )}
        {featured && (
          <span className="blog-card-featured-badge">
            <T en="Featured" hi="विशेष लेख" />
          </span>
        )}
      </div>

      <div className="blog-card-body">
        <p className="blog-card-meta">
          <span>
            <T en="Dr. Divya Singh" hi="डॉ. दिव्या सिंह" />
          </span>
          {article.readMins ? (
            <>
              <span aria-hidden="true">&bull;</span>
              <span>
                <T en={`${article.readMins} Min Read`} hi={`${article.readMins} मिनट में पढ़ें`} />
              </span>
            </>
          ) : null}
        </p>

        <div className="blog-card-title-row">
          <Heading>
            {hindiGuide ? <T en={article.title} hi={hindiGuide.title} /> : article.title}
          </Heading>
          <span className="blog-card-arrow" aria-hidden="true">&#8599;</span>
        </div>

        <p className="blog-card-excerpt">
          {hindiGuide ? <T en={plainExcerpt} hi={hindiGuide.excerpt} /> : plainExcerpt}
        </p>

        <div className="blog-card-footer">
          <span className="blog-card-pill">
            <T en={article.tag} hi={translateBlogTag(article.tag)} />
          </span>
          {parsedDate && (
            <time className="blog-card-footer-date" dateTime={parsedDate.toISOString()}>
              <T en={articleDateFormatEn.format(parsedDate)} hi={articleDateFormatHi.format(parsedDate)} />
            </time>
          )}
        </div>
      </div>
    </Link>
  );
}
