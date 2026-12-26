// JavaScript lessons: event loop, parallel requests, sending data and request states.
export const eventLoop = {
  id: 'event-loop',
  title: 'The event loop',
  minutes: 16,
  blocks: [
    { t: 'p', text: 'JavaScript on a page does one thing at a time, yet it handles clicks, timers and downloads together. The event loop is how. Once you understand it, you can predict the order your code runs in, which interviewers love to ask about.' },
    { t: 'h', text: 'One thing at a time' },
    { t: 'p', text: 'Your code runs on a single thread, called the main thread. The browser also uses it to draw the page and react to clicks. While a function is running, nothing else can happen. A loop that takes three seconds freezes the page for three seconds.' },
    { t: 'p', text: 'Slow work such as waiting for a timer or a server happens outside, in the browser. When it is finished, your callback joins a queue. The event loop takes the next one from the queue only when the current code has completely finished.' },
    { t: 'code', lang: 'js', code: `console.log("A");
setTimeout(() => console.log("B"), 0);
console.log("C");
// A, C, B` },
    { t: 'p', text: 'Even with a delay of 0, B is last. setTimeout does not mean "run in 0 ms". It means "join the queue after at least 0 ms".' },
    { t: 'h', text: 'Two queues' },
    { t: 'p', text: 'Promises have their own queue, called microtasks, and it goes first. After each piece of code finishes, the event loop runs every waiting microtask, and only then takes the next timer or click.' },
    { t: 'code', lang: 'js', code: `console.log("1");
setTimeout(() => console.log("2: timer"), 0);
Promise.resolve().then(() => console.log("3: promise"));
console.log("4");
// 1, 4, 3: promise, 2: timer`, explain: [
      'console.log("1") — normal code runs first, straight through',
      'setTimeout(…, 0) — goes to the timer queue',
      'Promise.resolve().then(…) — goes to the microtask queue, which is emptied first',
      'console.log("4") — still part of the normal code, so it comes before both',
    ]},
    { t: 'p', text: 'To predict any example, make three lists: normal code, promises, timers. Read the code from top to bottom, put each log in a list, then read the lists in that order. Everything after an await counts as a promise callback.' },
    { t: 'h', text: 'Keeping the page responsive' },
    { t: 'code', lang: 'js', code: `async function processAll(items) {
  for (let i = 0; i < items.length; i++) {
    process(items[i]);
    if (i % 100 === 99) await new Promise(r => setTimeout(r));
  }
}`, explain: [
      'i % 100 === 99 — after every 100 items',
      'await new Promise(r => setTimeout(r)) — let the browser draw and handle clicks, then go on',
    ]},
    { t: 'p', text: 'Breaking long work into pieces gives the browser room to breathe. For really heavy work, look up Web Workers, which run code on another thread.' },
    { t: 'tip', text: 'The playground has an Event Loop tab that animates the queues. Predict the order first, then press play.' },
  ],
  exercise: {
    task: 'Without changing the three functions, call them so that the console shows: start, end, promise, timer. Each function may be called once.',
    hint: 'Normal code runs before anything queued, promises come before timers, and the order you call logTimer and logPromise in does not matter.',
    starter: `const logTimer = () => setTimeout(() => console.log("timer"), 0);
const logPromise = () => Promise.resolve().then(() => console.log("promise"));
const logNow = (text) => console.log(text);

// use logNow twice, logTimer once and logPromise once`,
    tests: [
      { id: 'event-loop-1', label: 'the order is start, end, promise, timer', expr: `new Promise(res => setTimeout(() => res(window.__logs.join() === 'start,end,promise,timer'), 50))` },
    ],
    solution: `const logTimer = () => setTimeout(() => console.log("timer"), 0);
const logPromise = () => Promise.resolve().then(() => console.log("promise"));
const logNow = (text) => console.log(text);

logNow("start");
logTimer();
logPromise();
logNow("end");`,
  },
}

