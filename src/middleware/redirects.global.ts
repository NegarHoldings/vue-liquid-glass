import { isOld, rootOf } from '../site/i18n'

export default defineNuxtRouteMiddleware(to => {
  const clean = to.path.replace(/\/$/, '')
  const path = (isOld(clean) ? rootOf('vue') : '') + clean.replace(/\/docs\/glass-/, '/docs/')
    .replace(/\/docs\/introduction$/, '/docs')
    .replace(/^\/brand$/, '') || '/'
  if (path !== (clean || '/')) return navigateTo({ path, query: to.query, hash: to.hash }, { redirectCode: 301 })
})
