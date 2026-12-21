import type { Preview } from '@storybook/vue3-vite'
import { setup } from '@storybook/vue3-vite'
import { createPinia } from 'pinia'
import { createMemoryHistory, createRouter } from 'vue-router'
import '../src/styles/base.css'

/**
 * 컴포넌트 안의 RouterLink / useRoute가 동작하도록 메모리 라우터를 붙인다.
 * 실제 페이지는 로드하지 않고, 모든 경로를 빈 컴포넌트로 받는다.
 */
const router = createRouter({
  history: createMemoryHistory(),
  routes: [{ path: '/:pathMatch(.*)*', component: { render: () => null } }],
})

setup((app) => {
  app.use(createPinia())
  app.use(router)
})

const preview: Preview = {
  parameters: {
    layout: 'padded',
    backgrounds: {
      options: {
        app: { name: 'app (기본)', value: 'var(--color-bg-page)' },
        surface: { name: 'surface', value: 'var(--color-bg-surface)' },
        inverse: { name: 'inverse', value: 'var(--color-bg-inverse)' },
      },
    },
    viewport: {
      options: {
        phone: { name: '와이어프레임 폰 390×844', styles: { width: '390px', height: '844px' }, type: 'mobile' },
        small: { name: '작은 폰 360×740', styles: { width: '360px', height: '740px' }, type: 'mobile' },
      },
    },
    controls: { expanded: true },
  },
  initialGlobals: {
    backgrounds: { value: 'app' },
    viewport: { value: 'phone', isRotated: false },
  },
  tags: ['autodocs'],
}

export default preview
