// A browser window with nothing in it but the extension's pause screen.
const page = document.getElementById('page');
const address = document.getElementById('address');
const home = document.getElementById('home');
const SITES = ['x.com', 'youtube.com', 'web.whatsapp.com', 'reddit.com'];
const outside = parent.document.body;
const lang = parent.document.documentElement.lang === 'es' ? 'es' : 'en';
const text = PausaText.get(lang);
const say = {
  en: {
    newTab: 'New tab', whereTo: 'Where to?', pick: 'Focus is on. Open a site from your list:',
    back: 'Back to your work.', again: 'That is all it does. Try another one:',
    inside: 'You are in.', covers: (site) => `After 5 minutes, Pausa covers ${site} and asks again.`, reopen: 'Open it again',
  },
  es: {
    newTab: 'Nueva pestaña', whereTo: '¿Adónde vas?', pick: 'El focus está encendido. Abre una web de tu lista:',
    back: 'De vuelta a lo tuyo.', again: 'Eso es todo lo que hace. Prueba con otra:',
    inside: 'Ya estás dentro.', covers: (site) => `Pasados 5 minutos, Pausa tapa ${site} y vuelve a preguntar.`, reopen: 'Abrirla otra vez',
  },
}[lang];
document.documentElement.lang = lang;
home.setAttribute('aria-label', say.newTab);
let gate;

// The extension puts the focus on "Go back". Here that would scroll the page
// around the demo, so it only happens once the visitor is using it.
Object.defineProperty(HTMLElement.prototype, 'autofocus', { set() {} });
const focus = HTMLElement.prototype.focus;
HTMLElement.prototype.focus = function () { if (document.hasFocus()) focus.call(this, { preventScroll: true }); };

// The pause screen follows the system. Here it has to follow the site.
const colours = new CSSStyleSheet();
colours.replaceSync('.gate { --base: var(--gate-base); --level: var(--gate-level); --ink: var(--gate-ink); }');
function followScheme() {
  document.documentElement.dataset.scheme = outside.dataset.mdColorScheme === 'slate' ? 'dark' : 'light';
}
new MutationObserver(followScheme).observe(outside, { attributeFilter: ['data-md-color-scheme'] });
followScheme();

function show(where, ...content) {
  gate?.abort();
  address.textContent = where;
  home.disabled = where === say.newTab;
  page.replaceChildren(...content);
}

function sheet(title, line, buttons) {
  const node = document.createElement('div');
  node.className = 'sheet';
  const row = Object.assign(document.createElement('div'), { className: 'sites' });
  row.append(...buttons.map(([label, onclick]) =>
    Object.assign(document.createElement('button'), { type: 'button', textContent: label, onclick })));
  node.append(
    Object.assign(document.createElement('h1'), { textContent: title }),
    Object.assign(document.createElement('p'), { textContent: line }), row);
  return node;
}

function newTab(title = say.whereTo, line = say.pick) {
  show(say.newTab, sheet(title, line, SITES.map((site) => [site, () => open(site)])));
}

function open(site) {
  const host = document.createElement('div');
  show(site, host);
  gate = new AbortController();
  const root = host.attachShadow({ mode: 'open' });
  PausaGate.mount(root, {
    question: text.askEnter(site),
    state: { lang, waitSecs: 5, allowMins: 5, focusUntil: Date.now() + 33 * 60_000, breakUntil: 0 },
    onBack: () => newTab(say.back, say.again),
    onEnter: () => show(site, sheet(say.inside, say.covers(site),
      [[say.reopen, () => open(site)]])),
    signal: gate.signal,
  });
  root.adoptedStyleSheets.push(colours);
}

home.onclick = () => newTab();

// Start when the window comes into view, so that nobody misses the countdown
address.textContent = 'reddit.com';
new IntersectionObserver(([entry], observer) => {
  if (!entry.isIntersecting) return;
  observer.disconnect();
  open('reddit.com');
}, { threshold: 0.5 }).observe(page);
