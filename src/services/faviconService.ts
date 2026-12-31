import { extractDomain } from '../utils/url';

export function getFaviconUrl(url: string, size = 64): string {
  const domain = extractDomain(url);
  if (!domain || domain === 'website') return '';
  return `https://www.google.com/s2/favicons?domain=${encodeURIComponent(domain)}&sz=${size}`;
}

export function getFallbackInitial(title: string, domain: string): string {
  const clean = (title || domain || 'B').trim();
  return clean.charAt(0).toUpperCase();
}
