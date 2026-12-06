<script setup>
import { ref, computed, onMounted } from 'vue'
import { withBase } from 'vitepress'
const items=ref([]), query=ref(''), category=ref(''), error=ref(''), loading=ref(true), preview=ref(null)
const categories={FP:'理財理念',OB:'客戶異議',PK:'產品知識',PM:'最新優惠',CS:'客戶規劃案例',SM:'社交媒體'}
const filtered=computed(()=>items.value.filter(x=>x.status==='approved' && (!x.expires || x.expires>=new Date().toISOString().slice(0,10)) && (!category.value||x.category===category.value) && [x.id,x.title,x.description,...(x.tags||[])].join(' ').toLowerCase().includes(query.value.toLowerCase())))
const url=x=>withBase('/sales-assets/'+x.image)
onMounted(async()=>{try{const r=await fetch(withBase('/sales-assets/data/materials.json'));if(!r.ok)throw Error();items.value=(await r.json()).items}catch{error.value='素材載入失敗，請稍後重試。'}finally{loading.value=false}})
const copied=ref('');const wechat=ref(false);onMounted(()=>{wechat.value=/MicroMessenger/i.test(navigator.userAgent)});const clear=()=>{query.value='';category.value=''}
async function copy(x){try{await navigator.clipboard.writeText(x.script);copied.value=x.id}catch{copied.value='error'}}
</script>
<template>
<section class="toolkit">
<div class="filters"><input v-model="query" placeholder="搜尋素材、編號或標籤" aria-label="搜尋素材"><select v-model="category" aria-label="素材分類"><option value="">全部分類</option><option v-for="(name,key) in categories" :key="key" :value="key">{{name}}</option></select><button @click="clear">清除篩選</button></div><p v-if="!loading&&!error" class="results">顯示 {{filtered.length}} 張素材 · 歷史案例僅供參考</p>
<p v-if="loading">載入中…</p><p v-else-if="error">{{error}}</p><p v-else-if="!filtered.length">沒有符合條件的素材。</p>
<div class="tiles"><article v-for="x in filtered" :key="x.id"><small>{{x.id}} · {{categories[x.category]}}</small><h3>{{x.title}}</h3><button v-if="x.imageReady" class="photo" @click="preview=x"><img :src="url(x)" :alt="x.title" loading="lazy"></button><div v-else class="placeholder">原圖待上傳</div><p>{{x.description}}</p><small>{{x.notice}}</small><details><summary>客戶溝通話術</summary><p>{{x.script}}</p></details><div class="actions"><button v-if="x.imageReady" @click="preview=x">預覽圖片</button><a v-if="x.imageReady&&!wechat" :href="url(x)" download>下載原圖</a><button @click="copy(x)">{{copied===x.id?'已複製':'複製話術'}}</button></div></article></div><p v-if="copied==='error'">複製失敗，請手動選取話術。</p>
<div v-if="preview" class="overlay" @click.self="preview=null" @keydown.esc="preview=null"><button @click="preview=null" autofocus>關閉預覽</button><p v-if="wechat" style="color:white">長按圖片儲存至相簿</p><img :src="url(preview)" :alt="preview.title" style="-webkit-touch-callout:default"></div>
</section>
</template>
<style scoped>
.filters,.actions{display:flex;gap:12px;flex-wrap:wrap;margin:16px 0}.filters button,.filters input,.filters select,.actions button,.overlay button{border:1px solid var(--vp-c-divider);border-radius:8px;padding:8px 12px;background:var(--vp-c-bg-soft);color:var(--vp-c-text-1)}.filters input{flex:1;min-width:180px}.tiles{display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:16px}.tiles article{border:1px solid var(--vp-c-divider);border-radius:12px;padding:16px;min-width:0}.tiles h3{margin:8px 0}.placeholder,.photo{width:100%;min-height:120px;background:var(--vp-c-bg-soft);display:grid;place-items:center;border-radius:8px}.photo img{max-height:260px;object-fit:contain}.overlay{position:fixed;inset:0;z-index:100;background:#000d;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;padding:16px}.overlay img{max-height:85vh;max-width:95vw;object-fit:contain}
.results{font-size:13px;color:var(--vp-c-text-2)}.tiles details{margin:10px 0}.tiles summary{cursor:pointer}.photo{cursor:zoom-in}.filters button{white-space:nowrap}@media(max-width:600px){.filters input{min-width:0;width:100%;flex-basis:100%}.tiles{grid-template-columns:1fr}}
</style>