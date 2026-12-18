// Shared by the service worker, the extension pages and the overlay.
// `??=` because the overlay can be injected more than once into the same page.
globalThis.Pausa ??= (() => {
  const NO_LIMIT = 8.64e15; // largest valid Date: "until I turn it off"
  const DEFAULTS = {
    sites: ['x.com', 'youtube.com', 'web.whatsapp.com', 'reddit.com'],
    waitSecs: 5,
    allowMins: 5,
    lastMins: 50, // 0 = no limit
    focusFrom: 0,
    focusUntil: 0,
    breakUntil: 0, // focus switched off for a while; it comes back by itself
    lang: 'auto', // 'auto', 'es' or 'en'
    noticeSeen: false, // the popup explained what is read, before the first focus
    grants: {}, // site -> timestamp until which it is open
  };
  // Other subdomains are separate sites: music.youtube.com is not youtube.com,
  // and Google logins go through accounts.youtube.com.
  const ALIASES = /^(www|m|mobile|old|new)\./;

  const load = () => chrome.storage.local.get(DEFAULTS);
  const save = (values) => chrome.storage.local.set(values);

  // "https://www.Reddit.com/r/foo/" -> "reddit.com/r/foo"; null if it is not a site
  function parseSite(text) {
    const raw = text.trim();
    if (!raw || /\s/.test(raw)) return null;
    try {
      const url = new URL(/^https?:\/\//i.test(raw) ? raw : `https://${raw}`);
      if (!url.hostname.includes('.')) return null;
      return url.hostname.replace(ALIASES, '') + url.pathname.replace(/\/+$/, '');
    } catch {
      return null;
    }
  }

  function matchSite(href, sites) {
    let url;
    try { url = new URL(href); } catch { return null; }
    if (!/^https?:$/.test(url.protocol)) return null;
    const bare = url.hostname.replace(ALIASES, '');
    return sites.find((site) => {
      const slash = site.indexOf('/');
      const host = slash < 0 ? site : site.slice(0, slash);
      const path = slash < 0 ? '' : site.slice(slash);
      return (host === bare || host === url.hostname)
        && (!path || url.pathname === path || url.pathname.startsWith(`${path}/`));
    }) ?? null;
  }

  const isFocus = (state) => state.focusUntil > Date.now();
  const onBreak = (state) => isFocus(state) && state.breakUntil > Date.now();

  // The listed site this URL belongs to if it needs a pause right now, or null
  function blockedSite(href, state) {
    if (!isFocus(state) || onBreak(state)) return null;
    const site = matchSite(href, state.sites);
    return site && !(state.grants[site] > Date.now()) ? site : null;
  }

  function start(mins) {
    const now = Date.now();
    return save({
      focusFrom: now,
      focusUntil: mins ? now + mins * 60_000 : NO_LIMIT,
      lastMins: mins,
      breakUntil: 0,
      grants: {},
    });
  }
  const stop = () => save({ focusFrom: 0, focusUntil: 0, breakUntil: 0, grants: {} });

  // A break stops the focus clock: both ends move by the length of the break
  function shift(state, ms) {
    return state.focusUntil === NO_LIMIT ? {}
      : { focusFrom: state.focusFrom + ms, focusUntil: state.focusUntil + ms };
  }
  async function takeBreak(mins) {
    const state = await load();
    const ms = mins * 60_000;
    await save({ ...shift(state, ms), breakUntil: Date.now() + ms, grants: {} });
  }
  async function endBreak() {
    const state = await load();
    if (onBreak(state)) await save({ ...shift(state, Date.now() - state.breakUntil), breakUntil: 0 });
  }

  async function grant(site) {
    const { grants, allowMins } = await load();
    await save({ grants: { ...grants, [site]: Date.now() + allowMins * 60_000 } });
  }

  const toMinutes = (ms) => Math.max(0, Math.ceil(ms / 60_000));
  const msLeft = (state) => state.focusUntil - Math.max(Date.now(), state.breakUntil);
  const minutesLeft = (state) => (state.focusUntil === NO_LIMIT ? null : toMinutes(msLeft(state)));
  const breakMinutesLeft = (state) => toMinutes(state.breakUntil - Date.now());

  return { NO_LIMIT, load, save, parseSite, matchSite, isFocus, onBreak, blockedSite,
    start, stop, takeBreak, endBreak, grant, msLeft, minutesLeft, breakMinutesLeft };
})();
