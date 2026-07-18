import type { MetadataRoute } from 'next'
export default function manifest(): MetadataRoute.Manifest {
  return { name: 'SaaSBoard — Painel de métricas de SaaS', short_name: 'SaaSBoard', description: 'MRR, ARR, churn, LTV, CAC e crescimento calculados automaticamente.', start_url: '/', display: 'standalone', background_color: '#0a0a12', theme_color: '#6366f1', icons: [{ src: '/icon.png', sizes: '512x512', type: 'image/png', purpose: 'any' }, { src: '/icon.png', sizes: '192x192', type: 'image/png', purpose: 'maskable' }] }
}
