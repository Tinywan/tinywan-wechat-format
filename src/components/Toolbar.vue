<template>
  <div class="toolbar">
    <div class="toolbar-group">
      <button class="ghost" @click="$emit('open-md')">打开 .md</button>
      <button class="ghost" @click="$emit('pick-images')">图片{{ imageCount ? ' · ' + imageCount : '' }}</button>
      <button class="ghost" @click="$emit('load-sample')">示例</button>
      <button class="ghost" @click="$emit('format-text')" title="中英文之间自动加空格">格式化</button>
    </div>
    <span class="sep"></span>
    <div class="toolbar-group">
      <select class="theme-select" aria-label="文章主题" :value="themeId" @change="$emit('theme-change', $event.target.value)">
        <option v-for="t in themes" :key="t.id" :value="t.id">{{ t.name }}</option>
      </select>
      <LayoutSettings v-model="settings" />
      <button
        class="toggle-btn"
        :class="{ active: showLineNumbers }"
        :aria-pressed="showLineNumbers"
        @click="$emit('toggle-line-numbers')"
        title="代码块行号开关"
      >
        行号
      </button>
    </div>
    <span class="sep"></span>
    <div class="toolbar-group">
      <button class="primary" :disabled="!hasHtml || busy" @click="$emit('copy-rich')">复制富文本</button>
      <button :disabled="!hasHtml || busy" @click="$emit('copy-html')">HTML</button>
      <button :disabled="!hasHtml || busy" @click="$emit('export')">导出</button>
      <button class="ghost" :disabled="!hasHtml" @click="$emit('clear')">清空</button>
    </div>
    <span v-if="statusText" class="status">{{ statusText }}</span>
  </div>
</template>

<script setup>
import LayoutSettings from './LayoutSettings.vue'
const settings = defineModel('settings', { required: true })
defineProps({
  imageCount: { type: Number, default: 0 },
  statusText: { type: String, default: '' },
  hasHtml: { type: Boolean, default: false },
  themeId: { type: String, default: 'blue-tech' },
  themes: { type: Array, default: () => [] },
  busy: Boolean,
  showLineNumbers: { type: Boolean, default: false },
})
defineEmits(['open-md', 'pick-images', 'load-sample', 'format-text', 'theme-change', 'toggle-line-numbers', 'copy-rich', 'copy-html', 'export', 'clear'])
</script>
