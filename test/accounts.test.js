// Run with: node --test
const test = require("node:test");
const assert = require("node:assert");
const fs = require("node:fs");
const vm = require("node:vm");

test("switching swaps the login, keeps the guest id, and reports dead logins", async () => {
  const base = { domain: "remainthankful.com", path: "/", hostOnly: true, session: false, expirationDate: 9e9, secure: true, httpOnly: true, sameSite: "strict", firstPartyDomain: "" };
  let jar = [{ ...base, name: "gid", value: "guest" }, { ...base, name: "sid", value: "alice" }];
  let stored = {};
  let reloads = 0;
  const live = new Set(["alice", "bob"]);
  const browser = {
    runtime: { getURL: () => "moz-extension://x/", onMessage: { addListener() {} } },
    cookies: {
      getAll: async () => [...jar],
      remove: async ({ name }) => { jar = jar.filter((c) => c.name !== name); },
      set: async ({ url, ...c }) => {
        assert.equal(url, "https://remainthankful.com/");
        assert.ok(!("domain" in c), "host-only cookies must stay host-only");
        jar.push({ ...base, ...c });
      },
    },
    storage: { local: { get: async (d) => structuredClone({ ...d, ...stored }), set: async (v) => { stored = structuredClone({ ...stored, ...v }); } } },
    tabs: { query: async () => [{ id: 1 }], reload: async () => { reloads++; } },
  };
  const value = (name) => jar.find((c) => c.name === name)?.value;
  const fetch = async () => {
    const name = value("sid");
    return { ok: true, json: async () => ({ me: live.has(name) ? { id: `u-${name}`, name, loggedIn: true } : { id: "g1", name: "", loggedIn: false } }) };
  };
  const ctx = vm.createContext({ browser, fetch });
  vm.runInContext(fs.readFileSync(`${__dirname}/../accounts.js`, "utf8"), ctx);

  await ctx.switchTo(null);
  assert.equal(value("sid"), undefined);
  assert.equal(value("gid"), "guest");

  jar.push({ ...base, name: "sid", value: "bob" });
  await ctx.switchTo("u-alice");
  assert.equal(value("sid"), "alice");
  assert.deepEqual(Object.keys(stored.accounts), ["u-alice", "u-bob"]);
  assert.equal(reloads, 2);

  live.delete("bob");
  await assert.rejects(ctx.switchTo("u-bob"), /bob was signed out/);
  assert.equal(value("sid"), "alice", "a dead login must leave you on the account you had");
  assert.equal(reloads, 2);

  await ctx.forget("u-bob");
  assert.deepEqual(Object.keys(stored.accounts), ["u-alice"]);
});
