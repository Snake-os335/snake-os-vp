/* Snake Link — una serpiente que vive en dos escritorios a la vez.
   Hasta el 21 de diciembre de 2026 a las 00:00 (hora de España) la ventana
   solo explica cómo funciona. Ese día se abre sola: Llevar, Dibujar y Duelo. */
(function () {
  var ICON = '/static/assets/snake-link-icon.png?v=202612162310';
  var OPENS = '2026-12-21T00:00:00+01:00';
  var OPENS_MS = Date.parse(OPENS);
  var PAL = ['#ff4d6a', '#3ec1ff', '#ffd23a', '#ff8a3d', '#c86bff', '#7CFF6B', '#ffffff', '#ff7ad9'];
  var MAX_FILE = 500 * 1024;

  function injectCss() {
    if (document.getElementById('snake-link-css')) return;
    var st = document.createElement('style');
    st.id = 'snake-link-css';
    st.textContent = [
      '.desktop-icon .ic img.app-icon-img.snake-link-logo{width:44px;height:44px;object-fit:contain;background:#000;box-shadow:none !important;border-radius:10px !important;}',
      '.start-item img.app-icon-img.snake-link-logo{width:1.35em;height:1.35em;object-fit:contain;vertical-align:-0.2em;margin-right:4px;background:#000;box-shadow:none;border-radius:4px;}',
      '.task-item img.app-icon-img.snake-link-logo,.win-title img.app-icon-img.snake-link-logo{width:18px;height:18px;object-fit:contain;background:#000;box-shadow:none;border-radius:4px;vertical-align:-3px;}',
      '#win-snake-link .win-body{padding:0 !important;overflow:hidden !important;display:flex !important;flex-direction:column;min-height:0 !important;background:#050806;}',
      '#win-snake-link .sl-root{flex:1 1 auto;min-height:0;height:100%;display:flex;flex-direction:column;color:#e9ffe9;font-family:system-ui,sans-serif;background:radial-gradient(circle at 20% 0%,#14321c,#050806 55%);}',
      '#win-snake-link button.sl-btn{width:auto !important;margin:0 !important;padding:7px 12px;border-radius:12px;font-size:0.8rem;background:rgba(12,28,16,0.9);color:#e8ffe8;border:1px solid rgba(140,255,160,0.35);box-shadow:none;}',
      '#win-snake-link button.sl-btn.is-on{background:#d8ff6a;color:#04170c;border-color:#d8ff6a;}',
      '#win-snake-link button.sl-btn.sl-dot{width:22px !important;height:22px !important;padding:0 !important;border-radius:50% !important;}',
      '#win-snake-link button.sl-btn.sl-dot.is-on{box-shadow:0 0 0 2px #d8ff6a !important;}',
      '#win-snake-link input.sl-in,#win-snake-link textarea.sl-in{width:8.2rem;min-height:0;height:34px;margin:0;padding:6px 10px;border-radius:12px;font-size:0.85rem;}',
      '#win-snake-link textarea.sl-in{width:11rem;resize:none;}',
      '#win-snake-link .sl-top,#win-snake-link .sl-modes,#win-snake-link .sl-dock{display:flex;flex-wrap:wrap;gap:8px;align-items:center;padding:8px 10px;}',
      '#win-snake-link .sl-top{border-bottom:1px solid rgba(140,255,160,0.15);}',
      '#win-snake-link .sl-mark{width:36px;height:36px;object-fit:contain;background:#000;border-radius:8px;flex:0 0 auto;}',
      '#win-snake-link .sl-top-text{display:flex;flex-direction:column;min-width:0;flex:1 1 140px;}',
      '#win-snake-link .sl-top-text strong{font-size:0.95rem;}',
      '#win-snake-link .sl-status{font-size:0.75rem;opacity:0.8;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}',
      '#win-snake-link .sl-code{font-family:ui-monospace,monospace;font-size:1.05rem;letter-spacing:0.18em;color:#d8ff6a;min-width:4.2rem;}',
      '#win-snake-link .sl-hint{flex:1 1 180px;font-size:0.75rem;opacity:0.75;line-height:1.35;}',
      '#win-snake-link .sl-dock .sl-hint{max-width:46%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}',
      '#win-snake-link .sl-stage{flex:1 1 auto;min-height:180px;position:relative;}',
      '#win-snake-link .sl-stage canvas{width:100%;height:100%;display:block;touch-action:none;outline:none;cursor:crosshair;}',
      '#win-snake-link .sl-file{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);}',
      '#win-snake-link .sl-locked{overflow:auto;}',
      '#win-snake-link .sl-explain{max-width:640px;margin:0 auto;padding:22px 18px 28px;text-align:center;}',
      '#win-snake-link .sl-explain img{width:min(420px,100%);height:auto;border-radius:18px;background:#000;box-shadow:0 12px 40px rgba(0,0,0,0.45);}',
      '#win-snake-link .sl-explain h2{margin:14px 0 4px;font-size:1.7rem;letter-spacing:-0.03em;}',
      '#win-snake-link .sl-when{margin:0;color:#d8ff6a;font-weight:800;}',
      '#win-snake-link .sl-count{margin:8px 0 0;font-variant-numeric:tabular-nums;font-size:1.05rem;}',
      '#win-snake-link .sl-lead{margin:12px auto 0;max-width:460px;line-height:1.45;opacity:0.92;}',
      '#win-snake-link .sl-cards{display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:10px;margin-top:16px;text-align:left;}',
      '#win-snake-link .sl-cards section{background:rgba(8,24,14,0.72);border:1px solid rgba(140,255,160,0.2);border-radius:16px;padding:12px 12px 14px;}',
      '#win-snake-link .sl-cards h3{margin:0 0 6px;color:#d8ff6a;font-size:0.95rem;}',
      '#win-snake-link .sl-cards p{margin:0;font-size:0.82rem;line-height:1.4;opacity:0.9;}',
      '#win-snake-link .sl-until{margin:14px 0 0;font-size:0.8rem;opacity:0.7;}'
    ].join('');
    document.head.appendChild(st);
  }

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function round4(n) { return Math.round(n * 10000) / 10000; }

  function myName() {
    var u = window.currentUser || {};
    var n = String(u.name || u.email || '').split('@')[0].trim();
    return n || 'Tú';
  }

  function render(body) {
    injectCss();
    var dead = false;
    var timer = 0;
    var app = null;

    function stopTimer() { if (timer) { clearInterval(timer); timer = 0; } }

    function showLoading() {
      body.innerHTML = '<div class="sl-root sl-locked"><div class="sl-explain"><p>Abriendo Snake Link…</p></div></div>';
    }

    function showExplainer(status) {
      stopTimer();
      if (app) { try { app.destroy(); } catch (e) {} app = null; }
      var skew = 0;
      if (status && status.now) {
        var serverNow = Date.parse(status.now);
        if (!isNaN(serverNow)) skew = serverNow - Date.now();
      }
      body.innerHTML =
        '<div class="sl-root sl-locked"><div class="sl-explain">' +
        '<img src="' + ICON + '" alt="Snake Link">' +
        '<h2>Snake Link</h2>' +
        '<p class="sl-when">Se abre el 21 de diciembre de 2026</p>' +
        '<p class="sl-count" data-sl="count"></p>' +
        '<p class="sl-lead">Una serpiente que sale de tu pantalla y entra en la de otra persona. Hasta ese día no se puede enlazar ni jugar.</p>' +
        '<div class="sl-cards">' +
        '<section><h3>Llevar</h3><p>Arrastra un archivo, una nota, una foto o un audio encima de la serpiente. Se lo traga, cruza el borde y lo escupe en el otro escritorio.</p></section>' +
        '<section><h3>Dibujar</h3><p>Cada persona pinta en su extremo. El trazo sigue a la serpiente, así que una línea puede empezar aquí y terminar en la otra pantalla.</p></section>' +
        '<section><h3>Duelo</h3><p>Dos cabezas y un solo cuerpo. Quien llega antes al borde del otro gana.</p></section>' +
        '</div>' +
        '<p class="sl-until">El 21, a las 00:00 (hora de España), una persona crea un código de cuatro letras y la otra lo escribe. La serpiente cruza de un escritorio al otro. Se abre sola.</p>' +
        '</div></div>';
      var countEl = body.querySelector('[data-sl="count"]');
      function tick() {
        if (dead) return;
        var left = OPENS_MS - (Date.now() + skew);
        if (countEl) countEl.textContent = left > 0 ? 'Faltan ' + formatLeft(left) : 'Ya es la hora. Abriendo…';
        if (left <= 0) {
          stopTimer();
          decide();
        }
      }
      tick();
      timer = setInterval(tick, 1000);
    }

    function decide() {
      fetch('/api/snake-link/status', { credentials: 'same-origin' }).then(function (res) {
        return res.json();
      }).then(function (status) {
        if (dead) return;
        if (status && status.open === true) showApp();
        else showExplainer(status || { opens: OPENS });
      }).catch(function () {
        if (dead) return;
        if (Date.now() >= OPENS_MS) showApp();
        else showExplainer({ opens: OPENS, now: new Date().toISOString() });
      });
    }

    function showApp() {
      stopTimer();
      if (app) return;
      app = mountApp(body);
    }

    showLoading();
    decide();
    return function () {
      dead = true;
      stopTimer();
      if (app) { try { app.destroy(); } catch (e) {} app = null; }
    };
  }

  function formatLeft(ms) {
    var s = Math.max(0, Math.floor(ms / 1000));
    var d = Math.floor(s / 86400);
    var h = Math.floor((s % 86400) / 3600);
    var m = Math.floor((s % 3600) / 60);
    var sec = s % 60;
    var clock = h + ' h ' + m + ' min ' + sec + ' s';
    if (d <= 0) return clock;
    return (d === 1 ? '1 día' : d + ' días') + ', ' + clock;
  }

  function mountApp(body) {
    body.innerHTML =
      '<div class="sl-root">' +
      '<div class="sl-top">' +
      '<img class="sl-mark" src="' + ICON + '" alt="">' +
      '<div class="sl-top-text"><strong>Snake Link</strong><span class="sl-status" data-sl="status">Sin enlace. Mueve la serpiente en tu pantalla.</span></div>' +
      '<button type="button" class="sl-btn" data-act="create">Crear enlace</button>' +
      '<span class="sl-code" data-sl="code" hidden></span>' +
      '<button type="button" class="sl-btn" data-act="copy" hidden>Copiar</button>' +
      '<input class="sl-in" data-sl="join" maxlength="4" placeholder="código" autocomplete="off" autocapitalize="characters" spellcheck="false">' +
      '<button type="button" class="sl-btn" data-act="join">Unirme</button>' +
      '</div>' +
      '<div class="sl-modes">' +
      '<button type="button" class="sl-btn sl-mode is-on" data-act="mode" data-mode="carry">Llevar</button>' +
      '<button type="button" class="sl-btn sl-mode" data-act="mode" data-mode="draw">Dibujar</button>' +
      '<button type="button" class="sl-btn sl-mode" data-act="mode" data-mode="duel">Duelo</button>' +
      '<span class="sl-hint" data-sl="hint"></span>' +
      '</div>' +
      '<div class="sl-stage"><canvas data-sl="cv" tabindex="0"></canvas></div>' +
      '<div class="sl-dock" data-sl="dock"></div>' +
      '</div>';

    var root = body.querySelector('.sl-root');
    var statusEl = body.querySelector('[data-sl="status"]');
    var codeEl = body.querySelector('[data-sl="code"]');
    var copyBtn = body.querySelector('[data-act="copy"]');
    var joinInput = body.querySelector('[data-sl="join"]');
    var hintEl = body.querySelector('[data-sl="hint"]');
    var cv = body.querySelector('[data-sl="cv"]');
    var dock = body.querySelector('[data-sl="dock"]');
    var ctx = cv.getContext('2d');

    var link = { code: '', ws: null, side: 0, peer: false, peerName: '' };
    var mode = 'carry';
    var snake = { x: 0.35, y: 0.5, a: 0, trail: [], owner: 0 };
    var duel = { me: null, peer: null, winner: null };
    var strokes = [];
    var strokeSeq = 0;
    var parcel = null;
    var filePick = null;
    var noteDraft = '';
    var parcelShown = false;
    var heard = 0;
    var keys = { left: false, right: false };
    var steerTo = null;
    var drawing = false;
    var paintSnake = false;
    var inkColor = PAL[0];
    var bursts = [];
    var last = performance.now();
    var lastSend = 0;
    var raf = 0;
    var stopped = false;
    var audioCtx = null;

    function setStatus(text) { if (statusEl) statusEl.textContent = text; }

    function hintFor() {
      if (mode === 'draw') return 'Arrastra para pintar en tu mitad. Con «Pintar con la serpiente» el trazo cruza al otro escritorio.';
      if (mode === 'duel') return 'Dos cabezas, un cuerpo. Llega al borde de fuera de la otra pantalla antes que la otra persona. Flechas o arrastra para girar.';
      if (link.side === 1) return 'Flechas o arrastra para girar. Sale por tu borde izquierdo y entra por el derecho de la otra persona.';
      return 'Flechas o arrastra para girar. Sale por tu borde derecho y entra por el izquierdo de la otra persona.';
    }

    function paintModes() {
      var buttons = root.querySelectorAll('[data-act="mode"]');
      for (var i = 0; i < buttons.length; i++) {
        buttons[i].classList.toggle('is-on', buttons[i].getAttribute('data-mode') === mode);
      }
      if (hintEl) hintEl.textContent = hintFor();
    }

    function paintDock() {
      if (mode === 'draw') {
        dock.innerHTML =
          '<button type="button" class="sl-btn" data-act="turn" data-dir="-1">←</button>' +
          '<button type="button" class="sl-btn" data-act="turn" data-dir="1">→</button>' +
          colorDots() +
          '<button type="button" class="sl-btn' + (paintSnake ? ' is-on' : '') + '" data-act="paint-snake">Pintar con la serpiente</button>' +
          '<button type="button" class="sl-btn" data-act="wipe">Borrar</button>';
        return;
      }
      if (mode === 'duel') {
        var msg = 'Todavía no hay ganador.';
        if (duel.winner === link.side) msg = 'Has llegado antes. Ganas.';
        else if (duel.winner != null) msg = (link.peerName || 'La otra persona') + ' ha llegado antes.';
        dock.innerHTML =
          '<button type="button" class="sl-btn" data-act="turn" data-dir="-1">←</button>' +
          '<button type="button" class="sl-btn" data-act="turn" data-dir="1">→</button>' +
          '<span class="sl-hint">' + esc(msg) + '</span>' +
          '<button type="button" class="sl-btn" data-act="again">Otra vez</button>';
        return;
      }
      var name = filePick ? filePick.name : 'ningún archivo';
      var save = parcel && onMyScreen(parcel.x) ? '<button type="button" class="sl-btn" data-act="save">Guardar</button>' : '';
      var preview = '';
      if (parcel && parcel.kind === 'note' && onMyScreen(parcel.x)) {
        preview = '<span class="sl-hint">' + esc(parcel.data.slice(0, 80)) + '</span>';
      }
      if (parcel && parcel.kind === 'audio' && onMyScreen(parcel.x) && parcel.data.indexOf('data:audio') === 0) {
        preview = '<audio controls src="' + esc(parcel.data) + '" style="height:32px;max-width:180px"></audio>';
      }
      dock.innerHTML =
        '<button type="button" class="sl-btn" data-act="turn" data-dir="-1">←</button>' +
        '<button type="button" class="sl-btn" data-act="turn" data-dir="1">→</button>' +
        '<button type="button" class="sl-btn" data-act="pick">Elegir archivo</button>' +
        '<input class="sl-file" type="file" data-sl="file">' +
        '<span class="sl-hint">' + esc(name) + '</span>' +
        '<input class="sl-in" data-sl="note" placeholder="una nota" maxlength="400">' +
        '<button type="button" class="sl-btn" data-act="swallow">Tragar</button>' +
        '<button type="button" class="sl-btn" data-act="spit">Escupir</button>' +
        save + preview;
      var noteEl = dock.querySelector('[data-sl="note"]');
      if (noteEl) noteEl.value = noteDraft;
      parcelShown = !!(parcel && onMyScreen(parcel.x));
    }

    function colorDots() {
      var html = '';
      for (var i = 0; i < PAL.length; i++) {
        html += '<button type="button" class="sl-btn sl-dot' + (PAL[i] === inkColor ? ' is-on' : '') + '" data-act="color" data-color="' + PAL[i] + '" style="background:' + PAL[i] + '"></button>';
      }
      return html;
    }

    function onMyScreen(x) { return x >= link.side && x < link.side + 1; }

    function showCode(code) {
      link.code = code;
      codeEl.hidden = false;
      copyBtn.hidden = false;
      codeEl.textContent = code;
    }

    function send(msg) {
      if (!link.ws || link.ws.readyState !== 1) return;
      try { link.ws.send(JSON.stringify(msg)); } catch (e) {}
    }

    function packTrail(tr) {
      var out = [];
      var step = tr.length > 60 ? Math.ceil(tr.length / 60) : 1;
      for (var i = 0; i < tr.length; i += step) out.push([round4(tr[i].x), round4(tr[i].y)]);
      if (tr.length && (out.length === 0 || out[out.length - 1][0] !== round4(tr[tr.length - 1].x))) {
        out.push([round4(tr[tr.length - 1].x), round4(tr[tr.length - 1].y)]);
      }
      return out;
    }

    function unpack(arr) {
      var out = [];
      if (!arr) return out;
      for (var i = 0; i < arr.length; i++) out.push({ x: +arr[i][0], y: +arr[i][1] });
      return out;
    }

    function sendSync() {
      send({
        t: 'sync',
        mode: mode,
        snake: { x: round4(snake.x), y: round4(snake.y), a: round4(snake.a), owner: snake.owner, trail: packTrail(snake.trail) },
        strokes: strokes.slice(-20).map(function (s) {
          return { id: s.id, color: s.color, pts: s.pts.slice(-40).map(function (p) { return [round4(p.x), round4(p.y)]; }) };
        })
      });
      if (parcel) send(parcelMsg());
    }

    function parcelMsg() {
      return {
        t: 'parcel',
        id: parcel.id,
        name: parcel.name,
        kind: parcel.kind,
        data: parcel.data,
        carried: !!parcel.carried,
        x: round4(parcel.x),
        y: round4(parcel.y)
      };
    }

    function connect(code) {
      if (link.ws) { try { link.ws.close(); } catch (e) {} link.ws = null; }
      var proto = location.protocol === 'https:' ? 'wss://' : 'ws://';
      var ws = new WebSocket(proto + location.host + '/api/snake-link/ws?code=' + encodeURIComponent(code));
      link.ws = ws;
      setStatus('Conectando…');
      ws.onmessage = function (ev) {
        var msg;
        try { msg = JSON.parse(ev.data); } catch (e) { return; }
        onNet(msg);
      };
      ws.onclose = function () {
        if (link.ws !== ws) return;
        link.ws = null;
        link.peer = false;
        if (snake.owner !== link.side) snake.owner = link.side;
        setStatus(link.code ? 'El enlace se ha cerrado. Crea otro o únete de nuevo.' : 'Sin enlace.');
      };
      ws.onerror = function () { setStatus('No se ha podido conectar.'); };
    }

    function onNet(msg) {
      if (!msg || typeof msg !== 'object') return;
      if (msg.t === 'error') {
        setStatus(String(msg.error || 'No se ha podido entrar'));
        if (String(msg.error || '').indexOf('21 de diciembre') >= 0) return;
        return;
      }
      if (msg.t === 'welcome') {
        link.side = msg.side === 1 ? 1 : 0;
        if (link.side !== 0) {
          snake.owner = 0;
          snake.trail = [];
          snake.x = 1.55;
          snake.y = 0.5;
          snake.a = Math.PI;
        } else {
          snake.owner = 0;
        }
        showCode(link.code);
        setStatus('Código ' + link.code + '. Esperando a la otra persona.');
        paintModes();
        paintDock();
        return;
      }
      if (msg.t === 'peer') {
        link.peer = true;
        link.peerName = String(msg.name || 'Alguien');
        setStatus('Enlazado con ' + link.peerName);
        if (link.side === 0) sendSync();
        maybeHandoff();
        return;
      }
      if (msg.t === 'bye') {
        link.peer = false;
        link.peerName = '';
        if (snake.owner !== link.side) {
          snake.owner = link.side;
        }
        setStatus('La otra persona se ha ido. El código ' + link.code + ' sigue valiendo.');
        return;
      }
      if (msg.t === 'sync' && link.side !== 0) {
        if (msg.mode) setMode(msg.mode, true);
        if (msg.snake) {
          snake.x = +msg.snake.x; snake.y = +msg.snake.y; snake.a = +msg.snake.a;
          snake.owner = +msg.snake.owner;
          snake.trail = unpack(msg.snake.trail);
        }
        if (msg.strokes) {
          strokes = msg.strokes.map(function (s) {
            return { id: String(s.id || ''), color: String(s.color || '#fff'), pts: unpack(s.pts) };
          });
        }
        paintDock();
        return;
      }
      if (msg.t === 'snake' && snake.owner !== link.side) {
        heard = performance.now();
        snake.x = +msg.x; snake.y = +msg.y; snake.a = +msg.a;
        snake.owner = +msg.owner;
        snake.trail = unpack(msg.trail);
        if (parcel && msg.pid === parcel.id && msg.px != null) {
          parcel.x = +msg.px; parcel.y = +msg.py; parcel.carried = true;
        }
        return;
      }
      if (msg.t === 'handoff' && +msg.owner === link.side) {
        heard = performance.now();
        if (snake.owner === link.side) return;
        snake.x = +msg.x; snake.y = +msg.y; snake.a = +msg.a;
        snake.owner = link.side;
        snake.trail = unpack(msg.trail);
        if (parcel && msg.pid === parcel.id) { parcel.x = snake.x; parcel.y = snake.y; parcel.carried = true; }
        burstAt(snake.x, snake.y);
        blip(660);
        return;
      }
      if (msg.t === 'mode') { setMode(msg.mode, true); return; }
      if (msg.t === 'ink') { addInk(msg, true); return; }
      if (msg.t === 'wipe') { strokes = []; return; }
      if (msg.t === 'parcel') { adoptParcel(msg); paintDock(); return; }
      if (msg.t === 'spit') {
        if (parcel && parcel.id === msg.id) {
          parcel.carried = false;
          parcel.x = +msg.x; parcel.y = +msg.y;
          paintDock();
        }
        return;
      }
      if (msg.t === 'duel') {
        duel.peer = { x: +msg.x, y: +msg.y, a: +msg.a, trail: unpack(msg.trail) };
        return;
      }
      if (msg.t === 'win') {
        var at = +msg.at || 0;
        if (duel.winner == null || at < (duel.winAt || Infinity) || (at === duel.winAt && +msg.side < duel.winner)) {
          duel.winner = +msg.side;
          duel.winAt = at;
          paintDock();
        }
        return;
      }
      if (msg.t === 'again') { resetDuel(true); return; }
    }

    function adoptParcel(msg) {
      var kind = msg.kind === 'note' || msg.kind === 'image' || msg.kind === 'audio' ? msg.kind : 'file';
      var data = kind === 'note' ? String(msg.data || '').slice(0, 4000) : String(msg.data || '');
      if (kind !== 'note') {
        if (data.indexOf('data:') !== 0 || data.length > 800000) return;
      }
      parcel = {
        id: String(msg.id || ''),
        name: String(msg.name || 'archivo').slice(0, 120),
        kind: kind,
        data: data,
        carried: !!msg.carried,
        x: +msg.x,
        y: +msg.y
      };
    }

    function createRoom() {
      setStatus('Creando el enlace…');
      fetch('/api/snake-link/room', { method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json' }, body: '{}' })
        .then(function (res) { return res.json().then(function (data) { return { ok: res.ok, status: res.status, data: data }; }); })
        .then(function (res) {
          if (res.status === 403) { setStatus('Snake Link se abre el 21 de diciembre de 2026'); return; }
          if (!res.ok || !res.data || !res.data.code) { setStatus((res.data && (res.data.detail || res.data.error)) || 'No se ha podido crear el enlace'); return; }
          showCode(res.data.code);
          connect(res.data.code);
        })
        .catch(function () { setStatus('No se ha podido crear el enlace'); });
    }

    function joinRoom() {
      var code = String(joinInput.value || '').toUpperCase().replace(/[^ABCDEFGHJKMNPQRSTUVWXYZ23456789]/g, '').slice(0, 4);
      if (code.length !== 4) { setStatus('El código tiene 4 letras.'); return; }
      showCode(code);
      connect(code);
    }

    function setMode(next, fromNet) {
      if (next !== 'carry' && next !== 'draw' && next !== 'duel') return;
      mode = next;
      if (mode === 'duel') resetDuel(true);
      if (!fromNet) send({ t: 'mode', mode: mode });
      paintModes();
      paintDock();
    }

    function resetDuel(silent) {
      duel.me = { x: link.side === 0 ? 0.18 : 1.82, y: 0.5, a: link.side === 0 ? 0 : Math.PI, trail: [] };
      duel.peer = null;
      duel.winner = null;
      if (!silent) send({ t: 'again' });
      paintDock();
    }

    function maybeHandoff() {
      if (mode === 'duel' || !link.peer) return;
      if (snake.owner !== link.side) return;
      var other = -1;
      if (link.side === 0 && snake.x >= 1.02) other = 1;
      if (link.side === 1 && snake.x <= 0.98) other = 0;
      if (other < 0) return;
      snake.owner = other;
      send({
        t: 'handoff',
        x: round4(snake.x), y: round4(snake.y), a: round4(snake.a),
        owner: other, trail: packTrail(snake.trail),
        pid: parcel && parcel.carried ? parcel.id : null
      });
      burstAt(snake.x, snake.y);
      blip(520);
    }

    function pushTrail(tr, x, y) {
      var lastPt = tr[tr.length - 1];
      if (!lastPt || Math.hypot(x - lastPt.x, y - lastPt.y) > 0.012) tr.push({ x: x, y: y });
      if (tr.length > 90) tr.shift();
    }

    function turnAngle(a, dt) {
      if (keys.left) a -= 2.6 * dt;
      else if (keys.right) a += 2.6 * dt;
      else if (steerTo != null) {
        var d = steerTo - a;
        while (d > Math.PI) d -= Math.PI * 2;
        while (d < -Math.PI) d += Math.PI * 2;
        var max = 3.2 * dt;
        if (d > max) d = max;
        if (d < -max) d = -max;
        a += d;
      }
      return a;
    }

    function bounce(body, duelMode) {
      if (body.y < 0.06) { body.y = 0.06; body.a = -body.a; }
      if (body.y > 0.94) { body.y = 0.94; body.a = -body.a; }
      if (duelMode) return;
      var minX = link.side === 1 && !link.peer ? 1.02 : 0.04;
      var maxX = link.side === 0 && !link.peer ? 0.98 : 1.96;
      if (body.x < minX) { body.x = minX; body.a = Math.PI - body.a; }
      if (body.x > maxX) { body.x = maxX; body.a = Math.PI - body.a; }
    }

    function step(dt) {
      if (mode === 'duel') {
        if (!duel.me) resetDuel(true);
        if (duel.winner == null) {
          duel.me.a = turnAngle(duel.me.a, dt);
          var sp = 0.42;
          duel.me.x += Math.cos(duel.me.a) * sp * dt;
          duel.me.y += Math.sin(duel.me.a) * sp * dt;
          bounce(duel.me, true);
          if (duel.me.x < 0.04) { duel.me.x = 0.04; duel.me.a = Math.PI - duel.me.a; }
          if (duel.me.x > 1.96) { duel.me.x = 1.96; duel.me.a = Math.PI - duel.me.a; }
          pushTrail(duel.me.trail, duel.me.x, duel.me.y);
          if (link.side === 0 && duel.me.x >= 1.92) claimWin();
          if (link.side === 1 && duel.me.x <= 0.08) claimWin();
        }
        return;
      }
      if (snake.owner !== link.side && link.ws) {
        if (!(heard && performance.now() - heard > 1500 && onMyScreen(snake.x))) return;
        snake.owner = link.side;
      }
      snake.a = turnAngle(snake.a, dt);
      var speed = 0.26;
      snake.x += Math.cos(snake.a) * speed * dt;
      snake.y += Math.sin(snake.a) * speed * dt;
      bounce(snake, false);
      pushTrail(snake.trail, snake.x, snake.y);
      if (parcel && parcel.carried) { parcel.x = snake.x; parcel.y = snake.y; }
      if (mode === 'draw' && paintSnake) layInk(snake.x, snake.y);
      maybeHandoff();
    }

    function claimWin() {
      if (duel.winner != null) return;
      duel.winner = link.side;
      duel.winAt = Date.now();
      send({ t: 'win', side: link.side, at: duel.winAt });
      blip(880);
      paintDock();
    }

    function layInk(x, y) {
      var cur = strokes[strokes.length - 1];
      if (!cur || cur.id.indexOf('snake-' + link.side) !== 0 || cur.done) {
        cur = { id: 'snake-' + link.side + '-' + (++strokeSeq), color: inkColor, pts: [], done: false };
        strokes.push(cur);
        send({ t: 'ink', id: cur.id, color: cur.color, x: round4(x), y: round4(y), start: true });
      }
      var prev = cur.pts[cur.pts.length - 1];
      if (prev && Math.hypot(x - prev.x, y - prev.y) < 0.01) return;
      cur.pts.push({ x: x, y: y });
      if (cur.pts.length > 400) cur.pts.shift();
      send({ t: 'ink', id: cur.id, color: cur.color, x: round4(x), y: round4(y), start: false });
    }

    function addInk(msg, fromNet) {
      var id = String(msg.id || '');
      var found = null;
      for (var i = 0; i < strokes.length; i++) if (strokes[i].id === id) found = strokes[i];
      if (!found) {
        found = { id: id, color: String(msg.color || '#fff'), pts: [] };
        strokes.push(found);
        if (strokes.length > 40) strokes.shift();
      }
      found.pts.push({ x: +msg.x, y: +msg.y });
      if (!fromNet) send(msg);
    }

    function burstAt(x, y) { bursts.push({ x: x, y: y, t: 0 }); }

    function blip(freq) {
      try {
        var AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return;
        if (!audioCtx) audioCtx = new AC();
        var o = audioCtx.createOscillator();
        var g = audioCtx.createGain();
        o.type = 'sine';
        o.frequency.value = freq;
        g.gain.value = 0.03;
        o.connect(g); g.connect(audioCtx.destination);
        o.start();
        g.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + 0.15);
        o.stop(audioCtx.currentTime + 0.16);
      } catch (e) {}
    }

    function worldFromEvent(e) {
      var r = cv.getBoundingClientRect();
      var px = (e.clientX - r.left) / Math.max(1, r.width);
      var py = (e.clientY - r.top) / Math.max(1, r.height);
      return { x: link.side + px, y: py };
    }

    function frame(now) {
      if (stopped) return;
      var dt = Math.min(0.05, (now - last) / 1000);
      if (!isFinite(dt) || dt < 0) dt = 0.016;
      last = now;
      step(dt);
      for (var i = bursts.length - 1; i >= 0; i--) {
        bursts[i].t += dt;
        if (bursts[i].t > 0.7) bursts.splice(i, 1);
      }
      draw();
      syncDock();
      if (now - lastSend > 100) {
        lastSend = now;
        if (mode === 'duel' && duel.me) {
          send({ t: 'duel', x: round4(duel.me.x), y: round4(duel.me.y), a: round4(duel.me.a), trail: packTrail(duel.me.trail) });
        } else if (link.peer && snake.owner !== link.side && !onMyScreen(snake.x) && now - heard > 400) {
          send({
            t: 'handoff',
            x: round4(snake.x), y: round4(snake.y), a: round4(snake.a),
            owner: snake.owner, trail: packTrail(snake.trail),
            pid: parcel && parcel.carried ? parcel.id : null
          });
        } else if (snake.owner === link.side || !link.ws) {
          send({
            t: 'snake',
            x: round4(snake.x), y: round4(snake.y), a: round4(snake.a),
            owner: snake.owner, trail: packTrail(snake.trail),
            pid: parcel && parcel.carried ? parcel.id : null,
            px: parcel && parcel.carried ? round4(parcel.x) : null,
            py: parcel && parcel.carried ? round4(parcel.y) : null
          });
        }
      }
      raf = requestAnimationFrame(frame);
    }

    function resize() {
      var r = cv.getBoundingClientRect();
      var dpr = Math.min(2, window.devicePixelRatio || 1);
      var w = Math.max(2, Math.round(r.width * dpr));
      var h = Math.max(2, Math.round(r.height * dpr));
      if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
    }

    function W(wx, wy) {
      return [(wx - link.side) * cv.width, wy * cv.height];
    }

    function draw() {
      resize();
      var w = cv.width, h = cv.height;
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = '#07140c';
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = 'rgba(120,255,150,0.06)';
      ctx.lineWidth = 1;
      for (var gx = 0; gx <= 8; gx++) {
        ctx.beginPath(); ctx.moveTo(w * gx / 8, 0); ctx.lineTo(w * gx / 8, h); ctx.stroke();
      }
      var x0 = link.side === 0 ? w - w * 0.08 : 0;
      var x1 = link.side === 0 ? w : w * 0.08;
      var grad = ctx.createLinearGradient(x0, 0, x1, 0);
      grad.addColorStop(0, link.side === 0 ? 'rgba(80,255,120,0)' : 'rgba(120,255,150,0.28)');
      grad.addColorStop(1, link.side === 0 ? 'rgba(120,255,150,0.28)' : 'rgba(80,255,120,0)');
      ctx.fillStyle = grad;
      ctx.fillRect(link.side === 0 ? w - w * 0.08 : 0, 0, w * 0.08, h);
      ctx.fillStyle = 'rgba(216,255,106,0.85)';
      ctx.font = Math.max(12, h * 0.035) + 'px system-ui,sans-serif';
      ctx.textAlign = link.side === 0 ? 'right' : 'left';
      ctx.fillText(link.side === 0 ? 'hacia la otra pantalla' : 'desde la otra pantalla', link.side === 0 ? w - 12 : 12, h - 18);

      for (var s = 0; s < strokes.length; s++) drawStroke(strokes[s]);
      if (mode === 'duel') {
        drawDuel();
      } else {
        drawBody(snake.trail, snake, '#d8ff6a');
      }
      if (parcel) drawParcel();
      drawBursts();
    }

    function syncDock() {
      if (mode !== 'carry') return;
      var here = !!(parcel && onMyScreen(parcel.x));
      if (here === parcelShown) return;
      parcelShown = here;
      paintDock();
    }

    function drawStroke(stroke) {
      if (!stroke.pts || stroke.pts.length < 2) return;
      ctx.strokeStyle = stroke.color || '#fff';
      ctx.lineWidth = Math.max(3, cv.height * 0.012);
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.globalAlpha = 0.9;
      ctx.beginPath();
      var p0 = W(stroke.pts[0].x, stroke.pts[0].y);
      ctx.moveTo(p0[0], p0[1]);
      for (var i = 1; i < stroke.pts.length; i++) {
        var p = W(stroke.pts[i].x, stroke.pts[i].y);
        ctx.lineTo(p[0], p[1]);
      }
      ctx.stroke();
      ctx.globalAlpha = 1;
    }

    function drawBody(trail, head, headColor) {
      ctx.lineCap = 'round';
      for (var i = 1; i < trail.length; i++) {
        var a = W(trail[i - 1].x, trail[i - 1].y);
        var b = W(trail[i].x, trail[i].y);
        ctx.strokeStyle = PAL[i % PAL.length];
        ctx.globalAlpha = 0.45 + 0.55 * (i / trail.length);
        ctx.lineWidth = Math.max(12, cv.height * (0.028 + 0.04 * (i / trail.length)));
        ctx.beginPath();
        ctx.moveTo(a[0], a[1]);
        ctx.lineTo(b[0], b[1]);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
      if (!head) return;
      var h = W(head.x, head.y);
      var rad = Math.max(18, cv.height * 0.05);
      ctx.fillStyle = headColor;
      ctx.beginPath();
      ctx.arc(h[0], h[1], rad, 0, Math.PI * 2);
      ctx.fill();
      var ex = h[0] + Math.cos(head.a) * rad * 0.45;
      var ey = h[1] + Math.sin(head.a) * rad * 0.45;
      ctx.fillStyle = '#102016';
      ctx.beginPath();
      ctx.arc(ex, ey, rad * 0.22, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#ff4d6a';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(h[0] + Math.cos(head.a) * rad, h[1] + Math.sin(head.a) * rad);
      ctx.lineTo(h[0] + Math.cos(head.a) * rad * 1.7, h[1] + Math.sin(head.a) * rad * 1.7);
      ctx.stroke();
    }

    function drawDuel() {
      if (duel.me && duel.peer) {
        var a = W(duel.me.x, duel.me.y);
        var b = W(duel.peer.x, duel.peer.y);
        ctx.strokeStyle = 'rgba(216,255,106,0.85)';
        ctx.lineWidth = Math.max(8, cv.height * 0.02);
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(a[0], a[1]);
        ctx.lineTo(b[0], b[1]);
        ctx.stroke();
      }
      if (duel.peer) drawBody(duel.peer.trail || [], duel.peer, '#ff7ad9');
      if (duel.me) drawBody(duel.me.trail || [], duel.me, '#d8ff6a');
      if (duel.winner != null) {
        ctx.fillStyle = 'rgba(5,8,6,0.55)';
        ctx.fillRect(0, cv.height * 0.38, cv.width, cv.height * 0.24);
        ctx.fillStyle = '#d8ff6a';
        ctx.textAlign = 'center';
        ctx.font = '700 ' + Math.max(18, cv.height * 0.06) + 'px system-ui,sans-serif';
        ctx.fillText(duel.winner === link.side ? 'Has llegado antes' : 'Ha llegado antes la otra persona', cv.width / 2, cv.height * 0.52);
      }
    }

    function drawParcel() {
      var p = W(parcel.x, parcel.y);
      var rw = Math.max(54, cv.width * 0.08);
      var rh = Math.max(28, cv.height * 0.06);
      ctx.fillStyle = 'rgba(216,255,106,0.92)';
      roundRect(p[0] - rw / 2, p[1] - rh - 8, rw, rh, 8);
      ctx.fill();
      ctx.fillStyle = '#102016';
      ctx.textAlign = 'center';
      ctx.font = Math.max(10, rh * 0.38) + 'px system-ui,sans-serif';
      var label = parcel.name || 'algo';
      if (label.length > 14) label = label.slice(0, 13) + '…';
      ctx.fillText(label, p[0], p[1] - 8 - rh * 0.35);
      if (parcel.kind === 'image' && parcel.data.indexOf('data:image') === 0) {
        drawThumb(parcel, p[0], p[1]);
      }
    }

    var thumbCache = {};
    function drawThumb(item, x, y) {
      var img = thumbCache[item.id];
      if (!img) {
        img = new Image();
        img.src = item.data;
        thumbCache[item.id] = img;
      }
      if (!img.complete || !img.naturalWidth) return;
      var tw = Math.max(36, cv.width * 0.06);
      ctx.drawImage(img, x - tw / 2, y + 6, tw, tw);
    }

    function roundRect(x, y, w, h, r) {
      ctx.beginPath();
      ctx.moveTo(x + r, y);
      ctx.arcTo(x + w, y, x + w, y + h, r);
      ctx.arcTo(x + w, y + h, x, y + h, r);
      ctx.arcTo(x, y + h, x, y, r);
      ctx.arcTo(x, y, x + w, y, r);
      ctx.closePath();
    }

    function drawBursts() {
      for (var i = 0; i < bursts.length; i++) {
        var b = bursts[i];
        var p = W(b.x, b.y);
        var alpha = 1 - b.t / 0.7;
        ctx.strokeStyle = 'rgba(140,255,160,' + alpha + ')';
        ctx.lineWidth = 3;
        for (var k = 1; k <= 3; k++) {
          ctx.beginPath();
          ctx.arc(p[0], p[1], (8 + k * 12) * (0.5 + b.t), -0.8, 0.8);
          ctx.stroke();
        }
      }
    }

    function swallowNoteOrFile() {
      var noteEl = dock.querySelector('[data-sl="note"]');
      var note = noteEl ? String(noteEl.value || '').trim() : '';
      if (filePick) {
        readFile(filePick);
        return;
      }
      if (!note) { setStatus('Elige un archivo o escribe una nota.'); return; }
      parcel = { id: 'p' + Date.now(), name: 'nota', kind: 'note', data: note.slice(0, 4000), carried: true, x: headPos().x, y: headPos().y };
      send(parcelMsg());
      burstAt(parcel.x, parcel.y);
      blip(740);
      filePick = null;
      noteDraft = '';
      paintDock();
      setStatus('La serpiente se ha tragado la nota.');
    }

    function readFile(file) {
      if (!file) return;
      if (file.size > MAX_FILE) { setStatus('Ese archivo es demasiado grande (máximo 500 KB).'); return; }
      var reader = new FileReader();
      reader.onload = function () {
        var data = String(reader.result || '');
        var kind = 'file';
        if (file.type.indexOf('image/') === 0) kind = 'image';
        else if (file.type.indexOf('audio/') === 0) kind = 'audio';
        var hp = headPos();
        parcel = { id: 'p' + Date.now(), name: file.name || 'archivo', kind: kind, data: data, carried: true, x: hp.x, y: hp.y };
        send(parcelMsg());
        burstAt(hp.x, hp.y);
        blip(740);
        filePick = null;
        paintDock();
        setStatus('La serpiente se ha tragado «' + parcel.name + '».');
      };
      reader.readAsDataURL(file);
    }

    function headPos() {
      if (mode === 'duel' && duel.me) return { x: duel.me.x, y: duel.me.y };
      return { x: snake.x, y: snake.y };
    }

    function spit() {
      if (!parcel || !parcel.carried) { setStatus('La serpiente no lleva nada.'); return; }
      parcel.carried = false;
      parcel.x = headPos().x;
      parcel.y = headPos().y;
      send({ t: 'spit', id: parcel.id, x: round4(parcel.x), y: round4(parcel.y) });
      paintDock();
      setStatus('Lo ha escupido.');
    }

    function saveParcel() {
      if (!parcel) return;
      if (parcel.kind === 'note') {
        var blob = new Blob([parcel.data], { type: 'text/plain' });
        var url = URL.createObjectURL(blob);
        download(url, 'nota.txt');
        return;
      }
      download(parcel.data, parcel.name || 'snake-link');
    }

    function download(url, name) {
      var a = document.createElement('a');
      a.href = url;
      a.download = name;
      document.body.appendChild(a);
      a.click();
      a.remove();
    }

    function onClick(e) {
      var b = e.target.closest('[data-act]');
      if (!b || !root.contains(b)) return;
      var act = b.getAttribute('data-act');
      if (act === 'create') createRoom();
      else if (act === 'join') joinRoom();
      else if (act === 'copy') copyCode();
      else if (act === 'mode') setMode(b.getAttribute('data-mode'), false);
      else if (act === 'pick') { var input = dock.querySelector('[data-sl="file"]'); if (input) input.click(); }
      else if (act === 'swallow') swallowNoteOrFile();
      else if (act === 'spit') spit();
      else if (act === 'save') saveParcel();
      else if (act === 'wipe') { strokes = []; send({ t: 'wipe' }); }
      else if (act === 'paint-snake') { paintSnake = !paintSnake; if (!paintSnake) endSnakeInk(); paintDock(); }
      else if (act === 'color') { inkColor = b.getAttribute('data-color') || inkColor; endSnakeInk(); paintDock(); }
      else if (act === 'again') resetDuel(false);
      else if (act === 'turn') { /* se mantiene con pointerdown */ }
    }

    function endSnakeInk() {
      var cur = strokes[strokes.length - 1];
      if (cur && cur.id.indexOf('snake-' + link.side) === 0) cur.done = true;
    }

    function copyCode() {
      if (!link.code) return;
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(link.code).then(function () { setStatus('Código copiado: ' + link.code); }, function () { setStatus('El código es ' + link.code); });
      } else setStatus('El código es ' + link.code);
    }

    function onKey(e, down) {
      if (stopped || !document.body.contains(root)) return;
      var win = document.getElementById('win-snake-link');
      if (!win || win.classList.contains('minimized')) return;
      var tag = e.target && e.target.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      if (!win.contains(document.activeElement) && !win.contains(e.target)) return;
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') { keys.left = down; e.preventDefault(); }
      if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') { keys.right = down; e.preventDefault(); }
    }
    function onKeyDown(e) { onKey(e, true); }
    function onKeyUp(e) { onKey(e, false); }

    function onTurnDown(e) {
      var b = e.target.closest('[data-act="turn"]');
      if (!b) return;
      e.preventDefault();
      keys.left = b.getAttribute('data-dir') === '-1';
      keys.right = b.getAttribute('data-dir') === '1';
    }
    function onTurnUp() { keys.left = false; keys.right = false; }

    function onPointerDown(e) {
      cv.focus();
      var world = worldFromEvent(e);
      if (mode === 'draw') {
        drawing = true;
        var id = 'd' + link.side + '-' + (++strokeSeq);
        var stroke = { id: id, color: inkColor, pts: [{ x: world.x, y: world.y }] };
        strokes.push(stroke);
        send({ t: 'ink', id: id, color: inkColor, x: round4(world.x), y: round4(world.y), start: true });
      } else {
        steerTo = Math.atan2(world.y - headPos().y, world.x - headPos().x);
      }
    }
    function onPointerMove(e) {
      var world = worldFromEvent(e);
      if (mode === 'draw' && drawing) {
        var cur = strokes[strokes.length - 1];
        if (!cur) return;
        var prevInk = cur.pts[cur.pts.length - 1];
        if (prevInk && Math.hypot(world.x - prevInk.x, world.y - prevInk.y) < 0.008) return;
        cur.pts.push({ x: world.x, y: world.y });
        send({ t: 'ink', id: cur.id, color: cur.color, x: round4(world.x), y: round4(world.y), start: false });
      } else if (e.buttons) {
        steerTo = Math.atan2(world.y - headPos().y, world.x - headPos().x);
      }
    }
    function onPointerUp() { drawing = false; steerTo = null; }

    function onDrop(e) {
      e.preventDefault();
      var f = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
      if (!f) return;
      filePick = f;
      if (mode !== 'carry') setMode('carry', false);
      else paintDock();
      setStatus('Ya está «' + f.name + '». Pulsa Tragar.');
    }

    root.addEventListener('click', onClick);
    root.addEventListener('pointerdown', onTurnDown);
    window.addEventListener('pointerup', onTurnUp);
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    cv.addEventListener('pointerdown', onPointerDown);
    cv.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    root.addEventListener('dragover', function (e) { e.preventDefault(); });
    root.addEventListener('drop', onDrop);
    dock.addEventListener('input', function (e) {
      if (e.target && e.target.getAttribute('data-sl') === 'note') noteDraft = e.target.value;
    });
    dock.addEventListener('change', function (e) {
      if (e.target && e.target.getAttribute('data-sl') === 'file' && e.target.files && e.target.files[0]) {
        filePick = e.target.files[0];
        paintDock();
        setStatus('Archivo listo: ' + filePick.name + '. Pulsa Tragar.');
      }
    });

    paintModes();
    paintDock();
    pushTrail(snake.trail, snake.x, snake.y);
    raf = requestAnimationFrame(frame);

    return {
      destroy: function () {
        stopped = true;
        if (raf) cancelAnimationFrame(raf);
        if (link.ws) { try { link.ws.close(); } catch (e) {} }
        window.removeEventListener('pointerup', onTurnUp);
        window.removeEventListener('pointerup', onPointerUp);
        window.removeEventListener('keydown', onKeyDown);
        window.removeEventListener('keyup', onKeyUp);
      }
    };
  }

  var def = {
    title: 'Snake Link',
    icon: '🐍',
    iconImg: ICON,
    iconImgClass: 'snake-link-logo',
    width: 960,
    height: 700,
    render: render
  };

  var tries = 0;
  function install() {
    var apps = null;
    try { apps = window.APPS || null; } catch (e) {}
    if (!apps) { if (++tries < 400) setTimeout(install, 50); return; }
    apps['snake-link'] = def;
    try {
      if (document.querySelector('#iconLayer .desktop-icon') && typeof buildIcons === 'function') buildIcons();
      if (typeof buildStartMenu === 'function' && document.querySelector('#startMenu .start-item')) buildStartMenu();
    } catch (e) {}
    try {
      if (typeof APP_OPEN_ALIASES !== 'undefined' && APP_OPEN_ALIASES) {
        APP_OPEN_ALIASES['snake-link'] = ['snake link', 'snakelink', 'enlace', 'serpiente enlace'];
      }
    } catch (e) {}
  }

  window.renderSnakeLinkApp = render;
  injectCss();
  install();
})();
