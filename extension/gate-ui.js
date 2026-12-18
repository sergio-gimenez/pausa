// The pause screen. Same one for the gate page and for the overlay on open pages.
globalThis.PausaGate ??= (() => {
  const CSS = `
    .gate {
      --base: #DCE6EA; --level: #F5B82E; --ink: #1B2440;
      position: fixed; inset: 0; box-sizing: border-box; overflow: auto;
      display: flex; flex-direction: column; justify-content: flex-end; align-items: flex-start;
      padding: clamp(24px, 9vmin, 112px);
      background: var(--base); color: var(--ink);
      font: 400 18px/1.5 system-ui, sans-serif; text-align: left;
    }
    @media (prefers-color-scheme: dark) {
      .gate { --base: #1B2440; --level: #6B4A0E; --ink: #F6EBD0; }
    }
    .level { position: fixed; inset: 0; background: var(--level); transform-origin: bottom; }
    h1, p, .actions { position: relative; margin: 0; }
    h1 {
      max-width: 17ch; overflow-wrap: anywhere; text-wrap: balance;
      font-size: clamp(34px, 7.5vmin, 80px); font-weight: 650; line-height: 1.06; letter-spacing: -0.025em;
    }
    p { margin-top: 24px; font-variant-numeric: tabular-nums; }
    .actions { display: flex; flex-wrap: wrap; gap: 12px; margin-top: 32px; }
    button {
      min-height: 52px; padding: 0 28px; border: 2px solid var(--ink); border-radius: 8px;
      background: transparent; color: var(--ink); font: inherit; font-weight: 600; cursor: pointer;
    }
    button.back { background: var(--ink); color: var(--base); }
    button:disabled { opacity: .55; border-style: dashed; cursor: default; }
    button:focus-visible { outline: 3px solid var(--ink); outline-offset: 3px; }
  `;

  function el(tag, props = {}, ...children) {
    const node = Object.assign(document.createElement(tag), props);
    node.append(...children);
    return node;
  }

  // Fills `root` (a shadow root or an element inside one) and runs the countdown.
  // The wait starts over every time the tab comes back into view.
  function mount(root, { question, state, onBack, onEnter, signal }) {
    const sheet = new CSSStyleSheet();
    sheet.replaceSync(CSS);
    root.getRootNode().adoptedStyleSheets = [sheet];

    const level = el('div', { className: 'level' });
    const status = el('p');
    const back = el('button', { className: 'back', type: 'button', textContent: 'Volver', autofocus: true, onclick: onBack });
    const enter = el('button', {
      type: 'button', textContent: `Entrar ${state.allowMins} min`, disabled: true,
      onclick: () => { enter.disabled = true; onEnter(); },
    });
    root.append(el('div', { className: 'gate' },
      level, el('h1', { textContent: question }), status, el('div', { className: 'actions' }, back, enter)));

    const waitMs = state.waitSecs * 1000;
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let timer, drain;

    function describe(secs) {
      const mins = Pausa.minutesLeft(state);
      const focus = mins === null ? '' : ` ${mins === 1 ? 'Queda 1 min' : `Quedan ${mins} min`} de focus.`;
      status.textContent = (secs > 0 ? `Espera ${secs} s.` : 'Ya puedes entrar.') + focus;
    }
    function open() {
      clearInterval(timer);
      drain?.finish();
      enter.disabled = false;
      describe(0);
    }
    function restart() {
      clearInterval(timer);
      drain?.cancel();
      enter.disabled = true;
      describe(state.waitSecs);
      if (document.visibilityState !== 'visible') return;
      const began = performance.now();
      drain = level.animate([{ transform: 'scaleY(1)' }, { transform: 'scaleY(0)' }],
        { duration: waitMs, fill: 'forwards', easing: calm ? `steps(${state.waitSecs})` : 'linear' });
      timer = setInterval(() => {
        const left = waitMs - (performance.now() - began);
        if (left <= 0) open(); else describe(Math.ceil(left / 1000));
      }, 100);
    }

    document.addEventListener('visibilitychange', restart, { signal });
    signal?.addEventListener('abort', () => clearInterval(timer));
    restart();
    back.focus();
    return { open };
  }

  return { mount };
})();
