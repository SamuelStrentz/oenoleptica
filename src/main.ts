import { createApp } from 'vue'
import { createPinia } from 'pinia'
import { registerSW } from 'virtual:pwa-register'
import App from './App.vue'
import { router } from './router'
import './styles/main.css'
import { installerOndes } from './utils/ondes'
import { natif } from './services/plateforme'

createApp(App).use(createPinia()).use(router).mount('#app')
installerOndes()

// Service worker (PWA seulement) : appli disponible hors ligne et mise à jour automatique
if (!natif) registerSW({ immediate: true })
