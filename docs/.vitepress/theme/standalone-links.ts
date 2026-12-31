/**
 * VitePress handles documentation routes with a client router.
 * Tools in /public/tools are standalone HTML applications, not VitePress pages.
 * Navigate to those via a full document load, including from rendered Markdown
 * and dynamically generated Vue cards. Preserve Ctrl/Cmd-click and new tabs.
 */
export function installStandaloneLinkNavigation(): void {
  if (typeof document === 'undefined' || typeof window === 'undefined') return
  if (document.documentElement.dataset.njStandaloneLinks === '1') return
  document.documentElement.dataset.njStandaloneLinks = '1'
  document.addEventListener('click', (event: MouseEvent) => {
    if (event.defaultPrevented || event.button !== 0 ||
      event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
    const target = event.target
    if (!(target instanceof Element)) return
    const a = target.closest<HTMLAnchorElement>('a[href]')
    if (!a || a.hasAttribute('download') ||
      (a.target && a.target !== '_self')) return
    const url = new URL(a.href, window.location.href)
    if (url.origin !== window.location.origin || !url.pathname.startsWith('/tools/')) return
    // Let the browser load the actual static index.html, never a VitePress 404.
    event.preventDefault()
    event.stopImmediatePropagation()
    window.location.assign(url.href)
  }, { capture: true })
}
