import HealthTipForm from '@/components/admin/HealthTipForm';
import Link from 'next/link';

export default function NewHealthTipPage() {
  return (
    <div>
      {/* Header */}
      <div className="mb-8 flex items-center gap-3">
        <Link
          href="/admin/health-tips"
          className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-500 shadow-sm transition hover:bg-slate-50"
        >
          ←
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-slate-800">New Article</h1>
          <p className="text-sm text-slate-500">Create a new health tip for the public blog</p>
        </div>
      </div>
      <HealthTipForm mode="create" />
    </div>
  );
}
