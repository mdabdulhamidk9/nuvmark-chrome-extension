import React from 'react';
import {
  BookOpen,
  Briefcase,
  Camera,
  Code2,
  Compass,
  Folder,
  Globe,
  GraduationCap,
  Heart,
  Layers,
  Music,
  Palette,
  PlaySquare,
  ShoppingBag,
  Sparkles,
  Star,
  Terminal,
  Zap,
} from 'lucide-react';
import type { CategoryIconId } from '../types';

export const CATEGORY_ICON_OPTIONS: { id: CategoryIconId; label: string }[] = [
  { id: 'code', label: 'Code' },
  { id: 'palette', label: 'Design' },
  { id: 'sparkles', label: 'AI / Spark' },
  { id: 'graduation-cap', label: 'Education' },
  { id: 'play-circle', label: 'Media' },
  { id: 'zap', label: 'Productivity' },
  { id: 'folder', label: 'Folder' },
  { id: 'globe', label: 'Web' },
  { id: 'book-open', label: 'Reading' },
  { id: 'briefcase', label: 'Work' },
  { id: 'shopping-bag', label: 'Shopping' },
  { id: 'music', label: 'Music' },
  { id: 'camera', label: 'Photography' },
  { id: 'compass', label: 'Explore' },
  { id: 'terminal', label: 'Terminal' },
  { id: 'heart', label: 'Personal' },
  { id: 'star', label: 'Featured' },
  { id: 'layers', label: 'Resources' },
];

export const CATEGORY_COLOR_OPTIONS = [
  { hex: '#087F68', name: 'Forest Green' },
  { hex: '#059669', name: 'Emerald' },
  { hex: '#2563EB', name: 'Royal Blue' },
  { hex: '#7C3AED', name: 'Violet' },
  { hex: '#DB2777', name: 'Magenta' },
  { hex: '#DC2626', name: 'Crimson' },
  { hex: '#EA580C', name: 'Tangerine' },
  { hex: '#D97706', name: 'Amber' },
  { hex: '#0891B2', name: 'Cyan' },
  { hex: '#334155', name: 'Slate' },
];

export function renderCategoryIcon(
  icon: CategoryIconId,
  className = 'w-[18px] h-[18px]',
  color?: string
): React.ReactNode {
  const style = color ? { color } : undefined;
  switch (icon) {
    case 'code':
      return <Code2 className={className} style={style} strokeWidth={2.3} />;
    case 'palette':
      return <Palette className={className} style={style} strokeWidth={2.1} />;
    case 'sparkles':
      return <Sparkles className={className} style={style} strokeWidth={2.1} />;
    case 'graduation-cap':
      return <GraduationCap className={className} style={style} strokeWidth={2.1} />;
    case 'play-circle':
      return <PlaySquare className={className} style={style} strokeWidth={2.1} />;
    case 'zap':
      return <Zap className={className} style={style} strokeWidth={2.2} />;
    case 'globe':
      return <Globe className={className} style={style} strokeWidth={2.1} />;
    case 'book-open':
      return <BookOpen className={className} style={style} strokeWidth={2.1} />;
    case 'briefcase':
      return <Briefcase className={className} style={style} strokeWidth={2.1} />;
    case 'shopping-bag':
      return <ShoppingBag className={className} style={style} strokeWidth={2.1} />;
    case 'music':
      return <Music className={className} style={style} strokeWidth={2.1} />;
    case 'camera':
      return <Camera className={className} style={style} strokeWidth={2.1} />;
    case 'compass':
      return <Compass className={className} style={style} strokeWidth={2.1} />;
    case 'terminal':
      return <Terminal className={className} style={style} strokeWidth={2.1} />;
    case 'heart':
      return <Heart className={className} style={style} strokeWidth={2.1} />;
    case 'star':
      return <Star className={className} style={style} strokeWidth={2.1} />;
    case 'layers':
      return <Layers className={className} style={style} strokeWidth={2.1} />;
    case 'folder':
    default:
      return <Folder className={className} style={style} strokeWidth={2.1} />;
  }
}

