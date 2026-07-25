import { notFound } from 'next/navigation';
import { connectDB } from '@/lib/mongodb';
import HealthTip from '@/lib/models/HealthTip';
import HealthTipForm from '@/components/admin/HealthTipForm';

export default async function EditHealthTipPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  await connectDB();
  const tip = await HealthTip.findById(id).lean();
  if (!tip) {
    notFound();
  }

  return (
    <div>
      <h1 className="mb-6 text-xl font-semibold text-slate-800">Edit Article</h1>
      <HealthTipForm
        mode="edit"
        healthTipId={id}
        defaultValues={{
          title: tip.title,
          slug: tip.slug,
          excerpt: tip.excerpt,
          content: tip.content,
          tag: tip.tag,
          coverImage: tip.coverImage,
          readMins: tip.readMins,
          published: tip.published,
        }}
      />
    </div>
  );
}
