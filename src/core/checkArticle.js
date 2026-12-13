import checkerUrl from 'verify-article-structure/browser?url'

// 检测器会插入测量节点并转换深色样式。使用独立文档，避免影响预览和复制。
export async function checkArticle(html) {
  const frame = document.createElement('iframe')
  frame.style.cssText = 'position:fixed;left:-10000px;top:0;width:677px;height:800px;border:0;'
  frame.tabIndex = -1
  frame.setAttribute('aria-hidden', 'true')
  document.body.appendChild(frame)
  let timer
  try {
    const doc = frame.contentDocument
    const check = async () => {
      await new Promise((resolve, reject) => {
        const script = doc.createElement('script')
        script.onload = resolve
        script.onerror = reject
        script.src = new URL(checkerUrl, document.baseURI).href
        doc.head.appendChild(script)
      })
      const root = doc.createElement('div')
      root.innerHTML = html
      const { inValidInfo } = await frame.contentWindow.VerifyArticleStructure.verifyArticleStructure(root)
      return Object.entries(inValidInfo).map(([key, group]) => {
        const paragraphs = [...new Set(group.items.map(i => Number(i.paragraphIndex)).filter(n => n >= 0))]
        const label = group.violateRules || group.items[0]?.rules || key
        return paragraphs.length ? `第 ${paragraphs.join('、')} 段 · ${label}` : label
      })
    }
    return await Promise.race([check(), new Promise((_, reject) => {
      timer = setTimeout(() => reject(new Error('检测超时')), 15000)
    })])
  } finally {
    clearTimeout(timer)
    frame.remove()
  }
}