export const parallelRequests = {
  id: 'parallel-requests',
  title: 'Running requests together',
  minutes: 16,
  blocks: [
    { t: 'p', text: 'A dashboard needs the user, their orders and the latest news. If each request takes a second and you wait for them one after another, the page takes three seconds. Ask for all three at once and it takes one.' },
    { t: 'h', text: 'One after another, by accident' },
    { t: 'code', lang: 'js', code: `// about 3 seconds: each line waits for the one before
const user = await getUser();
const orders = await getOrders();
const news = await getNews();

// about 1 second: all three start together
const [user2, orders2, news2] = await Promise.all([
  getUser(),
  getOrders(),
  getNews(),
]);`, explain: [
      'getUser() — calling the function starts the request and returns a promise at once',
      'Promise.all([…]) — waits for every promise and gives the results in the same order',
    ]},
    { t: 'p', text: "Waiting in turn is right when one request needs the result of another, such as fetching a user and then the orders for that user's id. If they do not depend on each other, start them together." },
    { t: 'h', text: 'When one fails' },
    { t: 'p', text: 'Promise.all is all or nothing: if any promise fails, the whole thing fails. That suits data you cannot do without. When each part can stand alone, use Promise.allSettled, which waits for everything and reports on each one.' },
    { t: 'code', lang: 'js', code: `const results = await Promise.allSettled([getOrders(), getNews()]);

for (const result of results) {
  if (result.status === "fulfilled") console.log(result.value);
  else console.error(result.reason.message);
}`, explain: [
      'result.status — "fulfilled" for success, "rejected" for failure',
      'result.value — the data, present only on success',
      'result.reason — the error, present only on failure',
    ]},
    { t: 'p', text: 'Now a broken news service no longer takes the orders down with it.' },
    { t: 'h', text: 'Two more helpers' },
    { t: 'list', items: [
      'Promise.race settles as soon as the first promise does, whether it worked or not',
      'Promise.any gives you the first one that succeeds, and fails only if they all fail',
    ]},
    { t: 'h', text: 'Loops and await' },
    { t: 'code', lang: 'js', code: `const ids = [1, 2, 3];

for (const id of ids) {
  await getProduct(id);          // in turn: slow, but gentle on the server
}

const products = await Promise.all(ids.map(id => getProduct(id)));   // together` },
    { t: 'p', text: 'Do not use forEach with await. forEach ignores the promises, so the code after it runs before anything has arrived. And do not send 500 requests at once: ask for one page of 500, or work in groups of about ten.' },
    { t: 'tip', text: 'Open the Network tab and look at the waterfall chart. Bars in a staircase mean the requests wait for each other. Bars starting at the same point run together.' },
  ],
  exercise: {
    task: 'Write loadDashboard(getUser, getNews). Start both requests at the same time and return { user, news }. If the user request fails, let the error through. If only the news fails, return an empty list for news.',
    hint: 'getNews().catch(() => []) gives you a promise that never fails. Pass it to Promise.all together with getUser().',
    starter: `async function loadDashboard(getUser, getNews) {
  const user = await getUser();
  const news = await getNews();
  return { user, news };
}`,
    tests: [
      { id: 'parallel-requests-1', label: 'both requests start at the same time', expr: `(async () => { const log = []; const slow = n => async () => { log.push(n); await new Promise(r => setTimeout(r, 20)); log.push('done'); return n }; await loadDashboard(slow('u'), slow('n')); return log.slice(0, 2).join() === 'u,n' })()` },
      { id: 'parallel-requests-2', label: 'broken news gives an empty list', expr: `(async () => { const r = await loadDashboard(async () => 'Ada', async () => { throw new Error('down') }); return r.user === 'Ada' && r.news.length === 0 })()` },
      { id: 'parallel-requests-3', label: 'a failed user request still fails', expr: `(async () => { try { await loadDashboard(async () => { throw new Error('no user') }, async () => []); return false } catch (e) { return e.message === 'no user' } })()` },
    ],
    solution: `async function loadDashboard(getUser, getNews) {
  const [user, news] = await Promise.all([
    getUser(),
    getNews().catch(() => []),
  ]);
  return { user, news };
}`,
  },
}

