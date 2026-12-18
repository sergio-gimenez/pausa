# Chrome Web Store listing

Upload `dist/pausa-<version>.zip` (run `./package.sh`). Copy each field from here.

## Store listing

- **Default language:** English. Add **Spanish** as a second language with its own description and screenshots.
- **Category:** Productivity / Workflow & planning (or the closest one)
- **Store icon:** `extension/icons/128.png`
- **Screenshots:** the four numbered images in `en/` and, for Spanish, in `es/`
- **Small promo tile:** `en/promo-440x280.png` (the store takes only one, for every language)
- **Homepage URL:** https://github.com/sergio-gimenez/pausa
- **Support URL:** https://github.com/sergio-gimenez/pausa/issues

**Description (English)**

> Pausa gives you five seconds to think twice before opening a site that distracts you.
>
> Turn focus on and, when you open a site on your list, you get a waiting screen. When the countdown ends, you decide: go back, or enter for 5 minutes. It does not block anything, it just keeps you from going in without noticing.
>
> • Focus for 25, 50 or 90 minutes, or until you turn it off. Alt+Shift+F does it too.
> • Pages you already had open are covered, not reloaded: you do not lose what you were writing, and videos pause.
> • Switch it off for 30 minutes or 1 hour. Focus comes back by itself, and the break does not use up your focus time.
> • Choose your sites, the seconds to wait and the minutes inside. You can list just a part of a site, such as youtube.com/shorts.
> • Light and dark mode. English and Spanish.
>
> Privacy: while focus is on, Pausa checks the address of the pages you open to see if they are on your list. It does not keep it, and it never leaves your browser. No accounts, no analytics, no ads.
>
> Open source: https://github.com/sergio-gimenez/pausa

**Description (Spanish)**

> Pausa te da cinco segundos para pensártelo antes de entrar en una web que te distrae.
>
> Enciende el focus y, al abrir una web de tu lista, verás una pantalla de espera. Cuando acaba la cuenta, decides: volver o entrar 5 minutos. No bloquea nada, solo evita que entres sin darte cuenta.
>
> • Focus de 25, 50 o 90 minutos, o hasta que lo apagues. También con Alt+Shift+F.
> • Las páginas que ya tenías abiertas se tapan sin recargarse: no pierdes lo que estabas escribiendo, y los vídeos se paran.
> • Desactívalo 30 minutos o 1 hora. El focus vuelve solo y ese rato no te descuenta tiempo.
> • Elige tus webs, los segundos de espera y los minutos de acceso. Puedes poner solo una parte de una web, como youtube.com/shorts.
> • Modo claro y oscuro. En español e inglés.
>
> Privacidad: con el focus encendido, Pausa mira la dirección de las páginas que abres para saber si están en tu lista. No la guarda y no sale de tu navegador. Sin cuentas, sin analítica y sin publicidad.
>
> Código abierto: https://github.com/sergio-gimenez/pausa

## Privacy practices

**Single purpose**

> Show a short waiting screen before the user opens a site from their own list, while the user has focus mode turned on.

**Permission justifications**

- `storage`: Keeps the user's site list, waiting times and focus end time in the browser.
- `alarms`: Ends the focus session, breaks and temporary site access on time, and updates the minutes shown on the icon.
- `scripting`: Places the waiting screen over a listed page that was already open, so that the page is not reloaded and the user's drafts are kept.
- `webNavigation`: Detects that a listed site is about to open, including through redirects and in-page navigation, to show the waiting screen before it loads.
- Host permissions (`http://*/*`, `https://*/*`): The user can add any site to the list, so the sites are not known in advance. Access is used only to compare the page address with the list and to cover listed pages. Page content is not read, and nothing is sent: the extension makes no network requests.

**Remote code:** No, I am not using remote code.

**Data usage:** tick **Web history** (page addresses are compared with the list on the device; Google asks to disclose local-only use too). Nothing else. Then tick the three certifications: not sold, not used for unrelated purposes, not used for creditworthiness.

**Privacy policy URL:** https://github.com/sergio-gimenez/pausa/blob/main/PRIVACY.md
