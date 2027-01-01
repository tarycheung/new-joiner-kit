// Canonical tool paths keep the trailing slash, including for legacy shared URLs.
(() => {
  const match = location.pathname.match(/^\/tools\/(premium-calculator|combo-calculator|gs-single-premium|proposal-generator)(?:\/index\.html|\.html|\/)?$/)
  if (!match) return
  const canonical = '/tools/' + match[1] + '/'
  if (location.pathname !== canonical) history.replaceState(history.state, '', canonical + location.search + location.hash)
})()
