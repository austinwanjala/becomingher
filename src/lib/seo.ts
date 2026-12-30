import type { Metadata } from 'next';

export const SITE_URL = 'https://www.becomingherafrica.com';

export function buildPageMetadata({
  title,
  description,
  path,
}: {
  title: string;
  description: string;
  path: string;
}): Metadata {
  return {
    title,
    description,
    alternates: {
      canonical: path,
    },
    openGraph: {
      title,
      description,
      url: path,
      siteName: 'Becoming Her',
      locale: 'en_US',
      type: 'website',
      images: [
        {
          url: '/icon-512x512.png',
          width: 512,
          height: 512,
          alt: 'Becoming Her',
        },
      ],
    },
  };
}
