<div align="center">

<img src="store/icon.svg" width="72" alt="">

# Pausa

**Five seconds to think twice before opening a distracting site.**

A small extension for Brave, Chrome and other Chromium browsers. While your focus
is on, the sites on your list ask whether you really want to go in. It adds friction;
it does not block.

**[Try it on the website](https://pausa.sergiogimenez.com/)**

[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
![Manifest V3](https://img.shields.io/badge/manifest-V3-1B2440)
![No network requests](https://img.shields.io/badge/network-none-F5B82E)
[![Buy me a coffee on Ko-fi](https://img.shields.io/badge/Ko--fi-buy%20me%20a%20coffee-FF6433?logo=kofi&logoColor=white)](https://ko-fi.com/sergiogimenez)

</div>

<p align="center">
  <img src="store/en/1-pause.png" alt="Pause screen asking whether you are sure you want to open reddit.com, with a Go back button and an Enter button that is still disabled" width="80%">
</p>

Available in English and Spanish. It follows your browser's language, and you can choose another in the options.

## What it does

- **Turn focus on** for 25, 50 or 90 minutes, or until you turn it off. `Alt+Shift+F` does it too.
- **Wait 5 seconds** to open a site on your list, then choose to go back or enter for 5 minutes. After that it asks again.
- **Nothing is lost.** Pages that were already open are covered, not reloaded: drafts stay, videos pause.
- **Switch it off for 30 minutes or 1 hour.** Focus comes back by itself, and the break does not use up your focus time.
- **Your list, your times.** Whole sites (`reddit.com`) or only a part (`youtube.com/shorts`).

<p align="center">
  <img src="store/en/2-menu.png" alt="The extension's menu: start a focus, see the time left, switch it off for a while" width="80%">
</p>

## Install

1. Download this repository.
2. Open `chrome://extensions` or `brave://extensions` and turn on **Developer mode**.
3. Press **Load unpacked** and choose the `extension` folder.

**Brave from Flatpak** cannot read your home folder. Run `./install-flatpak-brave.sh` and load the folder it prints.

## Good to know

- It does not run in private windows.
- A site includes its `www`, `m`, `mobile`, `old` and `new` versions. Any other subdomain is a separate site, so `music.youtube.com` stays open if you only list `youtube.com`.
- Each browser profile has its own focus.

## Privacy

Pausa makes no network requests, and its content security policy does not let its pages make any. Your list and settings stay in your browser. See [PRIVACY.md](PRIVACY.md) for what each permission is for.

## Development

There is no build step. `python3 test/e2e.py` runs everything in a throwaway Chromium; it needs Playwright for Python, OpenSSL and `/usr/bin/chromium`. `./package.sh` builds the zip for the Chrome Web Store, and `store/screenshots.py` redoes its images.

The website is made with [Zensical](https://zensical.org), in English (`docs/`) and Spanish (`i18n/es/`). `zensical serve` shows the first, and `zensical serve -f zensical.es.toml` the second. Its demo runs the extension's own pause screen.

| File | What it does |
|---|---|
| `extension/rules.js` | Settings, and which pages need a pause |
| `extension/background.js` | Watches navigation, covers open tabs, handles "Go back" |
| `extension/strings.js` | Interface texts, in both languages |
| `extension/gate-ui.js` | The pause screen, used by `gate.*` and `overlay.js` |

## License

[MIT](LICENSE)