export function BookmarklyLogo({ className = 'w-10 h-10' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <rect width="40" height="40" rx="12" fill="url(#bml-grad)" />
      <path
        d="M12.5 11.2C12.5 9.985 13.485 9 14.7 9H25.3C26.515 9 27.5 9.985 27.5 11.2V29.8C27.5 30.69 26.47 31.185 25.775 30.63L20 26.05L14.225 30.63C13.53 31.185 12.5 30.69 12.5 29.8V11.2Z"
        fill="#FFFFFF"
      />
      <rect x="16.8" y="13.5" width="6.4" height="5.2" rx="1.6" fill="#087F68" opacity="0.22" />
      <defs>
        <linearGradient id="bml-grad" x1="0" y1="0" x2="40" y2="40" gradientUnits="userSpaceOnUse">
          <stop stopColor="#0C9A7D" />
          <stop offset="1" stopColor="#066B57" />
        </linearGradient>
      </defs>
    </svg>
  );
}

/**
 * Curated soft tag styles tailored for the Nuvmark dashboard.
 */
export function getTagStyle(tag: string): string {
  const key = tag.trim().toLowerCase();
  if (key === 'code' || key === 'docs' || key === 'learning' || key === 'courses') {
    return 'bg-[#E6F4EC] text-[#1C6B49] dark:bg-[#143327] dark:text-[#7CD9B2]';
  }
  if (key === 'developer' || key === 'workspace') {
    return 'bg-[#EAF1FB] text-[#28599F] dark:bg-[#162942] dark:text-[#98C1F5]';
  }
  if (key === 'editor' || key === 'design' || key === 'music') {
    return 'bg-[#F1ECFA] text-[#6039A8] dark:bg-[#251A3E] dark:text-[#C5B5F5]';
  }
  if (key === 'package' || key === 'tools' || key === 'tasks') {
    return 'bg-[#FAF0E4] text-[#9E561F] dark:bg-[#352315] dark:text-[#F0BD89]';
  }
  if (key === 'inspiration' || key === 'video') {
    return 'bg-[#F9EBF2] text-[#A0346E] dark:bg-[#361829] dark:text-[#F0AACD]';
  }
  if (key === 'ai') {
    return 'bg-[#E6F2F9] text-[#1C648E] dark:bg-[#132A3A] dark:text-[#84CBEF]';
  }
  // Deterministic soft palette fallback for custom tags
  const palettes = [
    'bg-[#E6F2EE] text-[#176554] dark:bg-[#15312B] dark:text-[#7AD6BA]',
    'bg-[#E9ECF8] text-[#3F4591] dark:bg-[#1F2442] dark:text-[#B2BAF2]',
    'bg-[#F7F1E1] text-[#8E621C] dark:bg-[#342914] dark:text-[#E8C97E]',
    'bg-[#F6EAF0] text-[#8D325D] dark:bg-[#341A27] dark:text-[#E8A7C7]',
    'bg-[#ECF0F2] text-[#475569] dark:bg-[#1E2B30] dark:text-[#BDCDD1]',
  ];
  let hash = 0;
  for (let i = 0; i < key.length; i += 1) {
    hash = (hash * 31 + key.charCodeAt(i)) % palettes.length;
  }
  return palettes[Math.abs(hash)];
}

/**
 * Crisp inline SVG logos for the 18 default websites so the dashboard looks sharp
 * immediately and works 100% offline inside a Chrome Extension.
 */
