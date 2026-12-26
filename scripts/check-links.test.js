import { after, before, test } from 'node:test'
import assert from 'node:assert/strict'
import { createServer } from 'node:http'
import { allLinks, checkLink, checkLinks } from './check-links.js'

const fast = { retries: 2, wait: 1, timeout: 200 }
const visits = {}
const server = createServer((request, response) => {
  visits[request.url] = (visits[request.url] ?? 0) + 1
  const answer = (status, headers) => response.writeHead(status, headers).end()
  if (request.url === '/gone') return answer(404)
  if (request.url === '/no-robots') return answer(403)
  if (request.url === '/moved') return answer(301, { location: '/fine' })
  if (request.url === '/removed') return answer(302, { location: '/' })
  if (request.url === '/wakes-up') return answer(visits[request.url] < 3 ? 503 : 200)
  if (request.url === '/slow') return
  answer(200)
})
let site

before(async () => {
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve))
  site = `http://127.0.0.1:${server.address().port}`
})
after(() => {
  server.closeAllConnections()
  server.close()
})

test('tells dead pages from working ones and from ones it cannot check', async () => {
  for (const [path, state] of [
    ['/', 'ok'], ['/fine', 'ok'], ['/moved', 'ok'], ['/wakes-up', 'ok'],
    ['/gone', 'dead'], ['/removed', 'dead'],
    ['/no-robots', 'unsure'], ['/slow', 'unsure'],
  ]) assert.equal((await checkLink(site + path, fast)).state, state, path)
})

test('checks every link once and keeps the address with the answer', async () => {
  const results = await checkLinks([`${site}/fine`, `${site}/gone`], fast)
  assert.deepEqual(results.map(({ url, state }) => [url, state]), [[`${site}/fine`, 'ok'], [`${site}/gone`, 'dead']])
})

test('collects the links of all tracks and remembers where each is used', () => {
  const places = allLinks()
  assert.ok(places.size > 400)
  assert.ok(places.get('https://learngitbranching.js.org/').some(place => place.startsWith('git/branches')))
})
