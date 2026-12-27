/**
 * Markdown → Word (.docx). Covers the same subset as markdown-to-html.ts:
 * headings, bold/italic/code/strikethrough, links, bulleted and numbered lists,
 * tables, blockquotes, horizontal rules and checkboxes.
 */
import {
  AlignmentType, BorderStyle, Document, ExternalHyperlink, HeadingLevel, LevelFormat,
  Packer, Paragraph, Table, TableCell, TableRow, TextRun, WidthType,
  type ParagraphChild,
} from 'docx'

const INLINE = /(\*\*\*(.+?)\*\*\*|\*\*(.+?)\*\*|\*(.+?)\*|~~(.+?)~~|`([^`]+)`|\[([^\]]+)\]\(([^)]+)\))/

type Style = { bold?: boolean; italics?: boolean; strike?: boolean; font?: string }

function inline(text: string, style: Style = {}): ParagraphChild[] {
  // Lower-case only: "[X]" is a placeholder, not a ticked box.
  const src = text.replace(/\[x\]/g, '☑').replace(/\[ \]/g, '☐')
  const match = INLINE.exec(src)
  if (!match) return src ? [new TextRun({ text: src, ...style })] : []

  const [token, , boldItalic, bold, italic, strike, code, label, url] = match
  const middle: ParagraphChild[] =
    boldItalic !== undefined ? inline(boldItalic, { ...style, bold: true, italics: true })
    : bold !== undefined ? inline(bold, { ...style, bold: true })
    : italic !== undefined ? inline(italic, { ...style, italics: true })
    : strike !== undefined ? inline(strike, { ...style, strike: true })
    : code !== undefined ? [new TextRun({ text: code, ...style, font: 'Consolas' })]
    : /^(https?:|mailto:)/i.test(url)
      ? [new ExternalHyperlink({ link: url, children: [new TextRun({ text: label, style: 'Hyperlink' })] })]
      : [new TextRun({ text: label, ...style })]

  return [
    ...inline(src.slice(0, match.index), style),
    ...middle,
    ...inline(src.slice(match.index + token.length), style),
  ]
}

const HEADINGS = [HeadingLevel.HEADING_1, HeadingLevel.HEADING_2, HeadingLevel.HEADING_3, HeadingLevel.HEADING_4]

const cellsOf = (line: string) => line.trim().replace(/^\||\|$/g, '').split('|').map((c) => c.trim())

function table(lines: string[]): Table {
  // A separator row has dashes. "| | |" does not: it is the empty header the
  // generator uses for label/value tables, which Word should not show at all.
  const all = lines.filter((l) => !/^\|(?=.*-)[\s\-:|]+\|?$/.test(l.trim())).map(cellsOf)
  const hasHeader = all.length > 1 && all[0].some(Boolean)
  const rows = hasHeader || all.length < 2 ? all : all.slice(1)
  const columns = Math.max(1, ...rows.map((r) => r.length))
  // A4 with 2 cm margins leaves about 9638 twips of width.
  const width = Math.floor(9638 / columns)

  return new Table({
    width: { size: width * columns, type: WidthType.DXA },
    columnWidths: Array(columns).fill(width),
    rows: rows.map((row, r) =>
      new TableRow({
        cantSplit: true,
        tableHeader: hasHeader && r === 0,
        children: Array.from({ length: columns }, (_, c) =>
          new TableCell({
            width: { size: width, type: WidthType.DXA },
            margins: { top: 60, bottom: 60, left: 100, right: 100 },
            shading: hasHeader && r === 0 ? { fill: 'F3F4F6' } : undefined,
            children: [new Paragraph({ children: inline(row[c] ?? '', hasHeader && r === 0 ? { bold: true } : {}) })],
          })
        ),
      })
    ),
  })
}

export async function markdownToDocx(markdown: string, title: string): Promise<Buffer> {
  const lines = markdown.replace(/\r\n/g, '\n').split('\n')
  const children: (Paragraph | Table)[] = []
  // Each numbered list gets its own instance so numbering restarts at 1.
  let listInstance = 0
  let inNumbered = false

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trimEnd()
    const text = line.trim()

    if (text.startsWith('|')) {
      const block = [text]
      while (lines[i + 1]?.trim().startsWith('|')) block.push(lines[++i].trim())
      children.push(table(block), new Paragraph({}))
      inNumbered = false
      continue
    }
    if (!text) continue

    const numbered = line.match(/^(\s*)\d+\. (.+)/)
    const bullet = line.match(/^(\s*)[-*+] (.+)/)
    const heading = line.match(/^(#{1,4}) (.+)/)
    const level = (indent: string) => Math.min(2, Math.floor(indent.length / 2))

    if (/^[-*_]{3,}$/.test(text)) {
      children.push(new Paragraph({ border: { bottom: { style: BorderStyle.SINGLE, size: 6, color: 'D1D5DB', space: 1 } } }))
      inNumbered = false
    } else if (heading) {
      children.push(new Paragraph({ heading: HEADINGS[heading[1].length - 1], children: inline(heading[2]) }))
      inNumbered = false
    } else if (numbered) {
      if (!inNumbered) listInstance++
      inNumbered = true
      children.push(new Paragraph({
        numbering: { reference: 'numbers', level: level(numbered[1]), instance: listInstance },
        children: inline(numbered[2]),
      }))
    } else if (bullet) {
      // An indented bullet sits inside a numbered list without ending it.
      if (!bullet[1]) inNumbered = false
      children.push(new Paragraph({ bullet: { level: level(bullet[1]) }, children: inline(bullet[2]) }))
    } else if (text.startsWith('>')) {
      children.push(new Paragraph({
        indent: { left: 360 },
        border: { left: { style: BorderStyle.SINGLE, size: 18, color: 'EA580C', space: 8 } },
        children: inline(text.replace(/^>\s?/, '')),
      }))
      inNumbered = false
    } else {
      // "**3.2 Acceptance**" and "It may include:" introduce what follows, so
      // Word must not leave them alone at the bottom of a page.
      const leadsIn = /^\*\*[^*]+\*\*$/.test(text) || text.endsWith(':')
      children.push(new Paragraph({ keepNext: leadsIn, children: inline(text) }))
      inNumbered = false
    }
  }

  const heading = (size: number) => ({
    run: { size, bold: true, color: '1F2937' },
    paragraph: { spacing: { before: 240, after: 120 }, keepNext: true },
  })

  const doc = new Document({
    title,
    creator: 'Docs Rok',
    styles: {
      default: {
        document: { run: { font: 'Calibri', size: 21 }, paragraph: { spacing: { after: 120 } } },
        heading1: heading(32), heading2: heading(26), heading3: heading(22), heading4: heading(21),
      },
    },
    numbering: {
      config: [{
        reference: 'numbers',
        levels: [0, 1, 2].map((l) => ({
          level: l,
          format: [LevelFormat.DECIMAL, LevelFormat.LOWER_LETTER, LevelFormat.LOWER_ROMAN][l],
          text: `%${l + 1}.`,
          alignment: AlignmentType.START,
          style: { paragraph: { indent: { left: 720 * (l + 1), hanging: 360 } } },
        })),
      }],
    },
    sections: [{
      properties: { page: { size: { width: 11906, height: 16838 }, margin: { top: 1134, bottom: 1134, left: 1134, right: 1134 } } },
      children,
    }],
  })

  return Packer.toBuffer(doc)
}
