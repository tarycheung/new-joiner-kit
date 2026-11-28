import DefaultTheme from 'vitepress/theme'
import Paper3Quiz from './components/Paper3Quiz.vue'
import './custom.css'
export default {
  extends: DefaultTheme,
  enhanceApp({ app }: { app: any }) {
    app.component('Paper3Quiz', Paper3Quiz)
  }
}
