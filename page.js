// Puts an "rtas" dropdown in the site's top bar, using the site's own button and menu styles.
const bar = document.getElementById("bar");

const toggle = document.createElement("button");
toggle.type = "button";
toggle.id = "rtas";
toggle.className = "btn";
toggle.textContent = "rtas ▾";
toggle.title = "Switch account";
toggle.setAttribute("aria-expanded", "false");

const menu = document.createElement("div");
menu.id = "rtas-menu";
menu.className = "menu";

function close() {
  menu.remove();
  toggle.setAttribute("aria-expanded", "false");
}

toggle.onclick = async (e) => {
  e.stopPropagation(); // any click that reaches the window folds up the site's phone menu
  if (menu.isConnected) return close();
  const { bottom, right } = toggle.getBoundingClientRect();
  menu.style.top = `${bottom + scrollY + 4}px`;
  menu.style.right = `${document.documentElement.clientWidth - right}px`;
  await drawAccounts(menu);
  document.body.append(menu);
  toggle.setAttribute("aria-expanded", "true");
  menu.querySelector("button:enabled").focus();
};

document.addEventListener("pointerdown", (e) => {
  if (!menu.contains(e.target) && e.target !== toggle) close();
});
document.addEventListener("keydown", (e) => {
  if (e.key !== "Escape" || !menu.isConnected) return;
  close();
  toggle.focus();
});

// The site redraws its whole bar on every update, so put the button back each time.
let signup = false; // true after "Add an account", until the site's own form has been opened
function place() {
  if (bar.children.length && toggle.parentNode !== bar) bar.insertBefore(toggle, bar.querySelector(".menubtn"));
  const create = signup && [...bar.children].find((b) => b.textContent === "Create account");
  if (create) {
    signup = false;
    create.click();
  }
}
if (bar) {
  new MutationObserver(place).observe(bar, { childList: true });
  place();
  browser.runtime.sendMessage({ action: "takeSignup" }).then((mine) => {
    signup = mine;
    place();
  });
}
