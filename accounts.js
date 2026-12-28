globalThis.browser ??= chrome; // Chrome, Brave and Edge

const SITE = "https://remainthankful.com";
const FIREFOX = browser.runtime.getURL("").startsWith("moz-");

// `gid` is the site's guest id, not a login, so it is never saved or swapped.
// firstPartyDomain is Firefox-only: null keeps this working when first-party isolation is on.
async function loginCookies() {
  const cookies = await browser.cookies.getAll({ domain: "remainthankful.com", ...(FIREFOX && { firstPartyDomain: null }) });
  return cookies.filter((c) => c.name !== "gid");
}

function cookieKey({ domain, path, name, firstPartyDomain }) {
  return { url: `https://${domain.replace(/^\./, "")}${path}`, name, ...(FIREFOX && { firstPartyDomain }) };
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

let signupTab = null; // the tab that should open the site's "Create account" form once it has loaded

async function add(_, sender) {
  await switchTo(null);
  const tabs = await browser.tabs.query({ url: `${SITE}/*` });
  const tab = tabs.find((t) => t.id === sender.tab?.id) || tabs.find((t) => t.active) || tabs[0]
    || await browser.tabs.create({ url: SITE });
  signupTab = tab.id;
  await browser.tabs.update(tab.id, { active: true });
}

function takeSignup(_, sender) {
  const mine = sender.tab?.id === signupTab;
  if (mine) signupTab = null;
  return mine;
}

async function forget(id) {
  const { accounts } = await browser.storage.local.get({ accounts: {} });
  delete accounts[id];
  await browser.storage.local.set({ accounts });
}

// One at a time: a sync during a switch could save one account's cookies under another.
const actions = { sync, switchTo, add, takeSignup, forget };
let queue = Promise.resolve();
browser.runtime.onMessage.addListener(({ action, id }, sender, reply) => {
  queue = queue.then(() => actions[action](id, sender))
    .then((value) => reply({ value }), (e) => reply({ error: e.message }));
  return true; // keeps the channel open until reply is called
});
