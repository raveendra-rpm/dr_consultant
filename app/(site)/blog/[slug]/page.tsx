import Image from 'next/image';
import Link from 'next/link';
import type { Metadata } from 'next';
import { notFound, permanentRedirect } from 'next/navigation';
import BlogCard, { BlogArticleDate } from '@/components/BlogCard';
import { T } from '@/components/LanguageProvider';
import JsonLd from '@/components/JsonLd';
import { getBlogArticle, getBlogArticles } from '@/lib/blogArticles';
import { renderBlogContent } from '@/lib/blogContent';
import { BUILTIN_GUIDE_HINDI } from '@/lib/blogHindi';
import { articleMetadata, articlePath, blogArticleSchema } from '@/lib/seo';

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const tip = await getBlogArticle(slug);
  if (!tip) notFound();
  return articleMetadata(tip);
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const [tip, allArticles] = await Promise.all([getBlogArticle(slug), getBlogArticles()]);
  if (!tip) notFound();
  if (slug !== tip.slug) permanentRedirect(articlePath(tip.slug));
  const articleHtml = renderBlogContent(tip.content, tip.contentFormat);
  const hindiGuide = BUILTIN_GUIDE_HINDI[tip.slug];
  const nextArticles = allArticles.filter((item) => item.slug !== tip.slug).slice(0, 3);

  return (
    <section className="blog-section blog-page">
      <div className="container blog-article-shell">
        <article className="blog-article-card">
          <JsonLd data={blogArticleSchema(tip)} />

          <div className="blog-article-inner">
            <header className="blog-article-header">
              <div className="blog-article-meta-row">
                <BlogArticleDate article={tip} />
                {tip.author?.trim() && (
                  <span className="blog-article-author">
                    <T en={`By ${tip.author}`} hi={`लेखिका: ${tip.author}`} />
                  </span>
                )}
              </div>
              <h1>
                {hindiGuide ? <T en={tip.title} hi={hindiGuide.title} /> : tip.title}
              </h1>
            </header>

            {tip.coverImage && (
              <div className="blog-article-cover">
                <Image
                  src={tip.coverImage}
                  width={1200}
                  height={700}
                  sizes="(max-width: 760px) 92vw, 720px"
                  alt={tip.featuredImageAlt?.trim() || tip.title}
                />
              </div>
            )}

            {hindiGuide ? (
              <T
                en={<div className="blog-article-content" dangerouslySetInnerHTML={{ __html: articleHtml }} />}
                hi={
                  <div className="blog-article-content">
                    {hindiGuide.paragraphs.map((para) => (
                      <p key={para}>{para}</p>
                    ))}
                  </div>
                }
              />
            ) : (
              <div className="blog-article-content" dangerouslySetInnerHTML={{ __html: articleHtml }} />
            )}
          </div>
        </article>

        {nextArticles.length > 0 && (
          <section className="blog-next-section" aria-labelledby="next-articles-title">
            <div className="blog-next-header">
              <h2 id="next-articles-title">
                <T en="Read Our Next Article" hi="अगला उपयोगी लेख पढ़ें" />
              </h2>
              <Link href="/blog" className="btn-outline">
                <T en="View All" hi="सभी लेख देखें" /> &rarr;
              </Link>
            </div>
            <div className="blog-grid">
              {nextArticles.map((article) => (
                <BlogCard key={article.slug} article={article} heading="h3" />
              ))}
            </div>
          </section>
        )}
      </div>
    </section>
  );
}
