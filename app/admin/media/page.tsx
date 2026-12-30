'use client';

import { useEffect, useState } from 'react';
import { DEFAULT_HERO_IMAGE, normalizeVideoEmbedUrl } from '@/lib/siteMediaUtils';

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('Failed to read image file'));
    reader.readAsDataURL(file);
  });
}

export default function AdminMediaPage() {
  const [heroImage, setHeroImage] = useState(DEFAULT_HERO_IMAGE);
  const [doctorVideoUrl, setDoctorVideoUrl] = useState('');
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [savedMsg, setSavedMsg] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const res = await fetch('/api/site-settings');
        const json = await res.json();
        if (!res.ok) throw new Error(json.error || 'Failed to load settings');
        if (!active) return;
        setHeroImage(json.settings?.heroImage || DEFAULT_HERO_IMAGE);
        setDoctorVideoUrl(json.settings?.doctorVideoUrl || '');
      } catch (err) {
        if (active) setError(err instanceof Error ? err.message : 'Failed to load settings');
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  async function handleImageUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    if (file.size > 1.5 * 1024 * 1024) {
      setError('Image size must be under 1.5 MB.');
      return;
    }

    setUploading(true);
    setError(null);
    setSavedMsg(null);
    try {
      const formData = new FormData();
      formData.append('file', file);
      const res = await fetch('/api/upload', { method: 'POST', body: formData });
      if (res.ok) {
        const json = await res.json();
        if (json.url) {
          setHeroImage(json.url);
          return;
        }
      }
      // Fallback for serverless read-only environments (e.g. Vercel)
      const dataUrl = await readFileAsDataUrl(file);
      setHeroImage(dataUrl);
    } catch {
      try {
        const dataUrl = await readFileAsDataUrl(file);
        setHeroImage(dataUrl);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Image upload failed');
      }
    } finally {
      setUploading(false);
    }
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);
    setSavedMsg(null);
    try {
      const res = await fetch('/api/site-settings', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          heroImage: heroImage.trim(),
          doctorVideoUrl: doctorVideoUrl.trim(),
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Failed to save changes');
      setHeroImage(json.settings.heroImage);
      setDoctorVideoUrl(json.settings.doctorVideoUrl);
      setSavedMsg('Hero image & Meet Dr. Divya Singh video updated successfully.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save changes');
    } finally {
      setSaving(false);
    }
  }

  const previewEmbedUrl = doctorVideoUrl.trim() ? normalizeVideoEmbedUrl(doctorVideoUrl) : '';

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-slate-800">Hero &amp; Video</h1>
        <p className="mt-0.5 text-sm text-slate-500">
          Update the homepage hero portrait image and the &ldquo;Meet Dr. Divya Singh&rdquo; introduction video.
        </p>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-24">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-rose-300 border-t-rose-600" />
        </div>
      ) : (
        <form onSubmit={handleSave} className="space-y-6">
          {error && (
            <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
              ⚠️ {error}
            </div>
          )}
          {savedMsg && (
            <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm font-medium text-emerald-700">
              ✓ {savedMsg}
            </div>
          )}

          {/* Hero Image Card */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex flex-col gap-6 md:flex-row md:items-start">
              <div className="flex-1 space-y-4">
                <div>
                  <h2 className="text-base font-semibold text-slate-800">Homepage Hero Image</h2>
                  <p className="mt-0.5 text-xs text-slate-500">
                    Upload a new portrait photo (max 1.5 MB) or paste an image URL.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-rose-600 px-4 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-rose-700">
                    <i className="fas fa-upload" aria-hidden="true" />
                    {uploading ? 'Uploading…' : 'Upload Photo'}
                    <input
                      type="file"
                      accept="image/png,image/jpeg,image/webp"
                      onChange={handleImageUpload}
                      disabled={uploading}
                      className="hidden"
                    />
                  </label>

                  <button
                    type="button"
                    onClick={() => {
                      setHeroImage(DEFAULT_HERO_IMAGE);
                      setSavedMsg(null);
                    }}
                    className="rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-600 transition hover:bg-slate-50"
                  >
                    Reset to Default
                  </button>
                </div>

                <div>
                  <label htmlFor="heroImageUrl" className="mb-1.5 block text-xs font-semibold text-slate-600">
                    Image Path or HTTPS URL
                  </label>
                  <input
                    id="heroImageUrl"
                    type="text"
                    value={heroImage}
                    onChange={(e) => {
                      setHeroImage(e.target.value);
                      setSavedMsg(null);
                    }}
                    placeholder="/assets/dr_divya.jpeg or https://..."
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs text-slate-800 outline-none focus:border-rose-400 focus:bg-white focus:ring-2 focus:ring-rose-100"
                  />
                </div>
              </div>

              <div className="w-full shrink-0 md:w-52">
                <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-400">Preview</p>
                <div className="overflow-hidden rounded-2xl border border-slate-200 bg-slate-50">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={heroImage || DEFAULT_HERO_IMAGE}
                    alt="Hero preview"
                    className="h-56 w-full object-cover"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Meet Dr. Divya Singh Video Card */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="space-y-4">
              <div>
                <h2 className="text-base font-semibold text-slate-800">Meet Dr. Divya Singh — Video URL</h2>
                <p className="mt-0.5 text-xs text-slate-500">
                  Paste a YouTube link, YouTube Shorts link, Vimeo link, Google Drive share link, or any embed URL. Leave empty to hide the video.
                </p>
              </div>

              <div className="flex flex-col gap-2 sm:flex-row">
                <input
                  type="url"
                  value={doctorVideoUrl}
                  onChange={(e) => {
                    setDoctorVideoUrl(e.target.value);
                    setSavedMsg(null);
                  }}
                  placeholder="https://www.youtube.com/watch?v=... or https://youtu.be/..."
                  className="flex-1 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs text-slate-800 outline-none focus:border-rose-400 focus:bg-white focus:ring-2 focus:ring-rose-100"
                />
                {doctorVideoUrl && (
                  <button
                    type="button"
                    onClick={() => {
                      setDoctorVideoUrl('');
                      setSavedMsg(null);
                    }}
                    className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-medium text-slate-600 transition hover:bg-slate-50"
                  >
                    Clear
                  </button>
                )}
              </div>

              {previewEmbedUrl && /^https?:\/\//i.test(previewEmbedUrl) && (
                <div>
                  <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
                    Video Embed Preview
                  </p>
                  <div className="aspect-video w-full max-w-xl overflow-hidden rounded-2xl border border-slate-200 bg-black">
                    <iframe
                      src={previewEmbedUrl}
                      title="Meet Dr. Divya Singh Preview"
                      className="h-full w-full border-0"
                      allow="autoplay; encrypted-media; picture-in-picture"
                      allowFullScreen
                    />
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={saving || uploading}
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-rose-500 to-pink-600 px-6 py-2.5 text-sm font-semibold text-white shadow-md shadow-rose-200 transition hover:shadow-rose-300 disabled:opacity-50"
            >
              {saving ? 'Saving…' : 'Save Changes'}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
