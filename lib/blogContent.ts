import { marked } from 'marked';
import sanitizeHtml from 'sanitize-html';
import type { IHealthTip } from './models/HealthTip';

export function stripHtmlToText(html: string) {
  return sanitizeHtml(html.replace(/<[^>]*>/g, '$& '), { allowedTags: [], allowedAttributes: {} })
    .replace(/&nbsp;|&#160;/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function sanitizeExcerptHtml(input: string) {
  return sanitizeHtml(input, {
    allowedTags: ['b', 'strong', 'i', 'em', 'u', 'a', 'br'],
    allowedAttributes: { a: ['href', 'title', 'target', 'rel'] },
    allowedSchemes: ['https', 'http', 'mailto', 'tel'],
    allowProtocolRelative: false,
  }).trim();
}

export function renderBlogContent(content: string, format: IHealthTip['contentFormat'] = 'markdown') {
  const html = format === 'html' ? content : marked.parse(content, { async: false, breaks: true });
  return sanitizeHtml(html, {
    allowedTags: [
      'h2', 'h3', 'h4', 'h5', 'h6', 'p', 'br', 'hr', 'span', 'b', 'strong', 'i', 'em', 'u', 's',
      'blockquote', 'code', 'pre', 'ul', 'ol', 'li', 'a', 'table', 'caption', 'thead', 'tbody',
      'tfoot', 'tr', 'th', 'td', 'img', 'figure', 'figcaption',
    ],
    allowedAttributes: {
      a: ['href', 'title', 'target', 'rel'],
      ol: ['start'],
      p: ['style'],
      h2: ['style'],
      h3: ['style'],
      h4: ['style'],
      span: ['style'],
      td: ['rowspan', 'colspan', 'style'],
      th: ['rowspan', 'colspan', 'scope', 'style'],
      img: ['src', 'alt', 'title', 'width', 'height', 'loading', 'decoding'],
    },
    allowedStyles: {
      '*': {
        'text-align': [/^(left|right|center|justify)$/],
        'font-size': [/^\d+(?:\.\d+)?(?:px|pt|em|rem|%)$/],
        'font-family': [/^[a-zA-Z0-9,\s'"-]+$/],
        color: [/^#[0-9a-fA-F]{3,8}$/, /^rgb\(\s*\d+\s*,\s*\d+\s*,\s*\d+\s*\)$/],
      },
    },
    allowedSchemes: ['https', 'http', 'mailto', 'tel'],
    allowedSchemesByTag: { img: ['https'] },
    allowProtocolRelative: false,
    transformTags: {
      h1: 'h2',
      img: (tagName, attributes) => ({
        tagName,
        attribs: { ...attributes, alt: attributes.alt ?? '', loading: 'lazy', decoding: 'async' },
      }),
    },
  });
}

export function prepareBlogContent(content: string, contentFormat: IHealthTip['contentFormat'] = 'markdown') {
  const html = renderBlogContent(content, contentFormat);
  const text = sanitizeHtml(html.replace(/<[^>]*>/g, '$& '), { allowedTags: [], allowedAttributes: {} })
    .replace(/&nbsp;|&#160;/gi, ' ')
    .trim();
  if (text.length < 20) return null;

  return {
    content: contentFormat === 'html' ? html : content,
    contentFormat,
    readMins: Math.max(1, Math.ceil(text.split(/\s+/).length / 200)),
  };
}
