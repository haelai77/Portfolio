/* Keeps finished land in the browser, so coming back to a place doesn't mean making it again. If the browser won't store it,
   the land is simply made each time. */

const SHELF = 'land',
  MOST = 6, // places kept
  PATIENCE = 150 // ms to wait for the browser before making the land instead

const done = (request) =>
  new Promise((resolve, reject) => {
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error)
  })

/* Open the store, making it the first time. */
function open() {
  const request = indexedDB.open('land', 1)
  request.onupgradeneeded = () => request.result.createObjectStore(SHELF).createIndex('at', 'at')
  return done(request)
}
let store = null
const shelf = async (mode) => (await (store ??= open())).transaction(SHELF, mode).objectStore(SHELF)

/* The land kept under `name`, if there is any. */
export async function recall(name) {
  try {
    const late = new Promise((resolve) => setTimeout(resolve, PATIENCE))
    return (await Promise.race([shelf('readonly').then((s) => done(s.get(name))), late]))?.lands
  } catch {
    return undefined
  }
}

/* Keep land under `name`, and drop the oldest once there are too many. */
export async function keep(name, lands) {
  try {
    const s = await shelf('readwrite')
    s.put({ lands, at: Date.now() }, name)
    const names = await done(s.index('at').getAllKeys()) // oldest first
    for (const old of names.slice(0, -MOST)) s.delete(old)
  } catch {
    // no room, or not allowed
  }
}
