import { revalidatePath } from 'next/cache';

export function revalidateBlog() {
  revalidatePath('/');
  revalidatePath('/blog');
  revalidatePath('/blog/[slug]', 'page');
  revalidatePath('/sitemap.xml');
}

export function isDuplicateBlogSlug(error: unknown) {
  return typeof error === 'object' && error !== null && 'code' in error && error.code === 11000;
}
