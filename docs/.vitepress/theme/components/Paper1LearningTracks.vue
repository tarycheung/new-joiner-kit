<script setup lang="ts">
import { ref } from 'vue'
import Paper1Quiz from './Paper1Quiz.vue'
import { paper1UnifiedBank } from '../data/paper1-unified'
import { paper1CoreBank, paper1BlindBank, paper1TrackStats } from '../data/paper1-tracks'

type Track = 'core' | 'full' | 'blind'
const track = ref<Track>('core')
</script>

<template>
  <section class="p1-learning-paths" aria-label="卷一學習路線">
    <div class="p1-paths" role="tablist" aria-label="選擇卷一題庫模式">
      <button type="button" role="tab" :aria-selected="track === 'core'" aria-controls="p1-track-content"
        :class="{ selected: track === 'core' }" @click="track = 'core'">
        <span class="p1-step">01 · 建立基礎</span>
        <strong>核心精選 300 題</strong>
        <small>七章分層 · 即答即學 · 錯題重練</small>
      </button>
      <button type="button" role="tab" :aria-selected="track === 'full'" aria-controls="p1-track-content"
        :class="{ selected: track === 'full' }" @click="track = 'full'">
        <span class="p1-step">02 · 擴充知識</span>
        <strong>完整題庫 {{ paper1TrackStats.total.toLocaleString('en-US') }} 題</strong>
        <small>題型變化 · 章節進階 · 查漏補缺</small>
      </button>
      <button type="button" role="tab" :aria-selected="track === 'blind'" aria-controls="p1-track-content"
        :class="{ selected: track === 'blind' }" @click="track = 'blind'">
        <span class="p1-step">03 · 考前驗收</span>
        <strong>75 題盲測模擬</strong>
        <small>120 分鐘 · 精選題以外隨機抽題</small>
      </button>
    </div>

    <div id="p1-track-content" role="tabpanel" class="p1-track-content">
      <div v-if="track === 'core'" class="p1-path-description">
        <strong>先學會 300 題，再進階</strong>
        <p>核心題按七章分配，優先保留公司教材各來源頁的代表題，再挑選不同問法與本站原創概念題。預設使用「章節即時練習」，選答案後查看原因，不必先完成整套模擬。</p>
        <div class="p1-mini-stats"><span>公司題 {{ paper1TrackStats.companyCore }}</span><span>原創題 {{ paper1TrackStats.originalCore }}</span><span>7 章皆涵蓋</span></div>
      </div>
      <div v-else-if="track === 'full'" class="p1-path-description">
        <strong>完整題庫：進階與查漏補缺</strong>
        <p>包含核心 300 題與其餘題目，可按章練習、隨機抽題及回顧錯題。保留你之前在整合題庫的本機答題記錄。</p>
      </div>
      <div v-else class="p1-path-description">
        <strong>用沒在核心 300 題出現過的題目驗收自己</strong>
        <p>從另外 {{ paper1TrackStats.blindPool.toLocaleString('en-US') }} 題中，按七章本站設定的配比隨機抽取 75 題，限時 120 分鐘。交卷前不顯示正確答案。建議以 80% 作個人練習目標；不是官方合格保證。</p>
      </div>

      <Paper1Quiz v-if="track === 'core'" :company-bank="paper1CoreBank" track="core" />
      <Paper1Quiz v-else-if="track === 'full'" :company-bank="paper1UnifiedBank" track="full" />
      <Paper1Quiz v-else :company-bank="paper1BlindBank" track="blind" />

      <p class="p1-disclaimer">核心 300 題屬本站按教材頁面、知識分佈及解析完整度建立的第一版選題，不代表 PEAK 官方必考題。部分舊題涉及監管法規，仍須核對最新版官方研習資料。</p>
    </div>
  </section>
</template>

<style scoped>
.p1-learning-paths { margin: 24px 0; }
.p1-paths { display: grid; grid-template-columns: repeat(3,minmax(0,1fr)); gap: 12px; margin: 14px 0; }
.p1-paths button { display: flex; flex-direction: column; gap: 8px; min-width: 0; padding: 17px; text-align: left; background: var(--vp-c-bg-soft); border: 1px solid var(--vp-c-divider); border-radius: 14px; color: var(--vp-c-text-1); cursor: pointer; font: inherit; }
.p1-paths button.selected { border: 2px solid var(--vp-c-brand-1); background: var(--vp-c-brand-soft); padding: 16px; }
.p1-step { color: var(--vp-c-brand-1); font-size: .76rem; font-weight: 700; letter-spacing: .02em; }
.p1-paths strong { font-size: 1rem; line-height: 1.35; }
.p1-paths small { color: var(--vp-c-text-2); font-size: .79rem; line-height: 1.5; }
.p1-track-content { border-top: 1px solid var(--vp-c-divider); padding-top: 15px; }
.p1-path-description { margin-bottom: 18px; }
.p1-path-description strong { font-size: 1rem; color: var(--vp-c-text-1); }
.p1-path-description p { margin: 6px 0; line-height: 1.65; color: var(--vp-c-text-2); font-size: .92rem; }
.p1-mini-stats { display: flex; gap: 10px; flex-wrap: wrap; margin-top: 10px; }
.p1-mini-stats span { font-size: .81rem; background: var(--vp-c-bg-soft); border-radius: 18px; padding: 5px 10px; color: var(--vp-c-text-2); }
.p1-disclaimer { margin-top: 22px; font-size: .81rem; line-height: 1.6; color: var(--vp-c-text-3); }
@media(max-width:640px) { .p1-paths { grid-template-columns: 1fr; gap: 8px; } .p1-paths button { gap: 3px; padding: 12px 14px; } .p1-paths button.selected { padding: 11px 13px; } .p1-paths strong { font-size: .94rem; } }
</style>