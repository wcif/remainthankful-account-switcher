# remainthankful account switcher

A browser extension that switches between your [remainthankful.com](https://remainthankful.com) accounts. Works in Firefox, Chrome, Brave, Edge and other Chromium browsers.

## Use

1. Sign in on remainthankful.com and click **rtas ▾** in the site's top bar. The account is saved automatically.
2. Click **Add an account**. The site's "Create an account" form opens; if you already have the account, use its **Sign in** link. Then click **rtas ▾** again to save it.
3. Click a name to switch. Open remainthankful.com tabs reload.

The extension's toolbar icon shows the same list.

Don't use the site's **Sign out** button to change accounts. It ends that login, so you would have to sign in again.

## Install

### Firefox

[![Install for Firefox](https://img.shields.io/badge/Install_for-Firefox-FF7139?style=for-the-badge&logo=firefoxbrowser&logoColor=white)](https://github.com/wcif/remainthankful-account-switcher/releases/latest)

Open that page in Firefox 142 or newer on a computer, click the `.xpi` file under **Assets**, then click **Add**. If the file downloads instead, drag it into a Firefox window.

### Chrome, Brave, Edge and other Chromium browsers

1. [Download the extension](https://github.com/wcif/remainthankful-account-switcher/archive/refs/heads/main.zip) and unzip it into a folder you'll keep. The browser runs it from there, so deleting or moving the folder removes it.
2. Open `chrome://extensions` (`brave://extensions` in Brave, `edge://extensions` in Edge).
3. Turn on **Developer mode**.
4. Click **Load unpacked** and pick the unzipped folder, the one with `manifest.json` in it.
5. Reload remainthankful.com. The **rtas ▾** button is in the top bar.

It stays installed after a restart. To update, replace the files in that folder with a new download, then click the reload arrow on the extension's card.

### Try it in Firefox without installing

1. Download this repository with **Code → Download ZIP** and unzip it.
2. In Firefox, open `about:debugging#/runtime/this-firefox`.
3. Click **Load Temporary Add-on** and pick `manifest.json`.

Firefox removes it, and its saved accounts, when it closes.

## Privacy

Saved logins stay in your browser profile, unencrypted, and are only ever sent to remainthankful.com. Anyone who can use your browser profile can use them.

## Test

```bash
node --test
```

## License

[MIT](LICENSE)
