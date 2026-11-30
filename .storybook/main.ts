import type { StorybookConfig } from '@storybook/vue3-vite'
import remarkGfm from 'remark-gfm'

const config: StorybookConfig = {
  stories: ['../src/**/*.mdx', '../src/**/*.stories.@(ts|tsx)'],
  addons: [
    {
      name: '@storybook/addon-docs',
      options: {
        // MDX 기본 파서는 GFM 표를 모른다 → Guide.mdx의 표가 파이프 텍스트로 깨짐
        mdxPluginOptions: {
          mdxCompileOptions: { remarkPlugins: [remarkGfm] },
        },
      },
    },
    // MCP 서버: storybook dev 실행 중 http://localhost:6006/mcp 로 열림
    '@storybook/addon-mcp',
  ],
  framework: {
    name: '@storybook/vue3-vite',
    options: {
      // Vue 팀이 만든 vue-component-meta로 props/emits/slots와 JSDoc 설명을 추출
      // → 컴포넌트 매니페스트에 그대로 들어가서 Claude가 MCP로 읽는다
      docgen: { plugin: 'vue-component-meta', tsconfig: 'tsconfig.app.json' },
    },
  },
  features: {
    // MCP docs 툴셋(docs-list / docs-show)이 읽는 컴포넌트 매니페스트 생성
    componentsManifest: true,
    // Vue(vue3-vite)에서 매니페스트를 만들려면 함께 켜야 함
    experimentalDocgenServer: true,
  },
}

export default config
