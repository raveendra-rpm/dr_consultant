'use client';

import { useState, useEffect, useRef, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Editor } from '@tinymce/tinymce-react';

const DEFAULT_CATEGORIES = [
  'Pregnancy',
  'Fertility',
  'Gynecology',
  'PCOS',
  'Nutrition',
  'Wellness',
];

const tinyCloudKey = process.env.NEXT_PUBLIC_TINYMCE_API_KEY;

function generateSlug(title: string): string {
  return title
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 80);
}

function toDateInputValue(value?: string | Date): string {
  const date = value ? new Date(value) : new Date();
  if (Number.isNaN(date.getTime())) return new Date().toISOString().slice(0, 10);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function htmlToPlainText(html: string): string {
  return html
    .replace(/<\/p\s*>|<br\s*\/?\s*>|<\/li\s*>|<\/h[1-6]\s*>/gi, ' ')
    .replace(/<[^>]*>/g, ' ')
    .replace(/&nbsp;|&#160;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/\s+/g, ' ')
    .trim();
}

export type HealthTipFormDefaults = {
  title?: string;
  slug?: string;
  author?: string;
  excerpt?: string;
  content?: string;
  contentFormat?: 'markdown' | 'html';
  tag?: string;
  coverImage?: string;
  featuredImageAlt?: string;
  readMins?: number;
  published?: boolean;
  publishedAt?: string;
  seoTitle?: string;
  seoDescription?: string;
  canonicalUrl?: string;
  focusKeywords?: string[];
  noIndex?: boolean;
};

export default function HealthTipFormComponent({
  mode,
  healthTipId,
  defaultValues,
}: {
  mode: 'create' | 'edit';
  healthTipId?: string;
  defaultValues?: HealthTipFormDefaults;
}) {
  const router = useRouter();

  // Core article fields
  const [title, setTitle] = useState(defaultValues?.title ?? '');
  const [slug, setSlug] = useState(defaultValues?.slug ?? '');
  const [author, setAuthor] = useState(defaultValues?.author ?? 'Dr. Divya Singh');
  const [excerpt, setExcerpt] = useState(defaultValues?.excerpt ?? '');
  const [content, setContent] = useState(defaultValues?.content ?? '');

  // Featured image
  const [coverImage, setCoverImage] = useState(defaultValues?.coverImage ?? '');
  const [featuredImageAlt, setFeaturedImageAlt] = useState(defaultValues?.featuredImageAlt ?? '');
  const [showImageUrlInput, setShowImageUrlInput] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [dragActive, setDragActive] = useState(false);

  // SEO intelligence
  const [focusKeywords, setFocusKeywords] = useState<string[]>(defaultValues?.focusKeywords ?? []);
  const [keywordDraft, setKeywordDraft] = useState('');
  const [seoDescription, setSeoDescription] = useState(defaultValues?.seoDescription ?? '');
  const [canonicalUrl, setCanonicalUrl] = useState(defaultValues?.canonicalUrl ?? '');

  // Publishing & category
  const [publishedAt, setPublishedAt] = useState(toDateInputValue(defaultValues?.publishedAt));
  const [categories, setCategories] = useState<string[]>(() => {
    const initialTag = defaultValues?.tag?.trim();
    if (initialTag && !DEFAULT_CATEGORIES.includes(initialTag)) {
      return [...DEFAULT_CATEGORIES, initialTag];
    }
    return DEFAULT_CATEGORIES;
  });
  const [tag, setTag] = useState(defaultValues?.tag ?? '');
  const [addingCategory, setAddingCategory] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState('');
  const [published, setPublished] = useState(
    defaultValues?.published !== undefined ? defaultValues.published : true,
  );

  // Editor & preview UI states
  const [viewport, setViewport] = useState<'desktop' | 'tablet' | 'mobile'>('desktop');
  const [editorMode, setEditorMode] = useState<'edit' | 'preview'>('edit');
  const [sourceFallback, setSourceFallback] = useState(!tinyCloudKey);
  const [fullPreviewOpen, setFullPreviewOpen] = useState(false);
  const [fullPreviewDevice, setFullPreviewDevice] = useState<'desktop' | 'tablet' | 'mobile'>('desktop');
  const [siteHost, setSiteHost] = useState('DRDIVYASINGH.COM');

  // Form status
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const slugManuallyEdited = useRef(mode === 'edit' && Boolean(defaultValues?.slug));
  const fileInputRef = useRef<HTMLInputElement>(null);
  const excerptEditorRef = useRef<HTMLDivElement>(null);
  const excerptInitialized = useRef(false);

  // Set site host for social preview
  useEffect(() => {
    if (typeof window !== 'undefined' && window.location.hostname) {
      const host = window.location.hostname;
      if (host !== 'localhost' && host !== '127.0.0.1') {
        setSiteHost(host.toUpperCase());
      }
    }
  }, []);

  // Initialize contentEditable excerpt once
  useEffect(() => {
    if (excerptEditorRef.current && !excerptInitialized.current) {
      excerptEditorRef.current.innerHTML = defaultValues?.excerpt ?? '';
      excerptInitialized.current = true;
    }
  }, [defaultValues?.excerpt]);

  // Auto-generate slug from title in create mode
  useEffect(() => {
    if (mode === 'create' && !slugManuallyEdited.current) {
      setSlug(generateSlug(title));
    }
  }, [title, mode]);

  // Read time & plain text
  const plainContent = useMemo(() => htmlToPlainText(content), [content]);
  const plainExcerpt = useMemo(() => htmlToPlainText(excerpt), [excerpt]);
  const wordCount = useMemo(() => plainContent.split(/\s+/).filter(Boolean).length, [plainContent]);
  const estMins = Math.max(1, Math.ceil(wordCount / 200));

  // Live SEO Score computation
  const seoAnalysis = useMemo(() => {
    const trimmedTitle = title.trim();
    const trimmedMeta = seoDescription.trim();
    const activeKeywords = [
      ...focusKeywords,
      ...(keywordDraft.trim() ? [keywordDraft.trim()] : []),
    ]
      .map((k) => k.trim().toLowerCase())
      .filter(Boolean);

    const titleOk = trimmedTitle.length >= 40 && trimmedTitle.length <= 60;
    const metaOk = trimmedMeta.length >= 120 && trimmedMeta.length <= 160;
    const lowerTitle = trimmedTitle.toLowerCase();
    const lowerContent = plainContent.toLowerCase();

    const kwInTitle =
      activeKeywords.length > 0 && activeKeywords.some((kw) => lowerTitle.includes(kw));
    const kwInContent =
      activeKeywords.length > 0 && activeKeywords.some((kw) => lowerContent.includes(kw));

    let score = 0;
    if (titleOk) score += 25;
    if (metaOk) score += 25;
    if (kwInTitle) score += 25;
    if (kwInContent) score += 25;

    const checks = [
      {
        passed: titleOk,
        text: titleOk
          ? `Title length is optimal (${trimmedTitle.length} chars)`
          : `Title length should be 40-60 chars${trimmedTitle.length > 0 ? ` (${trimmedTitle.length})` : ''}`,
      },
      {
        passed: metaOk,
        text: metaOk
          ? `Meta description length is optimal (${trimmedMeta.length} chars)`
          : `Meta description length should be 120-160 chars${trimmedMeta.length > 0 ? ` (${trimmedMeta.length})` : ''}`,
      },
      {
        passed: kwInTitle,
        text: kwInTitle ? 'Focus keyword found in title' : 'Focus keyword not found in title',
      },
      {
        passed: kwInContent,
        text: kwInContent ? 'Focus keyword found in content' : 'Focus keyword not found in content',
      },
    ];

    return { score, checks };
  }, [title, seoDescription, focusKeywords, keywordDraft, plainContent]);

  /* ── Excerpt mini toolbar handlers ─────────────────────────────────────── */
  function execExcerptCommand(command: 'bold' | 'italic' | 'createLink' | 'removeFormat') {
    const el = excerptEditorRef.current;
    if (!el) return;
    el.focus();

    if (command === 'createLink') {
      const raw = window.prompt('Enter link URL (https://...)');
      if (!raw?.trim()) return;
      const normalized = /^https?:\/\//i.test(raw.trim()) ? raw.trim() : `https://${raw.trim()}`;
      document.execCommand('createLink', false, normalized);
    } else if (command === 'removeFormat') {
      document.execCommand('removeFormat', false);
      document.execCommand('unlink', false);
    } else {
      document.execCommand(command, false);
    }
    setExcerpt(el.innerHTML);
  }

  /* ── Featured image upload (click or drag & drop) ──────────────────────── */
  async function uploadImageFile(file: File) {
    if (!file.type.startsWith('image/')) {
      setErrorMessage('Please choose a valid image file (JPG, PNG, or WebP).');
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      setErrorMessage('Featured image must be smaller than 2 MB.');
      return;
    }
    setUploading(true);
    setErrorMessage(null);
    try {
      const fd = new FormData();
      fd.append('file', file);
      const res = await fetch('/api/upload', { method: 'POST', body: fd });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Image upload failed');
      setCoverImage(data.url);
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Image upload failed');
    } finally {
      setUploading(false);
    }
  }

  function handleFileInputChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (file) uploadImageFile(file);
    e.target.value = '';
  }

  function handleDrop(e: React.DragEvent<HTMLDivElement>) {
    e.preventDefault();
    setDragActive(false);
    const file = e.dataTransfer.files?.[0];
    if (file) uploadImageFile(file);
  }

  /* ── Focus keywords handlers ───────────────────────────────────────────── */
  function addKeyword(raw: string) {
    const cleaned = raw.trim().replace(/,+$/, '').trim();
    if (!cleaned) return;
    if (!focusKeywords.some((k) => k.toLowerCase() === cleaned.toLowerCase())) {
      setFocusKeywords((prev) => [...prev, cleaned]);
    }
    setKeywordDraft('');
  }

  function handleKeywordKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      addKeyword(keywordDraft);
    } else if (e.key === 'Backspace' && !keywordDraft && focusKeywords.length > 0) {
      setFocusKeywords((prev) => prev.slice(0, -1));
    }
  }

  function removeKeyword(keyword: string) {
    setFocusKeywords((prev) => prev.filter((k) => k !== keyword));
  }

  /* ── New category handler ──────────────────────────────────────────────── */
  function handleAddCategory() {
    const cleaned = newCategoryName.trim();
    if (!cleaned) return;
    if (!categories.some((c) => c.toLowerCase() === cleaned.toLowerCase())) {
      setCategories((prev) => [...prev, cleaned]);
    }
    setTag(cleaned);
    setNewCategoryName('');
    setAddingCategory(false);
  }

  /* ── Submit form ───────────────────────────────────────────────────────── */
  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErrorMessage(null);

    const finalTitle = title.trim();
    const finalSlug = (slug.trim() || generateSlug(finalTitle)).toLowerCase();
    const finalExcerpt = excerpt.trim() || (plainContent ? plainContent.slice(0, 160) : '');
    const finalKeywords = keywordDraft.trim()
      ? Array.from(new Set([...focusKeywords, keywordDraft.trim()]))
      : focusKeywords;

    if (finalTitle.length < 3) {
      setErrorMessage('Please enter a Blog Title (at least 3 characters).');
      return;
    }
    if (!/^[a-z0-9-]+$/.test(finalSlug) || finalSlug.length < 3) {
      setErrorMessage('Slug (URL) must be at least 3 characters using lowercase letters, numbers, and hyphens.');
      return;
    }
    if (htmlToPlainText(finalExcerpt).length < 3) {
      setErrorMessage('Please enter a Snippet / Excerpt.');
      return;
    }
    if (plainContent.length < 20) {
      setErrorMessage('Please write at least 20 characters in Detailed Article Content.');
      return;
    }
    if (!tag.trim()) {
      setErrorMessage('Please select or add a Category before launching the post.');
      return;
    }

    setSubmitting(true);
    try {
      const endpoint = mode === 'create' ? '/api/health-tips' : `/api/health-tips/${healthTipId}`;
      const method = mode === 'create' ? 'POST' : 'PATCH';

      const payload = {
        title: finalTitle,
        slug: finalSlug,
        author: author.trim() || undefined,
        excerpt: finalExcerpt,
        content,
        contentFormat: 'html' as const,
        tag: tag.trim(),
        coverImage: coverImage.trim(),
        featuredImageAlt: featuredImageAlt.trim() || undefined,
        readMins: estMins,
        published,
        publishedAt: publishedAt ? new Date(`${publishedAt}T00:00:00`).toISOString() : undefined,
        seoDescription: seoDescription.trim() || undefined,
        canonicalUrl: canonicalUrl.trim() || undefined,
        focusKeywords: finalKeywords,
      };

      const res = await fetch(endpoint, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const json = await res.json();
      if (!res.ok) {
        setErrorMessage(json.error || 'Could not save blog post.');
        return;
      }

      router.push('/admin/health-tips');
      router.refresh();
    } catch {
      setErrorMessage('Could not reach the server. Please try again.');
    } finally {
      setSubmitting(false);
    }
  }

  /* ── Helper styles for viewport width ──────────────────────────────────── */
  const editorWidthClass =
    viewport === 'desktop'
      ? 'w-full'
      : viewport === 'tablet'
        ? 'mx-auto w-full max-w-[768px]'
        : 'mx-auto w-full max-w-[390px]';

  const scoreBadgeClass =
    seoAnalysis.score >= 75
      ? 'bg-emerald-50 text-emerald-600'
      : seoAnalysis.score >= 50
        ? 'bg-amber-50 text-amber-600'
        : 'bg-red-50 text-red-500';

  const scoreBarClass =
    seoAnalysis.score >= 75
      ? 'bg-emerald-500'
      : seoAnalysis.score >= 50
        ? 'bg-amber-500'
        : 'bg-red-500';

  const primaryCtaLabel = submitting
    ? 'Saving...'
    : mode === 'edit'
      ? 'Update Post'
      : published
        ? 'Launch Post'
        : 'Save Draft';

  return (
    <form onSubmit={handleSubmit} className="min-h-screen bg-[#f4f6fa] pb-14">
      {/* ═══════════════════════ STICKY TOP BAR ═══════════════════════ */}
      <header className="sticky top-0 z-30 border-b border-slate-200/90 bg-white/95 backdrop-blur-sm">
        <div className="mx-auto flex max-w-[1360px] flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          {/* Left: Back + Icon + Title */}
          <div className="flex items-center gap-3">
            <Link
              href="/admin/health-tips"
              aria-label="Back to Blog list"
              className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 transition hover:bg-slate-100 hover:text-slate-800"
            >
              <i className="fas fa-arrow-left text-sm" aria-hidden="true" />
            </Link>

            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-purple-100/80 text-purple-600">
              <i className="far fa-newspaper text-base" aria-hidden="true" />
            </div>

            <div>
              <h1 className="text-[15px] font-bold leading-tight text-slate-900">
                {mode === 'create' ? 'Launch New Blog' : 'Edit Blog Post'}
              </h1>
              <p className="text-[11px] font-medium text-slate-400">
                SEO Editorial Suite &bull; Dr. Divya Singh
              </p>
            </div>
          </div>

          {/* Right: Preview + Cancel + Launch Post */}
          <div className="flex items-center gap-2 sm:gap-3">
            <button
              type="button"
              onClick={() => setFullPreviewOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold text-blue-600 transition hover:bg-blue-50"
            >
              <i className="far fa-eye text-xs" aria-hidden="true" />
              <span>Preview</span>
            </button>

            <Link
              href="/admin/health-tips"
              className="inline-flex items-center rounded-lg px-3 py-2 text-xs font-semibold text-slate-600 transition hover:bg-slate-100"
            >
              Cancel
            </Link>

            <button
              type="submit"
              disabled={submitting || uploading}
              className="inline-flex items-center gap-2 rounded-lg bg-[#2563eb] px-4 py-2 text-xs font-semibold text-white shadow-sm shadow-blue-600/20 transition hover:bg-[#1d4ed8] disabled:opacity-60"
            >
              {submitting ? (
                <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-white border-t-transparent" />
              ) : (
                <i className="far fa-floppy-disk text-xs" aria-hidden="true" />
              )}
              <span>{primaryCtaLabel}</span>
            </button>
          </div>
        </div>
      </header>

      {/* ═══════════════════════ MAIN TWO-COLUMN BODY ═══════════════════════ */}
      <div className="mx-auto max-w-[1260px] px-4 pt-6 sm:px-6">
        {errorMessage && (
          <div className="mb-5 flex items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
            <span>⚠️ {errorMessage}</span>
            <button
              type="button"
              onClick={() => setErrorMessage(null)}
              className="text-xs font-bold text-red-500 hover:text-red-700"
            >
              ✕
            </button>
          </div>
        )}

        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,1fr)_350px] xl:grid-cols-[minmax(0,1fr)_370px]">
          {/* ═══════════════ LEFT COLUMN: ARTICLE BODY ═══════════════ */}
          <div className="min-w-0 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-[0_1px_3px_rgba(15,23,42,0.04)] sm:p-7">
            <p className="mb-5 text-[11px] font-bold uppercase tracking-[0.09em] text-slate-400">
              ARTICLE BODY
            </p>

            {/* Blog Title */}
            <div className="mb-5">
              <label htmlFor="blog-title" className="mb-2 block text-xs font-semibold text-slate-700">
                Blog Title <span className="text-red-500">*</span>
              </label>
              <input
                id="blog-title"
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Enter blog heading..."
                className="w-full rounded-xl border border-slate-200/80 bg-[#f8fafc] px-4 py-3.5 text-base font-medium text-slate-800 outline-none transition placeholder:text-slate-400 hover:border-slate-300 focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-50"
              />
            </div>

            {/* Slug & Author */}
            <div className="mb-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="blog-slug" className="mb-2 block text-xs font-semibold text-slate-700">
                  Slug (URL)
                </label>
                <input
                  id="blog-slug"
                  type="text"
                  value={slug}
                  onChange={(e) => {
                    slugManuallyEdited.current = true;
                    setSlug(e.target.value);
                  }}
                  placeholder="your-article-slug"
                  className="w-full rounded-xl border border-slate-200/80 bg-[#f8fafc] px-3.5 py-2.5 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 hover:border-slate-300 focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-50"
                />
              </div>

              <div>
                <label htmlFor="blog-author" className="mb-2 block text-xs font-semibold text-slate-700">
                  Author
                </label>
                <input
                  id="blog-author"
                  type="text"
                  value={author}
                  onChange={(e) => setAuthor(e.target.value)}
                  placeholder="Dr. Divya Singh"
                  className="w-full rounded-xl border border-slate-200/80 bg-[#f8fafc] px-3.5 py-2.5 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 hover:border-slate-300 focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-50"
                />
              </div>
            </div>

            {/* Snippet / Excerpt */}
            <div className="mb-6">
              <label className="mb-2 block text-xs font-semibold text-slate-700">
                Snippet / Excerpt
              </label>
              <div className="overflow-hidden rounded-xl border border-slate-200/90 bg-white transition focus-within:border-blue-500 focus-within:ring-4 focus-within:ring-blue-50">
                <div className="flex items-center gap-1 border-b border-slate-100 bg-white px-2.5 py-1.5">
                  <button
                    type="button"
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => execExcerptCommand('bold')}
                    title="Bold"
                    className="flex h-7 w-7 items-center justify-center rounded-md text-xs font-bold text-slate-700 transition hover:bg-slate-100"
                  >
                    B
                  </button>
                  <button
                    type="button"
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => execExcerptCommand('italic')}
                    title="Italic"
                    className="flex h-7 w-7 items-center justify-center rounded-md font-serif text-xs italic text-slate-700 transition hover:bg-slate-100"
                  >
                    I
                  </button>
                  <button
                    type="button"
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => execExcerptCommand('createLink')}
                    title="Insert Link"
                    className="flex h-7 w-7 items-center justify-center rounded-md text-xs text-slate-600 transition hover:bg-slate-100"
                  >
                    <i className="fas fa-link" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => execExcerptCommand('removeFormat')}
                    title="Clear Formatting"
                    className="flex h-7 w-7 items-center justify-center rounded-md text-xs text-slate-600 transition hover:bg-slate-100"
                  >
                    <i className="fas fa-remove-format" aria-hidden="true" />
                  </button>
                </div>

                <div
                  ref={excerptEditorRef}
                  contentEditable
                  suppressContentEditableWarning
                  role="textbox"
                  aria-multiline="true"
                  aria-label="Snippet or Excerpt"
                  data-placeholder="Write a concise summary for blog cards and search results..."
                  onInput={(e) => setExcerpt((e.currentTarget as HTMLDivElement).innerHTML)}
                  className="editorial-excerpt-editor min-h-[104px] w-full px-3.5 py-3 text-sm leading-relaxed text-slate-700 outline-none"
                />
              </div>
            </div>

            {/* Detailed Article Content */}
            <div>
              <div className="mb-2.5 flex items-center justify-between gap-2">
                <label className="text-xs font-semibold text-slate-700">
                  Detailed Article Content <span className="text-red-500">*</span>
                </label>
                <span className="inline-flex items-center gap-1.5 rounded-md border border-slate-200/80 bg-slate-50 px-2.5 py-1 text-[11px] font-medium text-slate-500">
                  <i className="far fa-clock text-[10px]" aria-hidden="true" />
                  ~{estMins} min read
                </span>
              </div>

              <div className="rounded-2xl border border-slate-200/90 bg-[#edf1f7] p-3">
                {/* Editor top toolbar: Desktop/Tablet/Mobile + Edit/Preview */}
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200/80 bg-white p-1.5 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
                  <div className="flex items-center gap-1" role="group" aria-label="Viewport size">
                    {(
                      [
                        { id: 'desktop', label: 'Desktop', icon: 'fas fa-desktop' },
                        { id: 'tablet', label: 'Tablet', icon: 'fas fa-tablet-screen-button' },
                        { id: 'mobile', label: 'Mobile', icon: 'fas fa-mobile-screen-button' },
                      ] as const
                    ).map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setViewport(item.id)}
                        className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition ${
                          viewport === item.id
                            ? 'bg-[#2563eb] text-white shadow-xs'
                            : 'text-slate-600 hover:bg-slate-100'
                        }`}
                      >
                        <i className={`${item.icon} text-[11px]`} aria-hidden="true" />
                        <span>{item.label}</span>
                      </button>
                    ))}
                  </div>

                  <div className="flex items-center gap-1" role="group" aria-label="Editor mode">
                    <button
                      type="button"
                      onClick={() => setEditorMode('edit')}
                      className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                        editorMode === 'edit'
                          ? 'bg-slate-900 text-white shadow-xs'
                          : 'text-slate-600 hover:bg-slate-100'
                      }`}
                    >
                      <i className="fas fa-pen text-[10px]" aria-hidden="true" />
                      <span>Edit</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditorMode('preview')}
                      className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                        editorMode === 'preview'
                          ? 'bg-slate-900 text-white shadow-xs'
                          : 'text-slate-600 hover:bg-slate-100'
                      }`}
                    >
                      <i className="far fa-eye text-[11px]" aria-hidden="true" />
                      <span>Preview</span>
                    </button>
                  </div>
                </div>

                {/* Responsive Editor / Preview Container */}
                <div className={`${editorWidthClass} transition-all duration-200`}>
                  {/* Keep TinyMCE mounted so switching Edit <-> Preview is instant */}
                  <div className={editorMode === 'edit' ? 'editorial-tinymce-wrap block' : 'hidden'}>
                    {sourceFallback ? (
                      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
                        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 px-3 py-2 text-xs text-slate-500">
                          <span>HTML / Rich Content Editor</span>
                          {tinyCloudKey && (
                            <button
                              type="button"
                              onClick={() => setSourceFallback(false)}
                              className="font-semibold text-blue-600 hover:underline"
                            >
                              Switch to visual editor
                            </button>
                          )}
                        </div>
                        <textarea
                          rows={18}
                          value={content}
                          onChange={(e) => setContent(e.target.value)}
                          placeholder="Write your detailed article content here..."
                          className="w-full p-4 font-mono text-sm leading-relaxed text-slate-700 outline-none"
                        />
                      </div>
                    ) : (
                      <Editor
                        apiKey={tinyCloudKey}
                        value={content}
                        onEditorChange={(html) => setContent(html)}
                        onScriptsLoadError={() => setSourceFallback(true)}
                        init={{
                          height: 520,
                          menubar: 'file edit view insert format tools table help',
                          branding: false,
                          promotion: false,
                          plugins:
                            'advlist autolink lists link image charmap preview anchor searchreplace visualblocks code fullscreen insertdatetime media table wordcount',
                          toolbar:
                            'undo redo | blocks | fontfamily fontsize | bold italic underline | alignleft aligncenter alignright alignjustify | bullist numlist outdent indent | link image table | removeformat code fullscreen',
                          toolbar_mode: 'sliding',
                          block_formats:
                            'Paragraph=p; Heading 2=h2; Heading 3=h3; Heading 4=h4; Quote=blockquote',
                          font_family_formats:
                            'Inter=Inter,Helvetica,Arial,sans-serif; Poppins=Poppins,sans-serif; Georgia=Georgia,serif; Arial=Arial,Helvetica,sans-serif',
                          font_size_formats: '10pt 11pt 12pt 14pt 16pt 18pt 24pt 30pt',
                          convert_urls: false,
                          paste_data_images: false,
                          images_upload_handler: async (blobInfo: { blob: () => Blob; filename: () => string }) => {
                            const fd = new FormData();
                            fd.append('file', blobInfo.blob(), blobInfo.filename());
                            const res = await fetch('/api/upload', { method: 'POST', body: fd });
                            const data = await res.json();
                            if (!res.ok) throw new Error(data.error || 'Image upload failed');
                            return data.url;
                          },
                          content_style:
                            'body { font-family: Inter, Helvetica, Arial, sans-serif; font-size: 12pt; line-height: 1.7; color: #334155; padding: 8px 12px; }',
                        }}
                      />
                    )}
                  </div>

                  {editorMode === 'preview' && (
                    <div className="min-h-[520px] rounded-xl border border-slate-200 bg-white p-6 shadow-xs">
                      {content.trim() ? (
                        <div
                          className="editorial-prose"
                          dangerouslySetInnerHTML={{ __html: content }}
                        />
                      ) : (
                        <div className="flex h-[460px] flex-col items-center justify-center text-center text-slate-400">
                          <i className="far fa-file-lines mb-2 text-3xl text-slate-300" aria-hidden="true" />
                          <p className="text-sm font-medium">Nothing to preview yet</p>
                          <p className="mt-1 text-xs">Switch back to Edit and start writing your article.</p>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* ═══════════════ RIGHT COLUMN: SIDEBAR CARDS ═══════════════ */}
          <div className="space-y-5">
            {/* ─── CARD 1: FEATURED IMAGE ─── */}
            <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
              <div className="mb-3.5 flex items-center justify-between">
                <p className="text-[11px] font-bold uppercase tracking-[0.09em] text-slate-400">
                  FEATURED IMAGE
                </p>
                <button
                  type="button"
                  onClick={() => setShowImageUrlInput((v) => !v)}
                  className="text-[11px] font-semibold text-blue-600 hover:underline"
                >
                  {showImageUrlInput ? 'Hide URL' : 'Paste URL'}
                </button>
              </div>

              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setDragActive(true);
                }}
                onDragLeave={() => setDragActive(false)}
                onDrop={handleDrop}
                onClick={() => !uploading && fileInputRef.current?.click()}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if ((e.key === 'Enter' || e.key === ' ') && !uploading) {
                    e.preventDefault();
                    fileInputRef.current?.click();
                  }
                }}
                className={`group relative mb-3.5 flex aspect-square w-full cursor-pointer flex-col items-center justify-center overflow-hidden rounded-xl border-2 border-dashed transition ${
                  dragActive
                    ? 'border-blue-500 bg-blue-50/50'
                    : coverImage
                      ? 'border-slate-200 bg-slate-50'
                      : 'border-slate-200/90 bg-[#f8fafc] hover:border-blue-400 hover:bg-blue-50/20'
                }`}
              >
                {uploading ? (
                  <div className="flex flex-col items-center gap-2 text-slate-500">
                    <span className="h-7 w-7 animate-spin rounded-full border-2 border-blue-500 border-t-transparent" />
                    <span className="text-xs font-medium">Uploading image...</span>
                  </div>
                ) : coverImage ? (
                  <>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={coverImage}
                      alt={featuredImageAlt || 'Featured preview'}
                      className="h-full w-full object-cover"
                    />
                    <div className="absolute inset-x-0 bottom-0 flex items-center justify-between bg-gradient-to-t from-black/70 via-black/30 to-transparent p-3 opacity-0 transition group-hover:opacity-100">
                      <span className="rounded-lg bg-white/90 px-2.5 py-1 text-[11px] font-semibold text-slate-800">
                        Change Image
                      </span>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setCoverImage('');
                        }}
                        className="rounded-lg bg-red-600 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-red-700"
                      >
                        Remove
                      </button>
                    </div>
                  </>
                ) : (
                  <div className="flex flex-col items-center gap-2 px-4 text-center">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl text-slate-300 transition group-hover:text-blue-500">
                      <i className="far fa-image text-3xl" aria-hidden="true" />
                    </div>
                    <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-slate-400">
                      1:1 RATIO RECOMMENDED
                    </p>
                    <p className="text-[11px] text-slate-400">Click or drop JPG, PNG, WebP (max 2 MB)</p>
                  </div>
                )}
              </div>

              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handleFileInputChange}
              />

              {showImageUrlInput && (
                <input
                  type="text"
                  value={coverImage}
                  onChange={(e) => setCoverImage(e.target.value)}
                  placeholder="https://... or /images/..."
                  className="mb-2.5 w-full rounded-lg border border-slate-200 bg-[#f8fafc] px-3 py-2 text-xs text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:bg-white"
                />
              )}

              <input
                type="text"
                value={featuredImageAlt}
                onChange={(e) => setFeaturedImageAlt(e.target.value)}
                placeholder="Image Alt Text (SEO)..."
                aria-label="Featured image alt text"
                className="w-full rounded-lg border border-slate-200/90 bg-[#f8fafc] px-3 py-2 text-xs text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:ring-2 focus:ring-blue-50"
              />
            </div>

            {/* ─── CARD 2: SEO INTELLIGENCE ─── */}
            <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
              <div className="mb-4 flex items-center gap-2">
                <i className="fas fa-wand-magic-sparkles text-xs text-amber-500" aria-hidden="true" />
                <p className="text-[11px] font-bold uppercase tracking-[0.09em] text-slate-500">
                  SEO INTELLIGENCE
                </p>
              </div>

              {/* Focus Keyword */}
              <div className="mb-4">
                <label className="mb-1.5 block text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  FOCUS KEYWORD <span className="text-red-500">*</span>
                </label>
                <div className="flex flex-wrap items-center gap-1.5 rounded-xl border border-slate-200/90 bg-[#f8fafc] px-2.5 py-2 transition focus-within:border-blue-500 focus-within:bg-white focus-within:ring-2 focus-within:ring-blue-50">
                  {focusKeywords.map((kw) => (
                    <span
                      key={kw}
                      className="inline-flex items-center gap-1 rounded-md bg-blue-50 px-2 py-0.5 text-[11px] font-semibold text-blue-700"
                    >
                      {kw}
                      <button
                        type="button"
                        onClick={() => removeKeyword(kw)}
                        aria-label={`Remove keyword ${kw}`}
                        className="text-blue-400 hover:text-blue-700"
                      >
                        ×
                      </button>
                    </span>
                  ))}
                  <input
                    type="text"
                    value={keywordDraft}
                    onChange={(e) => setKeywordDraft(e.target.value)}
                    onKeyDown={handleKeywordKeyDown}
                    onBlur={() => {
                      if (keywordDraft.trim()) addKeyword(keywordDraft);
                    }}
                    placeholder={focusKeywords.length ? 'Add another...' : 'Type tag & press Enter...'}
                    className="min-w-[120px] flex-1 bg-transparent px-1 py-0.5 text-xs text-slate-700 outline-none placeholder:text-slate-400"
                  />
                </div>
              </div>

              {/* Meta Description */}
              <div className="mb-4">
                <div className="mb-1.5 flex items-center justify-between">
                  <label
                    htmlFor="seo-meta-desc"
                    className="text-[10px] font-bold uppercase tracking-wider text-slate-400"
                  >
                    META DESCRIPTION
                  </label>
                  <span
                    className={`text-[10px] font-semibold ${
                      seoDescription.length >= 120 && seoDescription.length <= 160
                        ? 'text-emerald-600'
                        : 'text-slate-400'
                    }`}
                  >
                    {seoDescription.length}/160
                  </span>
                </div>
                <textarea
                  id="seo-meta-desc"
                  rows={3}
                  value={seoDescription}
                  onChange={(e) => setSeoDescription(e.target.value)}
                  placeholder="Search excerpt..."
                  className="w-full resize-none rounded-xl border border-slate-200/90 bg-[#f8fafc] px-3 py-2.5 text-xs leading-relaxed text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:ring-2 focus:ring-blue-50"
                />
              </div>

              {/* Canonical URL */}
              <div className="mb-5">
                <label
                  htmlFor="seo-canonical"
                  className="mb-1.5 flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-400"
                >
                  <i className="fas fa-link text-[10px]" aria-hidden="true" />
                  <span>CANONICAL URL</span>
                </label>
                <input
                  id="seo-canonical"
                  type="text"
                  value={canonicalUrl}
                  onChange={(e) => setCanonicalUrl(e.target.value)}
                  placeholder={`https://drdivyasingh.com/blog/${slug || '...'}`}
                  className="w-full rounded-xl border border-slate-200/90 bg-[#f8fafc] px-3 py-2 text-xs text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:ring-2 focus:ring-blue-50"
                />
              </div>

              {/* Live SEO Score */}
              <div className="mb-5 border-t border-slate-100 pt-4">
                <div className="mb-2 flex items-center justify-between">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                    LIVE SEO SCORE
                  </span>
                  <span className={`rounded-md px-2 py-0.5 text-[11px] font-bold ${scoreBadgeClass}`}>
                    {seoAnalysis.score}/100
                  </span>
                </div>

                <div className="mb-3 h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${scoreBarClass}`}
                    style={{ width: `${seoAnalysis.score}%` }}
                  />
                </div>

                <ul className="space-y-1.5">
                  {seoAnalysis.checks.map((item) => (
                    <li
                      key={item.text}
                      className={`flex items-start gap-2 text-[11px] leading-snug ${
                        item.passed ? 'text-emerald-600' : 'text-slate-400'
                      }`}
                    >
                      <i
                        className={`mt-0.5 text-[11px] ${
                          item.passed ? 'fas fa-circle-check text-emerald-500' : 'fas fa-circle-info text-slate-300'
                        }`}
                        aria-hidden="true"
                      />
                      <span>{item.text}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Social Media Preview */}
              <div className="border-t border-slate-100 pt-4">
                <div className="mb-2.5 flex items-center gap-1.5">
                  <i className="fas fa-share-nodes text-[11px] text-blue-500" aria-hidden="true" />
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                    SOCIAL MEDIA PREVIEW
                  </span>
                </div>

                <div className="overflow-hidden rounded-xl border border-slate-200/90 bg-white">
                  <div className="flex h-32 w-full items-center justify-center overflow-hidden bg-slate-100">
                    {coverImage ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={coverImage}
                        alt={featuredImageAlt || 'Social preview'}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400">
                        NO IMAGE
                      </span>
                    )}
                  </div>
                  <div className="p-3">
                    <p className="truncate text-[10px] font-bold uppercase tracking-wider text-slate-400">
                      {siteHost}
                    </p>
                    <p className="mt-0.5 truncate text-xs font-bold text-slate-800">
                      {title.trim() || 'Social Title Preview'}
                    </p>
                    <p className="mt-1 line-clamp-2 text-[11px] leading-relaxed text-slate-400">
                      {seoDescription.trim() ||
                        plainExcerpt ||
                        'Social Media description preview will appear here...'}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* ─── CARD 3: PUBLISH DATE, CATEGORY & ACTIVE LISTING ─── */}
            <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
              {/* Publish Date */}
              <div className="mb-4">
                <label
                  htmlFor="publish-date"
                  className="mb-1.5 block text-[10px] font-bold uppercase tracking-wider text-slate-400"
                >
                  PUBLISH DATE
                </label>
                <input
                  id="publish-date"
                  type="date"
                  value={publishedAt}
                  onChange={(e) => setPublishedAt(e.target.value)}
                  className="w-full rounded-xl border border-slate-200/90 bg-[#f8fafc] px-3.5 py-2.5 text-sm font-medium text-slate-700 outline-none transition focus:border-blue-500 focus:bg-white focus:ring-2 focus:ring-blue-50"
                />
              </div>

              {/* Category */}
              <div className="mb-4">
                <div className="mb-1.5 flex items-center justify-between">
                  <label
                    htmlFor="blog-category"
                    className="text-[10px] font-bold uppercase tracking-wider text-slate-400"
                  >
                    CATEGORY
                  </label>
                  <button
                    type="button"
                    onClick={() => setAddingCategory((v) => !v)}
                    className="text-[11px] font-semibold text-blue-600 hover:underline"
                  >
                    {addingCategory ? 'Cancel' : '+ New Category'}
                  </button>
                </div>

                {addingCategory && (
                  <div className="mb-2 flex gap-1.5">
                    <input
                      type="text"
                      value={newCategoryName}
                      onChange={(e) => setNewCategoryName(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          handleAddCategory();
                        }
                      }}
                      placeholder="Enter category name..."
                      className="flex-1 rounded-lg border border-blue-300 bg-white px-3 py-1.5 text-xs text-slate-700 outline-none focus:ring-2 focus:ring-blue-100"
                    />
                    <button
                      type="button"
                      onClick={handleAddCategory}
                      className="rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-700"
                    >
                      Add
                    </button>
                  </div>
                )}

                <div className="relative">
                  <select
                    id="blog-category"
                    value={tag}
                    onChange={(e) => setTag(e.target.value)}
                    className="w-full appearance-none rounded-xl border border-slate-200/90 bg-[#f8fafc] px-3.5 py-2.5 pr-9 text-sm font-medium text-slate-700 outline-none transition focus:border-blue-500 focus:bg-white focus:ring-2 focus:ring-blue-50"
                  >
                    <option value="">Select Speciality</option>
                    {categories.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                  <i
                    className="fas fa-chevron-down pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-[11px] text-slate-400"
                    aria-hidden="true"
                  />
                </div>
              </div>

              {/* Active Listing Toggle */}
              <label className="flex cursor-pointer items-center justify-between rounded-xl border border-slate-200/70 bg-[#f8fafc] px-4 py-3 transition hover:bg-slate-100/70">
                <span className="text-xs font-semibold text-slate-700">Active Listing</span>
                <div className="relative inline-flex items-center">
                  <input
                    type="checkbox"
                    checked={published}
                    onChange={(e) => setPublished(e.target.checked)}
                    className="peer sr-only"
                  />
                  <div className="h-6 w-11 rounded-full bg-slate-300 transition peer-checked:bg-[#2563eb]" />
                  <div className="absolute left-0.5 top-0.5 h-5 w-5 rounded-full bg-white shadow-sm transition-transform peer-checked:translate-x-5" />
                </div>
              </label>
            </div>
          </div>
        </div>
      </div>

      {/* ═══════════════════════ FULL ARTICLE PREVIEW MODAL ═══════════════════════ */}
      {fullPreviewOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-xs"
          onClick={() => setFullPreviewOpen(false)}
        >
          <div
            className="flex max-h-[90vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-5 py-3.5">
              <div className="flex items-center gap-2">
                <span className="text-sm font-bold text-slate-800">Live Blog Preview</span>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                    published ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'
                  }`}
                >
                  {published ? 'Active Listing' : 'Draft'}
                </span>
              </div>

              <div className="flex items-center gap-2">
                {(
                  [
                    { id: 'desktop', icon: 'fas fa-desktop', label: 'Desktop' },
                    { id: 'tablet', icon: 'fas fa-tablet-screen-button', label: 'Tablet' },
                    { id: 'mobile', icon: 'fas fa-mobile-screen-button', label: 'Mobile' },
                  ] as const
                ).map((d) => (
                  <button
                    key={d.id}
                    type="button"
                    onClick={() => setFullPreviewDevice(d.id)}
                    className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition ${
                      fullPreviewDevice === d.id
                        ? 'bg-blue-600 text-white'
                        : 'text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                    <i className={d.icon} aria-hidden="true" />
                    <span className="hidden sm:inline">{d.label}</span>
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => setFullPreviewOpen(false)}
                  className="ml-2 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                >
                  Close
                </button>
              </div>
            </div>

            {/* Modal Body */}
            <div className="flex-1 overflow-y-auto bg-[#f4f6fa] p-6">
              <article
                className={`mx-auto rounded-2xl border border-slate-200 bg-white p-6 shadow-xs transition-all sm:p-8 ${
                  fullPreviewDevice === 'desktop'
                    ? 'max-w-3xl'
                    : fullPreviewDevice === 'tablet'
                      ? 'max-w-[680px]'
                      : 'max-w-[390px]'
                }`}
              >
                {tag && (
                  <span className="mb-3 inline-block rounded-full bg-purple-50 px-3 py-1 text-xs font-semibold text-purple-700">
                    {tag}
                  </span>
                )}
                <h1 className="text-2xl font-bold leading-snug text-slate-900 sm:text-3xl">
                  {title.trim() || 'Untitled Blog Post'}
                </h1>
                <div className="mt-3 flex flex-wrap items-center gap-3 text-xs text-slate-500">
                  {author.trim() && <span>By {author.trim()}</span>}
                  {publishedAt && (
                    <span>
                      &bull;{' '}
                      {new Date(`${publishedAt}T00:00:00`).toLocaleDateString('en-IN', {
                        day: 'numeric',
                        month: 'long',
                        year: 'numeric',
                      })}
                    </span>
                  )}
                  <span>&bull; ~{estMins} min read</span>
                </div>

                {coverImage && (
                  <div className="mt-5 overflow-hidden rounded-xl border border-slate-100">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={coverImage}
                      alt={featuredImageAlt || title}
                      className="max-h-[420px] w-full object-cover"
                    />
                  </div>
                )}

                {excerpt.trim() && (
                  <div
                    className="mt-5 rounded-xl border-l-4 border-blue-500 bg-slate-50 p-4 text-sm leading-relaxed text-slate-600"
                    dangerouslySetInnerHTML={{ __html: excerpt }}
                  />
                )}

                <div className="mt-6 border-t border-slate-100 pt-6">
                  {content.trim() ? (
                    <div
                      className="editorial-prose"
                      dangerouslySetInnerHTML={{ __html: content }}
                    />
                  ) : (
                    <p className="text-sm italic text-slate-400">
                      Your detailed article content will appear here...
                    </p>
                  )}
                </div>
              </article>
            </div>
          </div>
        </div>
      )}
    </form>
  );
}
