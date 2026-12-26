// Opens every outside link in src/data/resources and fails if a page is gone.
// Run it with `npm run check-links`. GitHub runs it every Monday.
import { pathToFileURL } from 'node:url'
import { resources } from '../src/data/resources/index.js'

const HEADERS = { 'user-agent': 'Mozilla/5.0 (compatible; link-check)', accept: 'text/html,*/*' }

export function allLinks(tracks = resources) {
  const places = new Map()
  const add = (url, place) => places.set(url, [...(places.get(url) ?? []), place])
  for (const [track, r] of Object.entries(tracks)) {
    for (const link of r.links) add(link.url, `${track}: ${link.title}`)
    for (const fix of r.fixes) if (fix.url) add(fix.url, `${track}: ${fix.see}`)
    for (const [lesson, links] of Object.entries(r.lessons)) {
      for (const [title, url] of links) add(url, `${track}/${lesson}: ${title}`)
    }
  }
  return places
}

// 'ok', 'dead' (the page is gone) or 'unsure' (the site is down, slow or refuses robots, so a person has to look).
export async function checkLink(url, { retries = 2, wait = 3000, timeout = 20000 } = {}) {
  let result
  for (let attempt = 0; attempt <= retries; attempt++) {
    if (attempt > 0) await new Promise(resolve => setTimeout(resolve, wait * attempt))
    try {
      const response = await fetch(url, { headers: HEADERS, signal: AbortSignal.timeout(timeout) })
      await response.body?.cancel()
      if (response.status === 404 || response.status === 410) return { state: 'dead', why: `answers ${response.status}` }
      // Some sites send a removed page to their home page instead of answering 404.
      if (response.ok && new URL(url).pathname !== '/' && new URL(response.url).pathname === '/') {
        return { state: 'dead', why: `now opens the home page, ${response.url}` }
      }
      if (response.ok) return { state: 'ok' }
      result = { state: 'unsure', why: `answers ${response.status}` }
    } catch (error) {
      const code = error.cause?.code ?? error.name
      result = code === 'ENOTFOUND' ? { state: 'dead', why: 'the site no longer exists' } : { state: 'unsure', why: code }
    }
  }
  return result
}

// Asks each site for one page at a time, and different sites at once.
export async function checkLinks(urls, options) {
  const sites = Map.groupBy(urls, url => new URL(url).host)
  const results = await Promise.all([...sites.values()].map(async pages => {
    const checked = []
    for (const url of pages) checked.push({ url, ...await checkLink(url, options) })
    return checked
  }))
  return results.flat()
}

async function main() {
  const places = allLinks()
  const results = await checkLinks([...places.keys()])
  for (const [state, heading] of [['unsure', 'Could not be checked, open these by hand'], ['dead', 'Dead links']]) {
    const found = results.filter(result => result.state === state)
    if (found.length === 0) continue
    console.log(`\n${heading}:`)
    for (const { url, why } of found) console.log(`  ${url} (${why})\n    ${places.get(url).join('\n    ')}`)
  }
  const count = (state) => results.filter(result => result.state === state).length
  console.log(`\n${results.length} links: ${count('ok')} work, ${count('dead')} dead, ${count('unsure')} could not be checked.`)
  if (count('dead') > 0) process.exitCode = 1
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) await main()
