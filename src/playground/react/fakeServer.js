// A pretend server, so lessons about fetch work without internet and can show failures.
// `answers` maps an address to the JSON it gives, or to a status number such as 500.
// Every other address answers 404.
const BASE = 'http://app.test/'

export function createFetch() {
  const server = {
    answers: {},
    offline: false,
    routes: [], // Playwright's page.route: [{ matches(address), handle(route) }], newest first
    reset(answers = {}) {
      server.answers = { ...answers }
      server.offline = false
      server.routes = []
    },
    async fetch(input, options = {}) {
      const address = new URL(input.url ?? input, BASE).href
      options.signal?.throwIfAborted()
      await new Promise(done => setTimeout(done, 30))
      options.signal?.throwIfAborted()
      const lost = () => { throw new TypeError('Failed to fetch') }

      for (const { matches, handle } of server.routes) {
        if (!matches(address)) continue
        let reply = null
        await handle({
          request: () => ({ url: () => address, method: () => options.method ?? 'GET' }),
          fulfill: (r = {}) => { reply = () => respond(r.status ?? 200, r.json !== undefined ? JSON.stringify(r.json) : r.body ?? '') },
          abort: () => { reply = lost },
          continue: () => {},
        })
        if (reply) return reply()
        break
      }

      if (server.offline) lost()
      const found = Object.entries(server.answers).find(([key]) => new URL(key, BASE).href === address)
      if (!found) return respond(404, 'Not found')
      return typeof found[1] === 'number' ? respond(found[1], 'Error') : respond(200, JSON.stringify(found[1]))
    },
  }
  return server
}

const respond = (status, body) => new Response(body, { status, headers: { 'content-type': 'application/json' } })
