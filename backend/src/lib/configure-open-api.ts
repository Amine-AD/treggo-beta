import { Scalar } from '@scalar/hono-api-reference'
import type { AppOpenAPI } from '@/lib/types'
import packageJSON from '../../package.json' with { type: 'json' }

export default function configureOpenAPI(app: AppOpenAPI) {
  app.doc('/developers/doc', {
    openapi: '3.0.0',
    info: {
      version: packageJSON.version,
      title: 'Ordigo API',
    },
  })

  app.get(
    '/developers/reference',
    Scalar({
      theme: 'kepler',
      defaultHttpClient: {
        targetKey: 'js',
        clientKey: 'fetch',
      },
      sources: [{ url: '/developers/doc', title: 'Api' }],
    })
  )

  // Additional developer resources
  app.get('/developers', (c) => c.redirect('/developers/reference'))

  app.get('/developers/status', (c) =>
    c.json({
      api: 'online',
      version: packageJSON.version,
      uptime: process.uptime?.() || 'unknown',
      documentation: '/developers/reference',
      spec: '/developers/doc',
    })
  )
}
