export const FONT = `Optima,PingFangSC-regular,serif`
export const MONO = `Consolas,Menlo,monospace`

// ---------- 语法高亮色板 ----------
// 低饱和浅灰色板（7 主题统一）
const lightMuted = {
  comment: '#606a76', string: '#9a6a16', keyword: '#3f4650',
  title: '#3f4650', klass: '#9a6a16', variable: '#9a6a16', green: '#4d7c5b',
}

const tokenMap = (t) => ({
  'hljs-comment': `color:${t.comment};`,
  'hljs-quote': `color:${t.comment};`,
  'hljs-string': `color:${t.string};`,
  'hljs-regexp': `color:${t.string};`,
  'hljs-number': `color:${t.string};`,
  'hljs-keyword': `color:${t.keyword};`,
  'hljs-selector-tag': `color:${t.keyword};`,
  'hljs-literal': `color:${t.keyword};`,
  'hljs-doctag': `color:${t.keyword};`,
  'hljs-meta': `color:${t.keyword};`,
  'hljs-title': `color:${t.title};`,
  'hljs-title.class_': `color:${t.klass};`,
  'hljs-title.function_': `color:${t.title};`,
  'hljs-function': `color:${t.title};`,
  'hljs-section': `color:${t.title};font-weight:bold;`,
  'hljs-name': `color:${t.variable};`,
  'hljs-attr': `color:${t.string};`,
  'hljs-attribute': `color:${t.string};`,
  'hljs-built_in': `color:${t.title};font-weight:bold;`,
  'hljs-type': `color:${t.klass};`,
  'hljs-params': `color:${t.string};`,
  'hljs-variable': `color:${t.variable};`,
  'hljs-variable.language_': `color:${t.variable};`,
  'hljs-tag': `color:${t.variable};`,
  'hljs-symbol': `color:${t.green};`,
  'hljs-bullet': `color:${t.green};`,
  'hljs-addition': `color:${t.green};`,
  'hljs-deletion': `color:${t.variable};`,
  'hljs-selector-class': `color:${t.string};`,
  'hljs-selector-id': `color:${t.title};`,
  'hljs-link': `color:${t.string};`,
  'hljs-emphasis': 'font-style:italic;',
  'hljs-strong': 'font-weight:bold;',
})

// ---------- 主题工厂 ----------
// palette: { primary, deep, light, accent, quoteBg,
//            codeBg, codeText,
//            inlineCodeBg, inlineCodeText, syntax }
export const defaults = {
  size: 15, height: 26, gap: 20, hideTitle: false, showLanguage: false,
  captions: true, cover: false, imageStyle: 'default', scrollHint: true,
}

