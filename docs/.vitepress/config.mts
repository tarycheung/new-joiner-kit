import { defineConfig } from 'vitepress'
import { copyFileSync } from 'node:fs'
import { join } from 'node:path'

export default defineConfig({
  lang: 'zh-Hant',
  title: 'New Joiner Kit',
  description: '新人入門指南 · 從入門，到專業',
  base: '/',
  cleanUrls: true,
  buildEnd(siteConfig) {
    // The old flat filename otherwise shadows the directory index in VitePress's
    // extensionless preview resolver. Publish the same real application at both
    // paths, keeping old shared URLs usable without redirect loops or drift.
    const tools = join(siteConfig.outDir, 'tools')
    copyFileSync(join(tools, 'premium-calculator', 'index.html'), join(tools, 'premium-calculator.html'))
  },
  lastUpdated: false,
  markdown: {
    // Render standard Markdown task markers (- [ ] / - [x]) as accessible,
    // pill-style native checkboxes with text status. VitePress does not transform these by default.
    config(md) {
      md.core.ruler.after('inline', 'new-joiner-task-lists', (state) => {
        const tokens = state.tokens
        for (let i = 0; i < tokens.length; i++) {
          if (tokens[i].type !== 'list_item_open') continue

          // The first inline token belongs to the list item's leading paragraph.
          // Tight and loose Markdown lists are both supported.
          let j = i + 1
          if (tokens[j]?.type === 'paragraph_open') j++
          const inline = tokens[j]
          const firstText = inline?.type === 'inline' ? inline.children?.[0] : undefined
          if (!firstText || firstText.type !== 'text') continue

          const marker = firstText.content.match(/^\[([ xX])\](?:\s+|$)/)
          if (!marker) continue

          firstText.content = firstText.content.slice(marker[0].length)
          const input = new state.Token('html_inline', '', 0)
          const htmlEntities: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }
          const taskLabel = firstText.content.trim().slice(0, 100).replace(/[&<>"']/g, (char) => htmlEntities[char] || char)
          input.content =
            '<input type="checkbox" role="switch" class="nj-task-checkbox" aria-label="任務完成狀態：' + (taskLabel || '此項任務') + '"' +
            (marker[1].toLowerCase() === 'x' ? ' checked' : '') +
            '><span class="nj-task-state" aria-hidden="true"></span>'
          inline.children?.unshift(input)
          tokens[i].attrJoin('class', 'nj-task-item')
        }
      })
    }
  },
  themeConfig: {
    logo: '/logo.svg',
    siteTitle: 'New Joiner Kit',
    nav: [
      { text: '新人入門', items: [
        { text: '新人必讀', link: '/start' },
        { text: '學習總覽 Dashboard', link: '/dashboard' },
        { text: '90天培訓計劃', link: '/90-day-plan' },
        { text: '考牌及入職', link: '/onboarding' }
      ] },
      { text: '考牌練習', items: [
        { text: '卷一｜保險原理及實務模擬練習', link: '/iiqe-paper1' },
        { text: '卷三｜長期保險模擬練習', link: '/iiqe-paper3' },
        { text: '卷五｜投資相連長期保險模擬練習', link: '/iiqe-paper5' }
      ] },
      { text: '首單實戰', items: [
        { text: '第一張保單 SOP', link: '/workflow' },
        { text: '首單實戰支援（按需）', link: '/first-case-playbook' },
        { text: '虛擬客戶首單演練', link: '/first-client-simulation' }
      ] },
      { text: '常用工具', items: [
        { text: '保單管理', link: '/policy-management' },
        { text: '產品優惠', link: '/promotions' },
        { text: '銷售工作台', link: '/sales-toolkit' }
      ] }
    ],
    sidebar: [
      {
        text: '快速開始',
        items: [
          { text: '新人學習總覽 Dashboard', link: '/dashboard' },
          { text: '新人必讀 START HERE', link: '/start' },
          { text: '30／60／90天培訓計劃', link: '/90-day-plan' }
        ]
      },
      {
        text: '考牌及入職',
        collapsed: true,
        items: [
          { text: '考牌及入職指南', link: '/onboarding' },
          { text: '卷一｜保險原理及實務模擬練習', link: '/iiqe-paper1' },
          { text: '卷三｜長期保險模擬練習', link: '/iiqe-paper3' },
          { text: '卷五｜投資相連長期保險模擬練習', link: '/iiqe-paper5' }
        ]
      },
      {
        text: '工作準備',
        collapsed: true,
        items: [
          { text: '工作設備與 APP', link: '/apps' },
          { text: '公司系統', link: '/systems' }
        ]
      },
      {
        text: '業務入門',
        collapsed: true,
        items: [
          {
            text: '01｜產品與業務基礎',
            collapsed: true,
            items: [
              { text: '產品入門與需求配對', link: '/products' }
            ]
          },
          {
            text: '02｜客戶開發與銷售技巧',
            collapsed: true,
            items: [
              { text: '首次面談與 FNA 實戰', link: '/fna-interview' },
              { text: '客戶異議與溝通演練', link: '/objection-roleplay' }
            ]
          },
          {
            text: '03｜簽單與業務實戰',
            collapsed: true,
            items: [
              { text: '第一張保單｜流程圖 SOP', link: '/workflow' },
              { text: '首單實戰支援（按需）', link: '/first-case-playbook' },
              { text: '虛擬客戶｜流程式演練', link: '/first-client-simulation' }
            ]
          },
          {
            text: '04｜保單服務與客戶維護',
            collapsed: true,
            items: [
              { text: '保單交付後與續保服務', link: '/policy-service' },
              { text: '常見服務問題與回覆範例', link: '/service-faq' }
            ]
          },
          {
            text: '05｜常用工具',
            collapsed: true,
            items: [
              { text: '保單管理', link: '/policy-management' },
              { text: '產品優惠', link: '/promotions' },
              { text: '銷售工作台', link: '/sales-toolkit' }
            ]
          }
        ]
      },
      {
        text: '主管及日常資源',
        collapsed: true,
        items: [
          { text: '主管帶教與能力驗收', link: '/mentor-review' },
          { text: '合規及風險管理', link: '/compliance' },
          { text: '常用資源', link: '/resources' },
          { text: '常見問題 FAQ', link: '/faq' },
          { text: '內部資料入口', link: '/internal' }
        ]
      }
    ],
    search: { provider: 'local', options: { translations: { button: { buttonText: '搜尋指南', buttonAriaLabel: '搜尋指南' }, modal: { noResultsText: '沒有找到相關內容', resetButtonTitle: '清除搜尋', footer: { selectText: '選取', navigateText: '切換', closeText: '關閉' } } } } },
    outline: { label: '本頁目錄', level: [2, 3] },
    docFooter: { prev: '上一頁', next: '下一頁' },
    returnToTopLabel: '返回頂部',
    sidebarMenuLabel: '目錄',
    darkModeSwitchLabel: '外觀',
    lastUpdated: { text: '最近更新' },
    footer: { message: '本網站提供一般入門資訊；公司政策以最新正式文件為準。請勿上傳客戶資料或公司機密文件。', copyright: 'New Joiner Kit' }
  }
})
