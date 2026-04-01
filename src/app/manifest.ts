import type { MetadataRoute } from 'next'

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Steady',
    short_name: 'Steady',
    description: 'Weekly guidance for recovery and load',
    start_url: '/',
    display: 'standalone',
    background_color: '#fafaf9',
    theme_color: '#292524',
    icons: [
      {
        src: '/icons/icon-192x192.svg',
        sizes: '192x192',
        type: 'image/svg+xml',
      },
      {
        src: '/icons/icon-512x512.svg',
        sizes: '512x512',
        type: 'image/svg+xml',
      },
    ],
  }
}
