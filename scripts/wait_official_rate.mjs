// Poll *rendered* official page and its dynamically inserted iframes.
// The source page loads its rate widget after initial DOMContentLoaded.
// Never replace an unavailable official value with an approximate market FX quote.
const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms))

export async function waitForOfficialRate(page, parseOfficialHtml, {
  timeoutMs = 45_000,
  pollMs = 1_200,
  now = () => Date.now(),
  pause = sleep
} = {}) {
  const deadline = now() + timeoutMs
  let attempts = 0
  let maxFrames = 0
  let lastFrameUrls = []
  while (now() < deadline) {
    attempts++
    const frames = page.frames()
    maxFrames = Math.max(maxFrames, frames.length)
    lastFrameUrls = frames.map(f => {
      try { return f.url() } catch { return '[detached frame]' }
    })
    for (const frame of frames) {
      // Text first: avoids executing or interpreting unrelated JavaScript markup.
      // Fall back to DOM HTML for tables and date text not included in innerText.
      for (const read of [
        () => frame.locator('body').innerText({ timeout: 1_500 }),
        () => frame.content()
      ]) {
        try {
          const candidate = parseOfficialHtml(await read())
          if (candidate) {
            return { rate: candidate, attempts, maxFrames, frameUrl: frame.url() }
          }
        } catch {
          // Page may insert / replace / detach an iframe while the widget loads.
        }
      }
    }
    const remaining = deadline - now()
    if (remaining > 0) await pause(Math.min(pollMs, remaining))
  }
  return { rate: null, attempts, maxFrames, frameUrls: lastFrameUrls }
}
