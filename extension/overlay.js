// Covers an open page without touching it: drafts, scroll and calls survive.
(async () => {
  if (globalThis.pausaCovered) return;
  globalThis.pausaCovered = true;

  const state = await Pausa.load();
  const site = Pausa.blockedSite(location.href, state);
  if (!site) { globalThis.pausaCovered = false; return; }

  const stop = new AbortController();
  const { signal } = stop;

  // A modal dialog sits above everything, full screen video included, and makes the page inert
  const host = document.createElement('pausa-gate');
  const dialog = document.createElement('dialog');
  dialog.style.cssText = 'border:0;padding:0;margin:0;width:100%;height:100%;max-width:none;max-height:none;background:none';
  host.attachShadow({ mode: 'closed' }).append(dialog);
  document.documentElement.append(host);
  dialog.showModal();

  dialog.addEventListener('cancel', (e) => e.preventDefault(), { signal });
  dialog.addEventListener('close', () => dialog.showModal(), { signal }); // Esc twice forces a close
  for (const type of ['keydown', 'keyup', 'keypress']) {
    dialog.addEventListener(type, (e) => e.stopPropagation(), { signal });
  }

  const silence = (media) => media.pause();
  document.querySelectorAll('video, audio').forEach(silence);
  document.addEventListener('play', (e) => silence(e.target), { capture: true, signal });

  PausaGate.mount(dialog, {
    question: `¿Seguro que quieres seguir en ${site}?`,
    state,
    signal,
    onBack: () => chrome.runtime.sendMessage({ type: 'leave-covered' }),
    onEnter: () => Pausa.grant(site),
  });

  async function refresh() {
    if (signal.aborted || Pausa.blockedSite(location.href, await Pausa.load())) return;
    stop.abort();
    chrome.storage.onChanged.removeListener(refresh);
    host.remove();
    globalThis.pausaCovered = false;
  }
  chrome.storage.onChanged.addListener(refresh);
  document.addEventListener('visibilitychange', refresh, { signal });
})();
