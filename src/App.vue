<template>
  <div class="app">
    <Toolbar
      :image-count="imageCount"
      :status-text="statusText"
      :has-html="!!html"
      :theme-id="themeId"
      :themes="themes"
      v-model:settings="settings"
      :busy="busy"
      :show-line-numbers="showLineNumbers"
      @open-md="editor.openMd()"
      @pick-images="editor.pickImages()"
      @load-sample="loadSample"
      @format-text="formatText"
      @theme-change="onThemeChange"
      @toggle-line-numbers="toggleLineNumbers"
      @copy-rich="inspect('复制富文本')"
      @copy-html="inspect('复制 HTML')"
      @export="inspect('导出')"
      @clear="clear"
    />
    <div class="panes">
      <EditorPane
        ref="editor"
        v-model="markdown"
        @md-file="onMdFile"
        @image-files="onImageFiles"
      />
      <PreviewPane :html="html" :warnings="warnings" :busy="busy" :scroll-hint="settings.scrollHint" @check="inspect()" />
    </div>
    <ToastTip ref="toast" />
    <dialog ref="report" aria-labelledby="report-title">
      <h3 id="report-title">{{ issues.length ? '以下内容建议复核' : '排版检测通过' }}</h3>
      <ul v-if="issues.length"><li v-for="issue in issues" :key="issue">{{ issue }}</li></ul>
      <p v-else>未检测到结构、宽度或深色对比度问题。</p>
      <p>使用微信文章结构检测工具在本机检查，发布前请核对微信预览。</p>
      <footer>
        <button @click="report.close()">返回编辑</button>
        <button v-if="pending" class="primary" @click="report.close(); output(pending)">继续{{ pending }}</button>
      </footer>
    </dialog>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import Toolbar from './components/Toolbar.vue'
import EditorPane from './components/EditorPane.vue'
import PreviewPane from './components/PreviewPane.vue'
import ToastTip from './components/ToastTip.vue'
import { useFormatter } from './composables/useFormatter.js'
import { copyRichText, copyText, downloadHtml } from './composables/useClipboard.js'
import sampleMd from './assets/sample.md?raw'
import { spacingMarkdown } from './core/pangu.js'
import { checkArticle } from './core/checkArticle.js'

const editor = ref(null)
const toast = ref(null)

const { markdown, themeId, themes, settings, showLineNumbers, toggleLineNumbers, html, warnings, imageCount, stats, loadMarkdownFile, addImages, clear: clearAll, refresh } = useFormatter()

const statusText = computed(() => `${stats.value.chars} 字 · ${imageCount.value} 张图片`)

const loadSample = () => {
  markdown.value = sampleMd
  toast.value.show('已载入示例文章')
}

const formatText = () => {
  const before = markdown.value
  const after = spacingMarkdown(before)
  if (after === before) {
    toast.value.show('文本已符合规范，无需调整')
  } else {
    markdown.value = after
    toast.value.show('已自动在中英文之间加空格')
  }
}

const onThemeChange = (id) => {
  themeId.value = id
  const name = themes.find((t) => t.id === id)?.name || id
  toast.value.show(`已切换主题：${name}`)
}

const onMdFile = async (file) => {
  const name = await loadMarkdownFile(file)
  toast.value.show(name ? `已打开 ${name}` : '文件读取失败', name ? 'ok' : 'warn')
}

const onImageFiles = async (files) => {
  const info = await addImages(files)
  toast.value.show(info)
}

const report = ref(null)
const issues = ref([])
const busy = ref(false)
const pending = ref('')

async function inspect(action = '') {
  if (busy.value) return
  refresh()
  const source = html.value
  const draft = markdown.value
  if (!source) return toast.value.show('没有可输出的正文', 'warn')
  busy.value = true
  pending.value = action
  issues.value = warnings.value.map(name => '图片未匹配 · ' + name)
  try {
    issues.value.push(...await checkArticle(source))
  } catch {
    issues.value.push('本次结构检测未完成，请重试或在微信编辑器中检查。')
  } finally {
    busy.value = false
  }
  if (source !== html.value || draft !== markdown.value) return toast.value.show('内容已变化，请重新检测', 'warn')
  if (action && !issues.value.length) await output(action)
  else report.value.showModal()
}

async function output(action) {
  if (action === '导出') {
    downloadHtml(html.value, 'article.html')
    return toast.value.show('已导出 article.html')
  }
  const ok = action === '复制 HTML' ? await copyText(html.value) : (await copyRichText(html.value)).ok
  if (ok) toast.value.show(action === '复制 HTML' ? '已复制 HTML 源码' : '已复制富文本，可粘贴进公众号编辑器')
  else {
    issues.value = ['浏览器未允许剪贴板操作，请点击下方按钮重试。']
    report.value.showModal()
  }
}

const clear = () => {
  clearAll()
  toast.value.show('已清空')
}
</script>

<style scoped>
dialog { max-width: min(460px, 92vw); border: 1px solid #e8e6dc; border-radius: 14px; background: #fffefa; color: #393832; padding: 24px; line-height: 1.7; overflow-wrap: anywhere }
dialog::backdrop { background: #17233255 }
h3 { margin: 0 0 12px; color: #1b365d }
ul { padding-left: 20px; max-height: 40vh; overflow: auto }
p { font-size: 13px; color: #615e58 }
footer { display:flex; gap: 8px; justify-content: flex-end; margin-top: 18px }
button { color: inherit; border: none; background: #ece9df; padding: 9px 15px; border-radius: 8px; cursor: pointer }
.primary { color: white; background: #1b365d }
</style>
