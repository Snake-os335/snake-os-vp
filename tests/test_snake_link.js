/* Snake Link: se puede usar ya, con Llevar, Dibujar y Duelo. */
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
assert.ok(js.indexOf('Se abre el 21 de diciembre de 2026') < 0, 'ya no está cerrada');
assert.ok(py.indexOf('2026, 12, 21') < 0, 'el servidor ya no tiene el candado');
assert.ok(py.indexOf('"open": True') >= 0, 'el estado dice que está abierta');
assert.ok(js.indexOf('>Llevar<') >= 0 && js.indexOf('>Dibujar<') >= 0 && js.indexOf('>Duelo<') >= 0, 'las tres');
assert.ok(js.indexOf('Tragar') >= 0, 'se puede llevar algo');
assert.ok(js.indexOf('function inkXY') >= 0, 'el dibujo se ve en las dos pantallas');
assert.ok(js.indexOf('if (changed) clearDrawing()') >= 0, 'cambiar de modo quita el dibujo');
assert.ok(js.indexOf("act === 'wipe'") >= 0 && js.indexOf("send({ t: 'wipe' })") >= 0, 'borrar lo quita en las dos');
assert.ok(js.indexOf('Dos cabezas') >= 0, 'explica el duelo');
assert.ok(js.indexOf("apps['snake-link']") >= 0, 'icono de escritorio');
console.log('snake link ok');
