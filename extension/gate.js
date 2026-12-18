(async () => {
  const target = new URLSearchParams(location.search).get('u') ?? '';
  if (!/^https?:\/\//.test(target)) return;

  const state = await Pausa.load();
  const site = Pausa.blockedSite(target, state);
  if (!site) return location.replace(target); // e.g. tab restored once the focus is over

  const text = PausaText.get(state.lang);
  document.documentElement.lang = text.locale;
  document.title = `Pausa: ${site}`;
  const gate = PausaGate.mount(document.getElementById('host').attachShadow({ mode: 'open' }), {
    question: text.askEnter(site),
    state,
    onBack: () => chrome.runtime.sendMessage({ type: 'leave-gate' }),
    async onEnter() {
      await Pausa.grant(site);
      location.replace(target);
    },
  });

  // Focus ended, or the site was opened from another tab: no need to wait any more
  chrome.storage.onChanged.addListener(async () => {
    if (!Pausa.blockedSite(target, await Pausa.load())) gate.open();
  });
})();
