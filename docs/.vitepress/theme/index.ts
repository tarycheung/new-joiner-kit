import DefaultTheme from 'vitepress/theme'
import Paper3Quiz from './components/Paper3Quiz.vue'
import Paper5Quiz from './components/Paper5Quiz.vue'
import Paper1Quiz from './components/Paper1Quiz.vue'
import Paper1LearningTracks from './components/Paper1LearningTracks.vue'
import Paper3LearningTracks from './components/Paper3LearningTracks.vue'
import Paper5LearningTracks from './components/Paper5LearningTracks.vue'
import FirstClientSimulator from './components/FirstClientSimulator.vue'
import Onboarding90Day from './components/Onboarding90Day.vue'
import MentorReview from './components/MentorReview.vue'
import FnaInterviewTrainer from './components/FnaInterviewTrainer.vue'
import ObjectionRoleplay from './components/ObjectionRoleplay.vue'
import LearningDashboard from './components/LearningDashboard.vue'
import LearningBackup from './components/LearningBackup.vue'
import PolicyServiceTrainer from './components/PolicyServiceTrainer.vue'
import ServiceReplyLibrary from './components/ServiceReplyLibrary.vue'
import OfficialPromotions from './components/OfficialPromotions.vue'
import PremiumCalculator from './components/PremiumCalculator.vue'
import PaymentChannelChooser from './components/PaymentChannelChooser.vue'
import FirstPolicyFlow from './components/FirstPolicyFlow.vue'
import BusinessPracticeFlow from './components/BusinessPracticeFlow.vue'
import { installStandaloneLinkNavigation } from './standalone-links'
import './custom.css'
export default {
  extends: DefaultTheme,
  enhanceApp({ app }: { app: any }) {
    installStandaloneLinkNavigation()
    app.component('Paper3Quiz', Paper3Quiz)
    app.component('Paper5Quiz', Paper5Quiz)
    app.component('Paper1Quiz', Paper1Quiz)
    app.component('Paper1LearningTracks', Paper1LearningTracks)
    app.component('Paper3LearningTracks', Paper3LearningTracks)
    app.component('Paper5LearningTracks', Paper5LearningTracks)
    app.component('FirstClientSimulator', FirstClientSimulator)
    app.component('Onboarding90Day', Onboarding90Day)
    app.component('MentorReview', MentorReview)
    app.component('FnaInterviewTrainer', FnaInterviewTrainer)
    app.component('ObjectionRoleplay', ObjectionRoleplay)
    app.component('LearningDashboard', LearningDashboard)
    app.component('LearningBackup', LearningBackup)
    app.component('PolicyServiceTrainer', PolicyServiceTrainer)
    app.component('ServiceReplyLibrary', ServiceReplyLibrary)
    app.component('OfficialPromotions', OfficialPromotions)
    app.component('PremiumCalculator', PremiumCalculator)
    app.component('PaymentChannelChooser', PaymentChannelChooser)
    app.component('FirstPolicyFlow', FirstPolicyFlow)
    app.component('BusinessPracticeFlow', BusinessPracticeFlow)
  }
}
