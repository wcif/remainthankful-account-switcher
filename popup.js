const $ = (id) => document.getElementById(id);

// Runs one action at a time, redraws the list, and shows any failure in the popup.
async function run(action) {
  document.body.inert = true;
  $("status").textContent = "";
  for (const step of [action, render]) {
    try {
      await step();
    } catch (e) {
      $("status").textContent = e.message;
    }
  }
  document.body.inert = false;
}

function button(text, label, onclick) {
  const b = document.createElement("button");
  b.textContent = text;
  b.title = label;
  b.setAttribute("aria-label", label);
  b.onclick = () => run(onclick);
  return b;
}

async function render() {
  const { accounts, currentId } = await sync();
  $("list").replaceChildren(...Object.entries(accounts).map(([id, { name }]) => {
    const li = document.createElement("li");
    if (id === currentId) {
      const b = button(`✓ ${name}`, `Signed in as ${name}`);
      b.disabled = true;
      b.setAttribute("aria-current", "true");
      li.append(b);
    } else {
      li.append(
        button(name, `Switch to ${name}`, () => switchTo(id)),
        button("✕", `Forget ${name}`, () => forget(id)),
      );
    }
    return li;
  }));
}

$("add").onclick = () => run(async () => {
  await switchTo(null);
  const [tab] = await browser.tabs.query({ url: `${SITE}/*` });
  if (tab) await browser.tabs.update(tab.id, { active: true });
  else await browser.tabs.create({ url: SITE });
});
run(() => {});