export const sendingDataAuth = {
  id: 'sending-data-auth',
  title: 'Sending data & signing in',
  minutes: 20,
  blocks: [
    { t: 'p', text: 'So far you have only read from APIs. Real apps also create, change and delete things, and the server needs to know who is asking.' },
    { t: 'h', text: 'The four methods' },
    { t: 'list', items: [
      'GET reads data and changes nothing',
      'POST creates something new',
      'PATCH changes part of something, and PUT replaces it',
      'DELETE removes it',
    ]},
    { t: 'code', lang: 'js', code: `async function createJob(job) {
  const res = await fetch("/api/jobs", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(job),
  });
  if (!res.ok) throw new Error(\`Could not save (\${res.status})\`);
  return res.json();
}`, explain: [
      'method: "POST" — without it, fetch sends a GET',
      '"Content-Type": "application/json" — tells the server how to read the body',
      'body: JSON.stringify(job) — the body must be text, so convert the object',
      'return res.json() — most APIs send back the saved item, now with its new id',
    ]},
    { t: 'h', text: 'What the status code tells you' },
    { t: 'list', items: [
      '200 and 201 mean it worked, and 204 means it worked and there is no body to read',
      '400 or 422 means the data was wrong, so show the problem next to the form',
      '401 means sign in first, and 403 means you are signed in but not allowed',
      '404 means it does not exist, and 429 means you are asking too often',
      '500 and above mean the server broke, so offer to try again',
    ]},
    { t: 'h', text: 'Signing in' },
    { t: 'p', text: 'HTTP forgets you after every request, so something must prove who you are each time. There are two common ways.' },
    { t: 'p', text: 'With a cookie, the server sets it when you sign in and the browser sends it back by itself. If it is marked HttpOnly, JavaScript cannot read it, so a malicious script cannot steal it. This is the safer choice for a website. When the API is on a different domain, add credentials: "include" to your fetch.' },
    { t: 'p', text: 'With a token, your code receives a string and adds it to each request.' },
    { t: 'code', lang: 'js', code: `const res = await fetch("/api/me", {
  headers: { Authorization: \`Bearer \${token}\` },
});
if (res.status === 401) showSignIn();` },
    { t: 'p', text: 'A token kept in localStorage can be read by any script that gets onto your page, which is why the safe rendering lesson matters so much here.' },
    { t: 'h', text: 'Secret keys do not belong in the browser' },
    { t: 'p', text: 'Everything you send to the browser can be read by the visitor, including code that has been minified. If an API gives you a secret key, call that API from your own server. A key that has been in a public repo must be treated as stolen: cancel it and make a new one, because the old commit still holds it.' },
    { t: 'p', text: 'If the console mentions CORS, the other server has not allowed your site to read its replies. You cannot fix that from the browser. The server has to allow you, or your own server has to make the request.' },
    { t: 'tip', text: 'Disable the save button while a request is running and enable it again in finally. It stops double orders from impatient clicks.' },
  ],
  exercise: {
    task: 'Write createJob(job, send = fetch). Use send instead of fetch, so that the code can be tested without a network. It sends a POST to "/api/jobs" with a JSON body and returns the parsed reply. For status 401 throw an Error with the message "Please sign in", and for any other failure throw "Could not save".',
    hint: 'Call await send("/api/jobs", { method, headers, body }). Check res.status === 401 before you check !res.ok.',
    starter: `async function createJob(job, send = fetch) {
  const res = await send("/api/jobs");
  return res.json();
}`,
    tests: [
      { id: 'sending-data-auth-1', label: 'sends a POST with a JSON body', expr: `(async () => { let sent; await createJob({ role: 'Dev' }, async (url, o) => { sent = { url, ...o }; return { ok: true, status: 201, json: async () => ({}) } }); return sent.url === '/api/jobs' && sent.method === 'POST' && JSON.parse(sent.body).role === 'Dev' })()` },
      { id: 'sending-data-auth-2', label: 'says that the body is JSON', expr: `(async () => { let h; await createJob({}, async (url, o) => { h = new Headers(o.headers); return { ok: true, status: 201, json: async () => ({}) } }); return h.get('content-type').includes('application/json') })()` },
      { id: 'sending-data-auth-3', label: '401 asks the person to sign in', expr: `(async () => { try { await createJob({}, async () => ({ ok: false, status: 401, json: async () => ({}) })); return false } catch (e) { return e.message === 'Please sign in' } })()` },
      { id: 'sending-data-auth-4', label: '500 says that it could not save', expr: `(async () => { try { await createJob({}, async () => ({ ok: false, status: 500, json: async () => ({}) })); return false } catch (e) { return e.message === 'Could not save' } })()` },
    ],
    solution: `async function createJob(job, send = fetch) {
  const res = await send("/api/jobs", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(job),
  });
  if (res.status === 401) throw new Error("Please sign in");
  if (!res.ok) throw new Error("Could not save");
  return res.json();
}`,
  },
}

