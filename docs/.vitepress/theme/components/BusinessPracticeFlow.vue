<script setup lang="ts">
import { computed } from 'vue'

type Step = { number: string; title: string; check: string; anchor: string }
type Phase = { number: string; title: string; subtitle: string; steps: Step[] }
const props = defineProps<{ kind: 'case' | 'simulation' }>()
const casePhases: Phase[] = [
  { number: '01', title: '來港前｜安排與合規', subtitle: '先確認資格、資料和合法準備',
    steps: [
      { number: '01', title: '客戶來港前準備', check: '確認牌照、會面安排及所需文件', anchor: 'case-step-01' },
      { number: '02', title: '香港銀行開戶（如需要）', check: '銀行開戶並非投保必須；客戶自行辦理', anchor: 'case-step-02' },
      { number: '03', title: '匯款與相關收費', check: '真實用途、合法匯款、銀行費用與限制', anchor: 'case-step-03' }
    ] },
  { number: '02', title: '見客當日｜投保與付款', subtitle: '根據個案與公司要求決定實際順序',
    steps: [
      { number: '04', title: '保費繳付安排', check: '核實首期可用渠道及合規付款人', anchor: 'case-step-04' },
      { number: '05', title: '來港接待與面談', check: '在合規地點完成 FNA、解說與披露', anchor: 'case-step-05' },
      { number: '06', title: '電子投保操作', check: '核准環境練習，真實個案按正式指引', anchor: 'case-step-06' },
      { number: '07', title: '簽單當日核對', check: '逐項確認身份、文件、簽署和提交', anchor: 'case-step-07' }
    ] },
  { number: '03', title: '提交後｜核保與交付', subtitle: '承保和生效以保險公司正式確認為準',
    steps: [
      { number: '08', title: '核保與保單交付', check: '補件、正式批核、冷靜期及售後', anchor: 'case-step-08' }
    ] },
  { number: '04', title: '陪跑與應變', subtitle: '新人先跟做，再由主管逐步放手',
    steps: [
      { number: '09', title: '首三單帶教', check: '觀摩 → 陪同操作 → 能力驗收', anchor: 'case-step-09' },
      { number: '10', title: '常見突發問題', check: '銀行、文件、系統或主管安排異常時怎樣處理', anchor: 'case-step-10' }
    ] }
]
const simulationPhases: Phase[] = [
  { number: '01', title: '先選個案', subtitle: '三個虛構場景，選一個開始',
    steps: [ { number: '01', title: '選擇虛擬客戶', check: '年輕家庭、教育基金或退休／舊保單', anchor: 'simulation-exercise' } ] },
  { number: '02', title: '逐關完成決策', subtitle: '每關一個選擇，答完看講解再往下',
    steps: [ { number: '02', title: '完成10個情境關卡', check: '依序處理需要分析、銷售、簽署與服務', anchor: 'simulation-exercise' } ] },
  { number: '03', title: '檢討與反思', subtitle: '有疑問就先複習，未必一次全對',
    steps: [ { number: '03', title: '查看100分學習回饋', check: '成績、失分關卡與重要合規提醒', anchor: 'simulation-score-guide' } ] },
  { number: '04', title: '下一步實操', subtitle: '演練不是資格核證，實際操作仍需主管覆核',
    steps: [ { number: '04', title: '主管回顧與能力驗收', check: '檢視摘要及下一步練習方向', anchor: 'simulation-next' } ] }
]
const phases = computed(() => props.kind === 'case' ? casePhases : simulationPhases)
const heading = computed(() => props.kind === 'case' ? '首單實戰｜由上而下操作' : '虛擬首單｜由上而下演練')
const subtitle = computed(() => props.kind === 'case'
  ? '先掌握接待到交付的環節，遇到哪一步再展開完整指引。'
  : '先看玩法，再進入互動演練；不用一開始讀完所有規則。')
const count = computed(() => props.kind === 'case' ? '4 階段 · 10 環節' : '4 階段 · 10 關演練')
function openDetail(anchor: string) {
  if (props.kind !== 'case' || typeof document === 'undefined') return
  const heading = document.getElementById(anchor)
  const details = heading?.nextElementSibling
  if (details instanceof HTMLDetailsElement) details.open = true
}
</script>

