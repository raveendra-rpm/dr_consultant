import Link from 'next/link';
import Script from 'next/script';
import type { Metadata } from 'next';
import { CLINIC_WHATSAPP_URL } from '@/lib/clinicContact';
import BlogCard from '@/components/BlogCard';
import { BLOG_PAGE_SIZE, getBlogArticles } from '@/lib/blogArticles';
import { BLOG_DESCRIPTION, BLOG_TITLE, SITE_NAME, pageMetadata } from '@/lib/seo';

type BlogPageProps = { searchParams: Promise<{ page?: string | string[] }> };

async function resolveBlogPage({ searchParams }: BlogPageProps) {
  const [{ page }, articles] = await Promise.all([searchParams, getBlogArticles()]);
  const totalPages = Math.max(1, Math.ceil(articles.length / BLOG_PAGE_SIZE));
  const requestedPage = typeof page === 'string' && /^[1-9]\d*$/.test(page) ? Number(page) : 1;
  const currentPage = Number.isSafeInteger(requestedPage) ? Math.min(requestedPage, totalPages) : 1;
  const offset = (currentPage - 1) * BLOG_PAGE_SIZE;
  return { articles: articles.slice(offset, offset + BLOG_PAGE_SIZE), currentPage, totalPages };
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
            <span className="eyebrow-label">Health &amp; Wellness</span>
            <h1 id="blog-title">Health Tips &amp; Insights</h1>
            <div className="divider"></div>
            <p>Read about PCOS, pregnancy care, fertility and women’s wellness at Dr. Divya Singh’s clinic.</p>
          </div>

          <div className="blog-grid">
            {articles.map((article) => (
              <BlogCard key={article.slug} article={article} heading="h2" />
            ))}
          </div>

          {totalPages > 1 && (
            <nav className="blog-pagination" aria-label="Article pages">
              {currentPage > 1 && <Link className="btn-outline" href={currentPage === 2 ? '/blog' : `/blog?page=${currentPage - 1}`} rel="prev">Previous</Link>}
              <span>Page {currentPage} of {totalPages}</span>
              {currentPage < totalPages && <Link className="btn-outline" href={`/blog?page=${currentPage + 1}`} rel="next">Next</Link>}
            </nav>
          )}
        </div>
      </section>



      {/*  */}



      {/*  */}
      <a href={CLINIC_WHATSAPP_URL} className="floating-whatsapp" target="_blank" rel="noopener noreferrer"
        aria-label="Chat with us on WhatsApp">
        <i className="fab fa-whatsapp"></i>
      </a>




      <Script src="/script.js" strategy="lazyOnload" />
    </>
  );
}
