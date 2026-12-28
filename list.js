globalThis.browser ??= chrome; // Chrome, Brave and Edge

async function send(action, id) {
  const { value, error } = await browser.runtime.sendMessage({ action, id });
  if (error) throw new Error(error);
  return value;
}

// Fills `root` with the account list. Used by both the toolbar popup and the menu on the site.
async function drawAccounts(root, error = "") {
  function button(text, label, action, id) {
    const b = document.createElement("button");
    b.type = "button";
    b.textContent = text;
    b.title = label;
    b.setAttribute("aria-label", label);
    b.onclick = async () => {
      root.inert = true;
      let failed = "";
      try {
        await send(action, id);
      } catch (e) {
        failed = e.message;
      }
      await drawAccounts(root, failed);
      root.inert = false;
    };
    return b;
  }

  function row(id, name, current) {
    const div = document.createElement("div");
    div.className = "rtas-row";
    if (current) {
      const b = button(`✓ ${name}`, `Signed in as ${name}`);
      b.disabled = true;
      div.append(b);
    } else {
      div.append(button(name, `Switch to ${name}`, "switchTo", id), button("✕", `Forget ${name}`, "forget", id));
    }
    return div;
  }

  let rows = [];
  try {
    const { accounts, currentId } = await send("sync");
    rows = Object.entries(accounts).map(([id, { name }]) => row(id, name, id === currentId));
  } catch (e) {
    error ||= e.message;
  }
  const title = document.createElement("b");
  title.textContent = "Accounts";
  const status = document.createElement("p");
  status.className = "note bad";
  status.setAttribute("role", "alert");
  status.hidden = !error;
  root.replaceChildren(title, ...rows, button("Add an account", "Add an account", "add"), status);
  status.textContent = error;
}
