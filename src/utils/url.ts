import type { Bookmark, Category } from '../types';

export function normalizeUrl(raw: string): string | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;

  let candidate = trimmed;
  if (!/^[a-zA-Z][a-zA-Z0-9+.-]*:\/\//.test(candidate)) {
    candidate = `https://${candidate}`;
  }

  try {
    const parsed = new URL(candidate);
    if (!['http:', 'https:'].includes(parsed.protocol)) {
      return null;
    }
    if (!parsed.hostname || !parsed.hostname.includes('.')) {
      if (parsed.hostname !== 'localhost') {
        return null;
      }
    }
    return parsed.toString();
  } catch {
    return null;
  }
}

export function extractDomain(rawUrl: string): string {
  try {
    const normalized = normalizeUrl(rawUrl) ?? rawUrl;
    const parsed = new URL(normalized);
    return parsed.hostname.replace(/^www\./i, '').toLowerCase();
  } catch {
    return rawUrl.replace(/^https?:\/\//i, '').replace(/^www\./i, '').split('/')[0] || 'website';
  }
}

export function getCanonicalUrlKey(rawUrl: string): string {
  try {
    const normalized = normalizeUrl(rawUrl) ?? rawUrl;
    const parsed = new URL(normalized);
    const host = parsed.hostname.replace(/^www\./i, '').toLowerCase();
    const path = parsed.pathname.replace(/\/+$/, '') || '';
    const search = parsed.search || '';
    return `${host}${path}${search}`;
  } catch {
    return rawUrl.trim().toLowerCase().replace(/\/+$/, '');
  }
}

export function isSafeHttpUrl(url: string): boolean {
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function sanitizeText(input: string, maxLength = 500): string {
  return input.replace(/[\u0000-\u001F\u007F]/g, '').trim().slice(0, maxLength);
}

export function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function generateId(prefix = 'id'): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}-${crypto.randomUUID()}`;
  }
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 9)}`;
}

export function generateBookmarksHtml(bookmarks: Bookmark[], categories: Category[]): string {
  const categoryMap = new Map<string, Category>();
  categories.forEach((c) => categoryMap.set(c.id, c));

  const grouped = new Map<string, Bookmark[]>();
  bookmarks
    .filter((b) => !b.isArchived)
    .forEach((b) => {
      const list = grouped.get(b.categoryId) ?? [];
      list.push(b);
      grouped.set(b.categoryId, list);
    });

  const sections: string[] = [];
  for (const category of categories) {
    const list = grouped.get(category.id);
    if (!list || list.length === 0) continue;
    const links = list
      .map((bm) => {
        const safeUrl = isSafeHttpUrl(bm.url) ? escapeHtml(bm.url) : '#';
        const addDate = Math.floor(bm.createdAt / 1000);
        const safeTitle = escapeHtml(bm.title);
        const desc = bm.description ? `\n        <DD>${escapeHtml(bm.description)}` : '';
        return `        <DT><A HREF="${safeUrl}" ADD_DATE="${addDate}">${safeTitle}</A>${desc}`;
      })
      .join('\n');

    sections.push(
      `    <DT><H3>${escapeHtml(category.name)}</H3>\n    <DL><p>\n${links}\n    </DL><p>`
    );
  }

  return `<!DOCTYPE NETSCAPE-Bookmark-file-1>
<!-- This is an automatically generated file from Nuvmark. -->
<META HTTP-EQUIV="Content-Type" CONTENT="text/html; charset=UTF-8">
<TITLE>Nuvmark Bookmarks</TITLE>
<H1>Nuvmark Bookmarks</H1>
<DL><p>
${sections.join('\n')}
</DL><p>
`;
}

export function triggerFileDownload(content: string, filename: string, mimeType: string): void {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
