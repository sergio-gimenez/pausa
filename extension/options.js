const $ = (id) => document.getElementById(id);

async function fill() {
  const { sites, waitSecs, allowMins, lang } = await Pausa.load();
  PausaText.fill(PausaText.get(lang));
  $('sites').value = sites.join('\n');
  $('waitSecs').value = waitSecs;
  $('allowMins').value = allowMins;
  $('lang').value = lang;
}

$('form').onsubmit = async (event) => {
  event.preventDefault();
  const text = PausaText.get($('lang').value);
  const lines = $('sites').value.split('\n').map((line) => line.trim()).filter(Boolean);
  const wrong = lines.filter((line) => !Pausa.parseSite(line));
  if (wrong.length) {
    $('result').textContent = text.notSites(wrong.join(', '));
    return;
  }
  await Pausa.save({
    sites: [...new Set(lines.map(Pausa.parseSite))],
    waitSecs: $('waitSecs').valueAsNumber,
    allowMins: $('allowMins').valueAsNumber,
    lang: $('lang').value,
  });
  await fill();
  $('result').textContent = Pausa.isFocus(await Pausa.load()) ? text.saved : text.savedOff;
};
$('form').oninput = () => { $('result').textContent = ''; };
fill();
