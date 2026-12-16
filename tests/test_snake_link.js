/* Snake Link: cerrada hasta el 21 de diciembre de 2026, con las tres formas de usarla. */
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..');
const js = fs.readFileSync(path.join(root, 'snake-link.js'), 'utf8');
const py = fs.readFileSync(path.join(root, 'snake_link.py'), 'utf8');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const main = fs.readFileSync(path.join(root, 'main.py'), 'utf8');

assert.strictEqual(html.match(/window\.SNAKE_OS_VERSION='([^']+)'/)[1], '2026.33');
assert.ok(html.indexOf('/static/snake-link.js') >= 0, 'el escritorio carga Snake Link');
assert.ok(main.indexOf('snake_link.build_router()') >= 0, 'el servidor publica Snake Link');
assert.ok(fs.existsSync(path.join(root, 'assets/snake-link-icon.png')), 'icono');
assert.ok(js.indexOf('snake-link-icon.png') >= 0, 'la app usa ese icono');
assert.ok(js.indexOf('2026-12-21T00:00:00+01:00') >= 0, 'fecha de apertura');
assert.ok(js.indexOf('Se abre el 21 de diciembre de 2026') >= 0, 'texto de espera');
assert.ok(js.indexOf('>Llevar<') >= 0 && js.indexOf('>Dibujar<') >= 0 && js.indexOf('>Duelo<') >= 0, 'las tres');
assert.ok(js.indexOf('se lo traga') >= 0 || js.indexOf('Se lo traga') >= 0, 'explica llevar');
assert.ok(js.indexOf('Dos cabezas') >= 0, 'explica el duelo');
assert.ok(py.indexOf('Europe/Madrid') >= 0, 'hora de España');
assert.ok(py.indexOf('datetime(2026, 12, 21, 0, 0') >= 0, 'candado en el servidor');
assert.ok(py.indexOf('status_code=403') >= 0, 'antes de esa fecha no entra');
assert.ok(js.indexOf("apps['snake-link']") >= 0, 'icono de escritorio');
console.log('snake link ok');
