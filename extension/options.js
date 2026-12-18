const $ = (id) => document.getElementById(id);

async function fill() {
  const { sites, waitSecs, allowMins } = await Pausa.load();
  $('sites').value = sites.join('\n');
  $('waitSecs').value = waitSecs;
  $('allowMins').value = allowMins;
}

$('form').onsubmit = async (event) => {
  event.preventDefault();
  const lines = $('sites').value.split('\n').map((line) => line.trim()).filter(Boolean);
  const wrong = lines.filter((line) => !Pausa.parseSite(line));
  if (wrong.length) {
    $('result').textContent = `No se ha guardado. Esto no es una web: ${wrong.join(', ')}`;
    return;
  }
  await Pausa.save({
    sites: [...new Set(lines.map(Pausa.parseSite))],
    waitSecs: $('waitSecs').valueAsNumber,
    allowMins: $('allowMins').valueAsNumber,
  });
  await fill();
  $('result').textContent = Pausa.isFocus(await Pausa.load()) ? 'Guardado.'
    : 'Guardado. El focus está apagado: enciéndelo desde el icono de Pausa para que haga efecto.';
};
$('form').oninput = () => { $('result').textContent = ''; };
fill();
