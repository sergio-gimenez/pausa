// Interface texts. Not in _locales because the language can be chosen in the options.
globalThis.PausaText ??= (() => {
  const TEXT = {
    es: {
      locale: 'es',
      // Pause screen
      askEnter: (site) => `¿Seguro que quieres entrar en ${site}?`,
      askStay: (site) => `¿Seguro que quieres seguir en ${site}?`,
      back: 'Volver',
      enter: (mins) => `Entrar ${mins} min`,
      wait: (secs) => `Espera ${secs} s.`,
      ready: 'Ya puedes entrar.',
      focusLeft: (mins) => `${mins === 1 ? 'Queda 1 min' : `Quedan ${mins} min`} de focus.`,
      // Menu
      focusOff: 'Focus apagado',
      focusOn: 'Focus encendido',
      notice: 'Con el focus encendido, Pausa mira la dirección de las páginas que abres para saber si están en tu lista. No la guarda y no sale de tu navegador. Al encenderlo, aceptas que lo haga.',
      noLimit: 'Hasta que lo apague',
      left: (mins) => (mins === 1 ? 'Queda 1 min' : `Quedan ${mins} min`),
      until: (time) => `Hasta las ${time}.`,
      untilOff: 'Hasta que lo apagues.',
      turnOff: 'Apagar focus',
      breakFor: 'Desactivar durante',
      onBreak: (mins) => `Desactivado ${mins} min`,
      backAt: (time, mins) => `Vuelve solo a las ${time}${mins === null ? '' : `, con ${mins} min por delante`}.`,
      resume: 'Reactivar ya',
      add: (site) => `Añadir ${site} a la lista`,
      edit: 'Editar webs y tiempos',
      // Options
      options: 'Webs y tiempos',
      sites: 'Webs con pausa',
      sitesHint: 'Una por línea. Puedes poner solo una parte, como youtube.com/shorts.',
      waitSecs: 'Segundos de espera',
      allowMins: 'Minutos dentro antes de volver a preguntar',
      language: 'Idioma',
      auto: 'El del navegador',
      save: 'Guardar',
      saved: 'Guardado.',
      savedOff: 'Guardado. El focus está apagado: enciéndelo desde el icono de Pausa para que haga efecto.',
      notSites: (lines) => `No se ha guardado. Esto no es una web: ${lines}`,
    },
    en: {
      locale: 'en-GB',
      askEnter: (site) => `Are you sure you want to open ${site}?`,
      askStay: (site) => `Are you sure you want to stay on ${site}?`,
      back: 'Go back',
      enter: (mins) => `Enter for ${mins} min`,
      wait: (secs) => `Wait ${secs} s.`,
      ready: 'You can go in now.',
      focusLeft: (mins) => `${mins} min of focus left.`,
      focusOff: 'Focus is off',
      focusOn: 'Focus is on',
      notice: 'While focus is on, Pausa checks the address of the pages you open to see if they are on your list. It does not keep it, and it never leaves your browser. By turning focus on, you agree to this.',
      noLimit: 'Until I turn it off',
      left: (mins) => `${mins} min left`,
      until: (time) => `Until ${time}.`,
      untilOff: 'Until you turn it off.',
      turnOff: 'Turn focus off',
      breakFor: 'Switch off for',
      onBreak: (mins) => `Off for ${mins} min`,
      backAt: (time, mins) => `Back on by itself at ${time}${mins === null ? '' : `, with ${mins} min to go`}.`,
      resume: 'Turn back on now',
      add: (site) => `Add ${site} to the list`,
      edit: 'Edit sites and times',
      options: 'Sites and times',
      sites: 'Sites with a pause',
      sitesHint: 'One per line. You can list just a part, such as youtube.com/shorts.',
      waitSecs: 'Seconds to wait',
      allowMins: 'Minutes inside before asking again',
      language: 'Language',
      auto: 'Same as the browser',
      save: 'Save',
      saved: 'Saved.',
      savedOff: 'Saved. Focus is off: turn it on from the Pausa icon for this to take effect.',
      notSites: (lines) => `Not saved. This is not a site: ${lines}`,
    },
  };

  // `lang` is the setting: 'auto', 'es' or 'en'
  function get(lang) {
    if (TEXT[lang]) return TEXT[lang];
    return /^(es|ca|eu|gl)\b/.test(chrome.i18n.getUILanguage()) ? TEXT.es : TEXT.en;
  }

  // Fills every element with data-text="key"
  function fill(text) {
    document.documentElement.lang = text.locale;
    for (const node of document.querySelectorAll('[data-text]')) node.textContent = text[node.dataset.text];
  }

  return { TEXT, get, fill };
})();
