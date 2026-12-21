// Vue 템플릿은 컴파일러로 읽는다. CSS 배치 규칙은 Stylelint가 검사한다.
import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { parse } from 'vue/compiler-sfc'

const problems = []
const read = file => readFileSync(file, 'utf8')

function* views(dir) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const file = join(dir, entry.name)
    if (entry.isDirectory()) yield* views(file)
    else if (file.endsWith('.vue')) yield file
  }
}

function* elements(node) {
  if (node.tag) yield node
  for (const child of node.children ?? []) yield* elements(child)
}

const pages = [...views('src/pages')]
const components = [...views('src/components')]
for (const file of [...pages, ...components]) {
  const { descriptor, errors } = parse(read(file), { filename: file })
  const page = pages.includes(file)
  const report = message => problems.push(file + ' — ' + message)
  if (errors.length || !descriptor.template?.ast) {
    report('Vue 템플릿을 확인하세요.')
    continue
  }
  const tags = [...elements(descriptor.template.ast)]
  if (page && !tags.some(node => node.tag === 'PageLayout')) report('PageLayout 누락')
  for (const node of tags) {
    if (page && ['button', 'input', 'textarea', 'select'].includes(node.tag)) {
      report(node.loc.start.line + '행의 ' + node.tag + '을 공통 컴포넌트로 옮기세요.')
    }
    if (node.props.some(prop => prop.name === 'style')) report(node.loc.start.line + '행의 고정 인라인 스타일')
    // 한 줄에 놓이는 작은 버튼은 테두리 대신 색을 채운다 (soft 계열). 꽉 찬(block) 버튼은 흰 바탕 + 테두리(outline) 그대로.
    // docs/ui-refactor.md "Storybook 없이 고쳐서 깨진 일관성"
    const attr = name => node.props.find(prop => prop.name === name)?.value?.content
    const block = node.props.some(prop => prop.name === 'block')
    if (node.tag === 'BaseButton' && attr('size') === 'sm' && !block && attr('variant')?.startsWith('outline')) {
      report(node.loc.start.line + '행: 한 줄에 놓이는 작은 버튼(sm)에는 outline 대신 soft / soft-brand / soft-danger')
    }
  }
  if (file.startsWith('src/components/base/') && /from\s+['"][^'"]*\/(?:layout|composite|pages|api|stores)\//.test(descriptor.scriptSetup?.content ?? '')) {
    report('base에서 상위 계층이나 API를 직접 참조할 수 없습니다.')
  }
  if (!page) {
    const story = file.replace(/\.vue$/, '.stories.ts')
    if (!existsSync(story) || !/export const \w+/.test(read(story))) report('같은 폴더에 상태별 스토리를 추가하세요.')
  }
}
if (problems.length) {
  console.error(problems.join('\n'))
  process.exitCode = 1
} else {
  console.log('UI 구조 검사 통과 · 페이지 ' + pages.length + '개 · 컴포넌트 ' + components.length + '개')
}
