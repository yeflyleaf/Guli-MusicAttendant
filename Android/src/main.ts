import { createPinia } from 'pinia'
import { createApp } from 'vue'
import '@/assets/styles/main.scss'
import i18n from '@/locales'
import router from '@/router'
import { useLibraryStore } from '@/stores/library.store'
import { useSettingsStore } from '@/stores/settings.store'
import App from './App.vue'

const app = createApp(App)
const pinia = createPinia()

app.use(pinia)
app.use(router)
app.use(i18n)

const settingsStore = useSettingsStore(pinia)
const libraryStore = useLibraryStore(pinia)

window.__preloadPromise = Promise.all([settingsStore.loadSettings(), libraryStore.loadAll()]).then(
  () => undefined,
)

app.mount('#app')
