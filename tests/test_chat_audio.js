/* Doganiero Chat: archivos de audio y mensajes de voz. */
'use strict';
var fs = require('fs');
var path = require('path');
var assert = require('assert');
var root = path.join(__dirname, '..');

function read(name) { return fs.readFileSync(path.join(root, name), 'utf8'); }

var chat = read('doganiero-chat.js');
var media = read('chat_media.py');
var main = read('main.py');
var html = read('index.html');

assert.ok(chat.indexOf('data-dc="audio"') >= 0, 'botón Audio');
assert.ok(chat.indexOf('data-dc="mic"') >= 0, 'botón de mensaje de voz');
assert.ok(chat.indexOf('accept="audio/*') >= 0, 'el selector acepta cualquier audio');
assert.ok(chat.indexOf('MediaRecorder') >= 0, 'grabación con MediaRecorder');
assert.ok(chat.indexOf('voice-note.') >= 0, 'el mensaje de voz se nombra voice-note');
assert.ok(chat.indexOf('🎤 Mensaje de voz') >= 0, 'texto del mensaje de voz');
assert.ok(chat.indexOf('function dcMountAudio') >= 0, 'el reproductor de audio');
assert.ok(chat.indexOf('dcIsAudioFile') >= 0, 'detecta archivos de audio');
assert.ok(html.indexOf('doganiero-chat.js?v=202612161600') >= 0, 'caché del chat actualizada');

assert.ok(media.indexOf('audio/mpeg') >= 0, 'mp3');
assert.ok(media.indexOf('audio/wav') >= 0, 'wav');
assert.ok(media.indexOf('audio/') >= 0, 'acepta audio/*');
assert.ok(media.indexOf('notmedia') >= 0, 'rechaza lo que no es audio ni vídeo');
assert.ok(media.indexOf('m["audio"]') >= 0, 'los mensajes de audio se marcan como audio');

assert.ok(main.indexOf('🎤 Mensaje de voz') >= 0, 'el servidor etiqueta el mensaje de voz');
assert.ok(main.indexOf('🎤 Audio') >= 0, 'el servidor etiqueta un archivo de audio');
assert.ok(main.indexOf('notmedia') >= 0, 'el error de tipo llega al cliente');

console.log('chat audio OK');
