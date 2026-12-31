<script setup>
defineProps({ section: { type: String, required: true } })
const tools = [
 {title:'提前預繳優惠計算器',icon:'calculator',href:'/tools/premium-calculator/',description:'美元五年繳費方案：試算首兩年保費折扣、預繳利息及保監局徵費。',tags:['預繳利息','保費折扣','JPG 生成']},
 {title:'組合投保優惠計算器',icon:'layers',href:'/tools/combo-calculator/',description:'指定人壽／危疾保障搭配合資格儲蓄計劃，核對第二年度額外保費優惠。',tags:['產品配對','組合優惠','JPG 生成']}
]
const resources=[
 {title:'最新產品優惠',description:'查看公司公開推廣及官方條款',href:'/promotions',icon:'ticket'},
 {title:'客戶異議及銷售話術',description:'常見客戶問題及專業溝通演練',href:'/objection-roleplay',icon:'message'},
 {title:'首次面談與 FNA 實戰',description:'需求分析、提問及面談流程',href:'/fna-interview',icon:'clipboard'}
]
const icons={calculator:'M5 3h14v18H5z M8 7h8 M8 11h1 M12 11h1 M16 11h1 M8 15h1 M12 15h1 M16 15h1 M8 18h1 M12 18h1 M16 18h1',layers:'M12 3 22 8 12 13 2 8 12 3 M2 12l10 5 10-5 M2 16l10 5 10-5',ticket:'M3 6h18v4a2 2 0 0 0 0 4v4H3v-4a2 2 0 0 0 0-4z M13 7v2 M13 11v2 M13 15v2',message:'M4 4h16v13H9l-5 4z M8 9h8 M8 12h5',clipboard:'M9 4H5v17h14V4h-4 M9 2h6v5H9z M8 12h8 M8 16h6'}
</script>
<template>
<div v-if="section==='tools'" class="sw-tools">
 <a class="sw-card sw-feature" href="/tools/proposal-generator/" target="_self">
  <div class="sw-top"><span class="sw-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 3v18h18 M7 17v-5 M12 17V8 M17 17V4"/></svg></span><span class="sw-status">公開測試</span></div>
  <h3>計劃書宣傳圖生成器</h3><p>宏摯傳承 GS 5 年繳費預設、整付獨立測試版及手動利益試算（支援宏摯傳承及宏摯家傳承）。</p>
  <div class="sw-tags"><span>提款／不提款</span><span>自動匹配保費優惠</span><span>IRR及財富增長圖表</span><span>高清 JPG</span></div>
  <span class="sw-action">開啟生成器 <span aria-hidden="true">→</span></span>
 </a>
 <a class="sw-resource" href="/tools/gs-single-premium/" target="_self"><span class="sw-icon" aria-hidden="true">GS</span><span class="sw-resource-text"><strong>GS 整付｜宣傳圖測試版</strong><small>35歲男、USD 100,000 整付 · 歷史建議書 85 年數據 · 5 年版同款 JPG（非當期折扣）</small></span><span class="sw-arrow" aria-hidden="true">›</span></a>
 <div class="sw-grid"><a v-for="tool in tools" :key="tool.href" :href="tool.href" target="_self" class="sw-card"><span class="sw-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path :d="icons[tool.icon]"/></svg></span><h3>{{tool.title}}</h3><p>{{tool.description}}</p><div class="sw-tags"><span v-for="tag in tool.tags" :key="tag">{{tag}}</span></div><span class="sw-action">開始試算 <span aria-hidden="true">→</span></span></a></div>
</div>
<div v-else class="sw-resources"><a v-for="r in resources" :key="r.href" :href="r.href" class="sw-resource"><span class="sw-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path :d="icons[r.icon]"/></svg></span><span class="sw-resource-text"><strong>{{r.title}}</strong><small>{{r.description}}</small></span><span aria-hidden="true" class="sw-arrow">›</span></a></div>
</template>
<style scoped>
.sw-tools,.sw-grid,.sw-resources{display:grid;gap:14px;margin:16px 0 22px;min-width:0}.sw-grid{grid-template-columns:repeat(2,minmax(0,1fr));margin:0}.sw-card,.sw-resource{display:flex;min-width:0;text-decoration:none!important;color:var(--vp-c-text-1)!important;border:1px solid var(--vp-c-divider);border-radius:14px;background:var(--vp-c-bg-soft);padding:20px;transition:border-color .15s,box-shadow .15s}.sw-card{flex-direction:column;align-items:flex-start;gap:12px}.sw-card:hover,.sw-resource:hover,.sw-card:focus-visible,.sw-resource:focus-visible{border-color:var(--vp-c-brand-1);box-shadow:0 3px 12px #0b4d3812}.sw-feature{background:#e9f3ec;border-color:#bdd6c5;color:#123e2d!important;padding:24px}.sw-top{display:flex;width:100%;justify-content:space-between;align-items:center;gap:8px}.sw-icon{display:grid;place-items:center;width:44px;height:44px;border-radius:10px;background:#dbece0;color:#145d40;flex:none}.sw-icon svg{width:24px;height:24px}.sw-status{font-size:12px;color:#145d40;background:#d6e8db;border-radius:5px;padding:4px 9px}.sw-card h3{font-size:19px;line-height:1.4;margin:0;letter-spacing:0}.sw-feature h3{font-size:23px}.sw-card p{font-size:14px;line-height:1.65;margin:0;color:var(--vp-c-text-2);flex:1}.sw-feature p{color:#3c5b4c}.sw-tags{display:flex;flex-wrap:wrap;gap:6px}.sw-tags span{font-size:12px;padding:3px 8px;border-radius:5px;background:var(--vp-c-bg);color:var(--vp-c-text-2)}.sw-feature .sw-tags span{background:#f5faf6;color:#355748}.sw-action{display:flex;justify-content:space-between;align-items:center;gap:12px;width:100%;font-size:14px;font-weight:650;border:1px solid var(--vp-c-divider);border-radius:8px;padding:10px 13px;margin-top:auto;color:var(--vp-c-brand-1)}.sw-feature .sw-action{background:#145d40;color:#fff;border-color:#145d40}.sw-resource{align-items:center;padding:14px;gap:12px}.sw-resource-text{display:grid;gap:4px;flex:1;min-width:0}.sw-resource-text strong{font-size:15px}.sw-resource-text small{font-size:13px;color:var(--vp-c-text-2);line-height:1.5}.sw-arrow{font-size:24px;color:var(--vp-c-text-2)}@media(max-width:600px){.sw-grid{grid-template-columns:1fr}.sw-feature{padding:18px}.sw-card{padding:16px}.sw-card h3{font-size:18px}.sw-feature h3{font-size:21px}}@media(prefers-reduced-motion:reduce){.sw-card,.sw-resource{transition:none}}
</style>
