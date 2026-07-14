import { createApp } from 'vue'
import './styles/main.css'
import App from './App.vue'
import router from './router'
import { useStore } from './stores/store.js'

const app = createApp(App)
app.use(router)
app.provide(useStore().STORE_KEY, useStore())
app.mount('#app')
