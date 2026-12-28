# remainthankful account switcher

A Firefox extension that switches between your [remainthankful.com](https://remainthankful.com) accounts.

## Use

1. Sign in on remainthankful.com and click **rtas ▾** in the site's top bar. The account is saved automatically.
2. Click **Add an account**. The site's "Create an account" form opens; if you already have the account, use its **Sign in** link. Then click **rtas ▾** again to save it.
3. Click a name to switch. Open remainthankful.com tabs reload.

The extension's toolbar icon shows the same list.

Don't use the site's **Sign out** button to change accounts. It ends that login, so you would have to sign in again.

## Install

[![Install for Firefox](https://img.shields.io/badge/Install_for-Firefox-FF7139?style=for-the-badge&logo=firefoxbrowser&logoColor=white)](https://github.com/wcif/remainthankful-account-switcher/releases/latest)

Open that page in Firefox 142 or newer on a computer, click the `.xpi` file under **Assets**, then click **Add**. If the file downloads instead, drag it into a Firefox window.

### Try it without installing

1. Download this repository with **Code → Download ZIP** and unzip it.
2. In Firefox, open `about:debugging#/runtime/this-firefox`.
3. Click **Load Temporary Add-on** and pick `manifest.json`.

Firefox removes it, and its saved accounts, when it closes.

## Privacy

Saved logins stay in your Firefox profile, unencrypted, and are only ever sent to remainthankful.com. Anyone who can use your Firefox profile can use them.

## Test

```bash
node --test
```

## License

[MIT](LICENSE)
