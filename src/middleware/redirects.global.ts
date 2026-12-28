export default defineNuxtRouteMiddleware(to => {
  const clean = to.path.replace(/\/$/, '')
  const path = clean.replace(/^\/docs\/glass-/, '/docs/')
    .replace(/^\/docs\/introduction$/, '/docs')
    .replace(/^\/brand$/, '') || '/'
  if (path !== (clean || '/')) return navigateTo({ path, query: to.query, hash: to.hash }, { redirectCode: 301 })
})
