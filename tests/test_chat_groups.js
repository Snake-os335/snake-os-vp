/* Doganiero Chat: grupos al estilo de WhatsApp, con los contactos ya añadidos. */
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..');
const js = fs.readFileSync(path.join(root, 'doganiero-chat.js'), 'utf8');
const py = fs.readFileSync(path.join(root, 'chat_groups.py'), 'utf8');
const main = fs.readFileSync(path.join(root, 'main.py'), 'utf8');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');

assert.ok(js.indexOf('data-dc="new-group"') >= 0, 'botón Nuevo grupo');
assert.ok(js.indexOf('Nuevo grupo') >= 0, 'texto Nuevo grupo');
assert.ok(js.indexOf('/api/chat/groups') >= 0, 'crea el grupo por la API');
assert.ok(js.indexOf('function openGroup') >= 0, 'abre un grupo');
assert.ok(js.indexOf('Salir del grupo') >= 0, 'cualquiera puede salir');
assert.ok(js.indexOf('Quitar') >= 0, 'el admin puede quitar');
assert.ok(js.indexOf('groupId') >= 0, 'fotos y archivos van al grupo');
assert.ok(js.indexOf('/api/chat/groups/file/') >= 0, 'audio y vídeo del grupo');
assert.ok(js.indexOf("indexOf('👥')") >= 0, 'avisos del grupo');
assert.ok(py.indexOf('chat_group_members') >= 0, 'tabla de miembros');
assert.ok(py.indexOf("role") >= 0 && py.indexOf("'admin'") >= 0, 'hay admin');
assert.ok(py.indexOf('MAX_MEMBERS = 50') >= 0, 'tope de miembros');
assert.ok(main.indexOf('/api/chat/groups') >= 0, 'rutas de grupos');
assert.ok(main.indexOf('groupId') >= 0, 'el envío de archivos acepta el grupo');
assert.ok(html.indexOf('doganiero-chat.js?v=202612161600') >= 0, 'caché nueva para ver los grupos');
assert.ok(html.indexOf('grupos como en WhatsApp') >= 0, 'novedad de grupos');
console.log('chat groups OK');
