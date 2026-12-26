// 帮助文档编译（S06 帮助中心，ADR-050）：docs/help/<分组>/<slug>.md → src/generated/help.json。
// 每篇 frontmatter：title（必填）、order（组内排序，默认 100）、summary（可选，目录与搜索用）。
// 正文从二级标题（##）写起，页面标题由 title 渲染。dev / build / test 之前自动运行，产物不入库。
import { mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { marked } from 'marked'

const here = dirname(fileURLToPath(import.meta.url))
const root = resolve(here, '..', '..')
const src = join(root, 'docs', 'help')
const out = resolve(here, '..', 'src', 'generated', 'help.json')
// 分组即文件夹；顺序即目录顺序。
const GROUPS = [['getting-started', '快速开始'], ['guides', '角色指南'], ['features', '功能详解'], ['operations', '部署与运维'], ['faq', '常见问题']]

const decode = (s) => s.replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"')

// 标题带 id，供页内目录与文内锚点使用；同页重名标题加序号。
function renderer() {
  const used = new Map()
  const toc = []
  marked.use({
    gfm: true,
    renderer: {
      heading({ tokens, depth }) {
        const text = this.parser.parseInline(tokens)
        const plain = decode(text.replace(/<[^>]+>/g, '')).trim()
        const base = plain.toLowerCase().replace(/\s+/g, '-').replace(/[^\p{L}\p{N}-]/gu, '') || 'section'
        const n = used.get(base) || 0
        used.set(base, n + 1)
        const id = n ? `${base}-${n}` : base
        if (depth >= 2 && depth <= 3) toc.push({ id, text: plain, depth })
        return `<h${depth} id="${id}">${text}</h${depth}>\n`
      },
    },
  })
  return toc
}

function compile(group, file) {
  const raw = readFileSync(join(src, group, file), 'utf8').replace(/\r\n/g, '\n')
  const meta = {}
  let body = raw
  const fm = /^---\n([\s\S]*?)\n---\n?/.exec(raw)
  if (fm) {
    body = raw.slice(fm[0].length)
    for (const line of fm[1].split('\n')) {
      const m = /^(\w+):\s*(.*)$/.exec(line)
      if (m) meta[m[1]] = m[2].trim().replace(/^['"]|['"]$/g, '')
    }
  }
  if (!meta.title) throw new Error(`docs/help/${group}/${file}: 缺少 frontmatter 的 title`)
  const toc = renderer()
  const html = marked.parse(body).trim()
  // 外链统一新窗口打开；站内链接（/help/... 与功能页）交给前端路由处理。
  const safe = html.replace(/<a href="(https?:\/\/[^"]+)"/g, '<a href="$1" target="_blank" rel="noopener noreferrer"')
  return {
    slug: `${group}/${file.replace(/\.md$/, '')}`,
    group,
    title: meta.title,
    summary: meta.summary || '',
    order: Number(meta.order) || 100,
    html: safe,
    text: decode(safe.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim()),
    toc,
  }
}

const groups = GROUPS.map(([id, title]) => {
  let docs = []
  try {
    docs = readdirSync(join(src, id)).filter((f) => f.endsWith('.md')).map((f) => compile(id, f))
  } catch {
    docs = []
  }
  docs.sort((a, b) => a.order - b.order || a.slug.localeCompare(b.slug))
  return { id, title, docs }
}).filter((g) => g.docs.length)

mkdirSync(dirname(out), { recursive: true })
writeFileSync(out, JSON.stringify({ groups }))
console.log(`Compiled ${groups.reduce((n, g) => n + g.docs.length, 0)} help docs in ${groups.length} groups`)
