/** The CV as LaTeX, written from the same words as the page. cvPdf.ts, beside the Vite config, turns it into /cv.pdf. */

import { education, experience, headline, hobbies, links, projects, skills, type Role } from './cv'

const SPECIAL: Record<string, string> = {
  '\\': '\\textbackslash{}',
  '~': '\\textasciitilde{}',
  '^': '\\textasciicircum{}',
  '—': '--',
  '·': '\\textperiodcentered{}',
}

/** Plain text, safe to put in LaTeX. */
const tex = (text: string) => text.replace(/[\\~^—·]|[#$%&_{}]/g, (c) => SPECIAL[c] ?? `\\${c}`)

/** A link shown without its https:// and trailing slash. */
const link = (url: string) => `\\href{${url}}{${tex(url.replace(/^(https:\/\/(www\.)?|mailto:)|\/$/g, ''))}}`

/** A bulleted list. */
const bullets = (points: string[]) => ['\\begin{itemize}', ...points.map((point) => `  \\item ${tex(point)}`), '\\end{itemize}']

/** A job: its title and dates after a `mark`, what was done, and with what. */
const job = ({ dates, role, promoted, points, stack }: Role, mark: string) => [
  `${mark}\\textbf{${tex(role)}}${promoted ? ' \\textit{(promoted)}' : ''}\\hfill ${tex(dates)}\\par\\nopagebreak`,
  ...bullets(points),
  `\\textit{Stack: ${tex(stack.join(', '))}}\\par`,
]

/** A project's title, which leads to its page. */
const title = (role: string, url?: string) => {
  const words = `\\textbf{${tex(role)}}`
  return url ? `\\href{${url.replace('#', '\\#')}}{${words}}` : words
}

/** A project: the same, with a link to its page and its tools beside its title to save a line. */
const project = ({ dates, role, points, stack, link: url }: Role) => [
  `${title(role, url)}${url ? ` \\linkicon{${url.replace('#', '\\string#')}}` : ''} \\textbar{} \\textit{${tex(stack.join(', '))}}\\hfill ${tex(dates)}\\par\\nopagebreak`,
  ...bullets(points),
]

/** The whole file, in the style of Jake Gutierrez's resume template (MIT). Its gaps can shrink, so a little too much for one page
 *  still fits on it. More than that is an error. */
export function cvLatex() {
  return [
    '\\documentclass[11pt,a4paper]{article}',
    '\\usepackage[sfdefault,lf]{FiraSans}',
    '\\usepackage[hmargin=1.3cm,vmargin=1cm]{geometry}',
    '\\usepackage{enumitem}',
    '\\usepackage{titlesec}',
    '\\usepackage{xcolor}',
    '\\definecolor{linkblue}{HTML}{1F4E9E}',
    '\\usepackage[colorlinks,allcolors=linkblue]{hyperref}',
    '\\hypersetup{pdftitle={Leo Lai - CV},pdfauthor={Leo Lai}}',
    '\\pagestyle{empty}',
    '\\setlength{\\parindent}{0pt}',
    '\\setlist[itemize]{leftmargin=1.3em,label={\\textbullet},itemsep=2.5pt minus 2.5pt,topsep=4pt minus 2pt,parsep=0pt,beginpenalty=10000,endpenalty=10000}',
    '\\titleformat{\\section}{\\large\\scshape}{}{0pt}{}[\\titlerule]',
    '\\titlespacing*{\\section}{0pt}{9pt minus 5pt}{5pt minus 2.5pt}',
    '\\usepackage{tikz}',
    '\\newcounter{dot}',
    // The timeline, in the margin: a dot, and a line from it up to the last one.
    '\\newcommand{\\tldot}{\\stepcounter{dot}\\leavevmode\\llap{\\tikz[remember picture,baseline=-.65ex]\\node[circle,fill,inner sep=1.6pt](dot\\arabic{dot}){};\\hspace{.5em}}}',
    '\\newcommand{\\tlline}{\\tikz[remember picture,overlay]\\draw[black!45,line width=.8pt,shorten <=2pt,shorten >=2pt](dot\\the\\numexpr\\value{dot}-1)--(dot\\arabic{dot});}',
    // A box with an arrow leaving it. \href only makes text clickable, so the icon gets its own link.
    '\\newcommand{\\linkicon}[1]{\\hspace{.2em}\\special{pdf:ann width 9pt height 8pt depth 3pt << /Type /Annot /Subtype /Link /Border [0 0 0] /A << /S /URI /URI (#1) >> >>}' +
      '\\tikz[linkblue,baseline=0,line width=.85pt,line cap=round,line join=round]{\\draw[rounded corners=.14em](.27em,.64em)--(0,.64em)--(0,0)--(.64em,0)--(.64em,.27em);\\draw(.3em,.34em)--(.68em,.72em)(.43em,.72em)--(.68em,.72em)--(.68em,.47em);}\\hspace{.15em}}',
    '\\newcommand{\\gap}{\\addvspace{7pt minus 3pt}}',
    '\\newcommand{\\jobgap}{\\addvspace{13pt minus 2pt}}', // wide enough to see where one job ends
    '\\widowpenalty=10000\\clubpenalty=10000',
    '',
    '\\begin{document}',
    '\\small\\raggedright\\hyphenpenalty=10000\\exhyphenpenalty=10000', // never split a word across lines
    '{\\centering',
    '  {\\huge\\bfseries\\scshape Leo Lai}\\\\[3pt]',
    `  {\\normalsize ${tex(headline)}}\\\\[3pt]`,
    `  ${[`mailto:${links.email}`, links.site, links.linkedin, links.github].map(link).join(' \\enspace\\textperiodcentered\\enspace{} ')}\\par}`,
    '\\section*{Skills}',
    ...skills.map(({ label, items }) => `\\textbf{${tex(label)}}: ${tex(items.join(', '))}\\par`),
    '',
    '\\section*{Experience}',
    ...experience.flatMap(({ org, about, roles }) => [
      `{\\normalsize\\textbf{${tex(org)}}}\\hfill\\textit{${tex(about ?? '')}}\\par\\nopagebreak`,
      ...roles.filter(({ siteOnly }) => !siteOnly).flatMap((role, i) => [...(i ? ['\\gap'] : []), ...job(role, i ? '\\tldot\\tlline' : '\\tldot')]),
      '\\jobgap',
    ]),
    '',
    '\\section*{Projects}',
    ...projects.filter(({ siteOnly }) => !siteOnly).flatMap((each) => [...project(each), '\\gap']),
    '',
    '\\section*{Education}',
    ...education.flatMap(({ dates, role, org, note }) => [
      `\\textbf{${tex(role)}}\\hfill ${tex(dates)}\\par\\nopagebreak\\textit{${tex(org)}\\hfill ${tex(note)}}\\par`,
      '\\gap',
    ]),
    '\\section*{Interests}',
    tex(hobbies.join(' · ')),
    '\\clearpage\\ifnum\\value{page}>2\\errmessage{The CV must fit on one page: shorten src/utils/cv.ts}\\fi',
    '\\end{document}',
    '',
  ].join('\n')
}
