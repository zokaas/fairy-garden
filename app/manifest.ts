import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: '💯 Tie Espanjaan',
    short_name: 'Espanja 💯',
    start_url: '/',
    display: 'standalone',
    background_color: '#fff5fb',
    theme_color: '#f8d7ec',
    icons: [
      { src: '/icon-192.png', sizes: '192x192', type: 'image/png' },
      { src: '/icon-512.png', sizes: '512x512', type: 'image/png' },
      { src: '/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
  };
}
