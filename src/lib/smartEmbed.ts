/**
 * Smart Embed Utility (Zero Firebase Storage Architecture)
 * Automatically converts YouTube, Google Drive (PDF/Docs/Slides), and Canva URLs
 * into embeddable iframe URLs so video/PDF/presentation bandwidth on Firebase stays 0%.
 */

export interface SmartEmbedInfo {
  provider: 'youtube' | 'gdrive' | 'canva' | 'external' | 'none';
  embedUrl: string | null;
  originalUrl: string;
  videoId?: string;
  badgeText: string;
}

export function extractYouTubeId(url: string): string | null {
  if (!url || !url.trim()) return null;
  const trimmed = url.trim();
  const patterns = [
    /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/|youtube\.com\/shorts\/)([a-zA-Z0-9_-]{11})/,
    /^([a-zA-Z0-9_-]{11})$/,
  ];
  for (const pattern of patterns) {
    const match = trimmed.match(pattern);
    if (match && match[1]) {
      return match[1];
    }
  }
  return null;
}

export function parseSmartEmbed(url: string): SmartEmbedInfo {
  if (!url || !url.trim()) {
    return {
      provider: 'none',
      embedUrl: null,
      originalUrl: '',
      badgeText: 'Tidak Ada Media',
    };
  }

  const trimmed = url.trim();

  // 1. Check YouTube
  const ytId = extractYouTubeId(trimmed);
  if (ytId) {
    return {
      provider: 'youtube',
      embedUrl: `https://www.youtube.com/embed/${ytId}?rel=0`,
      originalUrl: trimmed.startsWith('http') ? trimmed : `https://www.youtube.com/watch?v=${ytId}`,
      videoId: ytId,
      badgeText: `YouTube Embed (ID: ${ytId})`,
    };
  }

  // 2. Check Google Drive / Docs / Slides / PDF
  const driveFileMatch = trimmed.match(/\/file\/d\/([a-zA-Z0-9_-]+)/);
  if (driveFileMatch && driveFileMatch[1]) {
    return {
      provider: 'gdrive',
      embedUrl: `https://drive.google.com/file/d/${driveFileMatch[1]}/preview`,
      originalUrl: trimmed,
      badgeText: 'Google Drive PDF / Modul Preview',
    };
  }

  const docsPresentationMatch = trimmed.match(/docs\.google\.com\/presentation\/d\/([a-zA-Z0-9_-]+)/);
  if (docsPresentationMatch && docsPresentationMatch[1]) {
    return {
      provider: 'gdrive',
      embedUrl: `https://docs.google.com/presentation/d/${docsPresentationMatch[1]}/embed?start=false&loop=false&delayms=5000`,
      originalUrl: trimmed,
      badgeText: 'Google Slides Presentasi Tertanam',
    };
  }

  const docsDocumentMatch = trimmed.match(/docs\.google\.com\/document\/d\/([a-zA-Z0-9_-]+)/);
  if (docsDocumentMatch && docsDocumentMatch[1]) {
    return {
      provider: 'gdrive',
      embedUrl: `https://docs.google.com/document/d/${docsDocumentMatch[1]}/preview`,
      originalUrl: trimmed,
      badgeText: 'Google Docs Dokumen Tertanam',
    };
  }

  // 3. Check Canva
  if (trimmed.includes('canva.com/design/')) {
    const baseCanvaUrl = trimmed.split('?')[0].replace(/\/(edit|view)$/, '');
    return {
      provider: 'canva',
      embedUrl: `${baseCanvaUrl}/view?embed`,
      originalUrl: trimmed,
      badgeText: 'Canva Smart Slide Embed',
    };
  }

  return {
    provider: 'external',
    embedUrl: null,
    originalUrl: trimmed,
    badgeText: 'Tautan Referensi Eksternal',
  };
}

/**
 * Schema Boundary Sanitizer
 * Guarantees outgoing payloads conform to firebase-blueprint.json maxLength and pattern constraints.
 */
export function clampText(value: string, maxLength: number, fallback = ''): string {
  const clean = (value || fallback).trim();
  return clean.slice(0, maxLength);
}

export function sanitizeId(raw: string): string {
  const cleaned = raw
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9_-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);
  return cleaned || `id-${Date.now()}`;
}
