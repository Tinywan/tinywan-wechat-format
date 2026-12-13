<template>
  <div class="preview-pane">
    <div class="preview-controls">
      <div class="mode-switch">
        <button :aria-pressed="!mobile" @click="mobile = false">电脑</button>
        <button :aria-pressed="mobile" @click="mobile = true">手机</button>
      </div>
      <select v-if="mobile" v-model="width" aria-label="手机预览宽度">
        <option v-for="n in [320, 375, 390, 414]" :value="n" :key="n">{{ n }} px</option>
      </select>
      <button :aria-pressed="dark" @click="dark = !dark" title="模拟微信深色阅读，仅影响预览">深色</button>
      <button class="check" @click="$emit('check')" :disabled="!html || busy">{{ busy ? '检测中…' : '检测排版' }}</button>
    </div>
    <div v-if="warnings.length" class="warn-bar">
      {{ warnings.length }} 张本地图片未匹配，请点击「图片」载入后再复制。
    </div>
    <div v-if="darkError" class="warn-bar">深色模式加载失败，已恢复浅色。</div>
    <div class="preview-scroll" :class="{ mobile }">
      <div v-if="!html" class="empty">
        <p>左侧粘贴 Markdown 后，这里实时预览公众号排版效果</p>
        <p class="empty-sub">支持标题层级、引用提示框、代码块、图片图注、列表、表格等</p>
      </div>
      <div v-else class="preview-sheet" :class="{ dark }" :style="{ '--phone': width + 'px' }">
        <div ref="contentEl"></div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, watch, onBeforeUnmount } from 'vue'

const props = defineProps({
  html: { type: String, default: '' },
  warnings: { type: Array, default: [] },
  busy: Boolean,
  scrollHint: Boolean,
})
defineEmits(['check'])

const contentEl = ref(null)
const mobile = ref(false)
const width = ref(390)
const dark = ref(false)
const darkError = ref(false)

function measure() {
  contentEl.value?.querySelectorAll('td > section').forEach(box => {
    box.parentElement.classList.toggle('can-scroll', props.scrollHint && box.scrollWidth > box.clientWidth + 1)
  })
}
const observer = new ResizeObserver(measure)
onBeforeUnmount(() => observer.disconnect())
watch(() => props.scrollHint, measure)
// 深色算法会给节点补充 class，复制和导出始终从原始 HTML 取值。
watch([contentEl, () => props.html, dark], async ([el, html, isDark], _, onCleanup) => {
  observer.disconnect()
  if (!el) return
  el.innerHTML = html
  observer.observe(el)
  if (!isDark) return
  let stale = false
  onCleanup(() => { stale = true })
  darkError.value = false
  try {
    const darkmode = await import('mp-darkmode')
    if (!stale) (darkmode.run ?? darkmode.default.run)([...el.querySelectorAll('*')], { mode: 'dark', needJudgeFirstPage: false })
  } catch {
    if (!stale) {
      darkError.value = true
      dark.value = false
    }
  }
}, { flush: 'post' })
</script>
