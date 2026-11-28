import DefaultTheme from 'vitepress/theme'
import Paper3Quiz from './components/Paper3Quiz.vue'
import Paper1Quiz from './components/Paper1Quiz.vue'
import FirstClientSimulator from './components/FirstClientSimulator.vue'
import './custom.css'
export default {
  extends: DefaultTheme,
  enhanceApp({ app }: { app: any }) {
    app.component('Paper3Quiz', Paper3Quiz)
    app.component('Paper1Quiz', Paper1Quiz)
    app.component('FirstClientSimulator', FirstClientSimulator)
  }
}
