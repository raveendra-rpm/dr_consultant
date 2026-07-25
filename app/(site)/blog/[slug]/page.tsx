import Image from 'next/image';
import Link from 'next/link';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getPublishedHealthTipBySlug } from '@/lib/getHealthTips';

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const tip = await getPublishedHealthTipBySlug(slug);
  if (!tip) return { title: 'Article Not Found | Dr. Divya Singh' };
  return {
    title: `${tip.title} | Dr. Divya Singh`,
    description: tip.excerpt,
  };
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const tip = await getPublishedHealthTipBySlug(slug);
  if (!tip) notFound();

  return (
    <section className="blog-section" style={{ paddingTop: '160px' }}>
      <div className="container" style={{ maxWidth: 760 }}>
        <Link href="/blog" className="btn-outline" style={{ display: 'inline-block', marginBottom: 24 }}>
          &larr; All Articles
        </Link>

        <span className="blog-card-tag" style={{ position: 'static', display: 'inline-block', marginBottom: 12 }}>
          {tip.tag}
        </span>
        <h1 style={{ marginBottom: 8 }}>{tip.title}</h1>
        <p className="blog-card-date" style={{ marginBottom: 24 }}>
          <i className="far fa-calendar-alt"></i>{' '}
          {new Date(tip.createdAt).toLocaleDateString('en-IN', { year: 'numeric', month: 'long', day: 'numeric' })}
          &nbsp;·&nbsp; {tip.readMins} min read
        </p>

        <div className="blog-card-img" style={{ marginBottom: 24, borderRadius: 12, overflow: 'hidden' }}>
          <Image
            src={tip.coverImage}
            width={1200}
            height={700}
            style={{ width: '100%', height: 'auto', objectFit: 'cover' }}
            alt={tip.title}
          />
        </div>

        <div style={{ whiteSpace: 'pre-wrap', lineHeight: 1.8, fontSize: '1.05rem' }}>{tip.content}</div>
      </div>
    </section>
  );
}
