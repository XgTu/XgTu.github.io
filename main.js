const menu = document.querySelector('#menu')
const nav = document.querySelector('#nav')
const links = [...nav.querySelectorAll('a')]
function showMenu(open) {
  nav.classList.toggle('open', open)
  menu.setAttribute('aria-expanded', String(open))
}
menu.addEventListener('click', () => showMenu(!nav.classList.contains('open')))
document.addEventListener('click', event => {
  if (!menu.contains(event.target)) showMenu(false)
})
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && nav.classList.contains('open')) {
    showMenu(false)
    menu.focus()
  }
})
const sections = links.map(link => document.querySelector(link.hash))
function highlight() {
  const index = sections.findLastIndex(section => section.getBoundingClientRect().top <= 130)
  links.forEach((link, i) => {
    if (index === i) link.setAttribute('aria-current', 'location')
    else link.removeAttribute('aria-current')
  })
}
window.addEventListener('scroll', highlight, { passive: true })
highlight()

const articles = [...document.querySelectorAll('.paper')]
const year = document.querySelector('#year')
const search = document.querySelector('#search')
const expand = document.querySelector('#expand')
const buttons = [...document.querySelectorAll('[data-kind]')]
const count = document.querySelector('#count')
let expanded = false
let kind = ''
for (const value of new Set(articles.map(paper => paper.dataset.year))) {
  year.add(new Option(value, value))
}
const language = document.querySelector('#language')
let english = false
const translations = [...document.querySelectorAll('[data-en]')].map(el => ({
  el, zh: el.textContent, en: el.dataset.en
}))
const attributes = ['aria-label', 'alt', 'placeholder', 'content'].flatMap(attr =>
  [...document.querySelectorAll(`[data-en-${attr}]`)].map(el => ({
    el, attr, zh: el.getAttribute(attr), en: el.getAttribute('data-en-' + attr)
  }))
)
const searchIndex = new Map(articles.map(article => {
  const translated = [...article.querySelectorAll('[data-en]')].map(el => el.dataset.en)
  return [article, [article.textContent, ...translated].join(' ').toLowerCase()]
}))
language.addEventListener('click', () => {
  english = !english
  document.documentElement.lang = english ? 'en' : 'zh-CN'
  language.lang = english ? 'zh-CN' : 'en'
  translations.forEach(({el, zh, en}) => { el.textContent = english ? en : zh })
  attributes.forEach(({el, attr, zh, en}) => el.setAttribute(attr, english ? en : zh))
  render()
})
language.hidden = false

function render() {
  const term = search.value.trim().toLowerCase()
  const results = articles.filter(paper =>
    (!kind || paper.dataset.type === kind) &&
    (!year.value || paper.dataset.year === year.value) &&
    searchIndex.get(paper).includes(term)
  )
  const visible = expanded || term || year.value || kind ? results : results.slice(0, 6)
  articles.forEach(paper => { paper.hidden = !visible.includes(paper) })
  count.textContent = english
    ? (results.length ? `${results.length} publication${results.length === 1 ? '' : 's'}` : 'No matching publications')
    : results.length ? `共 ${results.length} 篇` : '没有匹配的论文'
  expand.hidden = visible.length === results.length && !expanded
  expand.textContent = english
    ? (expanded ? 'Show fewer ↑' : `Show all ${results.length} publications ↓`)
    : expanded ? '收起论文 ↑' : `展开全部 ${results.length} 篇论文 ↓`
  highlight()
}
function filter() {
  expanded = false
  render()
}
buttons.forEach(button => button.addEventListener('click', () => {
  kind = button.dataset.kind
  buttons.forEach(item => item.setAttribute('aria-pressed', String(item === button)))
  filter()
}))
search.addEventListener('input', filter)
year.addEventListener('change', filter)
expand.addEventListener('click', () => {
  expanded = !expanded
  render()
  if (!expanded) document.querySelector('#papers').scrollIntoView()
})
document.querySelector('.controls').hidden = false
render()

