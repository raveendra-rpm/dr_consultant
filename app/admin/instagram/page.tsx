'use client';

import { useEffect, useRef, useState } from 'react';

type InstagramPost = {
  _id: string;
  url: string;
  title: string;
  thumbnail: string;
  order: number;
  published: boolean;
  createdAt?: string;
};

type InstagramSettings = {
  handle: string;
  profileUrl: string;
};

const KNOWN_THUMBNAIL_CODES = [
  'DgZ4DmlSqR6',
  'Df92aShyOMW',
  'DcS1eFjRdcU',
  'DcQ3z19RoME',
  'Da0D8IXSRcE',
  'DbvbNB_lEtW',
  'Dc3ROaUxlI6',
  'DcC3x3Mip1F',
  'DeWQtTmS3b5',
  'DffF-u0RqoN',
  'DZu88qTyTjt',
];

const KNOWN_THUMBNAIL_SET = new Set(KNOWN_THUMBNAIL_CODES);

function extractShortcode(rawUrl: string): string | null {
  const match = rawUrl.match(/instagram\.com\/(?:reel|reels|p|tv)\/([A-Za-z0-9_-]+)/i);
  return match?.[1] ?? null;
}

export default function AdminInstagramPage() {
  const [posts, setPosts] = useState<InstagramPost[]>([]);
  const [settings, setSettings] = useState<InstagramSettings>({
    handle: '@dr.divya.singh__',
    profileUrl: 'https://www.instagram.com/dr.divya.singh__/',
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<'all' | 'published' | 'hidden'>('all');
  const [busyId, setBusyId] = useState<string | null>(null);

  // Profile settings state
  const [savingSettings, setSavingSettings] = useState(false);
  const [settingsNotice, setSettingsNotice] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Add / Edit post form state
  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [url, setUrl] = useState('');
  const [title, setTitle] = useState('');
  const [thumbnail, setThumbnail] = useState('');
  const [published, setPublished] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const formRef = useRef<HTMLDivElement>(null);

  async function load() {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/instagram?all=1');
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Failed to load Instagram links');
      setPosts(json.posts ?? []);
      if (json.settings) {
        setSettings({
          handle: json.settings.handle || '@dr.divya.singh__',
          profileUrl: json.settings.profileUrl || 'https://www.instagram.com/dr.divya.singh__/',
        });
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load Instagram links');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  function openAddForm() {
    setEditingId(null);
    setUrl('');
    setTitle('');
    setThumbnail('');
    setPublished(true);
    setFormError(null);
    setFormOpen(true);
    setTimeout(() => formRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' }), 50);
  }

  function openEditForm(post: InstagramPost) {
    setEditingId(post._id);
    setUrl(post.url);
    setTitle(post.title);
    setThumbnail(post.thumbnail ?? '');
    setPublished(post.published);
    setFormError(null);
    setFormOpen(true);
    setTimeout(() => formRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' }), 50);
  }

  function closeForm() {
    setFormOpen(false);
    setEditingId(null);
    setFormError(null);
  }

  function handleUrlChange(nextUrl: string) {
    setUrl(nextUrl);
    if (!thumbnail) {
      const code = extractShortcode(nextUrl);
      if (code && KNOWN_THUMBNAIL_SET.has(code)) {
        setThumbnail(`/images/instagram/${code}.jpg`);
      }
    }
  }

  async function handleFileUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      alert('Thumbnail image must be smaller than 2 MB');
      e.target.value = '';
      return;
    }
    setUploading(true);
    setFormError(null);
    try {
      const fd = new FormData();
      fd.append('file', file);
      const res = await fetch('/api/upload', { method: 'POST', body: fd });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Upload failed');
      setThumbnail(data.url);
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Failed to upload image');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  }

  async function handleSubmitPost(e: React.FormEvent) {
    e.preventDefault();
    setFormError(null);
    setSubmitting(true);
    try {
      const endpoint = editingId ? `/api/instagram/${editingId}` : '/api/instagram';
      const method = editingId ? 'PATCH' : 'POST';
      const res = await fetch(endpoint, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          url: url.trim(),
          title: title.trim(),
          thumbnail: thumbnail.trim(),
          published,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setFormError(json.error || 'Could not save Instagram link');
        return;
      }

      if (editingId) {
        setPosts((prev) => prev.map((p) => (p._id === editingId ? json.post : p)));
      } else {
        setPosts((prev) => [...prev, json.post]);
      }
      closeForm();
    } catch {
      setFormError('Could not reach the server. Please try again.');
    } finally {
      setSubmitting(false);
    }
  }

  async function togglePublished(post: InstagramPost) {
    setBusyId(post._id);
    try {
      const res = await fetch(`/api/instagram/${post._id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ published: !post.published }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Failed to update visibility');
      setPosts((prev) => prev.map((p) => (p._id === post._id ? json.post : p)));
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Failed to update visibility');
    } finally {
      setBusyId(null);
    }
  }

  async function deletePost(id: string) {
    if (!confirm('Delete this Instagram link? This cannot be undone.')) return;
    setBusyId(id);
    try {
      const res = await fetch(`/api/instagram/${id}`, { method: 'DELETE' });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Failed to delete link');
      setPosts((prev) => prev.filter((p) => p._id !== id));
      if (editingId === id) closeForm();
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Failed to delete link');
    } finally {
      setBusyId(null);
    }
  }

  async function movePost(index: number, direction: -1 | 1) {
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= posts.length) return;

    const reordered = [...posts];
    const [moved] = reordered.splice(index, 1);
    reordered.splice(targetIndex, 0, moved);
    const updatedWithOrder = reordered.map((p, idx) => ({ ...p, order: idx }));

    const previous = posts;
    setPosts(updatedWithOrder);
    setBusyId(moved._id);
    try {
      const res = await fetch('/api/instagram', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ orderedIds: updatedWithOrder.map((p) => p._id) }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Failed to reorder links');
    } catch (err) {
      setPosts(previous);
      alert(err instanceof Error ? err.message : 'Failed to reorder links');
    } finally {
      setBusyId(null);
    }
  }

  async function handleSaveSettings(e: React.FormEvent) {
    e.preventDefault();
    setSavingSettings(true);
    setSettingsNotice(null);
    try {
      const res = await fetch('/api/instagram/settings', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(settings),
      });
      const json = await res.json();
      if (!res.ok) {
        setSettingsNotice({ type: 'error', text: json.error || 'Failed to save profile link' });
        return;
      }
      setSettings(json.settings);
      setSettingsNotice({ type: 'success', text: 'Instagram profile link saved and updated on the website.' });
    } catch {
      setSettingsNotice({ type: 'error', text: 'Could not reach the server. Please try again.' });
    } finally {
      setSavingSettings(false);
    }
  }

  const visibleCount = posts.filter((p) => p.published).length;
  const hiddenCount = posts.length - visibleCount;
  const filteredPosts = posts.filter((p) =>
    filter === 'all' ? true : filter === 'published' ? p.published : !p.published,
  );

  return (
    <div>
      {/* Header */}
      <div className="mb-8 flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Instagram</h1>
          <p className="mt-0.5 text-sm text-slate-500">
            Manage Instagram reel links and profile button shown in &ldquo;Discover us on Instagram&rdquo;
          </p>
        </div>
        <button
          type="button"
          onClick={openAddForm}
          className="mt-3 inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-rose-500 to-pink-600 px-5 py-2.5 text-sm font-semibold text-white shadow-md shadow-rose-200 transition hover:shadow-rose-300 sm:mt-0"
        >
          <span className="text-base">+</span> Add Instagram Link
        </button>
      </div>

      {/* Stats */}
      <div className="mb-7 grid grid-cols-3 gap-2 sm:gap-4">
        {[
          { label: 'Total Links', value: posts.length, icon: 'fab fa-instagram', color: 'text-rose-700' },
          { label: 'Visible', value: visibleCount, icon: 'fas fa-globe', color: 'text-emerald-600' },
          { label: 'Hidden', value: hiddenCount, icon: 'fas fa-eye-slash', color: 'text-amber-600' },
        ].map((s) => (
          <div key={s.label} className="admin-stat-card rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">{s.label}</p>
                <p className={`mt-1 text-3xl font-bold ${s.color}`}>{s.value}</p>
              </div>
              <span className={`admin-stat-icon admin-stat-icon--hide-small ${s.color}`} aria-hidden="true">
                <i className={s.icon} />
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* Profile / Follow Button Settings */}
      <form
        onSubmit={handleSaveSettings}
        className="mb-7 overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 bg-slate-50 px-5 py-3.5">
          <div>
            <h2 className="text-sm font-bold text-slate-800">Instagram Profile &amp; Follow Button</h2>
            <p className="text-xs text-slate-500">Controls the @handle label and &ldquo;Follow&rdquo; button link on the homepage</p>
          </div>
          <button
            type="submit"
            disabled={savingSettings}
            className="rounded-xl bg-rose-600 px-4 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-rose-700 disabled:opacity-60"
          >
            {savingSettings ? 'Saving…' : 'Save Profile'}
          </button>
        </div>

        <div className="grid grid-cols-1 gap-4 p-5 md:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-500">
              Instagram Handle
            </label>
            <input
              type="text"
              value={settings.handle}
              onChange={(e) => setSettings((prev) => ({ ...prev, handle: e.target.value }))}
              placeholder="@dr.divya.singh__"
              required
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm text-slate-800 outline-none transition focus:border-rose-400 focus:bg-white focus:ring-4 focus:ring-rose-50"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-500">
              Instagram Profile Link
            </label>
            <input
              type="url"
              value={settings.profileUrl}
              onChange={(e) => setSettings((prev) => ({ ...prev, profileUrl: e.target.value }))}
              placeholder="https://www.instagram.com/dr.divya.singh__/"
              required
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm text-slate-800 outline-none transition focus:border-rose-400 focus:bg-white focus:ring-4 focus:ring-rose-50"
            />
          </div>
        </div>

        {settingsNotice && (
          <div
            className={`mx-5 mb-4 rounded-xl border px-4 py-2.5 text-xs font-medium ${
              settingsNotice.type === 'success'
                ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                : 'border-red-200 bg-red-50 text-red-700'
            }`}
          >
            {settingsNotice.text}
          </div>
        )}
      </form>

      {/* Add / Edit Instagram Link Form */}
      {formOpen && (
        <div
          ref={formRef}
          className="mb-7 overflow-hidden rounded-2xl border border-rose-200 bg-white shadow-md"
        >
          <div className="flex items-center justify-between border-b border-slate-100 bg-gradient-to-r from-rose-500 to-pink-600 px-6 py-4">
            <div>
              <h2 className="text-sm font-bold tracking-wide text-white">
                {editingId ? 'Edit Instagram Link' : 'Add New Instagram Link'}
              </h2>
              <p className="mt-0.5 text-xs text-rose-100">
                Paste any Instagram reel or post URL to display it in the &ldquo;Discover us on Instagram&rdquo; grid
              </p>
            </div>
            <button
              type="button"
              onClick={closeForm}
              className="rounded-lg bg-white/15 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-white/25"
            >
              Close
            </button>
          </div>

          <form onSubmit={handleSubmitPost} className="grid grid-cols-1 gap-6 p-6 lg:grid-cols-[1fr_220px]">
            <div className="space-y-5">
              {/* URL */}
              <div>
                <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-500">
                  Instagram Link (Reel / Post URL) <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  value={url}
                  onChange={(e) => handleUrlChange(e.target.value)}
                  placeholder="https://www.instagram.com/reel/DgZ4DmlSqR6/"
                  required
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-medium text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-rose-400 focus:bg-white focus:ring-4 focus:ring-rose-50"
                />
              </div>

              {/* Title */}
              <div>
                <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-500">
                  Title / Caption <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Welcoming a Baby Boy"
                  required
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-medium text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-rose-400 focus:bg-white focus:ring-4 focus:ring-rose-50"
                />
              </div>

              {/* Thumbnail */}
              <div>
                <div className="mb-1.5 flex items-center justify-between">
                  <label className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    Thumbnail Image (Optional)
                  </label>
                  {thumbnail && (
                    <button
                      type="button"
                      onClick={() => setThumbnail('')}
                      className="text-xs font-semibold text-rose-600 hover:underline"
                    >
                      Clear thumbnail
                    </button>
                  )}
                </div>

                <div className="mb-3 flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    disabled={uploading}
                    className="inline-flex items-center gap-2 rounded-xl border border-dashed border-rose-300 bg-rose-50 px-4 py-2 text-xs font-semibold text-rose-700 transition hover:bg-rose-100 disabled:opacity-50"
                  >
                    <i className="fas fa-upload" aria-hidden="true" />
                    {uploading ? 'Uploading…' : 'Upload Thumbnail (Max 2 MB)'}
                  </button>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={handleFileUpload}
                  />
                  <span className="text-xs text-slate-400">
                    Or paste an image URL below, or leave blank for a styled Instagram card.
                  </span>
                </div>

                <input
                  type="text"
                  value={thumbnail}
                  onChange={(e) => setThumbnail(e.target.value)}
                  placeholder="/images/instagram/DgZ4DmlSqR6.jpg or https://..."
                  className="mb-3 w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-rose-400 focus:bg-white focus:ring-4 focus:ring-rose-50"
                />

                {/* Existing gallery presets */}
                <div>
                  <p className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                    Quick Pick Existing Thumbnails
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {KNOWN_THUMBNAIL_CODES.map((code) => {
                      const path = `/images/instagram/${code}.jpg`;
                      const selected = thumbnail === path;
                      return (
                        <button
                          key={code}
                          type="button"
                          onClick={() => setThumbnail(path)}
                          title={code}
                          className={`relative h-14 w-10 overflow-hidden rounded-lg border-2 transition ${
                            selected
                              ? 'border-rose-600 ring-2 ring-rose-200'
                              : 'border-slate-200 hover:border-rose-300'
                          }`}
                        >
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img src={path} alt={code} className="h-full w-full object-cover" />
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Visibility */}
              <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-slate-100 bg-slate-50 p-3.5">
                <input
                  type="checkbox"
                  checked={published}
                  onChange={(e) => setPublished(e.target.checked)}
                  className="h-4 w-4 accent-rose-600"
                />
                <div>
                  <p className="text-sm font-semibold text-slate-800">
                    {published ? 'Visible on homepage' : 'Hidden from homepage'}
                  </p>
                  <p className="text-xs text-slate-400">
                    Uncheck to temporarily hide this link without deleting it
                  </p>
                </div>
              </label>

              {formError && (
                <div className="rounded-xl border border-red-200 bg-red-50 p-3.5 text-xs font-medium text-red-700">
                  ⚠️ {formError}
                </div>
              )}

              <div className="flex flex-wrap gap-3">
                <button
                  type="submit"
                  disabled={submitting || uploading}
                  className="rounded-xl bg-gradient-to-r from-rose-500 to-pink-600 px-6 py-2.5 text-sm font-semibold text-white shadow-md shadow-rose-200 transition hover:shadow-rose-300 disabled:opacity-60"
                >
                  {submitting ? 'Saving…' : editingId ? 'Save Changes' : 'Add Link'}
                </button>
                <button
                  type="button"
                  onClick={closeForm}
                  className="rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
                >
                  Cancel
                </button>
              </div>
            </div>

            {/* Live 9:16 Preview */}
            <div className="flex flex-col items-center">
              <p className="mb-2 text-xs font-bold uppercase tracking-wider text-slate-400">Card Preview</p>
              <div className="relative aspect-[9/16] w-full max-w-[190px] overflow-hidden rounded-xl border border-slate-200 bg-slate-100 shadow-sm">
                {thumbnail ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={thumbnail} alt={title || 'Preview'} className="h-full w-full object-cover" />
                ) : (
                  <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-gradient-to-br from-[#7e3878] via-[#b8487a] to-[#e6683c] p-4 text-center text-white">
                    <i className="fab fa-instagram text-3xl" aria-hidden="true" />
                    <span className="line-clamp-3 text-xs font-semibold leading-snug">
                      {title || 'Instagram Reel'}
                    </span>
                  </div>
                )}
                <span
                  className="absolute right-2 top-2 grid h-7 w-7 place-items-center rounded-full bg-black/60 text-[10px] text-white"
                  aria-hidden="true"
                >
                  <i className="fas fa-play" />
                </span>
              </div>
            </div>
          </form>
        </div>
      )}

      {/* Filter Pills */}
      <div className="mb-5 flex gap-2">
        {(
          [
            { key: 'all', label: 'All' },
            { key: 'published', label: 'Visible' },
            { key: 'hidden', label: 'Hidden' },
          ] as const
        ).map((f) => (
          <button
            key={f.key}
            type="button"
            onClick={() => setFilter(f.key)}
            className={`rounded-full px-4 py-1.5 text-xs font-semibold transition ${
              filter === f.key
                ? 'bg-rose-600 text-white shadow'
                : 'border border-slate-200 bg-white text-slate-500 hover:bg-slate-50'
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {/* Loading */}
      {loading && (
        <div className="flex items-center justify-center py-24">
          <div className="flex flex-col items-center gap-3 text-slate-400">
            <div className="h-8 w-8 animate-spin rounded-full border-2 border-rose-300 border-t-rose-600" />
            <p className="text-sm">Loading Instagram links…</p>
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
      {!loading && !error && filteredPosts.length === 0 && (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-200 bg-white py-20 text-center">
          <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-50 text-2xl text-rose-600">
            <i className="fab fa-instagram" aria-hidden="true" />
          </span>
          <p className="mt-4 text-base font-semibold text-slate-700">No Instagram links found</p>
          <p className="mt-1 text-sm text-slate-400">
            {filter !== 'all'
              ? `No ${filter === 'published' ? 'visible' : 'hidden'} links yet.`
              : 'Add your first Instagram reel or post link to show it on the homepage.'}
          </p>
          {filter === 'all' && (
            <button
              type="button"
              onClick={openAddForm}
              className="mt-5 inline-flex items-center gap-2 rounded-xl bg-rose-600 px-5 py-2 text-sm font-semibold text-white hover:bg-rose-700"
            >
              + Add Instagram Link
            </button>
          )}
        </div>
      )}

      {/* Instagram Links List */}
      {!loading && !error && filteredPosts.length > 0 && (
        <div className="space-y-3">
          {filteredPosts.map((post, idx) => {
            const isBusy = busyId === post._id;
            return (
              <div
                key={post._id}
                className={`flex flex-col gap-4 rounded-2xl border border-slate-100 bg-white p-4 shadow-sm transition-all hover:border-rose-100 hover:shadow-md md:flex-row md:items-center ${
                  isBusy ? 'opacity-50' : ''
                }`}
              >
                {/* Thumbnail */}
                <div className="relative h-20 w-12 shrink-0 overflow-hidden rounded-xl border border-slate-100 bg-slate-100">
                  {post.thumbnail ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={post.thumbnail} alt={post.title} className="h-full w-full object-cover" />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#7e3878] to-[#e6683c] text-white">
                      <i className="fab fa-instagram" aria-hidden="true" />
                    </div>
                  )}
                </div>

                {/* Title & Link */}
                <div className="min-w-0 flex-1">
                  <p className="truncate font-semibold text-slate-800">{post.title}</p>
                  <a
                    href={post.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-0.5 block truncate text-xs text-rose-600 hover:underline"
                  >
                    {post.url}
                  </a>
                </div>

                {/* Visibility Toggle */}
                <div>
                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => togglePublished(post)}
                    title="Click to toggle visibility on homepage"
                    className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold transition ${
                      post.published
                        ? 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                        : 'bg-amber-50 text-amber-700 hover:bg-amber-100'
                    }`}
                  >
                    <span
                      className={`h-1.5 w-1.5 rounded-full ${
                        post.published ? 'bg-emerald-400' : 'bg-amber-400'
                      }`}
                    />
                    {post.published ? 'Visible' : 'Hidden'}
                  </button>
                </div>

                {/* Reorder buttons (only when showing All) */}
                {filter === 'all' && posts.length > 1 && (
                  <div className="flex shrink-0 items-center gap-1">
                    <button
                      type="button"
                      disabled={isBusy || idx === 0}
                      onClick={() => movePost(idx, -1)}
                      aria-label={`Move ${post.title} up`}
                      className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-500 transition hover:bg-slate-50 disabled:opacity-35"
                    >
                      ↑
                    </button>
                    <button
                      type="button"
                      disabled={isBusy || idx === posts.length - 1}
                      onClick={() => movePost(idx, 1)}
                      aria-label={`Move ${post.title} down`}
                      className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-500 transition hover:bg-slate-50 disabled:opacity-35"
                    >
                      ↓
                    </button>
                  </div>
                )}

                {/* Actions */}
                <div className="flex shrink-0 items-center gap-2">
                  <a
                    href={post.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-500 transition hover:bg-slate-50"
                  >
                    Open
                  </a>
                  <button
                    type="button"
                    onClick={() => openEditForm(post)}
                    className="rounded-lg border border-rose-100 bg-rose-50 px-3 py-1.5 text-xs font-medium text-rose-600 transition hover:bg-rose-100"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => deletePost(post._id)}
                    className="rounded-lg border border-red-100 px-3 py-1.5 text-xs font-medium text-red-500 transition hover:bg-red-50 disabled:opacity-50"
                  >
                    Delete
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
