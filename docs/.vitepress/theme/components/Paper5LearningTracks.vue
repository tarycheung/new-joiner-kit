<script setup lang="ts">
import {ref} from 'vue'
import Paper5Quiz from './Paper5Quiz.vue'
import {paper5UnifiedBank} from '../data/paper5-unified'
import {paper5CoreBank,paper5BlindBank,paper5TrackStats} from '../data/paper5-tracks'
type Track='core'|'full'|'blind'
const track=ref<Track>('core')
</script>

<template>
  <section class="learning" aria-label="卷5三段式學習">
    <div class="paths" role="group" aria-label="選擇題庫模式">
      <button type="button" :aria-pressed="track==='core'" :class="{selected:track==='core'}" @click="track='core'">
        <span class="step">01 · 打好基礎</span>
        <strong>核心精選 300 題</strong><small>按章練習 · 即時查看答案 · 錯題重練</small>
      </button>
      <button type="button" :aria-pressed="track==='full'" :class="{selected:track==='full'}" @click="track='full'">
        <span class="step">02 · 全面進階</span>
        <strong>完整題庫 {{ paper5TrackStats.total.toLocaleString('en-US') }} 題</strong>
        <small>更多問法 · 不同案例 · 查漏補缺</small>
      </button>
      <button type="button" :aria-pressed="track==='blind'" :class="{selected:track==='blind'}" @click="track='blind'">
        <span class="step">03 · 考前驗收</span>
        <strong>50 題盲測模擬</strong><small>75 分鐘 · 核心題以外抽選</small>
      </button>
    </div>

    <div class="panel">
      <div v-if="track==='core'" class="intro">
        <strong>核心 300 題｜投資相連長期保險</strong>
        <p>按五章、不同公司教材來源及題型分散抽題；各份原始 PDF 的頁碼不會混用。 建議先選「章節即時練習」，再按個人弱項重練。</p>
        <div class="statline"><span>公司整理 {{ paper5TrackStats.companyCore }} 題</span><span>本站原創 {{ paper5TrackStats.originalCore }} 題</span><span>五章皆有題目</span></div>
      </div>
      <div v-else-if="track==='full'" class="intro">
        <strong>完整題庫｜進階學習</strong>
        <p>包含核心題及更多不同題型。可以限時模擬、按章練習或重練錯題，原有公司題庫的本機作答紀錄會優先保留。</p>
      </div>
      <div v-else class="intro">
        <strong>50 題盲測｜75 分鐘</strong>
        <p>從核心 300 題以外的 {{ paper5TrackStats.blindPool.toLocaleString('en-US') }} 題按五章本站設定比例隨機抽取 50 題。交卷前不顯示答案，避免只背熟核心題；這是本站訓練設定，並非正式考試預測或合格保證。</p>
      </div>

      <p v-if="track==='core' && paper5TrackStats.explanationsAwaitingVerification" class="status">
        <strong>解析審核進度：</strong>核心 300 題之中有 {{ paper5TrackStats.explanationsAwaitingVerification }} 題仍只附來源參考答案或佔位解析。這些題目可以練習，但尚未完成逐題官方教材核實，請勿視為完整解析。已先補寫45題、清理7處文字雜訊，並隔離17道嚴重損壞題；下一輪繼續核對來源。
      </p>
      <p v-if="track==='blind'" class="status">盲測會排除核心題，但不能保證考生過往沒有在完整題庫看過同一題，建議先做核心練習再參加盲測。</p>

      <Paper5Quiz v-if="track==='core'" :company-bank="paper5CoreBank" track="core"/>
      <Paper5Quiz v-else-if="track==='full'" :company-bank="paper5UnifiedBank" track="full"/>
      <Paper5Quiz v-else :company-bank="paper5BlindBank" track="blind"/>
      <p class="disclaimer">核心題屬本站初輪精選，未完成全部題目的 OCR、法規及解析人工校訂。原始題庫仍獨立保留，所有正式考試資訊以 PEAK 最新公告為準。</p>
    </div>
  </section>
</template>
<style scoped>
.learning {margin:24px 0}
.paths {display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px;margin:14px 0}
.paths button {display:flex;flex-direction:column;gap:7px;min-width:0;padding:16px;text-align:left;background:var(--vp-c-bg-soft);border:1px solid var(--vp-c-divider);border-radius:14px;color:var(--vp-c-text-1);cursor:pointer;font:inherit}
.paths button.selected{border:2px solid var(--vp-c-brand-1);background:var(--vp-c-brand-soft);padding:15px}
.step{color:var(--vp-c-brand-1);font-size:.76rem;font-weight:700}
.paths strong{font-size:1rem;line-height:1.4}
.paths small{font-size:.78rem;line-height:1.45;color:var(--vp-c-text-2)}
.panel{border-top:1px solid var(--vp-c-divider);padding-top:16px}
.intro{margin-bottom:16px}
.intro strong{font-size:1rem}
.intro p,.disclaimer{line-height:1.65;color:var(--vp-c-text-2);font-size:.9rem}
.intro p{margin:6px 0}
.statline{display:flex;flex-wrap:wrap;gap:8px;margin:10px 0}
.statline span{background:var(--vp-c-bg-soft);color:var(--vp-c-text-2);border-radius:18px;padding:5px 10px;font-size:.8rem}
.status{margin:12px 0;padding:12px 14px;border-left:3px solid var(--vp-c-brand-1);border-radius:8px;background:var(--vp-c-bg-soft);color:var(--vp-c-text-1);font-size:.85rem;line-height:1.65}
.disclaimer{margin-top:22px;font-size:.82rem}
@media(max-width:640px){.paths{grid-template-columns:1fr;gap:8px}.paths button{gap:3px;padding:12px 14px}.paths button.selected{padding:11px 13px}}
</style>