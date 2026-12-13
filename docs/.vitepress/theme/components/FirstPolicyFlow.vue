<script setup lang="ts">
type Step = { number: string; title: string; check: string }
type Phase = { number: string; title: string; subtitle: string; steps: Step[] }
const phases: Phase[] = [
  {
    number: '01', title: '見客前及面談｜資格與 FNA', subtitle: '先確認可以做、客戶需要甚麼',
    steps: [
      { number: '01', title: '確認展業資格及工具', check: '牌照有效、地點合規、iPad及文件齊備' },
      { number: '02', title: '面談與 FNA', check: '了解保障目的、財務情況與供款能力' },
      { number: '03', title: '選擇適合方案', check: '能說清楚為何適合、有哪些風險' }
    ]
  },
  {
    number: '02', title: '建議書、披露及本人簽署', subtitle: '清楚解說後才簽署，簽完要正式提交',
    steps: [
      { number: '04', title: '製作正式建議書', check: '保費、保障、保證／非保證利益已核對' },
      { number: '05', title: '完成披露與身份核實', check: '重要聲明、風險及所需文件已確認' },
      { number: '06', title: 'ePOS 本人簽署及提交', check: '取得系統正式提交確認，不只是儲存草稿' }
    ]
  },
  {
    number: '03', title: '提交、付款核對及核保', subtitle: '付款和核保可能需依公司安排調整先後',
    steps: [
      { number: '07', title: '安排合規首期保費', check: '核實首期適用渠道、付款人及付款紀錄' },
      { number: '08', title: '跟進核保及補件', check: '依公司正式批核及生效通知，不預先承諾' }
    ]
  },
  {
    number: '04', title: '繕發後｜交付與服務', subtitle: '確認真正生效，交付後建立長期關係',
    steps: [
      { number: '09', title: '交付保單與冷靜期', check: '核對正式生效、送達日期及取消權利' },
      { number: '10', title: '首月售後與續期安排', check: '確認收件、供款安排及後續跟進' }
    ]
  }
]

function expandStep(number: string) {
  const heading = document.getElementById('step-' + number)
  const details = heading?.nextElementSibling
  if (details instanceof HTMLDetailsElement) details.open = true
}
</script>

<template>
  <nav class="sop-flow" aria-label="第一張保單由上而下操作流程">
    <div class="sop-flow__intro">
      <div>
        <strong>由上而下，完成第一張保單</strong>
        <p>先看全流程；要做某一步時，點擊即可打開詳細指引。</p>
      </div>
      <span class="sop-flow__count">4 階段 · 10 步</span>
    </div>
    <ol class="sop-flow__phases">
      <li v-for="(phase, phaseIndex) in phases" :key="phase.number" class="sop-flow__phase">
        <div class="sop-flow__phase-head">
          <span class="sop-flow__phase-number">{{ phase.number }}</span>
          <div class="sop-flow__phase-name">
            <h3>{{ phase.title }}</h3>
            <p>{{ phase.subtitle }}</p>
          </div>
        </div>
        <ol class="sop-flow__steps">
          <li v-for="step in phase.steps" :key="step.number">
            <a :href="'#step-' + step.number" class="sop-flow__step" :aria-label="'第' + step.number + '步：' + step.title + '。查看詳細操作'" @click="expandStep(step.number)">
              <span class="sop-flow__step-num">{{ step.number }}</span>
              <span class="sop-flow__step-copy">
                <strong>{{ step.title }}</strong>
                <small>{{ step.check }}</small>
              </span>
              <span class="sop-flow__step-go" aria-hidden="true">›</span>
            </a>
          </li>
        </ol>
        <div v-if="phaseIndex < phases.length - 1" class="sop-flow__connector" aria-hidden="true">
          <span>↓</span>
        </div>
      </li>
    </ol>
    <p class="sop-flow__footer">實際簽署、付款、身份核實及提交順序以當期公司核准流程為準。簽署、提交、付款、核保批核與保障生效是不同狀態。</p>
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
