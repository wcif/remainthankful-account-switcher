const SITE = "https://remainthankful.com";

// `gid` is the site's guest id, not a login, so it is never saved or swapped.
// firstPartyDomain: null keeps this working when first-party isolation is on.
async function loginCookies() {
  const cookies = await browser.cookies.getAll({ domain: "remainthankful.com", firstPartyDomain: null });
  return cookies.filter((c) => c.name !== "gid");
}

function cookieKey({ domain, path, name, firstPartyDomain }) {
  return { url: `https://${domain.replace(/^\./, "")}${path}`, name, firstPartyDomain };
}

function cookieToSet(c) {
  const { value, path, secure, httpOnly, sameSite } = c;
  const details = { ...cookieKey(c), value, path, secure, httpOnly, sameSite };
  if (!c.hostOnly) details.domain = c.domain;
  if (!c.session) details.expirationDate = c.expirationDate;
  return details;
}

// Asks the site who is signed in and saves that login. Returns all accounts and the current id.
async function sync() {
  const res = await fetch(`${SITE}/api/me`, { credentials: "include", cache: "no-store" });
  if (!res.ok) throw new Error(`remainthankful.com answered ${res.status}.`);
  const { me } = await res.json();
  const { accounts } = await browser.storage.local.get({ accounts: {} });
  if (!me.loggedIn) return { accounts, currentId: null };
  accounts[me.id] = { name: me.name, cookies: await loginCookies() };
  await browser.storage.local.set({ accounts });
  return { accounts, currentId: me.id };
}

async function setLogin(cookies) {
  for (const c of await loginCookies()) await browser.cookies.remove(cookieKey(c));
  for (const c of cookies) await browser.cookies.set(cookieToSet(c));
}

// Swaps in a saved login, or signs out of this browser only if `id` is null.
async function switchTo(id) {
  const { accounts, currentId: oldId } = await sync(); // saves the login being left; if it fails, nothing changes
  await setLogin(id ? accounts[id].cookies : []);
  if ((await sync()).currentId !== id) {
    await setLogin(oldId ? accounts[oldId].cookies : []);
    throw new Error(`${accounts[id].name} was signed out by the site. Use "Add an account" to sign in again.`);
  }
  const tabs = await browser.tabs.query({ url: `${SITE}/*` });
  await Promise.all(tabs.map((t) => browser.tabs.reload(t.id)));
}

async function add() {
  await switchTo(null);
  const tabs = await browser.tabs.query({ url: `${SITE}/*` });
  if (!tabs.length) await browser.tabs.create({ url: SITE });
  else if (!tabs.some((t) => t.active)) await browser.tabs.update(tabs[0].id, { active: true });
}

async function forget(id) {
  const { accounts } = await browser.storage.local.get({ accounts: {} });
  delete accounts[id];
  await browser.storage.local.set({ accounts });
}

// One at a time: a sync during a switch could save one account's cookies under another.
const actions = { sync, switchTo, add, forget };
let queue = Promise.resolve();
browser.runtime.onMessage.addListener(({ action, id }) => {
  queue = queue.catch(() => {}).then(() => actions[action](id));
  return queue;
});