export function getBuiltInBrandLogo(domain: string): React.ReactNode | null {
  const clean = domain.replace(/^www\./i, '').toLowerCase();

  switch (clean) {
    case 'github.com':
      return (
        <svg viewBox="0 0 32 32" className="w-8 h-8" aria-hidden="true">
          <path
            fillRule="evenodd"
            clipRule="evenodd"
            d="M16 2.5C8.54 2.5 2.5 8.54 2.5 16c0 5.97 3.87 11.02 9.23 12.81.68.12.92-.29.92-.65 0-.32-.01-1.18-.02-2.31-3.76.82-4.55-1.81-4.55-1.81-.61-1.56-1.5-1.97-1.5-1.97-1.23-.84.09-.82.09-.82 1.36.09 2.07 1.39 2.07 1.39 1.21 2.07 3.16 1.47 3.93 1.12.12-.87.47-1.47.86-1.81-3-.34-6.16-1.5-6.16-6.68 0-1.48.53-2.68 1.39-3.63-.14-.34-.6-1.72.13-3.58 0 0 1.14-.36 3.72 1.39 1.08-.3 2.24-.45 3.39-.46 1.15.01 2.31.16 3.39.46 2.58-1.75 3.72-1.39 3.72-1.39.73 1.86.27 3.24.13 3.58.87.95 1.39 2.15 1.39 3.63 0 5.19-3.16 6.33-6.17 6.67.49.42.92 1.24.92 2.5 0 1.8-.02 3.26-.02 3.7 0 .36.24.78.93.65 5.36-1.79 9.22-6.84 9.22-12.81 0-7.46-6.04-13.5-13.5-13.5Z"
            className="fill-[#17212B] dark:fill-[#F0F6F5]"
          />
        </svg>
      );

    case 'stackoverflow.com':
      return (
        <svg viewBox="0 0 32 32" className="w-8 h-8" aria-hidden="true">
          <path d="M23.6 26.8v-6.4h2.1V29H6.3v-8.6h2.1v6.4h15.2Z" fill="#9CA3AF" />
          <path
            d="M10.7 21.8l10.6 2.2.4-2.1-10.6-2.2-.4 2.1Zm1.4-5.1l9.8 4.6.9-1.9-9.8-4.6-.9 1.9Zm2.7-4.8l8.3 6.9 1.4-1.6-8.3-6.9-1.4 1.6ZM20.2 6.8l-1.7 1.3 6.5 8.7 1.7-1.3-6.5-8.7ZM10.5 24.7h10.8v-2.1H10.5v2.1Z"
            fill="#F48024"
          />
        </svg>
      );

    case 'code.visualstudio.com':
      return (
        <svg viewBox="0 0 32 32" className="w-8 h-8" aria-hidden="true">
          <path d="M23.2 3.1L12.1 13.3 5.7 8.4 3 9.9v12.2l2.7 1.5 6.4-4.9 11.1 10.2L29 26V6l-5.8-2.9Z" fill="#007ACC" />
          <path d="M23.2 3.1L12.1 13.3l4.6 3.5L29 6l-5.8-2.9Z" fill="#1F9CF0" />
          <path d="M23.2 28.9L12.1 18.7l4.6-3.5L29 26l-5.8 2.9Z" fill="#0065A9" />
          <path d="M23.2 3.1V28.9L29 26V6l-5.8-2.9Z" fill="#007ACC" />
          <path d="M5.7 8.4L3 9.9v12.2l2.7 1.5L11.4 16 5.7 8.4Z" fill="#29B6F6" opacity="0.25" />
        </svg>
      );

    case 'developer.mozilla.org':
      return (
        <svg viewBox="0 0 32 32" className="w-8 h-8" aria-hidden="true">
          <rect width="32" height="32" rx="6" className="fill-[#111827] dark:fill-[#0F172A]" />
          <path d="M8 23.5L11.8 8.5H15L11.2 23.5H8ZM14.6 23.5L18.4 8.5H21.6L17.8 23.5H14.6ZM21.5 8.5H24V23.5H21.5V8.5Z" fill="#FFFFFF" />
        </svg>
      );

    case 'npmjs.com':
      return (
        <svg viewBox="0 0 44 20" className="w-12 h-6" aria-hidden="true">
          <rect width="44" height="17" rx="2" fill="#CB3837" />
          <path
            d="M3.5 3.5h9v10h-2.5V6h-2v7.5H3.5v-10Zm11.5 0h9v10h-4.5V16h-4.5V3.5Zm4.5 2.5v5h2V6h-2Zm7-2.5h14v10h-2.5V6h-2v7.5h-2.5V6h-2v7.5h-5v-10Z"
            fill="#FFFFFF"
          />
        </svg>
      );

    case 'figma.com':
      return (
        <svg viewBox="0 0 32 32" className="w-8 h-8" aria-hidden="true">
          <path d="M11.5 29a4.5 4.5 0 0 0 4.5-4.5V20h-4.5a4.5 4.5 0 0 0 0 9Z" fill="#0ACF83" />
          <path d="M7 15.5A4.5 4.5 0 0 1 11.5 11H16v9h-4.5A4.5 4.5 0 0 1 7 15.5Z" fill="#A259FF" />
          <path d="M7 6.5A4.5 4.5 0 0 1 11.5 2H16v9h-4.5A4.5 4.5 0 0 1 7 6.5Z" fill="#F24E1E" />
          <path d="M16 2h4.5a4.5 4.5 0 1 1 0 9H16V2Z" fill="#FF7262" />
          <circle cx="20.5" cy="15.5" r="4.5" fill="#1ABCFE" />
        </svg>
      );

    case 'canva.com':
      return (
        <svg viewBox="0 0 32 32" className="w-8 h-8" aria-hidden="true">
          <defs>
            <linearGradient id="canva-g" x1="0" y1="0" x2="32" y2="32" gradientUnits="userSpaceOnUse">
              <stop stopColor="#00C4CC" />
              <stop offset="1" stopColor="#7D2AE8" />
            </linearGradient>
          </defs>
          <circle cx="16" cy="16" r="14.5" fill="url(#canva-g)" />
          <text
            x="16"
            y="21"
            textAnchor="middle"
            fill="#FFFFFF"
            fontSize="16"
            fontWeight="700"
            fontStyle="italic"
            fontFamily="Georgia, serif"
          >
            C
          </text>
        </svg>
      );

    case 'dribbble.com':
      return (
        <svg viewBox="0 0 32 32" className="w-8 h-8" aria-hidden="true">
          <circle cx="16" cy="16" r="13.5" fill="#EA4C89" />
          <path
            d="M11.6 3.7c3.6 4.7 6.2 9.4 7.7 13.7 3-.9 6.3-1.1 9.8-.5M4.6 13.9c5.3.1 10-.8 14.1-2.5M6.7 25.3c3.5-4.3 7.6-6.9 12.6-7.9 1.6 4.3 2.5 8 2.8 11"
            stroke="#FFFFFF"
            strokeWidth="2"
            strokeLinecap="round"
            fill="none"
            opacity="0.88"
          />
          <circle cx="16" cy="16" r="13.5" stroke="#C32361" strokeWidth="1.2" fill="none" />
        </svg>
      );

    case 'adobe.com':
      return (
        <svg viewBox="0 0 32 32" className="w-8 h-8" aria-hidden="true">
          <rect width="32" height="32" rx="6" fill="#EB1000" />
          <path d="M19.4 6.5h6.1v19L19.4 6.5ZM12.6 6.5H6.5v19l6.1-19ZM16 13.5l3.9 9.5h-2.5l-1.2-3h-2.8l2.6-6.5Z" fill="#FFFFFF" />
        </svg>
      );

    case 'chatgpt.com':
      return (
        <svg viewBox="0 0 32 32" className="w-8 h-8" aria-hidden="true">
          <circle cx="16" cy="16" r="14.5" className="fill-[#111827] dark:fill-[#0F172A]" />
          <path
            d="M16 7.5a4.5 4.5 0 0 1 4.1 2.7 4.5 4.5 0 0 1 3.7 4.8 4.5 4.5 0 0 1-1.9 4.5 4.5 4.5 0 0 1-4.1 5 4.5 4.5 0 0 1-5.1-1.5 4.5 4.5 0 0 1-4.6-3.7 4.5 4.5 0 0 1 1.6-4.7 4.5 4.5 0 0 1 2-5.2A4.5 4.5 0 0 1 16 7.5Z"
            fill="none"
            stroke="#FFFFFF"
            strokeWidth="1.5"
          />
          <circle cx="16" cy="16" r="3" fill="none" stroke="#FFFFFF" strokeWidth="1.5" />
          <path d="M16 13l3-2M18.5 17.5l3 1M16 19l-2.8 2M13.5 14.5l-3-1" stroke="#FFFFFF" strokeWidth="1.4" strokeLinecap="round" />
        </svg>
      );

    case 'claude.ai':
      return (
        <svg viewBox="0 0 32 32" className="w-8 h-8" aria-hidden="true">
          <g stroke="#D97757" strokeWidth="2.5" strokeLinecap="round">
            <line x1="16" y1="4" x2="16" y2="28" />
            <line x1="4" y1="16" x2="28" y2="16" />
            <line x1="7.5" y1="7.5" x2="24.5" y2="24.5" />
            <line x1="24.5" y1="7.5" x2="7.5" y2="24.5" />
            <line x1="11.4" y1="4.9" x2="20.6" y2="27.1" />
            <line x1="4.9" y1="11.4" x2="27.1" y2="20.6" />
            <line x1="20.6" y1="4.9" x2="11.4" y2="27.1" />
            <line x1="4.9" y1="20.6" x2="27.1" y2="11.4" />
          </g>
        </svg>
      );

    case 'gemini.google.com':
      return (
        <svg viewBox="0 0 32 32" className="w-8 h-8" aria-hidden="true">
          <defs>
            <linearGradient id="gem-g" x1="4" y1="4" x2="28" y2="28" gradientUnits="userSpaceOnUse">
              <stop stopColor="#4285F4" />
              <stop offset="0.5" stopColor="#9B72CB" />
              <stop offset="1" stopColor="#D96570" />
            </linearGradient>
          </defs>
          <path
            d="M16 2.5C16 10.5 21.5 16 29.5 16C21.5 16 16 21.5 16 29.5C16 21.5 10.5 16 2.5 16C10.5 16 16 10.5 16 2.5Z"
            fill="url(#gem-g)"
          />
        </svg>
      );

    case 'coursera.org':
      return (
        <svg viewBox="0 0 32 32" className="w-8 h-8" aria-hidden="true">
          <circle cx="16" cy="16" r="14" fill="#0056D2" />
          <path
            d="M21.2 19.6a6.4 6.4 0 1 1 0-7.2l-2.6 1.8a3.2 3.2 0 1 0 0 3.6l2.6 1.8Z"
            fill="#FFFFFF"
          />
        </svg>
      );

    case 'khanacademy.org':
      return (
        <svg viewBox="0 0 32 32" className="w-8 h-8" aria-hidden="true">
          <rect width="32" height="32" rx="8" fill="#14BF96" />
          <path
            d="M16 7.5c-4.4 0-7.5 3.1-7.5 7.5 0 5 4.2 8.2 7.5 9.5 3.3-1.3 7.5-4.5 7.5-9.5 0-4.4-3.1-7.5-7.5-7.5Zm0 13.3c-1.8-.9-3.9-2.8-4.4-5.4 1.6-.4 3.2.2 4.4 1.5 1.2-1.3 2.8-1.9 4.4-1.5-.5 2.6-2.6 4.5-4.4 5.4Z"
            fill="#FFFFFF"
          />
        </svg>
      );

    case 'youtube.com':
      return (
        <svg viewBox="0 0 32 32" className="w-8 h-8" aria-hidden="true">
          <rect x="2" y="6.5" width="28" height="19" rx="5.5" fill="#FF0000" />
          <path d="M13 11.8l8 4.2-8 4.2v-8.4Z" fill="#FFFFFF" />
        </svg>
      );

    case 'open.spotify.com':
    case 'spotify.com':
      return (
        <svg viewBox="0 0 32 32" className="w-8 h-8" aria-hidden="true">
          <circle cx="16" cy="16" r="14" fill="#1DB954" />
          <path
            d="M9.5 12.6c4.5-1.3 9.7-.9 13.8 1.4M10.4 16.8c3.7-1.1 7.9-.7 11.2 1.2M11.3 20.8c2.9-.8 6.2-.5 8.8 1"
            stroke="#FFFFFF"
            strokeWidth="2.1"
            strokeLinecap="round"
            fill="none"
          />
        </svg>
      );

    case 'notion.so':
      return (
        <svg viewBox="0 0 32 32" className="w-8 h-8" aria-hidden="true">
          <rect x="3" y="3" width="26" height="26" rx="5" className="fill-[#FFFFFF] stroke-[#17212B] dark:fill-[#13201E] dark:stroke-[#F0F6F5]" strokeWidth="2" />
          <path d="M10.5 22.5V9.5h3l5.5 8.2V9.5h2.5v13h-2.8L13 14.1v8.4h-2.5Z" className="fill-[#17212B] dark:fill-[#F0F6F5]" />
        </svg>
      );

    case 'linear.app':
      return (
        <svg viewBox="0 0 32 32" className="w-8 h-8" aria-hidden="true">
          <circle cx="16" cy="16" r="13.5" fill="#5E6AD2" />
          <path d="M7.5 18.8l5.7 5.7M9.6 14.1l8.3 8.3M13.6 10.1l8.3 8.3" stroke="#FFFFFF" strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      );

    default:
      return null;
  }
}
