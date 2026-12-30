import Link from 'next/link';
import Script from 'next/script';
import type { Metadata } from 'next';
import { CLINIC_WHATSAPP_URL } from '@/lib/clinicContact';
import BlogCard from '@/components/BlogCard';
import { T } from '@/components/LanguageProvider';
import { getBlogArticles } from '@/lib/blogArticles';
import { BLOG_DESCRIPTION, BLOG_TITLE, SITE_NAME, pageMetadata } from '@/lib/seo';

const BLOG_LIST_PAGE_SIZE = 6;

type BlogPageProps = { searchParams: Promise<{ page?: string | string[] }> };

async function resolveBlogPage({ searchParams }: BlogPageProps) {
  const [{ page }, articles] = await Promise.all([searchParams, getBlogArticles()]);
  const totalPages = Math.max(1, Math.ceil(articles.length / BLOG_LIST_PAGE_SIZE));
  const requestedPage = typeof page === 'string' && /^[1-9]\d*$/.test(page) ? Number(page) : 1;
  const currentPage = Number.isSafeInteger(requestedPage) ? Math.min(requestedPage, totalPages) : 1;
  const offset = (currentPage - 1) * BLOG_LIST_PAGE_SIZE;
  return { articles: articles.slice(offset, offset + BLOG_LIST_PAGE_SIZE), currentPage, totalPages };
}

export async function generateMetadata(props: BlogPageProps): Promise<Metadata> {
  const { currentPage, articles } = await resolveBlogPage(props);
  return pageMetadata({
    title: currentPage === 1 ? BLOG_TITLE : `Blog & Health Insights – Page ${currentPage} | ${SITE_NAME}`,
    description: currentPage === 1 ? BLOG_DESCRIPTION : `Explore more articles from ${SITE_NAME}, including ${articles[0].title}.`,
    path: currentPage === 1 ? '/blog' : `/blog?page=${currentPage}`,
  });
}

export default async function Page(props: BlogPageProps) {
  const { articles, currentPage, totalPages } = await resolveBlogPage(props);

  return (
    <>
      <section className="blog-section blog-page" id="blog" aria-labelledby="blog-title">
        <div className="container">
          <div className="section-title text-center blog-page-header">
            <h1 id="blog-title">
              <T en="Health Tips & Insights" hi="स्वास्थ्य सुझाव एवं उपयोगी जानकारी" />
            </h1>
            <p>
              <T
                en="Read about PCOS, pregnancy care, fertility and women’s wellness at Dr. Divya Singh’s clinic."
                hi="डॉ. दिव्या सिंह के क्लिनिक से PCOS, गर्भावस्था देखभाल, फर्टिलिटी और महिला स्वास्थ्य से जुड़े उपयोगी लेख पढ़ें।"
              />
            </p>
          </div>

          <div className="blog-grid blog-grid--editorial">
            {articles.map((article, index) => (
              <BlogCard
                key={article.slug}
                article={article}
                heading="h2"
                featured={currentPage === 1 && index === 0}
              />
            ))}
          </div>

          {totalPages > 1 && (
            <nav className="blog-pagination" aria-label="Article pages">
              {currentPage > 1 && (
                <Link className="btn-outline" href={currentPage === 2 ? '/blog' : `/blog?page=${currentPage - 1}`} rel="prev">
                  <T en="Previous" hi="पिछला पेज" />
                </Link>
              )}
              <span>
                <T en={`Page ${currentPage} of ${totalPages}`} hi={`पेज ${currentPage} / ${totalPages}`} />
              </span>
              {currentPage < totalPages && (
                <Link className="btn-outline" href={`/blog?page=${currentPage + 1}`} rel="next">
                  <T en="Next" hi="अगला पेज" />
                </Link>
              )}
            </nav>
          )}
        </div>
      </section>

      <a
        href={CLINIC_WHATSAPP_URL}
        className="floating-whatsapp"
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat with us on WhatsApp"
      >
        <i className="fab fa-whatsapp"></i>
      </a>

      <Script src="/script.js" strategy="lazyOnload" />
    </>
  );
}
