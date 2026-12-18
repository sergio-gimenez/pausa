"""End-to-end test of the extension in a throwaway Chromium profile. Usage: python3 e2e.py [screenshots dir]"""
import asyncio, pathlib, subprocess, sys, tempfile, time
from playwright.async_api import async_playwright

HERE = pathlib.Path(__file__).resolve().parent
EXT = HERE.parent / 'extension'
TMP = pathlib.Path(tempfile.mkdtemp(prefix='pausa-'))
SHOTS = pathlib.Path(sys.argv[1]) if len(sys.argv) > 1 else None
failures = 0

def check(name, ok, extra=''):
    global failures
    failures += not ok
    print('ok  ' if ok else 'FAIL', name, extra, flush=True)

async def main():
    async with async_playwright() as pw:
        ctx = await pw.chromium.launch_persistent_context(
            str(TMP / 'profile'), executable_path='/usr/bin/chromium', headless=False, viewport={'width': 1280, 'height': 760},
            args=['--headless=new', f'--disable-extensions-except={EXT}', f'--load-extension={EXT}',
                  '--host-resolver-rules=MAP * 127.0.0.1:8443', '--ignore-certificate-errors'],
            ignore_default_args=['--disable-extensions'])
        sw = ctx.service_workers[0] if ctx.service_workers else await ctx.wait_for_event('serviceworker')
        base = sw.url.rsplit('/', 1)[0]
        await asyncio.sleep(1)

        async def settle(p, ms=900): await p.wait_for_timeout(ms)
        async def open_(url, p=None):
            p = p or await ctx.new_page()
            try: await p.goto(url)
            except Exception: pass
            await settle(p)
            return p
        paused = lambda p: p.url.startswith(base + '/gate.html')
        covered = lambda p: p.locator('pausa-gate').count()
        button = lambda p, name: p.get_by_role('button', name=name)
        async def shot(p, name):
            if SHOTS: await p.screenshot(path=str(SHOTS / f'{name}.png'))
        async def popup():
            p = await ctx.new_page(); await p.set_viewport_size({'width': 300, 'height': 380})
            await p.goto(base + '/popup.html'); await settle(p, 400); return p
        state = lambda: sw.evaluate('Pausa.load()')

        # Language: follows the browser (en-US here) unless one is chosen; the rest of the test runs in Spanish
        check('both languages have the same texts', await sw.evaluate("JSON.stringify(Object.entries(PausaText.TEXT.es).map(([k, v]) => k + typeof v)) === JSON.stringify(Object.entries(PausaText.TEXT.en).map(([k, v]) => k + typeof v))"))
        p = await popup(); check('follows the browser language', await p.locator('h1:visible').inner_text() == 'Focus is off'); await shot(p, 'popup-off-en'); await p.close()
        o = await open_(base + '/options.html'); await shot(o, 'options-en')
        await o.select_option('#lang', 'es'); await button(o, 'Save').click(); await settle(o, 300)
        check('switches to Spanish', await button(o, 'Guardar').is_visible() and 'apagado' in await o.inner_text('#result')); await o.close()

        # Focus off
        draft = await open_('https://x.com/home'); check('focus off: x.com opens', not paused(draft))
        await draft.fill('#d', 'borrador')
        await draft.evaluate('''() => { const c = document.createElement('canvas'); c.getContext('2d').fillRect(0, 0, 9, 9);
            const v = document.createElement('video'); v.muted = true; v.srcObject = c.captureStream(30); document.body.append(v); return v.play(); }''')
        video_paused = lambda: draft.evaluate("document.querySelector('video').paused")
        check('a video is playing', not await video_paused())

        # Start from the popup
        p = await popup(); await shot(p, 'popup-off'); check('first time: explains what it reads', await p.locator('#notice').is_visible())
        await button(p, '50 min').click(); await asyncio.sleep(1)
        check('badge shows the minutes', await sw.evaluate('chrome.action.getBadgeText({})') == '50')
        check('open x.com is covered, not reloaded', await covered(draft) == 1 and not paused(draft))
        check('covering stops the video', await video_paused())
        await draft.evaluate("document.querySelector('video').play().catch(() => {})"); await settle(draft, 300)
        check('the page cannot start it again', await video_paused())
        await draft.bring_to_front(); await settle(draft, 1500); await shot(draft, 'overlay')
        await draft.keyboard.press('Escape'); await draft.keyboard.press('Escape'); await draft.keyboard.press('Escape'); await settle(draft, 300)
        check('Esc does not remove the cover', await draft.evaluate("document.activeElement.tagName") == 'PAUSA-GATE')

        for url, want in [('https://x.com/', 1), ('https://twitter.com/', 1), ('https://t.co/q', 1), ('https://www.youtube.com/', 1), ('https://m.youtube.com/', 1),
                          ('https://youtu.be/1', 1), ('https://web.whatsapp.com/', 1), ('https://old.reddit.com/r/a', 1),
                          ('https://music.youtube.com/', 0), ('https://accounts.youtube.com/', 0), ('https://netflix.com/', 0), ('https://example.com/?u=https://x.com', 0)]:
            q = await open_(url); check(f'{url} {"pauses" if want else "opens"}', paused(q) == bool(want)); await q.close()

        # Wait, then enter
        q = await open_('https://www.reddit.com/r/a?x=1&y=2#z'); await q.bring_to_front(); await settle(q, 1200)
        check('cannot enter before the wait ends', await button(q, 'Entrar').is_disabled()); await shot(q, 'gate')
        hid = await open_('https://example.com/h'); await hid.close()
        await settle(q, 5300); check('can enter after 5 s', await button(q, 'Entrar').is_enabled()); await shot(q, 'gate-ready')
        await button(q, 'Entrar').click(); await settle(q)
        check('enters the exact URL', q.url == 'https://www.reddit.com/r/a?x=1&y=2#z', q.url)
        await open_('https://www.reddit.com/r/b', q); check('rest of the site is open too', not paused(q))
        r = await open_('https://x.com/z'); check('other sites still pause', paused(r)); await r.close()

        # The wait only counts while the tab is in view (headless never hides tabs, so fake it)
        w = await open_('https://x.com/w'); await settle(w, 2500)
        see = lambda s: w.evaluate("s => { Object.defineProperty(document, 'visibilityState', { value: s, configurable: true }); document.dispatchEvent(new Event('visibilitychange')); }", s)
        await see('hidden'); await settle(w, 5500); check('no countdown in a hidden tab', await button(w, 'Entrar').is_disabled())
        await see('visible'); await settle(w, 3500); check('the wait starts over', await button(w, 'Entrar').is_disabled())
        await settle(w, 2000); check('and then lets you in', await button(w, 'Entrar').is_enabled()); await w.close()

        # Access runs out while the page is open
        await q.fill('#d', 'a medias')
        await sw.evaluate("Pausa.load().then(s => Pausa.save({grants: {...s.grants, 'reddit.com': Date.now() + 1500}}))"); await settle(q, 3000)
        check('asks again when access runs out', await covered(q) == 1)
        check('draft survives', await q.input_value('#d') == 'a medias')

        # Volver
        hop = await open_('https://example.com/hop')
        s = await open_('https://example.com/start'); await s.click('#l'); await settle(s); check('link to x.com pauses', paused(s))
        await button(s, 'Volver').click(); await settle(s); check('Volver goes back', s.url == 'https://example.com/start', s.url)
        await sw.evaluate("Pausa.grant('x.com')"); await s.click('#l'); await settle(s); check('granted from elsewhere: enters', s.url == 'https://x.com/l', s.url)
        await sw.evaluate("Pausa.save({grants: {}})"); await settle(s)
        await open_('https://x.com/next', s); check('next page of a paused site pauses', paused(s))
        await button(s, 'Volver').click(); await settle(s, 1500)
        check('Volver skips the paused page under it', s.url == 'https://example.com/start', s.url)
        u = await open_('https://youtu.be/1'); await button(u, 'Volver').click(); await asyncio.sleep(1.5)
        check('Volver from a redirect never loops', u.is_closed() or not paused(u), 'closed' if u.is_closed() else u.url)

        await open_('https://x.com/fast', s); check('a new visit right after Volver pauses, tab stays', not s.is_closed() and paused(s))
        async with ctx.expect_page() as popped: await hop.evaluate("window.open('https://x.com/new')")
        t = await popped.value; await settle(t); check('link in a new tab pauses', paused(t))
        async with t.expect_event('close', timeout=4000): await button(t, 'Volver').click()
        check('Volver closes a tab with nothing to go back to', t.is_closed())

        # Switch off for a while
        before = await state(); p = await popup(); await shot(p, 'popup-on'); await button(p, '30 min').click(); await settle(p, 900); await shot(p, 'popup-break')
        after = await state()
        check('break uncovers open pages', await covered(draft) == 0 and await draft.input_value('#d') == 'borrador')
        v = await open_('https://x.com/v'); check('break: x.com opens', not paused(v))
        check('break does not use up focus time', after['focusUntil'] - before['focusUntil'] == 30 * 60_000)
        await button(p, 'Reactivar ya').click(); await settle(p); now = await state()
        check('reactivating early gives the time back', abs(now['focusUntil'] - before['focusUntil'] - (time.time() * 1000 - after['breakUntil'] + 30 * 60_000)) < 3000)
        check('reactivating covers pages again', await covered(v) == 1)
        await sw.evaluate("Pausa.takeBreak(0.03)"); await settle(v, 500); check('second break uncovers', await covered(v) == 0)
        await settle(v, 2600); check('focus comes back by itself', await covered(v) == 1)

        # End
        await sw.evaluate('Pausa.stop()'); await settle(p, 500); check('the notice is shown only once', await p.locator('#off').is_visible() and not await p.locator('#notice').is_visible())
        await sw.evaluate('Pausa.start(50)'); await settle(p, 500)
        await button(p, 'Apagar focus').click(); await settle(p); check('turning off uncovers everything', await covered(v) == 0 and await covered(draft) == 0)
        check('badge is gone', await sw.evaluate('chrome.action.getBadgeText({})') == '')
        await sw.evaluate("Pausa.start(0.04)"); await settle(v, 600); check('timed focus starts', await covered(v) == 1)
        await settle(v, 3000); check('timed focus ends by itself', await covered(v) == 0 and (await state())['focusUntil'] == 0)

        # Options
        o = await open_(base + '/options.html'); await shot(o, 'options')
        await o.fill('#sites', 'https://www.Marca.com/\nyoutube.com/shorts\nno vale'); await button(o, 'Guardar').click(); await settle(o, 300)
        check('rejects something that is not a site', 'no vale' in await o.inner_text('#result') and len((await state())['sites']) == 4)
        await o.fill('#sites', 'https://www.Marca.com/\nyoutube.com/shorts'); await o.fill('#waitSecs', '2'); await button(o, 'Guardar').click(); await settle(o, 300)
        check('saves clean sites', (await state())['sites'] == ['marca.com', 'youtube.com/shorts'])
        await sw.evaluate('Pausa.start(0)'); await settle(o, 500); check('no limit badge', await sw.evaluate('chrome.action.getBadgeText({})') == '∞')
        y = await open_('https://www.youtube.com/watch'); check('path entry: rest of the site opens', not paused(y))
        await y.evaluate("history.pushState({}, '', '/shorts/abc')"); await settle(y); check('path entry: in-page navigation is covered', await covered(y) == 1)
        await ctx.close()

subprocess.run(['openssl', 'req', '-x509', '-newkey', 'rsa:2048', '-nodes', '-days', '2', '-subj', '/CN=test',
                '-keyout', TMP / 'key.pem', '-out', TMP / 'cert.pem'], check=True, capture_output=True)
server = subprocess.Popen(['/usr/bin/python3', '-I', HERE / 'server.py', TMP])
try:
    time.sleep(1); asyncio.run(main())
finally:
    server.kill()
print('\nAll good' if not failures else f'\n{failures} failed'); sys.exit(bool(failures))
