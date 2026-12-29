'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';

type HealthTip = {
  _id: string;
  title: string;
  slug: string;
  tag: string;
  readMins?: number;
  published: boolean;
  createdAt?: string;
};

const TAG_COLORS: Record<string, string> = {
  Pregnancy: 'bg-pink-50 text-pink-700',
  Fertility: 'bg-purple-50 text-purple-700',
  Gynecology: 'bg-blue-50 text-blue-700',
  Nutrition: 'bg-green-50 text-green-700',
  Wellness: 'bg-teal-50 text-teal-700',
};
function tagColor(tag: string) {
  return TAG_COLORS[tag] ?? 'bg-slate-100 text-slate-600';
}

export default function HealthTipsPage() {
  const [tips, setTips] = useState<HealthTip[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [filter, setFilter] = useState<'all' | 'published' | 'draft'>('all');

  async function load() {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/health-tips?all=1');
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Failed to load articles');
      setTips(json.healthTips);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load articles');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { load(); }, []);

  async function toggleVisibility(tip: HealthTip) {
    setBusyId(tip._id);
    try {
      const res = await fetch(`/api/health-tips/${tip._id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ published: !tip.published }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Failed to update article visibility');
      setTips((prev) => prev.map((item) => (item._id === tip._id ? json.healthTip : item)));
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Failed to update article visibility');
    } finally {
      setBusyId(null);
    }
  }

  async function deleteTip(id: string) {
    if (!confirm('Delete this article? This cannot be undone.')) return;
    setBusyId(id);
    try {
      const res = await fetch(`/api/health-tips/${id}`, { method: 'DELETE' });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Failed to delete article');
      setTips((prev) => prev.filter((t) => t._id !== id));
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Failed to delete article');
    } finally {
      setBusyId(null);
    }
  }

  const filtered = tips.filter((t) =>
    filter === 'all' ? true : filter === 'published' ? t.published : !t.published
  );
  const publishedCount = tips.filter((t) => t.published).length;
  const draftCount = tips.filter((t) => !t.published).length;

  return (
    <div>
      {/* Header */}
      <div className="mb-8 flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Blog</h1>
          <p className="mt-0.5 text-sm text-slate-500">Manage blog articles visible on the public website</p>
        </div>
        <Link
          href="/admin/health-tips/new"
          className="mt-3 inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-rose-500 to-pink-600 px-5 py-2.5 text-sm font-semibold text-white shadow-md shadow-rose-200 transition hover:shadow-rose-300 sm:mt-0"
        >
          <span className="text-base">+</span> New Article
        </Link>
      </div>

      {/* Stats */}
      <div className="mb-7 grid grid-cols-3 gap-2 sm:gap-4">
        {[
          { label: 'Total', value: tips.length, icon: 'fa-file-lines', color: 'text-rose-700' },
          { label: 'Published', value: publishedCount, icon: 'fa-globe', color: 'text-emerald-600' },
          { label: 'Drafts', value: draftCount, icon: 'fa-pen', color: 'text-amber-600' },
        ].map((s) => (
          <div key={s.label} className="admin-stat-card rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">{s.label}</p>
                <p className={`mt-1 text-3xl font-bold ${s.color}`}>{s.value}</p>
              </div>
              <span className={`admin-stat-icon admin-stat-icon--hide-small ${s.color}`} aria-hidden="true"><i className={`fas ${s.icon}`} /></span>
            </div>
          </div>
        ))}
      </div>

      {/* Filter Pills */}
      <div className="mb-5 flex gap-2">
        {(['all', 'published', 'draft'] as const).map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`rounded-full px-4 py-1.5 text-xs font-semibold transition ${
              filter === f
                ? 'bg-rose-600 text-white shadow'
                : 'border border-slate-200 bg-white text-slate-500 hover:bg-slate-50'
            }`}
          >
            {f.charAt(0).toUpperCase() + f.slice(1)}
          </button>
        ))}
      </div>

      {/* Loading */}
      {loading && (
        <div className="flex items-center justify-center py-24">
          <div className="flex flex-col items-center gap-3 text-slate-400">
            <div className="h-8 w-8 animate-spin rounded-full border-2 border-rose-300 border-t-rose-600" />
            <p className="text-sm">Loading articles…</p>
          </div>
        </div>
      )}

      {/* Error */}
      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          ⚠️ {error}
        </div>
      )}

      {/* Empty */}
      {!loading && !error && filtered.length === 0 && (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-200 bg-white py-24 text-center">
          <span className="text-5xl">📝</span>
          <p className="mt-4 text-base font-semibold text-slate-700">No articles found</p>
          <p className="mt-1 text-sm text-slate-400">
            {filter !== 'all' ? `No ${filter} articles yet.` : 'Create your first health tip article.'}
          </p>
          {filter === 'all' && (
            <Link
              href="/admin/health-tips/new"
              className="mt-5 inline-flex items-center gap-2 rounded-xl bg-rose-500 px-5 py-2 text-sm font-semibold text-white hover:bg-rose-600"
            >
              + New Article
            </Link>
          )}
        </div>
      )}

      {/* Articles List */}
      {!loading && !error && filtered.length > 0 && (
        <div className="space-y-3">
          {filtered.map((t) => (
            <div
              key={t._id}
              className={`group flex flex-col gap-3 rounded-2xl border border-slate-100 bg-white p-5 shadow-sm transition-all hover:border-rose-100 hover:shadow-md lg:flex-row lg:items-center ${
                busyId === t._id ? 'opacity-50' : ''
              }`}
            >
              {/* Icon */}
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-rose-400 to-pink-500 text-xl text-white shadow">
                📄
              </div>

              {/* Info */}
              <div className="flex-1 min-w-0">
                <p className="truncate font-semibold text-slate-800">{t.title}</p>
                <p className="mt-0.5 truncate text-xs text-slate-400">/blog/{t.slug}</p>
              </div>

              {/* Tag */}
              <span className={`shrink-0 rounded-full px-3 py-1 text-xs font-semibold ${tagColor(t.tag)}`}>
                {t.tag}
              </span>

              {/* Read time */}
              <div className="flex shrink-0 items-center gap-1 text-xs text-slate-400">
                {t.readMins && <><span>⏱</span> {t.readMins} min</>}
              </div>

              {/* Published badge */}
              <div>
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${
                    t.published
                      ? 'bg-emerald-50 text-emerald-700'
                      : 'bg-amber-50 text-amber-700'
                  }`}
                >
                  <span
                    className={`h-1.5 w-1.5 rounded-full ${
                      t.published ? 'bg-emerald-400' : 'bg-amber-400'
                    }`}
                  />
                  {t.published ? 'Published' : 'Draft'}
                </span>
              </div>

              {/* Date */}
              <p className="shrink-0 text-xs text-slate-400">
                {t.createdAt && new Date(t.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
              </p>

              {/* Actions */}
              <div className="flex shrink-0 items-center gap-2">
                {t.published && (
                  <Link
                    href={`/blog/${t.slug}`}
                    target="_blank"
                    className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-500 transition hover:bg-slate-50"
                  >
                    View
                  </Link>
                )}
                <button
                  type="button"
                  onClick={() => toggleVisibility(t)}
                  disabled={busyId === t._id}
                  className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition disabled:opacity-50 ${
                    t.published
                      ? 'border-amber-200 bg-amber-50 text-amber-700 hover:bg-amber-100'
                      : 'border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                  }`}
                >
                  {t.published ? 'Hide' : 'Unhide'}
                </button>
                <Link
                  href={`/admin/health-tips/${t._id}/edit`}
                  className="rounded-lg border border-rose-100 bg-rose-50 px-3 py-1.5 text-xs font-medium text-rose-600 transition hover:bg-rose-100"
                >
                  Edit
                </Link>
                <button
                  onClick={() => deleteTip(t._id)}
                  disabled={busyId === t._id}
                  className="rounded-lg border border-red-100 px-3 py-1.5 text-xs font-medium text-red-500 transition hover:bg-red-50 disabled:opacity-50"
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
