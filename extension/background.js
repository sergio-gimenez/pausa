importScripts('rules.js', 'strings.js');

const GATE = chrome.runtime.getURL('gate.html');
const LEAVING_MS = 3000;
const leaving = new Map(); // tabId -> last step back after pressing "Volver" on the gate

const isGate = (url) => Boolean(url?.startsWith(GATE));

// --- Navigations: send the tab to the gate before the site loads ---

async function guard({ tabId, frameId, url, documentLifecycle }, committed) {
  if (tabId < 0 || frameId !== 0 || documentLifecycle === 'prerender') return;
  const state = await Pausa.load();
  const site = Pausa.blockedSite(url, state);

  if (Date.now() - (leaving.get(tabId) ?? 0) < LEAVING_MS) {
    if (!committed) return; // decide once it has landed, so every step back counts once
    if (site || isGate(url)) return stepBack(tabId);
    leaving.delete(tabId); // a normal page: done
    return;
  }

  if (!site) return;
  const tab = await chrome.tabs.get(tabId).catch(() => null);
  // Both events fire for a fast page: do not stack a second gate on the first
  if (!tab || isGate(tab.pendingUrl) || (committed && isGate(tab.url))) return;
  await chrome.tabs.update(tabId, { url: `${GATE}?${new URLSearchParams({ u: url })}` }).catch(() => {});
}

chrome.webNavigation.onBeforeNavigate.addListener((details) => guard(details, false));
// Redirects (t.co, youtu.be), activated prerenders and back/forward cache only show up here
chrome.webNavigation.onCommitted.addListener((details) => guard(details, true));
// In-page navigation, for entries with a path such as youtube.com/shorts
chrome.webNavigation.onHistoryStateUpdated.addListener(async ({ tabId, frameId, url }) => {
  if (frameId === 0 && Pausa.blockedSite(url, await Pausa.load())) cover(tabId);
});

// --- Pages that are already open: cover them without reloading ---

function cover(tabId) {
  return chrome.scripting.executeScript({
    target: { tabId },
    files: ['rules.js', 'strings.js', 'gate-ui.js', 'overlay.js'],
    injectImmediately: true,
  }).catch(() => {}); // the tab is gone or cannot be scripted
}

async function sync() {
  const state = await Pausa.load();
  if (state.focusUntil && !Pausa.isFocus(state)) return Pausa.stop(); // storage change calls sync again

  await chrome.alarms.clearAll();
  const on = Pausa.isFocus(state);
  const resting = Pausa.onBreak(state);
  const mins = resting ? Pausa.breakMinutesLeft(state) : Pausa.minutesLeft(state);
  chrome.action.setBadgeText({ text: !on ? '' : mins === null ? '∞' : String(mins) });
  const text = PausaText.get(state.lang);
  const status = !on ? text.focusOff : resting ? text.onBreak(mins) : mins === null ? text.focusOn : text.left(mins);
  chrome.action.setTitle({ title: `Pausa: ${status}` });
  if (!on) return;

  chrome.action.setBadgeBackgroundColor({ color: resting ? '#DCE6EA' : '#F5B82E' });
  chrome.action.setBadgeTextColor({ color: '#1B2440' });
  chrome.alarms.create('badge', { periodInMinutes: 1 });
  const next = Math.min(...[state.focusUntil, state.breakUntil, ...Object.values(state.grants)].filter((t) => t > Date.now()));
  if (next < Pausa.NO_LIMIT) chrome.alarms.create('next', { when: next + 100 });

  for (const tab of await chrome.tabs.query({})) {
    if (!tab.discarded && Pausa.blockedSite(tab.url ?? '', state)) cover(tab.id);
  }
}

chrome.runtime.onInstalled.addListener(sync);
chrome.runtime.onStartup.addListener(sync);
chrome.alarms.onAlarm.addListener(sync);
chrome.storage.onChanged.addListener(sync);
// Alarms stop while the laptop sleeps: catch up as soon as Brave is in front again
chrome.windows.onFocusChanged.addListener(sync);

chrome.commands.onCommand.addListener(async () => {
  const state = await Pausa.load();
  if (!state.noticeSeen) return chrome.action.openPopup().catch(() => {}); // explain it first
  await (Pausa.isFocus(state) ? Pausa.stop() : Pausa.start(state.lastMins));
  // Show the result for a moment: the badge alone is easy to miss
  await chrome.action.openPopup().catch(() => {}); // no Brave window in front
  setTimeout(() => chrome.runtime.sendMessage({ type: 'close-popup' }).catch(() => {}), 2000);
});

// --- "Volver" ---

// From the gate: back to the nearest page that is not paused, or close the tab if there is none
function stepBack(tabId) {
  leaving.set(tabId, Date.now());
  return chrome.tabs.goBack(tabId).catch(() => closeTab(tabId));
}

async function closeTab(tabId) {
  leaving.delete(tabId);
  const tab = await chrome.tabs.get(tabId).catch(() => null);
  if (!tab) return;
  const siblings = await chrome.tabs.query({ windowId: tab.windowId });
  if (siblings.length === 1) await chrome.tabs.create({ windowId: tab.windowId }); // keep the window open
  await chrome.tabs.remove(tabId).catch(() => {});
}

// From a covered page: back to the last tab that is not paused. The page stays as it was.
async function leaveCovered(tab) {
  const state = await Pausa.load();
  const others = (await chrome.tabs.query({ windowId: tab.windowId }))
    .filter((t) => t.id !== tab.id && !isGate(t.url) && !Pausa.blockedSite(t.url ?? '', state))
    .sort((a, b) => b.lastAccessed - a.lastAccessed);
  if (others.length) await chrome.tabs.update(others[0].id, { active: true });
  else await chrome.tabs.create({ windowId: tab.windowId });
}

chrome.runtime.onMessage.addListener(({ type }, { tab }) => {
  if (type === 'leave-gate') stepBack(tab.id);
  if (type === 'leave-covered') leaveCovered(tab);
});
chrome.tabs.onRemoved.addListener((tabId) => leaving.delete(tabId));
