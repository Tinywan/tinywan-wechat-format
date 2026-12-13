<template>
  <button popovertarget="layout-options" class="settings-trigger">排版 <span aria-hidden="true">⌄</span></button>
  <div id="layout-options" popover aria-label="排版设置">
    <header><b>排版设置</b><button class="ghost" @click="settings = { ...defaults }">恢复默认</button></header>
    <label v-for="[key, label, values] in sizes" :key="key">
      {{ label }}
      <select v-model="settings[key]">
        <option v-for="n in values" :key="n" :value="n">{{ n }} px</option>
      </select>
    </label>
    <hr>
    <label>隐藏首个一级标题<input type="checkbox" v-model="settings.hideTitle"></label>
    <label>显示代码语言<input type="checkbox" v-model="settings.showLanguage"></label>
    <label>预览时提示代码横滑<input type="checkbox" v-model="settings.scrollHint"></label>
    <hr>
    <label>图片样式
      <select v-model="settings.imageStyle">
        <option value="default">插图 · 圆角</option>
        <option value="diagram">架构图 · 直角</option>
        <option value="screenshot">截图 · 细框</option>
      </select>
    </label>
    <label>显示图注<input type="checkbox" v-model="settings.captions"></label>
    <label>首图作封面，跳过编号<input type="checkbox" v-model="settings.cover" :disabled="!settings.captions"></label>
    <p>**普通加粗**　==主题色强调==</p>
    <p>引用首行支持 [!NOTE]、[!TIP]、[!WARNING]</p>
  </div>
</template>

<script setup>
import { defaults } from '../core/themes.js'
const settings = defineModel({ required: true })
const sizes = [
  ['size', '正文字号', [14, 15, 16, 17]],
  ['height', '正文行高', [24, 26, 28, 30, 32]],
  ['gap', '段落间距', [12, 16, 20, 24, 28]],
]
</script>

<style scoped>
.settings-trigger { anchor-name: --layout-button }
#layout-options {
  inset: 72px 0 auto;
  margin: 0 auto;
  width: min(318px, 94vw);
  max-height: calc(100dvh - 92px);
  padding: 14px 20px 18px;
  color: #393832;
  background: #fffefa;
  border: 1px solid #e1ded3;
  border-radius: 14px;
  box-shadow: 0 12px 42px #28231226;
  font-size: 13px;
}
@supports (top: anchor(bottom)) {
  #layout-options {
    position-anchor: --layout-button;
    inset: calc(anchor(bottom) + 12px) auto auto clamp(3vw, calc(anchor(center) - 159px), 97vw - 318px);
    max-height: calc(100dvh - anchor(bottom) - 28px);
  }
}
header, label { display:flex; align-items:center; justify-content:space-between; min-height:36px }
header { margin-bottom:8px; font-size:16px; color:#1b365d }
hr { border:0; border-top:1px solid #ebe8df; margin:9px 0 }
select { background:#f5f4ed; color:inherit; border:0; border-radius:6px; padding:5px 9px; min-width:96px }
input { accent-color:#1b365d; width:16px; height:16px }
p { font-size:12px; line-height:1.6; color:#656157; margin:8px 0 0 }
</style>