export function buildTheme(p, options = {}) {
  const { size, height, gap } = { ...defaults, ...options }
  const body = `font-size:${size}px;line-height:${height}px;`
  const c = {
    primary: p.primary, deep: p.deep, light: p.light,
    text: p.text || '#333', gray: p.gray || '#657180', accent: p.accent,
    quoteBg: p.quoteBg, codeBg: p.codeBg, codeText: p.codeText,
    codeHeaderBg: p.codeHeaderBg || '#dde2e7', codeBorder: p.codeBorder || '#d2d8df',
    codeLabel: '#606a76',
    inlineCodeBg: p.inlineCodeBg, inlineCodeText: p.inlineCodeText,
    quoteText: p.quoteText || p.text || '#333',
    quoteGray: p.quoteGray || p.gray || '#657180',
    zebraBg: p.zebraBg || p.quoteBg,
  }
  return {
    name: p.name,
    colors: c,

    container: `max-width:677px;margin:0 auto;padding:0 16px;${body}font-family:${FONT};overflow-wrap:anywhere;`,

    h1: `font-size:20px;font-weight:bold;text-align:center;color:${c.deep};line-height:30px;margin:32px 0 24px 0;font-family:${FONT};`,

    h2: `font-size:18px;font-weight:bold;text-align:center;color:${c.deep};line-height:28px;margin:40px 0 20px 0;font-family:${FONT};`,
    h2Wrap: `display:inline-block;border-bottom:1px solid ${p.tableBorder};padding-bottom:6px;max-width:100%;box-sizing:border-box;line-height:28px;`,

    h2Chip: `display:inline-block;width:26px;height:26px;box-sizing:border-box;line-height:24px;text-align:center;border:1px solid ${c.primary};border-radius:4px;color:${c.primary};font-weight:bold;font-size:14px;margin-right:10px;vertical-align:middle;font-family:${FONT};`,
    h1Chip: `display:inline-block;width:26px;height:26px;box-sizing:border-box;line-height:24px;text-align:center;border:1px solid ${c.primary};border-radius:4px;color:${c.primary};font-weight:bold;font-size:14px;margin-right:10px;vertical-align:middle;font-family:${FONT};`,

    h3: `font-size:16px;font-weight:bold;text-align:left;color:${c.deep};line-height:26px;margin:28px 0 12px 0;font-family:${FONT};`,
    h3Bar: `display:inline-block;width:4px;color:${c.primary};font-weight:bold;font-size:16px;line-height:24px;margin-right:8px;vertical-align:0;font-family:${FONT};`,

    h4: `font-size:15px;font-weight:bold;text-align:left;color:${c.deep};line-height:26px;margin:20px 0 10px 0;font-family:${FONT};`,

    paragraph: `${body}letter-spacing:0.3px;color:${c.text};text-align:justify;margin:0 0 ${gap}px 0;font-family:${FONT};`,

    listItem: `${body}letter-spacing:0.3px;color:${c.text};text-align:left;padding-left:14px;text-indent:-14px;margin:0 0 8px 8px;font-family:${FONT};`,

    listMarker: `display:inline-block;width:10px;text-align:right;color:${c.primary};font-weight:bold;`,

    bulletMarker: `display:inline-block;width:10px;text-align:center;color:${c.primary};font-weight:bold;font-size:8px;vertical-align:2px;`,

    blockquote: {
      box: `background:${c.quoteBg};border-left:3px solid ${c.primary};border-radius:6px;padding:16px;margin:0 0 20px 0;${body}font-family:${FONT};`,
      text: `${body}letter-spacing:0.3px;color:${c.quoteText};margin:0;font-family:${FONT};`,
      textGap: `${body}letter-spacing:0.3px;color:${c.quoteText};margin:0 0 8px 0;font-family:${FONT};`,
      signature: `font-size:13px;line-height:23px;color:${c.quoteGray};margin:0;font-family:${FONT};`,
    },

    image: {
      figure: `text-align:center;margin:0;font-size:0;line-height:0;`,
      img: `max-width:100%;display:block;margin:0 auto;border-radius:${options.imageStyle === 'diagram' ? 0 : 8}px;` +
        (options.imageStyle === 'screenshot' ? 'box-sizing:border-box;border:1px solid #d2d8df;' : ''),
      caption: `font-size:13px;line-height:22px;color:${c.gray};text-align:center;margin:8px 0 20px 0;font-family:${FONT};`,
    },

    inlineCode: `background:${c.inlineCodeBg};color:${c.inlineCodeText};border-radius:4px;padding:2px 4px;font-size:${size - 1}px;font-family:${MONO};word-break:normal;overflow-wrap:anywhere;`,

    table: `border-collapse:collapse;width:100%;margin:0 0 20px 0;font-size:14px;line-height:24px;table-layout:auto;word-break:break-word;font-family:${FONT};`,

    tableTh: `background:${c.zebraBg};color:${c.deep};font-size:14px;font-weight:bold;line-height:24px;letter-spacing:0.3px;padding:8px 8px;border:1px solid ${p.tableBorder};text-align:left;word-break:break-word;font-family:${FONT};`,

    tableTd: `font-size:14px;line-height:24px;color:${c.text};padding:8px 8px;border:1px solid ${p.tableBorder};text-align:left;vertical-align:top;word-break:break-word;word-wrap:break-word;font-family:${FONT};`,

    code: {
      scroll: `display:block;max-width:100%;overflow-x:auto;-webkit-overflow-scrolling:touch;margin:0;font-size:13px;line-height:22px;`,
      table: `border-collapse:separate;border-spacing:0;width:100%;table-layout:fixed;margin:0 0 20px 0;font-size:13px;line-height:22px;background:${c.codeBg};border:none;border-radius:6px;overflow:hidden;`,
      header: `background:${c.codeHeaderBg};color:${c.codeLabel};border:none;border-bottom:1px solid ${c.codeBorder};padding:8px 16px;font-size:12px;line-height:20px;font-weight:normal;letter-spacing:0;text-align:left;font-family:${MONO};`,
      dot: `display:inline-block;font-size:16px;line-height:20px;font-weight:normal;letter-spacing:0;margin-right:8px;vertical-align:0;font-family:Arial,sans-serif;`,
      block: `background:${c.codeBg};border:none;padding:12px 16px 16px;text-align:left;white-space:nowrap;word-break:normal;word-wrap:normal;overflow-wrap:normal;font-size:13px;line-height:22px;`,
      line: `display:block;font-size:13px;line-height:22px;color:${c.codeText};font-family:${MONO};text-align:left;white-space:nowrap;word-break:normal;word-wrap:normal;overflow-wrap:normal;margin:0;`,
      titleLine: `display:block;font-size:13px;line-height:22px;color:${c.codeLabel};font-weight:normal;font-family:${MONO};text-align:left;white-space:nowrap;word-break:normal;word-wrap:normal;overflow-wrap:normal;margin:0;`,
      lineNumber: `display:inline-block;text-align:right;margin-right:12px;color:${c.codeLabel};font-family:${MONO};font-size:12px;line-height:22px;user-select:none;`,
      tokens: tokenMap(p.syntax),
    },

    hr: `border:none;border-top:1px dashed ${c.gray};width:100%;margin:40px 0;`,

    footerLead: `font-size:15px;line-height:27px;color:${c.primary};text-align:center;margin:30px 0 8px 0;font-family:${FONT};`,

    footerText: `font-size:15px;line-height:30px;color:${c.text};text-align:center;margin:0 0 8px 0;font-family:${FONT};`,
  }
}

