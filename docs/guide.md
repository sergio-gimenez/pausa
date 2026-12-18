---
title: Guide
description: How the pause, breaks, the site list and the shortcut work in Pausa.
---

# Guide

## The pause

When focus is on and you open a site on your list, you get the pause screen instead. After 5 seconds you choose:

- **Go back** takes you to the last page that is not on your list. If there is none, it closes the tab.
- **Enter for 5 min** opens the site. When the 5 minutes are over, Pausa asks again.

The countdown only runs while you are looking at it. If you change tabs, it starts over when you return.

## Pages that were already open

Turning focus on also pauses the tabs you have open. Pausa covers them without reloading, so what you were writing stays there, and it pauses any video or audio.

On a covered page, **Go back** takes you to another tab and leaves that one as it was.

## Breaks

While focus is on, the menu can switch it off for **30 min** or **1 h**. Focus comes back by itself, or when you press **Turn back on now**.

A break stops the clock: if you had 33 minutes of focus left, you still have 33 when it ends.

## Your list

| You write | What gets the pause |
|---|---|
| `reddit.com` | All of Reddit, including `www`, `m`, `mobile`, `old` and `new` |
| `youtube.com/shorts` | Only Shorts. The rest of YouTube opens as usual |
| `web.whatsapp.com` | WhatsApp Web, but not `whatsapp.com` |

Any other subdomain is a separate site. With `youtube.com` on your list, `music.youtube.com` still opens.

In the same page you can change the seconds to wait, the minutes inside before it asks again, and the language.

## Keyboard shortcut

++alt+shift+f++ turns focus on and off, with the last length you used. The menu opens for a moment to show the result.

To change it, open `chrome://extensions/shortcuts`, or `brave://extensions/shortcuts` in Brave.

## It let me in

Check these, in this order:

1. **Focus is off.** The icon shows no minutes. Saving your list does not turn focus on.
2. **You entered less than 5 minutes ago.** The site stays open until that time is over.
3. **You are in another profile or a private window.** Each browser profile has its own Pausa, and private windows have none.
4. **The address is not the one on your list.** Compare them: `whatsapp.com` and `web.whatsapp.com` are different sites.

If it still lets you in, [open an issue](https://github.com/sergio-gimenez/pausa/issues).
