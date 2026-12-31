import { extractDomain, normalizeUrl } from '../utils/url';
import { getFaviconUrl } from './faviconService';

export interface DetectedMetadata {
  url: string;
  domain: string;
  title: string;
  description: string;
  favicon: string;
  suggestedTag?: string;
}

const KNOWN_SITE_PRESETS: Record<
  string,
  { title: string; description: string; tag: string }
> = {
  'github.com': {
    title: 'GitHub',
    description: 'Build and ship software together.',
    tag: 'Code',
  },
  'stackoverflow.com': {
    title: 'Stack Overflow',
    description: 'Find solutions to coding problems.',
    tag: 'Developer',
  },
  'code.visualstudio.com': {
    title: 'VS Code',
    description: 'Visual Studio Code editor.',
    tag: 'Editor',
  },
  'developer.mozilla.org': {
    title: 'MDN Web Docs',
    description: 'Developer resources and documentation.',
    tag: 'Docs',
  },
  'npmjs.com': {
    title: 'npm',
    description: 'Discover and reuse code packages.',
    tag: 'Package',
  },
  'figma.com': {
    title: 'Figma',
    description: 'Design and prototype together.',
    tag: 'Design',
  },
  'canva.com': {
    title: 'Canva',
    description: 'Create beautiful designs.',
    tag: 'Design',
  },
  'dribbble.com': {
    title: 'Dribbble',
    description: 'Showcase and find design inspiration.',
    tag: 'Inspiration',
  },
  'adobe.com': {
    title: 'Adobe',
    description: 'Creative tools for everyone.',
    tag: 'Tools',
  },
  'chatgpt.com': {
    title: 'ChatGPT',
    description: 'Get help with anything.',
    tag: 'AI',
  },
  'claude.ai': {
    title: 'Claude',
    description: 'A helpful AI assistant.',
    tag: 'AI',
  },
  'gemini.google.com': {
    title: 'Gemini',
    description: "Google's AI assistant.",
    tag: 'AI',
  },
  'vercel.com': {
    title: 'Vercel',
    description: 'Develop, preview, and ship web apps.',
    tag: 'Cloud',
  },
  'tailwindcss.com': {
    title: 'Tailwind CSS',
    description: 'A utility-first CSS framework.',
    tag: 'Design',
  },
  'reddit.com': {
    title: 'Reddit',
    description: 'Communities, news, and discussions.',
    tag: 'Community',
  },
  'medium.com': {
    title: 'Medium',
    description: 'Stories, ideas, and perspectives.',
    tag: 'Reading',
  },
  'x.com': {
    title: 'X',
    description: 'Real-time updates and conversations.',
    tag: 'Social',
  },
};

function domainToTitle(domain: string): string {
  const base = domain.split('.')[0] || domain;
  return base
    .split(/[-_]+/)
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ');
}

export async function detectUrlMetadata(rawUrl: string): Promise<DetectedMetadata | null> {
  const normalized = normalizeUrl(rawUrl);
  if (!normalized) return null;

  const domain = extractDomain(normalized);
  const favicon = getFaviconUrl(normalized, 64);
  const preset = KNOWN_SITE_PRESETS[domain];

  if (preset) {
    return {
      url: normalized,
      domain,
      title: preset.title,
      description: preset.description,
      favicon,
      suggestedTag: preset.tag,
    };
  }

  // Construct clean path-aware fallback title immediately
  let fallbackTitle = domainToTitle(domain);
  try {
    const parsed = new URL(normalized);
    const segments = parsed.pathname.split('/').filter(Boolean);
    if (segments.length > 0 && segments[0].length < 36) {
      const last = decodeURIComponent(segments[segments.length - 1])
        .replace(/[-_]+/g, ' ')
        .replace(/\.[a-z0-9]+$/i, '');
      if (last && last.length > 2) {
        fallbackTitle = `${fallbackTitle} — ${last.charAt(0).toUpperCase() + last.slice(1)}`;
      }
    }
  } catch {
    // Keep domain title
  }

  return {
    url: normalized,
    domain,
    title: fallbackTitle,
    description: '',
    favicon,
  };
}
