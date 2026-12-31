import assert from 'node:assert/strict'
import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'

const read = path => readFileSync(path, 'utf8')
const sources = []
function walk(dir) {
  for (const entry of readdirSync(dir)) {
    if (entry === 'dist') continue
    const path = join(dir, entry)
    if (statSync(path).isDirectory()) walk(path)
    else if (/\.(vue|html|mts|md)$/.test(path)) sources.push(path)
  }
}
walk('docs')
const counts = new Map()
let total = 0
for (const path of sources) {
  const source = read(path)
  const inputs = [...source.matchAll(/<input\b[^>]{0,650}\btype\s*=\s*["']checkbox["'][^>]{0,650}>/gis)]
  if (!inputs.length) continue
  for (const match of inputs) {
    const tag = match[0]
    assert.match(tag, /role\s*=\s*["']switch["']/, path + ' should render a switch, not a square checkbox')
    assert.match(tag, /class\s*=\s*["'][^"']*(nj-toggle|nj-task-checkbox)[^"']*["']/, path + ' has an unstyled checkbox')
  }
  total += inputs.length
  counts.set(path, inputs.length)
}
const expected = {
  'docs/.vitepress/theme/components/LearningBackup.vue': 1,
  'docs/.vitepress/theme/components/MentorReview.vue': 1,
  'docs/.vitepress/theme/components/Onboarding90Day.vue': 1,
  'docs/.vitepress/theme/components/PremiumCalculator.vue': 1,
  'docs/.vitepress/config.mts': 1,
  'docs/public/tools/proposal-generator/index.html': 2,
  'docs/public/tools/gs-single-premium/index.html': 1
}
assert.equal(total, 8, 'All eight native site toggles must be styled accessible switches')
for (const [path, amount] of Object.entries(expected)) assert.equal(counts.get(path), amount, path)
const css = read('docs/.vitepress/theme/custom.css')
for (const selector of [
  '.nj-toggle:checked', '.nj-toggle::after', '.nj-toggle:focus-visible',
  '.vp-doc li.nj-task-item .nj-task-checkbox:checked',
  '.vp-doc li.nj-task-item .nj-task-state::after',
  'prefers-reduced-motion'
]) assert.ok(css.includes(selector), 'Missing switch style: ' + selector)
const config = read('docs/.vitepress/config.mts')
assert.match(config, /class="nj-task-checkbox"/)
assert.match(config, /class="nj-task-state"/)
assert.ok(config.includes('aria-label="任務完成狀態：'), 'Task states need accessible names')
const study=read('docs/.vitepress/theme/components/QuestionBankView.vue')
assert.ok(study.includes('role="switch"') && study.includes('隨機打亂題目'), 'Shared IIQE shuffle switch disappeared')
const training=read('docs/.vitepress/theme/components/Onboarding90Day.vue')
assert.ok(training.includes("checked[task.id] ? '已完成' : '未完成'"))
assert.ok(training.includes('@change="toggle(task.id)"'), 'Training progress must still persist')
const mentor=read('docs/.vitepress/theme/components/MentorReview.vue')
assert.ok(mentor.includes("agendaChecks[week+':'+item.id] ? '已完成' : '未完成'"))
assert.ok(mentor.includes('toggleAgenda(item.id, '), 'Mentor agenda completion must still persist')
const backup=read('docs/.vitepress/theme/components/LearningBackup.vue')
assert.ok(backup.includes('v-model="overwrite"') && backup.includes('已關閉覆蓋（安全模式）'), 'Restore overwrite must default to safe mode')
const premium=read('docs/.vitepress/theme/components/PremiumCalculator.vue')
assert.ok(premium.includes('v-model="manualAcknowledged"') && premium.includes("manualAcknowledged ? '已核對' : '未核對'"))
assert.ok(premium.includes('!manualAcknowledged'), 'Manual-rate confirmation gate must remain')
const proposal=read('docs/public/tools/proposal-generator/index.html')
const proposalApp=read('docs/public/tools/proposal-generator/app.mjs')
for (const id of ['showChart','offerConfirm']) assert.ok(proposal.includes('id="'+id+'"'), 'Missing original setting: '+id)
assert.ok(proposal.includes('.nj-state-on') && proposal.includes('.nj-state-off'), 'Standalone states must be visible and reactive')
assert.ok(proposalApp.includes("$('showChart').checked"), 'Chart generation toggle must stay connected')
assert.ok(proposalApp.includes("$('offerConfirmWrap').hidden=true"), 'Offer review hint must not block JPG generation')
assert.ok(!proposalApp.includes("!$('offerConfirm').checked"), 'Retired offer confirmation hard-stop must not return')
console.log('PASS sitewide visual toggle audit:', Object.fromEntries(counts))
console.log('PASS visual states, keyboard-native inputs and data persistence; offer-age switch is nonblocking')
