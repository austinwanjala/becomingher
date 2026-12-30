import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Becoming Her | Digital Coaching Sanctuary for Women',
    short_name: 'Becoming Her',
    start_url: '/',
    display: 'standalone',
    background_color: '#FAF8F5',
    theme_color: '#330e37',
    icons: [
      {
        src: '/icon-192x192.png',
        sizes: '192x192',
        type: 'image/png',
      },
      {
        src: '/icon-512x512.png',
        sizes: '512x512',
        type: 'image/png',
      },
    ],
  };
}
