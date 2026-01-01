import { requestId } from 'hono/request-id'
import { createRouter } from '@/lib/create-router'
import type { AppOpenAPI } from '@/lib/types'
import notFound from '@/middlewares/not-found.middleware'
import onError from '@/middlewares/on-error.middleware'
import pinoLogger from '@/middlewares/pino-logger.middleware'

export default function createApp() {
  const app = createRouter()
  // .use('*', (c, next) => {
  //   if (c.req.path.startsWith(BASE_PATH)) {
  //     return next()
  //   }
  //   // SPA redirect to /index.html
  //   const requestUrl = new URL(c.req.raw.url)
  //   return c.env.ASSETS.fetch(new URL('/index.html', requestUrl.origin))
  // })

  // app.use(requestId()).use(serveEmojiFavicon('📝')).use(pinoLogger())
  app.use(requestId())
  app.use(pinoLogger())

  app.notFound(notFound)
  app.onError(onError)
  return app
}

export function createTestApp(router: AppOpenAPI) {
  return createApp().route('/', router)
}
