# remainthankful account switcher

A Firefox extension that switches between your [remainthankful.com](https://remainthankful.com) accounts. Inspired by [SCAM](https://github.com/sad/scam) for SoundCloud.

## Use

1. Sign in on remainthankful.com and click **rtas ▾** in the site's top bar. The account is saved automatically.
2. Click **Add an account**. The site's "Create an account" form opens; if you already have the account, use its **Sign in** link. Then click **rtas ▾** again to save it.
3. Click a name to switch. Open remainthankful.com tabs reload.

The extension's toolbar icon shows the same list.

Don't use the site's **Sign out** button to change accounts. It ends that login, so you would have to sign in again.

## Install

**To try it:** open `about:debugging#/runtime/this-firefox`, click **Load Temporary Add-on**, and pick `manifest.json`. Firefox removes it, and its saved accounts, when it closes.

**To keep it:** Firefox only installs signed extensions permanently. Signing is free:

1. Zip the extension:

   ```bash
   zip remainthankful-account-switcher.zip manifest.json icon.svg accounts.js list.js page.js page.css popup.html popup.js
   ```

2. Upload the zip at [addons.mozilla.org/developers](https://addons.mozilla.org/developers/) and choose **On your own**.
3. Download the signed `.xpi` and open it in Firefox.

## Privacy

Saved logins stay in your Firefox profile, unencrypted, and are only ever sent to remainthankful.com. Anyone who can use your Firefox profile can use them.

## Test

```bash
node --test
```
