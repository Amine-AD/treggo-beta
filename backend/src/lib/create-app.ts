import { notFound, onError } from '@/middlewares'
import { createRouter } from './create-router'
import type { AppOpenAPI } from './types'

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

  app.notFound(notFound)
  app.onError(onError)
  return app
}

export function createTestApp(router: AppOpenAPI) {
  return createApp().route('/', router)
}
