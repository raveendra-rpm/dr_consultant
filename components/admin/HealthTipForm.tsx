'use client';

import { useState, useEffect, useRef } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter } from 'next/navigation';
import { healthTipSchema } from '@/lib/validation';
import { z } from 'zod';
import Link from 'next/link';
import { marked } from 'marked';

/* ── helpers ─────────────────────────────────────────────────────────────── */
function generateSlug(title: string): string {
  return title
    .toLowerCase().trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .slice(0, 80);
}

const PREDEFINED_IMAGES = [
  '/images/reel1.jpg',
  '/images/reel2.jpg',
  '/images/reel5.jpg',
  '/images/reel6.jpg',
];

const TAGS = ['Pregnancy', 'Fertility', 'Gynecology', 'Nutrition', 'Wellness'];

type HTF = z.infer<typeof healthTipSchema>;

/* ── main component ──────────────────────────────────────────────────────── */
export default function HealthTipFormComponent({
  mode, healthTipId, defaultValues,
}: {
  mode: 'create' | 'edit';
  healthTipId?: string;
  defaultValues?: Partial<HTF>;
}) {
  const router = useRouter();
  const [serverError, setServerError] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [previewTab, setPreviewTab] = useState<'write' | 'preview'>('write');
  const fileInputRef = useRef<HTMLInputElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const slugManuallyEdited = useRef(false);

  const { register, handleSubmit, watch, setValue, formState: { errors, isSubmitting } } =
    useForm<HTF>({
      resolver: zodResolver(healthTipSchema),
      defaultValues: {
        title: '', slug: '', excerpt: '', content: '',
        tag: '', coverImage: '', readMins: 4, published: false,
        ...defaultValues,
      },
    });

  const published  = watch('published');
  const coverImage = watch('coverImage');
  const title      = watch('title');
  const content    = watch('content');
  const excerpt    = watch('excerpt');
  const tag        = watch('tag');

  useEffect(() => {
    if (mode === 'create' && !slugManuallyEdited.current)
      setValue('slug', generateSlug(title ?? ''), { shouldValidate: false });
  }, [title, mode, setValue]);

  const wordCount = (content || '').trim().split(/\s+/).filter(Boolean).length;
  const estMins   = Math.max(1, Math.ceil(wordCount / 200));
  const previewHtml = marked.parse(content || '_Your article content will appear here…_', { async: false }) as string;

  /* submit */
  async function onSubmit(data: HTF) {
    setServerError(null);
    try {
      const wc = data.content.trim().split(/\s+/).length || 0;
      const rm = Math.max(1, Math.ceil(wc / 200));
      const url    = mode === 'create' ? '/api/health-tips' : `/api/health-tips/${healthTipId}`;
      const method = mode === 'create' ? 'POST' : 'PATCH';
      const res  = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...data, readMins: rm }),
      });
      const json = await res.json();
      if (!res.ok) { setServerError(json.error || 'Something went wrong'); return; }
      router.push('/admin/health-tips');
      router.refresh();
    } catch { setServerError('Could not reach the server. Please try again.'); }
  }

  /* file upload */
  async function handleFileUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) { alert('Max 2 MB'); e.target.value = ''; return; }
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append('file', file);
      const res  = await fetch('/api/upload', { method: 'POST', body: fd });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Upload failed');
      setValue('coverImage', data.url, { shouldValidate: true });
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : 'Upload failed');
    } finally { setUploading(false); e.target.value = ''; }
  }

  /* markdown toolbar */
  const insertMd = (pre: string, suf = '') => {
    const ta = textareaRef.current;
    if (!ta) return;
    const s = ta.selectionStart, e = ta.selectionEnd, txt = ta.value;
    const sel = txt.substring(s, e) || (suf ? 'text' : '');
    setValue('content', txt.substring(0, s) + pre + sel + suf + txt.substring(e), { shouldValidate: true });
    setTimeout(() => { ta.focus(); ta.setSelectionRange(s + pre.length, s + pre.length + sel.length); }, 0);
  };

  /* ── JSX ─────────────────────────────────────────────────────────────── */
  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-[1fr_360px]">

        {/* ══════════════ LEFT COLUMN ══════════════ */}
        <div className="min-w-0 space-y-5">

          {/* ─── CARD: Meta Info ─── */}
          <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm">
            {/* card header */}
            <div className="border-b border-slate-100 bg-gradient-to-r from-rose-500 to-pink-600 px-6 py-4">
              <h2 className="text-sm font-bold text-white tracking-wide">Article Details</h2>
              <p className="mt-0.5 text-xs text-rose-100">Fill in the basic info for your health tip</p>
            </div>

            <div className="space-y-5 p-6">

              {/* Title */}
              <div>
                <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-500">
                  Title <span className="text-rose-500">*</span>
                </label>
                <input
                  {...register('title')}
                  placeholder="e.g. 5 Things to Know in Your First Trimester"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-medium text-slate-800 outline-none transition placeholder:text-slate-400 hover:border-slate-300 focus:border-rose-400 focus:bg-white focus:ring-4 focus:ring-rose-50"
                />
                {errors.title && <p className="mt-1.5 text-xs text-red-500">⚠ {errors.title.message}</p>}
              </div>

              {/* Slug */}
              <div>
                <div className="mb-1.5 flex items-center justify-between">
                  <label className="text-xs font-bold uppercase tracking-wider text-slate-500">URL Slug</label>
                  {mode === 'create' && (
                    <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[10px] font-bold text-emerald-700">✦ Auto-generated</span>
                  )}
                </div>
                <div className="flex overflow-hidden rounded-xl border border-slate-200 bg-slate-50 transition hover:border-slate-300 focus-within:border-rose-400 focus-within:bg-white focus-within:ring-4 focus-within:ring-rose-50">
                  <span className="flex items-center border-r border-slate-200 bg-slate-100 px-3 text-xs font-semibold text-slate-400 select-none">/blog/</span>
                  <input
                    {...register('slug')}
                    placeholder="your-article-slug"
                    onChange={(e) => { slugManuallyEdited.current = true; register('slug').onChange(e); }}
                    className="flex-1 border-0 bg-transparent px-3 py-3 text-sm text-slate-700 outline-none ring-0 focus:ring-0"
                  />
                </div>
                {errors.slug && <p className="mt-1.5 text-xs text-red-500">⚠ {errors.slug.message}</p>}
              </div>

              {/* Tag */}
              <div>
                <label className="mb-2 block text-xs font-bold uppercase tracking-wider text-slate-500">
                  Category <span className="text-rose-500">*</span>
                </label>
                <div className="mb-3 flex flex-wrap gap-2">
                  {TAGS.map((t) => (
                    <button
                      key={t} type="button"
                      onClick={() => setValue('tag', t, { shouldValidate: true })}
                      className={`rounded-full px-4 py-1.5 text-xs font-bold transition ${
                        tag === t
                          ? 'bg-gradient-to-r from-rose-500 to-pink-600 text-white shadow-md shadow-rose-200'
                          : 'border border-slate-200 bg-slate-50 text-slate-600 hover:border-rose-300 hover:text-rose-600'
                      }`}
                    >{t}</button>
                  ))}
                </div>
                <input {...register('tag')} placeholder="Or type a custom category…"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 hover:border-slate-300 focus:border-rose-400 focus:bg-white focus:ring-4 focus:ring-rose-50"
                />
                {errors.tag && <p className="mt-1.5 text-xs text-red-500">⚠ {errors.tag.message}</p>}
              </div>

              {/* Excerpt */}
              <div>
                <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-500">
                  Excerpt <span className="text-rose-500">*</span>
                </label>
                <p className="mb-2 text-xs text-slate-400">A short summary shown on the blog listing page</p>
                <textarea rows={2} {...register('excerpt')}
                  placeholder="A brief, engaging summary of the article…"
                  className="w-full resize-none rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 hover:border-slate-300 focus:border-rose-400 focus:bg-white focus:ring-4 focus:ring-rose-50"
                />
                {errors.excerpt && <p className="mt-1.5 text-xs text-red-500">⚠ {errors.excerpt.message}</p>}
              </div>
            </div>
          </div>

          {/* ─── CARD: Cover Image ─── */}
          <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm">
            <div className="border-b border-slate-100 bg-gradient-to-r from-violet-500 to-purple-600 px-6 py-4">
              <h2 className="text-sm font-bold text-white tracking-wide">Cover Image</h2>
              <p className="mt-0.5 text-xs text-violet-100">Max file size: 2 MB · JPG, PNG, WebP</p>
            </div>

            <div className="p-6">
              {/* Big preview */}
              <div className="relative mb-4 h-48 w-full overflow-hidden rounded-xl border border-slate-100 bg-slate-50">
                {coverImage ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={coverImage} alt="Cover" className="h-full w-full object-cover"
                    onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }} />
                ) : (
                  <div className="flex h-full flex-col items-center justify-center gap-2">
                    <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-slate-100">
                      <svg className="h-8 w-8 text-slate-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                          d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                      </svg>
                    </div>
                    <p className="text-xs font-medium text-slate-400">No image selected</p>
                  </div>
                )}
                {coverImage && (
                  <button type="button" onClick={() => setValue('coverImage', '')}
                    className="absolute right-2 top-2 rounded-full bg-black/50 p-1.5 text-white hover:bg-black/70">
                    <svg className="h-3.5 w-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                )}
              </div>

              {/* Upload + Presets row */}
              <div className="mb-4 grid grid-cols-5 gap-2.5">
                <button type="button" onClick={() => fileInputRef.current?.click()} disabled={uploading}
                  className="group col-span-1 flex flex-col items-center justify-center gap-1.5 rounded-xl border-2 border-dashed border-slate-200 bg-slate-50 py-4 transition hover:border-violet-400 hover:bg-violet-50 disabled:opacity-50"
                >
                  {uploading
                    ? <span className="h-5 w-5 animate-spin rounded-full border-2 border-violet-500 border-t-transparent" />
                    : <>
                        <svg className="h-6 w-6 text-slate-400 group-hover:text-violet-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
                        </svg>
                        <span className="text-[9px] font-bold uppercase tracking-wider text-slate-400 group-hover:text-violet-600">Upload</span>
                      </>
                  }
                </button>

                {PREDEFINED_IMAGES.map((img) => (
                  <button key={img} type="button"
                    onClick={() => setValue('coverImage', img, { shouldValidate: true })}
                    className={`relative col-span-1 h-full min-h-[72px] overflow-hidden rounded-xl border-2 transition ${
                      coverImage === img
                        ? 'border-violet-500 ring-2 ring-violet-200'
                        : 'border-transparent hover:border-slate-300'
                    }`}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={img} alt="Preset" className="h-full w-full object-cover transition duration-300 group-hover:scale-110" />
                    {coverImage === img && (
                      <div className="absolute inset-0 flex items-center justify-center bg-violet-500/20">
                        <div className="flex h-6 w-6 items-center justify-center rounded-full bg-white text-xs font-bold text-violet-600 shadow">✓</div>
                      </div>
                    )}
                  </button>
                ))}
              </div>

              <input type="file" accept="image/*" className="hidden" ref={fileInputRef} onChange={handleFileUpload} />

              <input {...register('coverImage')} placeholder="Or paste image URL (https://… or /images/…)"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 hover:border-slate-300 focus:border-violet-400 focus:bg-white focus:ring-4 focus:ring-violet-50"
              />
              {errors.coverImage && <p className="mt-1.5 text-xs text-red-500">⚠ {errors.coverImage.message}</p>}
            </div>
          </div>

          {/* ─── CARD: Content Editor ─── */}
          <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm">
            <div className="border-b border-slate-100 bg-gradient-to-r from-slate-700 to-slate-900 px-6 py-4">
              <h2 className="text-sm font-bold text-white tracking-wide">Article Content</h2>
              <p className="mt-0.5 text-xs text-slate-400">Markdown supported</p>
            </div>

            <div className="p-6">
              {/* Tabs + word count */}
              <div className="mb-3 flex items-center gap-2">
                {(['write', 'preview'] as const).map((tab) => (
                  <button key={tab} type="button" onClick={() => setPreviewTab(tab)}
                    className={`rounded-lg px-4 py-1.5 text-xs font-bold transition ${
                      previewTab === tab
                        ? 'bg-slate-900 text-white shadow-sm'
                        : 'border border-slate-200 text-slate-500 hover:bg-slate-50'
                    }`}
                  >
                    {tab === 'write' ? '✏ Write' : '👁 Preview'}
                  </button>
                ))}
                <span className="ml-auto text-xs font-medium text-slate-400">
                  {wordCount} words · {estMins} min read
                </span>
              </div>

              {previewTab === 'write' ? (
                <div className="overflow-hidden rounded-xl border border-slate-200">
                  {/* Toolbar */}
                  <div className="flex flex-wrap items-center gap-0.5 border-b border-slate-100 bg-slate-50 px-2 py-1.5">
                    {[
                      { label: 'B', cls: 'font-black', action: () => insertMd('**','**'), title:'Bold' },
                      { label: 'I', cls: 'italic',     action: () => insertMd('*','*'),   title:'Italic' },
                    ].map(b => (
                      <button key={b.label} type="button" title={b.title} onClick={b.action}
                        className={`rounded-md px-2.5 py-1 text-sm text-slate-600 hover:bg-slate-200 hover:text-slate-900 ${b.cls}`}
                      >{b.label}</button>
                    ))}
                    <div className="mx-1 h-4 w-px bg-slate-200" />
                    {[
                      { label:'H2', action:()=>insertMd('## ')  },
                      { label:'H3', action:()=>insertMd('### ') },
                    ].map(b => (
                      <button key={b.label} type="button" onClick={b.action}
                        className="rounded-md px-2.5 py-1 text-xs font-black text-slate-600 hover:bg-slate-200 hover:text-slate-900"
                      >{b.label}</button>
                    ))}
                    <div className="mx-1 h-4 w-px bg-slate-200" />
                    <button type="button" title="Link" onClick={() => insertMd('[','](https://)')}
                      className="rounded-md px-2.5 py-1 text-sm text-slate-600 hover:bg-slate-200">🔗</button>
                    <button type="button" title="Bullet list" onClick={() => insertMd('- ')}
                      className="rounded-md px-2.5 py-1 text-xs font-semibold text-slate-600 hover:bg-slate-200">• List</button>
                    <button type="button" title="Numbered" onClick={() => insertMd('1. ')}
                      className="rounded-md px-2.5 py-1 text-xs font-semibold text-slate-600 hover:bg-slate-200">1. List</button>
                    <button type="button" title="Quote" onClick={() => insertMd('> ')}
                      className="rounded-md px-2.5 py-1 text-sm text-slate-600 hover:bg-slate-200">❝</button>
                  </div>
                  <textarea rows={16}
                    {...register('content')}
                    ref={(e) => { register('content').ref(e); textareaRef.current = e; }}
                    placeholder="Write your full article here…"
                    className="w-full bg-white p-4 font-mono text-sm leading-relaxed text-slate-700 outline-none"
                  />
                </div>
              ) : (
                <div
                  className="min-h-64 rounded-xl border border-slate-100 bg-slate-50 p-5 prose prose-sm prose-slate prose-headings:font-bold prose-a:text-rose-600 max-w-none"
                  dangerouslySetInnerHTML={{ __html: previewHtml }}
                />
              )}
              {errors.content && <p className="mt-1.5 text-xs text-red-500">⚠ {errors.content.message}</p>}
            </div>
          </div>

          {/* ─── CARD: Publish ─── */}
          <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm">
            <div className={`border-b px-6 py-4 transition ${published ? 'border-emerald-100 bg-gradient-to-r from-emerald-500 to-teal-600' : 'border-slate-100 bg-gradient-to-r from-slate-600 to-slate-700'}`}>
              <h2 className="text-sm font-bold text-white tracking-wide">Publish Settings</h2>
              <p className="mt-0.5 text-xs text-white/70">Control article visibility</p>
            </div>

            <div className="p-6">
              <label className="flex cursor-pointer items-center gap-4 rounded-xl border border-slate-100 bg-slate-50 p-4 transition hover:bg-slate-100/70">
                <div className="relative shrink-0">
                  <input type="checkbox" {...register('published')} className="peer sr-only" />
                  <div className="h-7 w-12 rounded-full bg-slate-200 transition duration-200 peer-checked:bg-emerald-500" />
                  <div className="absolute left-0.5 top-0.5 h-6 w-6 rounded-full bg-white shadow-md transition-all duration-200 peer-checked:translate-x-5" />
                </div>
                <div>
                  <p className={`text-sm font-bold transition ${published ? 'text-emerald-700' : 'text-slate-600'}`}>
                    {published ? '🌐 Published — Visible on Website' : '✏️ Draft — Not visible publicly'}
                  </p>
                  <p className="mt-0.5 text-xs text-slate-400">
                    {published ? 'Anyone can read this article on the blog.' : 'Only you (admin) can see this.'}
                  </p>
                </div>
              </label>

              {serverError && (
                <div className="mt-4 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4">
                  <span className="text-lg">⚠️</span>
                  <p className="text-sm font-medium text-red-700">{serverError}</p>
                </div>
              )}

              <div className="mt-5 flex flex-wrap gap-3">
                <button type="submit" disabled={isSubmitting}
                  className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-rose-500 to-pink-600 px-8 py-3 text-sm font-bold text-white shadow-lg shadow-rose-200 transition hover:from-rose-600 hover:to-pink-700 hover:shadow-xl hover:shadow-rose-300 disabled:opacity-60"
                >
                  {isSubmitting
                    ? <><span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" /> Saving…</>
                    : <>{mode === 'create' ? '🚀 Publish Article' : '💾 Save Changes'}</>
                  }
                </button>
                <Link href="/admin/health-tips"
                  className="flex items-center rounded-xl border border-slate-200 px-6 py-3 text-sm font-semibold text-slate-500 transition hover:bg-slate-50"
                >Cancel</Link>
              </div>
            </div>
          </div>
        </div>

        {/* ══════════════ RIGHT: LIVE PREVIEW ══════════════ */}
        <div className="hidden xl:block">
          <div className="sticky top-6">
            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl shadow-slate-200/60">
              {/* Preview header */}
              <div className="flex items-center justify-between border-b border-slate-100 bg-slate-50 px-5 py-3.5">
                <span className="text-xs font-bold uppercase tracking-widest text-slate-500">Live Preview</span>
                <span className={`flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                  published ? 'bg-emerald-50 text-emerald-600' : 'bg-amber-50 text-amber-600'
                }`}>
                  <span className={`h-1.5 w-1.5 rounded-full ${published ? 'bg-emerald-500' : 'bg-amber-400'}`}/>
                  {published ? 'Published' : 'Draft'}
                </span>
              </div>

              {/* Scrollable content */}
              <div className="max-h-[calc(100vh-180px)] overflow-y-auto">
                {/* Hero */}
                <div className="h-44 w-full bg-slate-100">
                  {coverImage
                    ? // eslint-disable-next-line @next/next/no-img-element
                      <img src={coverImage} alt="Preview" className="h-full w-full object-cover"
                        onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }} />
                    : <div className="flex h-full items-center justify-center text-slate-300">
                        <svg className="h-12 w-12" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1}
                            d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                        </svg>
                      </div>
                  }
                </div>

                <div className="p-5">
                  <div className="mb-3 flex items-center gap-2">
                    {tag && <span className="rounded-full bg-rose-50 px-2.5 py-1 text-xs font-bold text-rose-600">{tag}</span>}
                    <span className="text-xs text-slate-400">{estMins} min read</span>
                  </div>
                  <h1 className="mb-2 text-lg font-black leading-snug text-slate-900">
                    {title || <span className="italic font-normal text-slate-300">Your Article Title</span>}
                  </h1>
                  {excerpt && <p className="mb-4 text-xs leading-relaxed text-slate-500">{excerpt}</p>}
                  <div className="mb-4 border-t border-slate-100" />
                  <div
                    className="prose prose-xs prose-slate prose-headings:font-bold prose-a:text-rose-600 max-w-none"
                    dangerouslySetInnerHTML={{ __html: previewHtml }}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

      </div>
    </form>
  );
}
