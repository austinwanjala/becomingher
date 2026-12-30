import { NextResponse } from 'next/server';
import { readFile } from 'fs/promises';
import path from 'path';
import { getSettings } from '@/utils/settings';

export const dynamic = 'force-dynamic';

const FALLBACK_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="64" height="64">
  <defs>
    <linearGradient id="bh-bg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#4c0519" />
      <stop offset="100%" stop-color="#881337" />
    </linearGradient>
    <linearGradient id="bh-gold" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#fde68a" />
      <stop offset="100%" stop-color="#f59e0b" />
    </linearGradient>
  </defs>
  <rect x="2" y="2" width="60" height="60" rx="16" fill="url(#bh-bg)" />
  <rect x="6" y="6" width="52" height="52" rx="13" fill="none" stroke="url(#bh-gold)" stroke-width="1.75" opacity="0.85" />
  <text x="32" y="40" text-anchor="middle" font-family="Georgia, 'Times New Roman', serif" font-size="25" font-weight="600" letter-spacing="1" fill="#fef3c7">BH</text>
</svg>`;

export async function GET() {
  try {
    const { brand } = await getSettings();
    const iconUrl = (brand?.favicon_url || brand?.logo_url || '').trim();

    if (iconUrl && (iconUrl.startsWith('http://') || iconUrl.startsWith('https://'))) {
      try {
        const res = await fetch(iconUrl, { cache: 'no-store' });
        if (res.ok) {
          const arrayBuffer = await res.arrayBuffer();
          return new NextResponse(arrayBuffer, {
            status: 200,
            headers: {
              'Content-Type': res.headers.get('content-type') || 'image/png',
              'Cache-Control': 'public, max-age=300, stale-while-revalidate=600',
            },
          });
        }
      } catch (fetchErr) {
        console.warn('Failed to fetch brand favicon URL, falling back to default SVG:', fetchErr);
      }
    }
  } catch (err) {
    console.warn('Failed to load brand settings for favicon:', err);
  }

  try {
    const svgPath = path.join(process.cwd(), 'public', 'brand-icon.svg');
    const svgContent = await readFile(svgPath);
    return new NextResponse(svgContent, {
      status: 200,
      headers: {
        'Content-Type': 'image/svg+xml',
        'Cache-Control': 'public, max-age=300',
      },
    });
  } catch {
    return new NextResponse(FALLBACK_SVG, {
      status: 200,
      headers: {
        'Content-Type': 'image/svg+xml',
        'Cache-Control': 'public, max-age=300',
      },
    });
  }
}
