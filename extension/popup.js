const $ = (id) => document.getElementById(id);
const clock = (time) => new Date(time).toLocaleTimeString('es', { hour: '2-digit', minute: '2-digit' });

async function render() {
  const state = await Pausa.load();
  const on = Pausa.isFocus(state);
  const resting = Pausa.onBreak(state);
  const mins = Pausa.minutesLeft(state);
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
    $('left').textContent = `Desactivado ${Pausa.breakMinutesLeft(state)} min`;
    $('until').textContent = `Vuelve solo a las ${clock(state.breakUntil)}${mins === null ? '' : `, con ${mins} min por delante`}.`;
  } else if (on) {
    $('left').textContent = mins === null ? 'Focus encendido' : mins === 1 ? 'Queda 1 min' : `Quedan ${mins} min`;
    $('until').textContent = mins === null ? 'Hasta que lo apagues.' : `Hasta las ${clock(state.focusUntil)}.`;
  }

  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  const url = /^https?:/.test(tab?.url ?? '') ? new URL(tab.url) : null;
  const site = url && Pausa.parseSite(url.hostname);
  $('add').hidden = !state.noticeSeen || !site || Boolean(Pausa.matchSite(tab.url, state.sites));
  $('add').textContent = `Añadir ${site} a la lista`;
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
