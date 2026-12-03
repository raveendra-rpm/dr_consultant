import Image from 'next/image';
import Link from 'next/link';
import type { Metadata } from 'next';
import { notFound, permanentRedirect } from 'next/navigation';
import { BlogArticleDate } from '@/components/BlogCard';
import JsonLd from '@/components/JsonLd';
import { getBlogArticle } from '@/lib/blogArticles';
import { renderBlogContent } from '@/lib/blogContent';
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
  const tip = await getBlogArticle(slug);
  if (!tip) notFound();
  if (slug !== tip.slug) permanentRedirect(articlePath(tip.slug));
  const articleHtml = renderBlogContent(tip.content, tip.contentFormat);

  return (
    <section className="blog-section blog-page">
      <article className="container blog-article">
        <JsonLd data={blogArticleSchema(tip)} />
        <Link href="/blog" className="btn-outline blog-back-link">
          &larr; All Articles
        </Link>

        <header className="blog-article-header">
          <span className="eyebrow-label">{tip.tag}</span>
          <h1>{tip.title}</h1>
          {tip.author?.trim() && <p className="blog-card-date">By {tip.author}</p>}
          <BlogArticleDate article={tip} />
        </header>

        {tip.coverImage && (
          <div className="blog-article-cover">
            <Image
              src={tip.coverImage}
              width={1200}
              height={700}
              sizes="(max-width: 760px) 90vw, 680px"
              alt={tip.featuredImageAlt?.trim() || tip.title}
            />
          </div>
        )}

        <div className="blog-article-content" dangerouslySetInnerHTML={{ __html: articleHtml }} />
      </article>
    </section>
  );
}
