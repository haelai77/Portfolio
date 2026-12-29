/** The CV as a Word document, written from the same words as the page and laid out to match the PDF (cvLatex.ts). It's plain
 *  text throughout, with no tables or text boxes, so it's easy to edit and job sites can read it. cvDocx.ts zips it up. */

import { education, experience, headline, hobbies, links, projects, skills, type Role } from './cv'

const BLUE = '1F4E9E'
const FONT = 'Fira Sans'
const WIDTH = 521.6 // points, between the margins
const LINE = 12 // from one line to the next

/** Word counts in twentieths of a point, and font sizes in halves. */
const twips = (points: number) => Math.round(points * 20)
const xml = (text: string) => text.replace(/'/g, '’').replace(/—/g, '–').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

type Look = { bold?: boolean; italic?: boolean; size?: number; blue?: boolean }
/** Some words. The parts of a look have to be in Word's order. */
const run = (text: string, { bold, italic, size, blue }: Look = {}) =>
  `<w:r><w:rPr>${bold ? '<w:b/>' : ''}${italic ? '<w:i/>' : ''}${blue ? `<w:color w:val="${BLUE}"/>` : ''}${
    size ? `<w:sz w:val="${size * 2}"/>` : ''
  }</w:rPr>${text === '\t' ? '<w:tab/>' : `<w:t xml:space="preserve">${xml(text)}</w:t>`}</w:r>`
const TAB = run('\t') // to the right margin

type Shape = { style?: string; before?: number; after?: number; line?: number; keep?: boolean; more?: string }
/** A paragraph. `keep` holds it on the same page as the next one. */
const paragraph = (runs: string[], { style, before = 0, after = 0, line = LINE, keep, more = '' }: Shape = {}) =>
  `<w:p><w:pPr>${style ? `<w:pStyle w:val="${style}"/>` : ''}${keep ? '<w:keepNext/>' : ''}${more}<w:spacing w:before="${twips(before)}" w:after="${twips(
    after,
  )}" w:line="${twips(line)}" w:lineRule="exact"/></w:pPr>${runs.join('')}</w:p>`

/** Links are listed in a file of their own, and named here by their place in it. */
const linkedTo: string[] = []
function linkId(url: string) {
  if (!linkedTo.includes(url)) linkedTo.push(url)
  return `link${linkedTo.indexOf(url)}`
}
const link = (url: string, words: string, look: Look = {}) =>
  `<w:hyperlink r:id="${linkId(url)}" w:history="1">${run(words, { ...look, blue: true })}</w:hyperlink>`
/** Shown without its https:// and trailing slash. */
const address = (url: string) => link(url, url.replace(/^(https:\/\/(www\.)?|mailto:)|\/$/g, ''))

const heading = (words: string, before = GAP.section) => paragraph([run(words)], { style: 'Heading1', before, after: GAP.rule, line: 14, keep: true })

/** Points of space. The PDF's shrink until it fits on one page; these are what they shrink to. */
const GAP = { section: 5.5, rule: 1, point: 0.4, list: 4.4, item: 4, job: 9.5 }

/** The timeline: a line down the left of everything between two jobs, whose titles each have a dot. `inset` is how far in from
 *  the margin the paragraph starts. */
const timeline = (inset = 0) => `<w:pBdr><w:left w:val="single" w:sz="6" w:space="${5 + inset}" w:color="8C8C8C"/></w:pBdr>`
/** Space on the timeline, which would stop at a gap between paragraphs. */
const space = (line: number) => paragraph([], { more: timeline(), line, keep: true })

const BULLET = { left: 13, hang: 9 }
const bullets = (points: string[], onLine = false) =>
  points.map((point, i) =>
    paragraph([run(point)], {
      style: 'ListBullet',
      more: onLine ? timeline(BULLET.left - BULLET.hang) : '',
      before: i ? GAP.point : onLine ? 0 : GAP.list,
      after: i < points.length - 1 || onLine ? 0 : GAP.list,
      keep: i < points.length - 1,
    }),
  )

/** A job: its title and dates after a dot, what was done, and with what. The line goes on to the next job, if there is one. */
const job = ({ dates, role, promoted, points, stack }: Role, i: number, all: Role[]) => {
  const onLine = i < all.length - 1
  const gap = (points: number) => (onLine ? [space(points)] : [])
  return [
    paragraph([run(role, { bold: true }), ...(promoted ? [run(' (promoted)', { italic: true })] : []), TAB, run(dates)], { style: 'Job', keep: true }),
    ...gap(GAP.list),
    ...bullets(points, onLine),
    ...gap(GAP.list),
    paragraph([run(`Stack: ${stack.join(', ')}`, { italic: true })], { more: onLine ? timeline() : '' }),
    ...gap(GAP.item),
  ]
}

/** The PDF's box with an arrow leaving it, on a grid of a tenth of a point, which leads to a page. */
function icon(url: string) {
  const at = (x: number, y: number) => `<a:pt x="${x + 20}" y="${y}"/>`
  const from = (x: number, y: number) => `<a:moveTo>${at(x, y)}</a:moveTo>`
  const to = (x: number, y: number) => `<a:lnTo>${at(x, y)}</a:lnTo>`
  const round = (x: number, y: number, x2: number, y2: number) => `<a:quadBezTo>${at(x, y)}${at(x2, y2)}</a:quadBezTo>`
  const box = [from(27, 8), to(14, 8), round(0, 8, 0, 22), to(0, 58), round(0, 72, 14, 72), to(50, 72), round(64, 72, 64, 58), to(64, 45)]
  const arrow = [from(30, 38), to(68, 0), from(43, 0), to(68, 0), to(68, 25)]
  const [wide, high] = [103, 72]
  const id = linkId(url)
  return `<w:r><w:drawing><wp:inline distT="0" distB="0" distL="0" distR="0"><wp:extent cx="${wide * 1270}" cy="${high * 1270}"/><wp:docPr id="${linkedTo.length}" name="${id}" descr="Link"><a:hlinkClick r:id="${id}"/></wp:docPr><a:graphic><a:graphicData uri="${SHAPE}"><wps:wsp><wps:cNvSpPr/><wps:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="${wide * 1270}" cy="${high * 1270}"/></a:xfrm><a:custGeom><a:avLst/><a:pathLst><a:path w="${wide}" h="${high}" fill="none">${[...box, ...arrow].join('')}</a:path></a:pathLst></a:custGeom><a:noFill/><a:ln w="10800" cap="rnd"><a:solidFill><a:srgbClr val="${BLUE}"/></a:solidFill><a:round/></a:ln></wps:spPr><wps:bodyPr/></wps:wsp></a:graphicData></a:graphic></wp:inline></w:drawing></w:r>`
}

/** A project, whose title and icon lead to its page. */
const project = ({ dates, role, points, stack, link: url }: Role, i: number) => [
  paragraph(
    [
      url ? link(url, role, { bold: true }) : run(role, { bold: true }),
      ...(url ? [run(' '), icon(url)] : []),
      run(' | '),
      run(stack.join(', '), { italic: true }),
      TAB,
      run(dates),
    ],
    { keep: true, before: i ? GAP.item : 0 },
  ),
  ...bullets(points),
]

const forPaper = (roles: Role[]) => roles.filter(({ siteOnly }) => !siteOnly)

const body = () => [
  paragraph([run('Leo Lai')], { style: 'Title', line: 25 }),
  paragraph([run(headline, { size: 11 })], { style: 'Centred', line: 12.6 }),
  paragraph(
    [`mailto:${links.email}`, links.site, links.linkedin, links.github].flatMap((url, i) => [...(i ? [run(' \u2002·\u2002 ')] : []), address(url)]),
    { style: 'Centred', before: 3 },
  ),
  heading('Skills'),
  ...skills.map(({ label, items }) => paragraph([run(label, { bold: true }), run(`: ${items.join(', ')}`)])),
  heading('Experience'),
  ...experience.flatMap(({ org, about, roles }, i) => [
    paragraph([run(org, { bold: true, size: 11 }), TAB, run(about ?? '', { italic: true })], { line: 13, keep: true, before: i ? GAP.job : 0 }),
    ...forPaper(roles).flatMap(job),
  ]),
  heading('Projects', GAP.section + 6),
  ...forPaper(projects).flatMap(project),
  heading('Education'),
  ...education.flatMap(({ dates, role, org, note }, i) => [
    paragraph([run(role, { bold: true }), TAB, run(dates)], { keep: true, before: i ? GAP.item : 0 }),
    paragraph([run(org, { italic: true }), TAB, run(note, { italic: true })]),
  ]),
  heading('Interests'),
  paragraph([run(hobbies.join(' · '))]),
]

const W = 'xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"'
const SHAPE = 'http://schemas.microsoft.com/office/word/2010/wordprocessingShape'
const DRAWING = `xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:wps="${SHAPE}"`
const file = (inside: string) => `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n${inside}`

const style = (id: string, name: string, paragraph: string, words = '') =>
  `<w:style w:type="paragraph" w:styleId="${id}"><w:name w:val="${name}"/><w:basedOn w:val="Normal"/><w:qFormat/><w:pPr>${paragraph}</w:pPr><w:rPr>${words}</w:rPr></w:style>`

const styles = () => `<w:styles ${W}>
<w:docDefaults><w:rPrDefault><w:rPr><w:rFonts w:ascii="${FONT}" w:hAnsi="${FONT}" w:eastAsia="${FONT}" w:cs="${FONT}"/><w:kern w:val="2"/><w:sz w:val="20"/><w:szCs w:val="20"/><w:lang w:val="en-GB"/></w:rPr></w:rPrDefault></w:docDefaults>
<w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/><w:qFormat/><w:pPr><w:widowControl w:val="0"/><w:tabs><w:tab w:val="right" w:pos="${twips(WIDTH)}"/></w:tabs></w:pPr></w:style>
${style('Title', 'Title', '<w:jc w:val="center"/>', '<w:b/><w:smallCaps/><w:spacing w:val="15"/><w:sz w:val="41"/>')}
${style('Centred', 'Centred', '<w:jc w:val="center"/>')}
${style('Heading1', 'heading 1', '<w:pBdr><w:bottom w:val="single" w:sz="3" w:space="1" w:color="000000"/></w:pBdr><w:outlineLvl w:val="0"/>', '<w:smallCaps/><w:spacing w:val="12"/><w:sz w:val="24"/>')}
${style('ListBullet', 'List Bullet', '<w:numPr><w:numId w:val="1"/></w:numPr>', '<w:spacing w:val="-1"/>')}
${style('Job', 'Job', '<w:numPr><w:numId w:val="2"/></w:numPr>')}
</w:styles>`

/** A list whose mark is `size` big, hanging `hang` points left of words that start `left` points in. Its lines may go `over` the
 *  right margin a little, so that a word processor that spaces letters wider doesn't wrap one for the sake of a word. */
const list = (id: number, { size = 10, left = 0, hang, over = 0, lower = 0 }: { size?: number; left?: number; hang: number; over?: number; lower?: number }) =>
  `<w:abstractNum w:abstractNumId="${id}"><w:multiLevelType w:val="singleLevel"/><w:lvl w:ilvl="0"><w:start w:val="1"/><w:numFmt w:val="bullet"/><w:lvlText w:val="•"/><w:lvlJc w:val="left"/><w:pPr><w:ind w:left="${twips(left)}" w:right="${twips(-over)}" w:hanging="${twips(hang)}"/></w:pPr><w:rPr><w:rFonts w:ascii="${FONT}" w:hAnsi="${FONT}" w:hint="default"/><w:b w:val="0"/><w:position w:val="${lower * -2}"/><w:sz w:val="${size * 2}"/></w:rPr></w:lvl></w:abstractNum>`

const FILES = 'application/vnd.openxmlformats-officedocument.wordprocessingml'
const RELATED = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships'
const related = (list: { id: string; type: string; to: string; outside?: boolean }[]) =>
  file(
    `<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${list
      .map(({ id, type, to, outside }) => `<Relationship Id="${id}" Type="${type.includes(':') ? type : `${RELATED}/${type}`}" Target="${xml(to)}"${outside ? ' TargetMode="External"' : ''}/>`)
      .join('')}</Relationships>`,
  )

/** A font to put in the document: which of the family it is, and the key it's scrambled with. */
export type Embedded = { as: 'Regular' | 'Bold' | 'Italic'; key: string }

/** Every file in the document but the fonts, which go in word/fonts as Regular.odttf and so on. */
export function cvWord(fonts: Embedded[]): Record<string, string> {
  const document = body().join('\n') // first, as it collects the links
  return {
    '[Content_Types].xml': file(
      `<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="odttf" ContentType="application/vnd.openxmlformats-officedocument.obfuscatedFont"/><Override PartName="/docProps/core.xml" ContentType="application/vnd.openxmlformats-package.core-properties+xml"/>${Object.entries({ document: 'document.main', styles: 'styles', numbering: 'numbering', settings: 'settings', fontTable: 'fontTable' })
        .map(([name, type]) => `<Override PartName="/word/${name}.xml" ContentType="${FILES}.${type}+xml"/>`)
        .join('')}</Types>`,
    ),
    '_rels/.rels': related([
      { id: 'document', type: 'officeDocument', to: 'word/document.xml' },
      { id: 'core', type: 'http://schemas.openxmlformats.org/package/2006/relationships/metadata/core-properties', to: 'docProps/core.xml' },
    ]),
    'docProps/core.xml': file(
      '<cp:coreProperties xmlns:cp="http://schemas.openxmlformats.org/package/2006/metadata/core-properties" xmlns:dc="http://purl.org/dc/elements/1.1/"><dc:title>Leo Lai - CV</dc:title><dc:creator>Leo Lai</dc:creator></cp:coreProperties>',
    ),
    'word/document.xml': file(
      `<w:document ${W} ${DRAWING}><w:body>${document}<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="447" w:right="737" w:bottom="340" w:left="737" w:header="0" w:footer="0" w:gutter="0"/></w:sectPr></w:body></w:document>`,
    ),
    'word/_rels/document.xml.rels': related([
      ...['styles', 'numbering', 'settings', 'fontTable'].map((name) => ({ id: name, type: name, to: `${name}.xml` })),
      ...linkedTo.map((to, i) => ({ id: `link${i}`, type: 'hyperlink', to, outside: true })),
    ]),
    'word/styles.xml': file(styles()),
    'word/numbering.xml': file(
      `<w:numbering ${W}>${list(1, { ...BULLET, over: 8 })}${list(2, { size: 20, hang: 10.4, lower: 3.5 })}<w:num w:numId="1"><w:abstractNumId w:val="1"/></w:num><w:num w:numId="2"><w:abstractNumId w:val="2"/></w:num></w:numbering>`,
    ),
    // No red lines under the names of tools.
    'word/settings.xml': file(
      `<w:settings ${W}><w:embedTrueTypeFonts/><w:hideSpellingErrors/><w:hideGrammaticalErrors/><w:compat><w:compatSetting w:name="compatibilityMode" w:uri="http://schemas.microsoft.com/office/word" w:val="15"/></w:compat></w:settings>`,
    ),
    'word/fontTable.xml': file(
      `<w:fonts ${W}><w:font w:name="${FONT}"><w:altName w:val="Calibri"/><w:family w:val="swiss"/>${fonts.map(({ as, key }) => `<w:embed${as} r:id="${as}" w:fontKey="${key}"/>`).join('')}</w:font></w:fonts>`,
    ),
    'word/_rels/fontTable.xml.rels': related(fonts.map(({ as }) => ({ id: as, type: 'font', to: `fonts/${as}.odttf` }))),
  }
}
