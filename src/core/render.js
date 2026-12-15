import MarkdownIt from 'markdown-it'
import { theme as defaultTheme } from './themes.js'
import { highlightToLines } from './highlight.js'

const md = new MarkdownIt({ html: false, linkify: false, breaks: false })

const notices = {
  NOTE: ['提示', null, null],
  TIP: ['建议', '#137354', '#eff8f4'],
  WARNING: ['注意', '#995806', '#fff7e8'],
}

// 只处理正文中的标记，代码、链接地址和转义字符继续交给 Markdown 解析器。
md.inline.ruler.before('text', 'highlight', (state, silent) => {
  const start = state.pos
  if (!state.src.startsWith('==', start) || state.src[start - 1] === '=') return false
  const end = state.src.indexOf('==', start + 2)
  if (end < 0 || end + 2 > state.posMax || state.src[end + 2] === '=') return false
  const content = state.src.slice(start + 2, end)
  if (!content.trim() || /[\n`=]/.test(content) || content.trim() !== content) return false
  if (!silent) state.push('highlight', '', 0).content = content
  state.pos = end + 2
  return true
})

const numericCell = /^[+−-]?[¥￥$€]?\d+(?:,\d{3})*(?:\.\d+)?\s*(?:[%％倍秒元行次个万亿]|毫秒|分钟|小时|万行|ms|s|[KMGT]?i?B(?:\/s)?|x|×)?$/i

md.core.ruler.after('block', 'article_blocks', ({ tokens, env }) => {
  let titleHidden = false
  let columns, col
  for (let i = 0; i < tokens.length; i++) {
    const token = tokens[i]
    if (env.hideTitle && !titleHidden && token.type === 'heading_open' && token.tag === 'h1' && token.level === 0) {
      tokens.splice(i--, 3)
      titleHidden = true
    } else if (token.type === 'blockquote_open' && tokens[i + 1]?.type === 'paragraph_open') {
      const first = tokens[i + 2]
      const match = first.content.match(/^\[!(NOTE|TIP|WARNING)\](?:\s+|$)/i)
      if (!match) continue
      token.meta = notices[match[1].toUpperCase()]
      first.content = first.content.slice(match[0].length)
      if (!first.content) tokens.splice(i + 1, 3)
    } else if (token.type === 'table_open') {
      columns = []
    } else if (token.type === 'tr_open') {
      col = 0
    } else if (token.type === 'th_open' || token.type === 'td_open') {
      const column = columns[col++] ??= {
        align: token.attrGet('style')?.match(/text-align:(left|center|right)/)?.[1],
        numeric: true, populated: false,
      }
      token.meta = column
      if (token.type === 'td_open') {
        const value = tokens[i + 1].content.replace(/\*\*|__/g, '').trim()
        if (!value || /^(?:—|–|-)$/.test(value)) continue
        column.populated = true
        column.numeric &&= numericCell.test(value)
      }
    }
  }
})

function alignCell(style, column) {
  const align = column.align || (column.numeric && column.populated ? 'right' : 'left')
  return style.replace('text-align:left;', `text-align:${align};`)
}

const esc = (s) =>
  String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

// ---------- core rule: h2 数字前缀 → 描边色块（中性 token，渲染时取 env.theme） ----------
md.core.ruler.push('h2_number_chip', (state) => {
  const tokens = state.tokens
  for (let i = 0; i < tokens.length - 1; i++) {
    const t = tokens[i]
    if (t.type !== 'heading_open' || t.tag !== 'h2') continue
    const inline = tokens[i + 1]
    if (!inline || inline.type !== 'inline' || !inline.children || !inline.children.length) continue
    const first = inline.children[0]
    if (first.type !== 'text') continue
    const m = first.content.match(/^(\d{1,2})[\s、.．·]+/)
    if (!m) continue
    const rest = first.content.slice(m[0].length)
    const chip = [
      Object.assign(new state.Token('h2_chip', '', 0), {}),
      Object.assign(new state.Token('text', '', 0), { content: m[1].padStart(2, '0') }),
      Object.assign(new state.Token('h2_chip_close', '', 0), {}),
    ]
    if (rest) {
      first.content = rest
      inline.children = [...chip, first, ...inline.children.slice(1)]
    } else {
      inline.children = [...chip, ...inline.children.slice(1)]
    }
  }
})

// ---------- core rule: 文末识别 → 最后一个 hr 之后、以 —— 开头的段落组标记 footer（居中）；无 hr 时回退到最后一个引用块外的 —— 段落 ----------
md.core.ruler.push('footer_center', (state) => {
  const tokens = state.tokens
  const startsWithDash = (i) => {
    const inline = tokens[i + 1]
    return !!inline && inline.type === 'inline' && inline.content.replace(/^\*+/, '').trim().startsWith('——')
  }
  let lastHr = -1
  for (let i = tokens.length - 1; i >= 0; i--) {
    if (tokens[i].type === 'hr') { lastHr = i; break }
  }
  let first = -1
  if (lastHr !== -1) {
    for (let i = lastHr + 1; i < tokens.length; i++) {
      if (tokens[i].type === 'paragraph_open') { first = i; break }
    }
    if (first === -1 || !startsWithDash(first)) return
  } else {
    let quoteDepth = 0
    for (let i = 0; i < tokens.length; i++) {
      const ty = tokens[i].type
      if (ty === 'blockquote_open') quoteDepth++
      else if (ty === 'blockquote_close') quoteDepth--
      else if (ty === 'paragraph_open' && quoteDepth === 0 && startsWithDash(i)) first = i
    }
    if (first === -1) return
  }
  for (let i = first; i < tokens.length; i++) {
    if (tokens[i].type === 'paragraph_open') tokens[i].meta = { footer: true }
  }
})

// ---------- 工具 ----------
const top = (env) => env.contextStack[env.contextStack.length - 1] || 'root'
const inQuote = (env) => env.contextStack.includes('blockquote')
const inList = (env) => env.contextStack.includes('li')
const listDepth = (env) => env.contextStack.filter((c) => c === 'li').length
const th = (env) => (env && env.theme) || defaultTheme

// 段落是否为引用块内最后一段（决定 margin）
const lastParaInQuote = (tokens, idx) => {
  for (let j = idx + 1; j < tokens.length; j++) {
    const ty = tokens[j].type
    if (ty === 'paragraph_open') return false
    if (ty === 'blockquote_close') return true
    if (ty === 'blockquote_open') return false
  }
  return true
}

// ---------- renderer rules ----------
const rules = md.renderer.rules

rules.h2_chip = (tokens, idx, opts, env) => `<span style="${th(env).h2Chip}">`
rules.h2_chip_close = () => '</span>'
rules.h1_chip = rules.h2_chip
rules.h1_chip_close = rules.h2_chip_close

rules.heading_open = (tokens, idx, opts, env) => {
  const t = th(env)
  const tag = tokens[idx].tag
  const style = { h1: t.h1, h2: t.h2, h3: t.h3, h4: t.h4 }[tag] || t.h4
  if (tag === 'h2') {
    return `<h2 style="${style}"><span style="${t.h2Wrap}">`
  }
  let marker = ''
  if (tag === 'h3') {
    marker = `<span style="${t.h3Bar}">▎</span>`
  } else if (tag === 'h4') {
    marker = `<span style="color:${th(env).colors.primary};font-weight:bold;">▪</span>&nbsp;`
  }
  return `<${tag} style="${style}">${marker}`
}
rules.heading_close = (tokens, idx) => {
  const tag = tokens[idx].tag
  if (tag === 'h2') return '</span></h2>'
  return `</${tag}>`
}

rules.strong_open = (tokens, idx, opts, env) => {
  if (top(env) === 'footer' || inQuote(env) || top(env) === 'notice') return '<strong>'
  return `<strong style="color:${th(env).colors.primary};">`
}
rules.highlight = (tokens, idx, opts, env) =>
  `<strong style="color:${th(env).colors.primary};">${esc(tokens[idx].content)}</strong>`
rules.strong_close = () => '</strong>'
rules.em_open = () => '<em>'
rules.em_close = () => '</em>'

rules.blockquote_open = (tokens, idx, opts, env) => {
  const notice = tokens[idx].meta
  env.contextStack.push(notice ? 'notice' : 'blockquote')
  env.quoteDepth += 1
  const t = th(env)
  if (notice) {
    const [label, rawColor, rawBg] = notice
    const color = rawColor || t.colors.primary
    const bg = rawBg || t.colors.zebraBg
    const box = t.blockquote.box.replace(t.colors.quoteBg, bg).replace(t.colors.primary, color)
    return `<section style="${box}color:#333;"><strong style="display:block;color:${color};margin-bottom:4px;">${label}</strong>`
  }
  return `<section style="${t.blockquote.box}">`
}
rules.blockquote_close = (tokens, idx, opts, env) => {
  env.contextStack.pop()
  env.quoteDepth -= 1
  return '</section>'
}

rules.bullet_list_open = (tokens, idx, opts, env) => {
  env.contextStack.push('ul')
  return ''
}
rules.bullet_list_close = (tokens, idx, opts, env) => {
  env.contextStack.pop()
  return ''
}
rules.ordered_list_open = (tokens, idx) => {
  return ''
}
rules.ordered_list_close = () => ''
rules.list_item_open = (tokens, idx, opts, env) => {
  env.contextStack.push('li')
  const indent = '\u00a0\u00a0\u00a0'.repeat(Math.max(0, listDepth(env) - 1))
  if (env.inOrderedList) {
    env.listCounters[env.listCounters.length - 1] += 1
    const n = env.listCounters[env.listCounters.length - 1]
    env.pendingMarker = `${indent}<span style="${th(env).listMarker}">${n}.</span>&nbsp;`
  } else {
    env.pendingMarker = `${indent}<span style="${th(env).bulletMarker}">■</span>&nbsp;`
  }
  return ''
}
rules.list_item_close = (tokens, idx, opts, env) => {
  env.contextStack.pop()
  return ''
}

// 有序列表计数器：借助默认的 ordered list token 处理
const origOrderedListOpen = rules.ordered_list_open
rules.ordered_list_open = (tokens, idx, opts, env) => {
  env.inOrderedList = true
  env.listCounters.push(0)
  return origOrderedListOpen(tokens, idx, opts, env)
}
const origOrderedListClose = rules.ordered_list_close
rules.ordered_list_close = (tokens, idx, opts, env) => {
  env.listCounters.pop()
  env.inOrderedList = env.listCounters.length > 0
  return origOrderedListClose(tokens, idx, opts, env)
}

rules.code_inline = (tokens, idx, opts, env) =>
  `<span style="${th(env).inlineCode}">${esc(tokens[idx].content)}</span>`

// 公众号正文外链不可跳转：保留链接文字，并以灰色小字附上原始地址供读者追溯
rules.link_open = (tokens, idx, opts, env) => {
  const href = tokens[idx].attrGet('href') || ''
  let text = ''
  for (let j = idx + 1; j < tokens.length && tokens[j].type !== 'link_close'; j++) {
    if (tokens[j].type === 'text' || tokens[j].type === 'code_inline') text += tokens[j].content
  }
  env.linkHref = href && text.trim() !== href && !href.startsWith('mailto:') ? href : ''
  return `<span style="color:${th(env).colors.primary};font-weight:bold;word-break:break-all;">`
}
rules.link_close = (tokens, idx, opts, env) => {
  const href = env.linkHref || ''
  env.linkHref = ''
  if (!href) return '</span>'
  return `</span><span style="font-size:12px;line-height:22px;color:${th(env).colors.gray};word-break:break-all;">（${esc(href)}）</span>`
}

rules.softbreak = () => '<br>'
rules.hardbreak = () => '<br>'
rules.hr = (tokens, idx, opts, env) => `<hr style="${th(env).hr}">`

rules.fence = (tokens, idx, opts, env) => {
  const t = th(env)
  const token = tokens[idx]
  const lang = (token.info || '').trim().split(/\s+/)[0] || ''

  const lines = highlightToLines(token.content.replace(/\n$/, ''), lang, t.code.tokens)

  // 首行整行注释 → 主题强调标题行
  const commentColor = t.code.tokens['hljs-comment'].match(/color:(#[0-9a-fA-F]+)/)[1]
  const showLineNumbers = env.showLineNumbers === true
  const digits = Math.max(2, String(lines.length).length)
  const numWidth = Math.max(18, digits * 8 + 4)

  const body = lines
    .map((l, i) => {
      const isTitle = i === 0 && l.includes(`color:${commentColor}`)
      const style = isTitle ? t.code.titleLine : t.code.line
      const lineNum = showLineNumbers
        ? `<span style="${t.code.lineNumber}width:${numWidth}px;">${i + 1}</span>`
        : ''
      return `<span style="${style}">${lineNum}${l}</span>`
    })
    .join('')

  const lights = ['#ff5f56', '#ffbd2e', '#188640']
    .map((color) => `<span style="${t.code.dot}color:${color};">●</span>`)
    .join('')

  // 只让单元格内部横滑，避免长代码撑宽整个表格。
  const label = env.showLanguage && lang
    ? `<span style="color:#424d5a;vertical-align:middle;overflow-wrap:anywhere;">${esc(lang.toUpperCase())}</span>` : ''
  return `<table style="${t.code.table}"><tbody><tr><td style="${t.code.header}">${lights}${label}</td></tr><tr><td style="${t.code.block}"><section style="${t.code.scroll}">${body}</section></td></tr></tbody></table>`
}
rules.code_block = rules.fence

rules.table_open = (tokens, idx, opts, env) => `<table style="${th(env).table}">`
rules.table_close = () => '</table>'
rules.thead_open = () => '<thead>'
rules.thead_close = () => '</thead>'
rules.tbody_open = (tokens, idx, opts, env) => {
  env.inTbody = true
  env.tbodyRow = -1
  return '<tbody>'
}
rules.tbody_close = (tokens, idx, opts, env) => {
  env.inTbody = false
  return '</tbody>'
}
rules.tr_open = (tokens, idx, opts, env) => {
  if (env.inTbody) env.tbodyRow += 1
  return '<tr>'
}
rules.tr_close = () => '</tr>'
rules.th_open = (tokens, idx, opts, env) => `<th style="${alignCell(th(env).tableTh, tokens[idx].meta)}">`
rules.th_close = () => '</th>'
rules.td_open = (tokens, idx, opts, env) => {
  const t = th(env)
  const zebra = env.inTbody && env.tbodyRow % 2 === 1 ? `background:${t.colors.zebraBg};` : ''
  return `<td style="${zebra}${alignCell(t.tableTd, tokens[idx].meta)}">`
}
rules.td_close = () => '</td>'

rules.image = (tokens, idx, opts, env) => {
  const t = th(env)
  const token = tokens[idx]
  const alt = token.children ? token.children.map((c) => c.content || '').join('') : ''
  const resolved = env.resolveImage ? env.resolveImage(token.attrGet('src') || '') : { src: token.attrGet('src'), matched: true }
  if (!resolved.matched && env.warnings) env.warnings.push(alt || token.attrGet('src'))

  const cover = env.cover && env.imageIndex === 0
  env.imageIndex++
  if (!cover) env.figureCount++
  const captionText = /^图\s*\d+\s*[·•]/.test(alt) ? alt : `图 ${env.figureCount} · ${alt || basenameOf(resolved.src)}`
  const imgStyle = t.image.img + (resolved.matched ? '' : 'outline:2px dashed #e06c75;outline-offset:4px;')
  const caption = !cover && env.captions !== false

  return (
    `<p style="${t.image.figure}${caption ? '' : 'margin-bottom:20px;'}"><img src="${esc(resolved.src)}" alt="${esc(alt)}" style="${imgStyle}"></p>` +
    (caption ? `<p style="${t.image.caption}">${esc(captionText)}</p>` : '')
  )
}

function basenameOf(src) {
  const clean = String(src).split(/[?#]/)[0].replace(/\\/g, '/')
  const segs = clean.split('/')
  return segs[segs.length - 1] || '图片'
}

// 段落开标签：上下文样式 + 图片独占段跳过包裹 + 列表标记注入 + 引用签名样式
rules.paragraph_open = (tokens, idx, opts, env) => {
  const inlineTok = tokens[idx + 1]
  if (
    inlineTok &&
    inlineTok.type === 'inline' &&
    inlineTok.children &&
    inlineTok.children.length === 1 &&
    inlineTok.children[0].type === 'image'
  ) {
    env.skipPara = true
    return ''
  }
  env.skipPara = false

  const t = th(env)
  const nextType = tokens[idx + 3]?.type
  const afterItemType = tokens[idx + 4]?.type
  const isBeforeList = nextType === 'bullet_list_open' || nextType === 'ordered_list_open'
  const isLastListItem = nextType === 'list_item_close' &&
    (afterItemType === 'bullet_list_close' || afterItemType === 'ordered_list_close')
  let style
  if (tokens[idx].meta && tokens[idx].meta.footer) {
    const isLead = inlineTok && inlineTok.content.replace(/^\*+/, '').trim().startsWith('——')
    style = isLead ? t.footerLead : t.footerText
    env.contextStack.push('footer')
  } else if (top(env) === 'notice') {
    style = (lastParaInQuote(tokens, idx) ? t.blockquote.text : t.blockquote.textGap).replace(t.colors.quoteText, '#333')
  } else if (inQuote(env)) {
    const isSignature = inlineTok && inlineTok.content.trim().startsWith('——')
    if (isSignature) style = t.blockquote.signature
    else style = lastParaInQuote(tokens, idx) ? t.blockquote.text : t.blockquote.textGap
  } else if (inList(env)) {
    style = isLastListItem
      ? t.listItem.replace('margin:0 0 8px 8px;', 'margin:0 0 16px 8px;')
      : t.listItem
  } else if (isBeforeList) {
    style = t.paragraph.replace(/margin:0 0 \d+px 0;/, 'margin:0 0 16px 0;')
  } else {
    style = t.paragraph
  }

  let marker = ''
  if (env.pendingMarker && inList(env)) {
    marker = env.pendingMarker
    env.pendingMarker = null
  }
  return `<p style="${style}">${marker}`
}
rules.paragraph_close = (tokens, idx, opts, env) => {
  if (env.skipPara) {
    env.skipPara = false
    return ''
  }
  if (top(env) === 'footer') env.contextStack.pop()
  return '</p>'
}

// ---------- 对外接口 ----------
export function render(src, env = {}) {
  env.theme = env.theme || defaultTheme
  env.contextStack = []
  env.quoteDepth = 0
  env.inOrderedList = false
  env.listCounters = []
  env.pendingMarker = null
  env.linkHref = ''
  env.figureCount = 0
  env.imageIndex = 0
  env.warnings = env.warnings || []
  env.skipPara = false
  env.inTbody = false
  env.tbodyRow = -1
  const body = md.render(src, env)
  return body ? `<section style="${env.theme.container}">${body}</section>` : ''
}
