import { createApp } from 'vue'
import { createPinia } from 'pinia'
import App from './App.vue'
import { router } from './router'
import './styles/base.css'

const app = createApp(App).use(createPinia()).use(router)

// 로그인 확인이 끝나 첫 화면이 정해진 뒤에 붙인다. 먼저 붙이면 index.html 의 로딩 화면이 지워지고 빈 화면이 보인다
void router.isReady().finally(() => app.mount('#app'))