export const requestStates = {
  id: 'request-states',
  title: 'Loading, empty & error states',
  minutes: 18,
  blocks: [
    { t: 'p', text: 'A list of data is never only a list. It can be loading, it can be empty, and it can fail. Beginners design the happy case and leave a blank screen for the rest. Handling all four is one of the clearest signs of a professional.' },
    { t: 'h', text: 'One variable for the state' },
    { t: 'p', text: 'A common first try is three variables: isLoading, error and data. They can contradict each other, such as loading and failed at once. Use one object that says which state you are in.' },
    { t: 'code', lang: 'js', code: `let state = { kind: "loading" };
// or { kind: "error", message: "…" }
// or { kind: "ready", jobs: [...] }

function messageFor(state) {
  switch (state.kind) {
    case "loading": return "Loading jobs…";
    case "error": return \`\${state.message} Try again.\`;
    case "ready":
      return state.jobs.length === 0
        ? "No jobs yet. Add your first one."
        : \`\${state.jobs.length} jobs\`;
  }
}`, explain: [
      'state.kind — exactly one of the three, so the screen can never contradict itself',
      'state.jobs.length === 0 — empty is not an error; tell people how to begin',
    ]},
    { t: 'h', text: 'Loading it' },
    { t: 'code', lang: 'js', code: `async function load() {
  setState({ kind: "loading" });
  try {
    const res = await fetch("/api/jobs");
    if (!res.ok) throw new Error(\`HTTP \${res.status}\`);
    setState({ kind: "ready", jobs: await res.json() });
  } catch (err) {
    console.error(err);
    setState({ kind: "error", message: "We could not load your jobs." });
  }
}

retryButton.addEventListener("click", load);` },
    { t: 'p', text: 'setState stores the object and redraws the page. Show the visitor a plain sentence and a way to try again, and send the technical details to the console.' },
    { t: 'h', text: 'The race nobody sees' },
    { t: 'p', text: 'Someone types "re" and then "react" in a live search. Two requests go out. If the first reply is slower, it arrives last and replaces the right results with the wrong ones. It works on your fast connection and fails on a train.' },
    { t: 'p', text: 'The fix is to cancel the old request when a new one starts. An AbortController is the off switch.' },
    { t: 'code', lang: 'js', code: `let controller;

async function search(text) {
  controller?.abort();
  controller = new AbortController();
  try {
    const res = await fetch(\`/api/search?q=\${encodeURIComponent(text)}\`, {
      signal: controller.signal,
    });
    if (!res.ok) throw new Error(\`HTTP \${res.status}\`);
    showResults(await res.json());
  } catch (err) {
    if (err.name === "AbortError") return;
    showError("Search is not working right now.");
  }
}`, explain: [
      'controller?.abort() — cancel the previous request, if there is one',
      'signal: controller.signal — connects this request to its off switch',
      'encodeURIComponent(text) — makes any typed text safe inside a URL',
      'err.name === "AbortError" — we cancelled it on purpose, so it is not a failure',
    ]},
    { t: 'p', text: 'To give up on a slow server, pass signal: AbortSignal.timeout(8000). After eight seconds the fetch fails with an error named TimeoutError.' },
    { t: 'tip', text: 'Test the bad days. In the Network tab, set the speed to slow or offline and reload. Every state should make sense to someone who has never seen your code.' },
  ],
  exercise: {
    task: 'Write latestOnly(fetcher). It returns a function that calls fetcher(text) and returns its result, but if a newer call has started in the meantime, the older call returns null. This solves the race for requests that cannot be cancelled.',
    hint: 'Keep a counter in a closure. Raise it on every call and remember your own number. After the await, compare the two.',
    starter: `function latestOnly(fetcher) {
  return async (text) => {
    return await fetcher(text);
  };
}`,
    tests: [
      { id: 'request-states-1', label: 'a single call returns its result', expr: `(async () => (await latestOnly(async t => t.toUpperCase())('a')) === 'A')()` },
      { id: 'request-states-2', label: 'a slow old reply is thrown away', expr: `(async () => { const s = latestOnly((t) => new Promise(r => setTimeout(() => r(t), t === 're' ? 40 : 5))); const a = s('re'), b = s('react'); return (await a) === null && (await b) === 'react' })()` },
      { id: 'request-states-3', label: 'separate searches do not affect each other', expr: `(async () => { const f = async t => t; const x = latestOnly(f), y = latestOnly(f); const a = x('1'), b = y('2'); return (await a) === '1' && (await b) === '2' })()` },
    ],
    solution: `function latestOnly(fetcher) {
  let latest = 0;
  return async (text) => {
    const mine = ++latest;
    const result = await fetcher(text);
    return mine === latest ? result : null;
  };
}`,
  },
}
