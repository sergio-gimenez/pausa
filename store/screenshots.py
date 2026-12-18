"""Regenerates the store images in store/es and store/en, and the menus on the website. Real screens; only the frame around the menus is added."""
import asyncio, base64, pathlib, subprocess, tempfile, time
from playwright.async_api import async_playwright
R=pathlib.Path(__file__).resolve().parent.parent; T=pathlib.Path(tempfile.mkdtemp(prefix='pausa-'))
subprocess.run(['openssl','req','-x509','-newkey','rsa:2048','-nodes','-days','2','-subj','/CN=t','-keyout',T/'key.pem','-out',T/'cert.pem'],check=True,capture_output=True)
srv=subprocess.Popen(['/usr/bin/python3','-I',R/'test/server.py',T]); time.sleep(1)
FRAME = {
    'es': ['Enciende el focus', 'Mira cuánto queda', 'Desactívalo un rato', 'Cinco segundos para pensártelo'],
    'en': ['Turn focus on', 'See the time left', 'Switch it off for a while', 'Five seconds to think twice'],
}
uri=lambda b:'data:image/png;base64,'+base64.b64encode(b).decode()
async def main():
  async with async_playwright() as pw:
    ctx=await pw.chromium.launch_persistent_context(str(T/'p'),executable_path='/usr/bin/chromium',headless=False,viewport={'width':1280,'height':800},
      args=['--headless=new',f'--disable-extensions-except={R}/extension',f'--load-extension={R}/extension','--host-resolver-rules=MAP * 127.0.0.1:8443','--ignore-certificate-errors'],ignore_default_args=['--disable-extensions'])
    sw=ctx.service_workers[0] if ctx.service_workers else await ctx.wait_for_event('serviceworker'); base=sw.url.rsplit('/',1)[0]; await asyncio.sleep(1)
    for lang in FRAME:
        await sw.evaluate(f"Pausa.stop().then(()=>Pausa.save({{lang:'{lang}',noticeSeen:true}}))"); await asyncio.sleep(.5)
        async def gate(url,scheme,wait,name):
            p=await ctx.new_page(); await p.emulate_media(color_scheme=scheme)
            try: await p.goto(url)
            except Exception: pass
            await p.wait_for_timeout(wait); await p.evaluate("document.activeElement?.shadowRoot?.activeElement?.blur()"); await p.screenshot(path=str(R/'store'/lang/name)); await p.close()
        pops={}
        async def pop(key,h):
            p=await ctx.new_page(); await p.set_viewport_size({'width':300,'height':h}); await p.goto(base+'/popup.html'); await p.wait_for_timeout(500)
            cdp=await ctx.new_cdp_session(p); await cdp.send('Emulation.setDeviceMetricsOverride',{'width':300,'height':h,'deviceScaleFactor':2,'mobile':False}); await p.wait_for_timeout(300)
            pops[key]=uri(base64.b64decode((await cdp.send('Page.captureScreenshot',{'format':'png'}))['data']))
            for scheme in ('light','dark'):
                await p.emulate_media(color_scheme=scheme); await p.wait_for_timeout(200)
                (R/{'en':'docs','es':'i18n/es'}[lang]/'assets'/f'menu-{key}-{scheme}.png').write_bytes(base64.b64decode((await cdp.send('Page.captureScreenshot',{'format':'png'}))['data']))
            await p.close()
        await pop('off',230); await sw.evaluate("Pausa.start(50).then(Pausa.load).then(s=>Pausa.save({focusFrom:s.focusFrom-17*60000,focusUntil:s.focusUntil-17*60000}))"); await asyncio.sleep(.6)
        await pop('on',300); await gate('https://www.reddit.com/','light',1900,'1-pause.png'); await gate('https://www.youtube.com/','dark',2300,'3-dark.png')
        await sw.evaluate('Pausa.takeBreak(30)'); await asyncio.sleep(.6); await pop('break',300)
        o=await ctx.new_page(); await o.goto(base+'/options.html'); await o.wait_for_timeout(500); await o.screenshot(path=str(R/'store'/lang/'4-options.png'))
        c=await ctx.new_page()
        await c.set_content(f'''<style>body{{margin:0;height:800px;background:#1B2440;color:#F6EBD0;font:400 22px/1.4 system-ui;display:grid;grid-template-columns:repeat(3,320px);gap:56px;justify-content:center;align-content:center;align-items:start}}
          h2{{margin:0 0 20px;font-size:28px;font-weight:650;letter-spacing:-.02em;line-height:1.15}} img{{width:320px;border-radius:12px;display:block}}</style>
          <div><h2>{FRAME[lang][0]}</h2><img src="{pops['off']}"></div><div><h2>{FRAME[lang][1]}</h2><img src="{pops['on']}"></div><div><h2>{FRAME[lang][2]}</h2><img src="{pops['break']}"></div>''')
        await c.wait_for_timeout(400); await c.screenshot(path=str(R/'store'/lang/'2-menu.png'))
        await c.set_viewport_size({'width':440,'height':280})
        await c.set_content('''<style>body{margin:0;width:440px;height:280px;background:linear-gradient(#DCE6EA 0 42%,#F5B82E 42%);color:#1B2440;font-family:system-ui;box-sizing:border-box;padding:0 32px 30px;display:flex;flex-direction:column;justify-content:flex-end}
          h1{margin:0;font-size:60px;line-height:1;font-weight:700;letter-spacing:-.03em}p{margin:10px 0 0;font-size:21px;line-height:1.3;font-weight:500}</style><h1>Pausa</h1><p>''' + FRAME[lang][3] + '</p>')
        await c.wait_for_timeout(300); await c.screenshot(path=str(R/'store'/lang/'promo-440x280.png'))
    await ctx.close()
try: asyncio.run(main())
finally: srv.kill()
