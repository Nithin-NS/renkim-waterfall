import { createApp } from 'vue'
import './style.css'
import App from './App.vue'

createApp(App).mount('#app')

if (new URLSearchParams(window.location.search).get('view') === 'studio') {
  document.title = 'Artwork Studio | Renkim'
}
