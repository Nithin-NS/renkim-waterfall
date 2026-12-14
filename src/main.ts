import { createApp } from 'vue'
import './style.css'
import App from './App.vue'

createApp(App).mount('#app')

if (new URLSearchParams(window.location.search).get('view') === 'studio' || /^\/(studio|preview)\/?$/.test(window.location.pathname)) {
  document.title = 'Artwork Studio | Renkim'
}
