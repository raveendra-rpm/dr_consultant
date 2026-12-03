import { notFound } from 'next/navigation';
import { connectDB } from '@/lib/mongodb';
import HealthTip from '@/lib/models/HealthTip';
import HealthTipForm from '@/components/admin/HealthTipForm';
import { renderBlogContent } from '@/lib/blogContent';

export default async function EditHealthTipPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  await connectDB();
  const tip = await HealthTip.findById(id).lean();
  if (!tip || tip.deleted) {
    notFound();
  }

  return (
    <HealthTipForm
      mode="edit"
      healthTipId={id}
      defaultValues={{
        title: tip.title,
        slug: tip.slug,
        excerpt: tip.excerpt,
        content: renderBlogContent(tip.content, tip.contentFormat),
        contentFormat: 'html',
        tag: tip.tag,
        coverImage: tip.coverImage ?? '',
        readMins: tip.readMins ?? 1,
        published: tip.published,
        publishedAt: tip.publishedAt ? new Date(tip.publishedAt).toISOString() : undefined,
        seoTitle: tip.seoTitle,
        seoDescription: tip.seoDescription,
        canonicalUrl: tip.canonicalUrl,
        focusKeywords: tip.focusKeywords ?? [],
        featuredImageAlt: tip.featuredImageAlt,
        author: tip.author,
        noIndex: tip.noIndex,
      }}
    />
  );
}
