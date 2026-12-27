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

// Swaps in a saved login, or signs out of this browser only if `id` is null.
async function switchTo(id) {
  const { accounts } = await sync(); // saves the login being left; if it fails, nothing changes
  for (const c of await loginCookies()) await browser.cookies.remove(cookieKey(c));
  if (id) for (const c of accounts[id].cookies) await browser.cookies.set(cookieToSet(c));
  const { currentId } = await sync();
  const tabs = await browser.tabs.query({ url: `${SITE}/*` });
  await Promise.all(tabs.map((t) => browser.tabs.reload(t.id)));
  if (currentId !== id) throw new Error(`${accounts[id].name} was signed out by the site. Sign in there again.`);
}

async function forget(id) {
  const { accounts } = await browser.storage.local.get({ accounts: {} });
  delete accounts[id];
  await browser.storage.local.set({ accounts });
}
