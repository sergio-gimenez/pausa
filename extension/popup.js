const $ = (id) => document.getElementById(id);

async function render() {
  const state = await Pausa.load();
  const on = Pausa.isFocus(state);
  const resting = Pausa.onBreak(state);
  const mins = Pausa.minutesLeft(state);
  const text = PausaText.get(state.lang);
  const clock = (time) => new Date(time).toLocaleTimeString(text.locale, { hour: '2-digit', minute: '2-digit' });
  PausaText.fill(text);
  $('off').hidden = on;
  $('on').hidden = !on;
  $('notice').hidden = state.noticeSeen;

  // Same idea as the pause screen: the level is the time left
  const share = !on || resting ? 0 : mins === null ? 1
    : Pausa.msLeft(state) / (state.focusUntil - state.focusFrom);
  $('level').style.transform = `scaleY(${share})`;

  $('resume').hidden = !resting;
  $('breaks').hidden = resting;
  $('stop').classList.toggle('solid', !resting);
  if (resting) {
    $('left').textContent = text.onBreak(Pausa.breakMinutesLeft(state));
    $('until').textContent = text.backAt(clock(state.breakUntil), mins);
  } else if (on) {
    $('left').textContent = mins === null ? text.focusOn : text.left(mins);
    $('until').textContent = mins === null ? text.untilOff : text.until(clock(state.focusUntil));
  }

  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  const url = /^https?:/.test(tab?.url ?? '') ? new URL(tab.url) : null;
  const site = url && Pausa.parseSite(url.hostname);
  $('add').hidden = !state.noticeSeen || !site || Boolean(Pausa.matchSite(tab.url, state.sites));
  $('add').textContent = text.add(site);
  $('add').onclick = () => Pausa.save({ sites: [...state.sites, site] });
}

for (const button of document.querySelectorAll('[data-mins]')) {
  button.onclick = async () => {
    await Pausa.save({ noticeSeen: true });
    await Pausa.start(Number(button.dataset.mins));
    window.close();
  };
}
for (const button of document.querySelectorAll('[data-break]')) {
  button.onclick = () => Pausa.takeBreak(Number(button.dataset.break));
}
$('resume').onclick = () => Pausa.endBreak();
$('stop').onclick = () => Pausa.stop();
$('edit').onclick = () => chrome.runtime.openOptionsPage();
chrome.storage.onChanged.addListener(render);
// Opened by the shortcut: goes away by itself unless the mouse is on it
chrome.runtime.onMessage.addListener(({ type }) => {
  if (type === 'close-popup' && !document.body.matches(':hover')) window.close();
});
setInterval(render, 5000);
render();