// ---------- 主题色板 ----------
const palettes = [
  {
    id: 'blue-tech', name: '蓝色科技',
    primary: '#2273b8', deep: '#1f5fa6', light: '#3a8ee6', accent: '#e8833a',
    quoteBg: '#f0f6fb',
    codeBg: '#e9edf1', codeText: '#3f4650',
    inlineCodeBg: '#f3f6f8', inlineCodeText: '#356485', tableBorder: '#d5e2ef',
    syntax: lightMuted,
  },
  {
    id: 'orange-heart', name: '橙心',
    primary: '#ff3502', deep: '#e6461f', light: '#ff8052', accent: '#1e80ff',
    quoteBg: '#fdf3ee',
    codeBg: '#e9edf1', codeText: '#3f4650',
    inlineCodeBg: '#ffece3', inlineCodeText: '#d4380d', tableBorder: '#ffd9cc',
    syntax: lightMuted,
  },
  {
    id: 'violet', name: '姹紫',
    primary: '#5d3587', deep: '#4a2a6b', light: '#8e5fc0', accent: '#e8833a',
    quoteBg: '#f7f2fb',
    codeBg: '#e9edf1', codeText: '#3f4650',
    inlineCodeBg: '#efe6f7', inlineCodeText: '#6b3fa0', tableBorder: '#e2d5f0',
    syntax: lightMuted,
  },
  {
    id: 'green', name: '绿意',
    primary: '#0e8c64', deep: '#0a6b4c', light: '#3fb88f', accent: '#e8833a',
    quoteBg: '#f0f9f5',
    codeBg: '#e9edf1', codeText: '#3f4650',
    inlineCodeBg: '#e6f4ef', inlineCodeText: '#0e8c64', tableBorder: '#cfe8df',
    syntax: lightMuted,
  },
  {
    id: 'night', name: '凝夜',
    primary: '#b39ddb', deep: '#5e35b1', light: '#7e57c2', accent: '#ffb74d',
    quoteBg: '#232733', quoteText: '#cfd4e3', quoteGray: '#8b93a7', zebraBg: '#efeaf7',
    codeBg: '#e9edf1', codeText: '#3f4650',
    inlineCodeBg: '#2b3040', inlineCodeText: '#b39ddb', tableBorder: '#3a4152',
    syntax: lightMuted,
  },
  {
    id: 'kami-paper', name: '暖纸',
    primary: '#1B365D', deep: '#16283f', light: '#3d5a80', accent: '#b08d57',
    text: '#3d3b36', gray: '#8a867d',
    quoteBg: '#f0eee4', quoteText: '#5c5a52',
    codeBg: '#e9edf1', codeText: '#3f4650',
    inlineCodeBg: '#efece1', inlineCodeText: '#1B365D',
    tableBorder: '#e3e0d3', syntax: lightMuted,
  },
  {
    id: 'kimi-blue', name: 'Kimi 蓝',
    primary: '#007CFF', deep: '#002F5B', light: '#00A1FF', accent: '#DFC8F5',
    text: '#2b2f33', gray: '#707070',
    quoteBg: '#f2f8ff', quoteText: '#3a4750',
    codeBg: '#e9edf1', codeText: '#3f4650',
    inlineCodeBg: '#e8f3ff', inlineCodeText: '#007CFF',
    tableBorder: '#E1E3E6', syntax: lightMuted,
  },
]
export const themes = palettes.map((p) => ({ id: p.id, name: p.name, theme: buildTheme(p) }))

export const getTheme = (id, options) =>
  buildTheme(palettes.find(p => p.id === id) || palettes[0], options)

export const DEFAULT_THEME_ID = themes[0].id

// 兼容旧导入
export const theme = themes[0].theme