<template>
  <nav class="sop-flow" :aria-label="heading">
    <div class="sop-flow__intro">
      <div>
        <strong>{{ heading }}</strong>
        <p>{{ subtitle }}</p>
      </div>
      <span class="sop-flow__count">{{ count }}</span>
    </div>
    <ol class="sop-flow__phases">
      <li v-for="(phase, index) in phases" :key="phase.number" class="sop-flow__phase">
        <div class="sop-flow__phase-head">
          <span class="sop-flow__phase-number">{{ phase.number }}</span>
          <div class="sop-flow__phase-name">
            <h3>{{ phase.title }}</h3>
            <p>{{ phase.subtitle }}</p>
          </div>
        </div>
        <ol class="sop-flow__steps">
          <li v-for="step in phase.steps" :key="step.number">
            <a class="sop-flow__step" :href="'#' + step.anchor" @click="openDetail(step.anchor)">
              <span class="sop-flow__step-num">{{ step.number }}</span>
              <span class="sop-flow__step-copy">
                <strong>{{ step.title }}</strong>
                <small>{{ step.check }}</small>
              </span>
              <span class="sop-flow__step-go" aria-hidden="true">›</span>
            </a>
          </li>
        </ol>
        <div v-if="index < phases.length - 1" class="sop-flow__connector" aria-hidden="true"><span>↓</span></div>
      </li>
    </ol>
    <p class="sop-flow__footer" v-if="kind === 'case'">銀行開戶及跨境匯款不是每位客戶的必經步驟；付款、簽署與提交先後按公司當期核准指引。不可把付款成功等同保單生效。</p>
    <p class="sop-flow__footer" v-else>本頁僅為虛構客戶教學演練，非公司電子投保流程或正式資格考核；進度只儲存於當前瀏覽器。</p>
  </nav>
</template>

<style scoped>
.sop-flow{margin:20px 0 27px;color:var(--vp-c-text-1)}
.sop-flow__intro{display:flex;align-items:center;justify-content:space-between;gap:16px;flex-wrap:wrap;margin-bottom:17px}
.sop-flow__intro strong{font-size:19px;letter-spacing:-.015em}
.sop-flow__intro p{font-size:13px;color:var(--vp-c-text-2);margin:3px 0 0}
.sop-flow__count{display:inline-flex;white-space:nowrap;border:1px solid var(--vp-c-divider);border-radius:999px;padding:7px 11px;font-size:12px;font-weight:700;color:var(--vp-c-brand-1)}
.sop-flow__phases,.sop-flow__steps{list-style:none!important;padding:0!important;margin:0!important}
.sop-flow__phase{margin:0!important;position:relative}
.sop-flow__phase-head{display:flex;gap:12px;align-items:center;margin:0 0 10px}
.sop-flow__phase-number{flex:0 0 38px;width:38px;height:38px;border-radius:11px;background:var(--vp-c-brand-soft);color:var(--vp-c-brand-1);display:grid;place-items:center;font-size:14px;font-weight:800}
.sop-flow__phase-name{min-width:0}
.sop-flow .sop-flow__phase-name h3{padding:0;border:0;margin:0;font-size:16px;line-height:1.35}
.sop-flow__phase-name p{margin:3px 0 0;color:var(--vp-c-text-2);font-size:12px;line-height:1.45}
.sop-flow__steps{border:1px solid var(--vp-c-divider);background:var(--vp-c-bg);border-radius:13px;overflow:hidden}
.sop-flow__steps>li{margin:0!important}
.sop-flow__steps>li+li{border-top:1px solid var(--vp-c-divider)}
.sop-flow a.sop-flow__step{display:flex;align-items:center;gap:14px;min-height:70px;padding:12px 16px;color:var(--vp-c-text-1);text-decoration:none;transition:background-color .16s}
.sop-flow a.sop-flow__step:hover,.sop-flow a.sop-flow__step:focus-visible{background:var(--vp-c-bg-soft)}
.sop-flow a.sop-flow__step:focus-visible{outline:2px solid var(--vp-c-brand-1);outline-offset:-3px}
.sop-flow__step-num{flex:0 0 34px;width:34px;height:34px;display:grid;place-items:center;border:1px solid var(--vp-c-divider);border-radius:50%;font-size:12px;font-weight:800;color:var(--vp-c-brand-1);background:var(--vp-c-bg-soft)}
.sop-flow__step-copy{display:flex;flex:1;flex-direction:column;gap:3px;min-width:0}
.sop-flow__step-copy strong{font-size:14px;line-height:1.4}
.sop-flow__step-copy small{color:var(--vp-c-text-2);font-size:12px;line-height:1.45}
.sop-flow__step-go{font-size:25px;color:var(--vp-c-brand-1);line-height:1;flex:0 0 12px}
.sop-flow__connector{display:flex;align-items:center;justify-content:center;height:36px;color:var(--vp-c-brand-1);font-size:24px;font-weight:800}
.sop-flow__footer{margin:16px 0 0;padding:11px 14px;background:var(--vp-c-bg-soft);border-radius:9px;color:var(--vp-c-text-2);font-size:12px;line-height:1.75}
@media(max-width:640px){
  .sop-flow{margin-top:14px}
  .sop-flow__intro strong{font-size:17px}
  .sop-flow a.sop-flow__step{padding:11px 12px;gap:11px;min-height:66px}
  .sop-flow__step-num{width:30px;height:30px;flex-basis:30px}
  .sop-flow__step-copy strong{font-size:14px}
  .sop-flow__phase-head{gap:10px}
}
@media(prefers-reduced-motion:reduce){.sop-flow a.sop-flow__step{transition:none}}
</style>
