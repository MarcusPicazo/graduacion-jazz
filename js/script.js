// ¡Felicidades, Jazz! — experiencia de graduación con Mapache Mapachoso
// Flujo: portada -> gran entrada -> flores -> reconocimiento -> celebración

(function () {
  'use strict';

  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var body = document.body;
  function $(sel, root) { return (root || document).querySelector(sel); }
  function $all(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  function rand(a, b) { return a + Math.random() * (b - a); }

  /* =========================================================
     1. APLAUSOS — generados con la Web Audio API (sin archivos)
     Cada aplauso es una ráfaga corta de ruido blanco filtrada con
     paso de banda (~1–3 kHz), con ataque rápido y caída corta.
     Muchas "manos" con tiempos aleatorios y paneo estéreo aleatorio.
     ========================================================= */
  var Applause = (function () {
    var ctx = null, master = null, bus = null, bedGain = null, noise = null;
    var people = [];
    var MAX_PEOPLE = 46;
    var BASE = 0.16;            // nivel de fondo constante (suave)
    var level = 0, target = 0;  // intensidad actual / objetivo (0..1)
    var rampRate = 0.6;         // unidades por segundo
    var timer = null, lastTick = 0;
    var muted = false;
    var started = false;
    var envTimers = [];
    var canPan = false;

    function makeNoise() {
      var len = Math.floor(ctx.sampleRate * 2);
      var buf = ctx.createBuffer(1, len, ctx.sampleRate);
      var d = buf.getChannelData(0);
      for (var i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
      return buf;
    }

    function makePerson(i) {
      return {
        period: rand(0.21, 0.34),          // ritmo de aplauso de cada persona
        next: 0,
        freq: rand(1000, 2900),            // "timbre" de sus manos
        q: rand(0.9, 2.2),
        gain: rand(0.45, 1),
        pan: rand(-0.9, 0.9),
        order: Math.random(),
        id: i
      };
    }

    function init() {
      if (ctx) return ctx;
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      try { ctx = new AC({ latencyHint: 'interactive' }); } catch (e) { ctx = new AC(); }

      master = ctx.createGain();
      master.gain.value = 0;
      var comp = ctx.createDynamicsCompressor();
      comp.threshold.value = -16;
      comp.knee.value = 12;
      comp.ratio.value = 4;
      comp.attack.value = 0.003;
      comp.release.value = 0.2;
      bus = ctx.createGain();
      bus.gain.value = 0.9;
      bus.connect(comp);
      comp.connect(master);
      master.connect(ctx.destination);

      canPan = typeof ctx.createStereoPanner === 'function';
      noise = makeNoise();

      // "lecho" de sala: ruido filtrado continuo que rellena la ovación
      var bed = ctx.createBufferSource();
      bed.buffer = noise;
      bed.loop = true;
      var bedBp = ctx.createBiquadFilter();
      bedBp.type = 'bandpass';
      bedBp.frequency.value = 1700;
      bedBp.Q.value = 0.6;
      bedGain = ctx.createGain();
      bedGain.gain.value = 0;
      bed.connect(bedBp); bedBp.connect(bedGain); bedGain.connect(bus);
      bed.start();

      for (var i = 0; i < MAX_PEOPLE; i++) people.push(makePerson(i));
      people.sort(function (a, b) { return a.order - b.order; });

      document.addEventListener('visibilitychange', function () {
        if (!ctx) return;
        if (document.hidden) ctx.suspend && ctx.suspend();
        else if (started) ctx.resume && ctx.resume();
      });
      return ctx;
    }

    // iOS: permite sonar aunque el interruptor de silencio esté activo
    function unlockIOS() {
      try {
        if (navigator.audioSession) navigator.audioSession.type = 'playback';
      } catch (e) { /* no-op */ }
      try {
        var b = ctx.createBuffer(1, 1, 22050);
        var s = ctx.createBufferSource();
        s.buffer = b; s.connect(ctx.destination); s.start(0);
      } catch (e) { /* no-op */ }
    }

    function clap(t, p, amp) {
      var src = ctx.createBufferSource();
      src.buffer = noise;
      var bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.value = p.freq * rand(0.9, 1.1);
      bp.Q.value = p.q;
      var g = ctx.createGain();
      var decay = rand(0.035, 0.085);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(amp, t + 0.0025);
      g.gain.exponentialRampToValueAtTime(0.0008, t + decay);
      src.connect(bp); bp.connect(g);
      if (canPan) {
        var pan = ctx.createStereoPanner();
        pan.pan.value = Math.max(-1, Math.min(1, p.pan + rand(-0.08, 0.08)));
        g.connect(pan); pan.connect(bus);
      } else {
        g.connect(bus);
      }
      src.start(t, rand(0, 1.8), decay + 0.03);
    }

    function tick() {
      if (!ctx) return;
      var nowMs = performance.now();
      var dt = lastTick ? Math.min(0.2, (nowMs - lastTick) / 1000) : 0.04;
      lastTick = nowMs;

      if (level < target) level = Math.min(target, level + rampRate * dt);
      else if (level > target) level = Math.max(target, level - rampRate * dt);

      var t0 = ctx.currentTime;
      var horizon = t0 + 0.14;
      var active = Math.round(3 + level * (MAX_PEOPLE - 3));
      var amp = 0.1 + level * 0.12;

      bedGain.gain.setTargetAtTime(Math.max(0, level - 0.3) * 0.11, t0, 0.25);

      for (var i = 0; i < people.length; i++) {
        var p = people[i];
        if (i >= active) { p.next = 0; continue; }
        if (p.next < t0) p.next = t0 + rand(0, p.period);
        while (p.next < horizon) {
          clap(p.next, p, amp * p.gain * rand(0.7, 1));
          // al aplaudir con más ganas, el ritmo se acelera un poco
          p.next += p.period * rand(0.88, 1.12) * (1.08 - level * 0.22);
        }
      }
    }

    function start() {
      if (!init()) return;
      unlockIOS();
      if (ctx.state !== 'running' && ctx.resume) ctx.resume();
      started = true;
      if (!timer) timer = setInterval(tick, 40);
      level = 0;
      target = BASE;
      fadeTo(muted ? 0 : 1, 1.5);
    }

    function fadeTo(v, secs) {
      if (!ctx) return;
      var t = ctx.currentTime;
      master.gain.cancelScheduledValues(t);
      master.gain.setValueAtTime(master.gain.value, t);
      master.gain.linearRampToValueAtTime(v, t + (secs || 0.6));
    }

    // Sube a ovación, la sostiene y vuelve al fondo suave
    function ovation(peak, hold, release) {
      if (!ctx) return;
      envTimers.forEach(clearTimeout); envTimers = [];
      rampRate = 1.4;
      target = peak;
      envTimers.push(setTimeout(function () {
        rampRate = (peak - BASE) / (release || 4);
        target = BASE;
      }, ((peak - level) / 1.4 + (hold || 3)) * 1000));
    }

    function setMuted(m) {
      muted = m;
      if (started) fadeTo(m ? 0 : 1, m ? 0.35 : 0.8);
    }

    // un silbido de festejo, discreto
    function whistle(delay) {
      if (!ctx || muted) return;
      var t = ctx.currentTime + (delay || 0);
      var o = ctx.createOscillator();
      var g = ctx.createGain();
      o.type = 'sine';
      var f0 = rand(1900, 2300);
      o.frequency.setValueAtTime(f0, t);
      o.frequency.exponentialRampToValueAtTime(f0 * 1.45, t + 0.18);
      o.frequency.exponentialRampToValueAtTime(f0 * 1.25, t + 0.5);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.035, t + 0.05);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.55);
      var p = canPan ? ctx.createStereoPanner() : null;
      o.connect(g);
      if (p) { p.pan.value = rand(-0.7, 0.7); g.connect(p); p.connect(bus); } else g.connect(bus);
      o.start(t); o.stop(t + 0.6);
    }

    return { start: start, ovation: ovation, setMuted: setMuted, whistle: whistle, isStarted: function () { return started; } };
  })();

  /* =========================================================
     2. PARTÍCULAS — confeti, pétalos y destellos dorados
     ========================================================= */
  var FX = (function () {
    var canvas = $('#fx');
    var c = canvas.getContext('2d');
    var W = 0, H = 0, dpr = 1;
    var parts = [];
    var running = false;
    var ambient = false;
    var petalRain = 0;   // pétalos por segundo
    var lastT = 0;

    var CONFETTI = ['#cda45e', '#e8c788', '#f0dcae', '#1e3a8a', '#3b5bcc', '#2747a8', '#ffffff', '#f6f1e4'];
    var PETALS = ['#f4b6c6', '#e78aa3', '#fffdf6', '#fff6f0', '#cf3f55', '#f7c6d2'];

    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = window.innerWidth; H = window.innerHeight;
      canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
      c.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function addConfetti(x, y, vx, vy) {
      parts.push({
        k: 'c', x: x, y: y, vx: vx, vy: vy,
        w: rand(6, 11), h: rand(3, 6),
        r: rand(0, Math.PI * 2), vr: rand(-6, 6),
        flip: rand(0, Math.PI * 2), vflip: rand(5, 11),
        color: CONFETTI[(Math.random() * CONFETTI.length) | 0],
        drag: rand(0.985, 0.993), life: 0, max: rand(5, 8)
      });
    }

    function addPetal(x, y) {
      parts.push({
        k: 'p', x: x, y: y, vx: rand(-15, 15), vy: rand(30, 60),
        rx: rand(5, 8.5), ry: rand(3, 5),
        r: rand(0, Math.PI * 2), vr: rand(-1.6, 1.6),
        sway: rand(0, Math.PI * 2), vsway: rand(1.2, 2.2), amp: rand(18, 40),
        color: PETALS[(Math.random() * PETALS.length) | 0],
        life: 0, max: 14
      });
    }

    function addSpark() {
      parts.push({
        k: 's', x: rand(0, W), y: H + 10, vx: rand(-6, 6), vy: rand(-28, -14),
        size: rand(1, 2.4), tw: rand(0, Math.PI * 2), life: 0, max: rand(8, 14)
      });
    }

    function burst(x, y, count, power) {
      if (reduceMotion) count = Math.ceil(count / 8);
      power = power || 1;
      for (var i = 0; i < count; i++) {
        var a = rand(-Math.PI * 0.92, -Math.PI * 0.08);
        var sp = rand(260, 720) * power;
        addConfetti(x, y, Math.cos(a) * sp, Math.sin(a) * sp);
      }
      run();
    }

    // lluvia de confeti desde arriba durante "secs" segundos
    function rain(count, secs) {
      if (reduceMotion) count = Math.ceil(count / 8);
      var n = 0;
      var every = (secs * 1000) / count;
      var id = setInterval(function () {
        addConfetti(rand(0, W), rand(-40, -10), rand(-40, 40), rand(60, 180));
        if (++n >= count) clearInterval(id);
      }, every);
      run();
    }

    function cannons(count) {
      burst(-10, H * 0.8, count / 2, 1.1);
      burst(W + 10, H * 0.8, count / 2, 1.1);
      parts.forEach(function (p) {
        if (p.k === 'c' && p.life === 0) {
          if (p.x < 0) p.vx = Math.abs(p.vx) * 0.75; else p.vx = -Math.abs(p.vx) * 0.75;
          p.vy *= 1.15;
        }
      });
    }

    function setPetals(perSecond) { petalRain = reduceMotion ? Math.min(perSecond, 2) : perSecond; run(); }
    function setAmbient(on) { ambient = on && !reduceMotion; run(); }
    function clear() { parts = []; petalRain = 0; }

    function run() {
      if (running) return;
      running = true;
      lastT = performance.now();
      requestAnimationFrame(loop);
    }

    var petalAcc = 0, sparkAcc = 0;
    function loop(now) {
      var dt = Math.min(0.05, (now - lastT) / 1000);
      lastT = now;
      c.clearRect(0, 0, W, H);

      if (petalRain > 0) {
        petalAcc += dt * petalRain;
        while (petalAcc >= 1) { petalAcc -= 1; addPetal(rand(W * 0.05, W * 0.95), -20); }
      }
      if (ambient) {
        sparkAcc += dt * 2.2;
        while (sparkAcc >= 1) { sparkAcc -= 1; addSpark(); }
      }

      for (var i = parts.length - 1; i >= 0; i--) {
        var p = parts[i];
        p.life += dt;
        if (p.k === 'c') {
          p.vx *= p.drag; p.vy = p.vy * p.drag + 520 * dt;
          if (p.vy > 210) p.vy = 210;
          p.x += p.vx * dt + Math.sin(p.life * 3 + p.flip) * 0.6;
          p.y += p.vy * dt;
          p.r += p.vr * dt; p.flip += p.vflip * dt;
          c.save();
          c.translate(p.x, p.y); c.rotate(p.r);
          c.scale(1, Math.cos(p.flip));
          c.fillStyle = p.color;
          c.globalAlpha = Math.min(1, (p.max - p.life) * 1.5);
          c.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
          c.restore();
        } else if (p.k === 'p') {
          p.sway += p.vsway * dt;
          p.x += (p.vx + Math.cos(p.sway) * p.amp) * dt;
          p.y += p.vy * dt;
          p.r += p.vr * dt;
          c.save();
          c.translate(p.x, p.y); c.rotate(p.r);
          c.scale(1, 0.55 + 0.45 * Math.abs(Math.cos(p.sway * 0.7)));
          c.globalAlpha = 0.92;
          c.fillStyle = p.color;
          c.beginPath();
          c.ellipse(0, 0, p.rx, p.ry, 0, 0, Math.PI * 2);
          c.fill();
          c.globalAlpha = 0.35;
          c.fillStyle = '#ffffff';
          c.beginPath();
          c.ellipse(-p.rx * 0.25, -p.ry * 0.2, p.rx * 0.45, p.ry * 0.35, 0, 0, Math.PI * 2);
          c.fill();
          c.restore();
        } else {
          p.x += p.vx * dt; p.y += p.vy * dt; p.tw += dt * 3;
          var a = Math.max(0, Math.min(1, p.life / 1.5, (p.max - p.life) / 2)) * (0.45 + 0.4 * Math.sin(p.tw));
          c.globalAlpha = a;
          c.fillStyle = '#f0dcae';
          c.beginPath(); c.arc(p.x, p.y, p.size, 0, Math.PI * 2); c.fill();
          c.globalAlpha = a * 0.25;
          c.beginPath(); c.arc(p.x, p.y, p.size * 3.2, 0, Math.PI * 2); c.fill();
          c.globalAlpha = 1;
        }
        if (p.life > p.max || p.y > H + 40) parts.splice(i, 1);
      }

      if (parts.length || petalRain > 0 || ambient) requestAnimationFrame(loop);
      else { running = false; c.clearRect(0, 0, W, H); }
    }

    window.addEventListener('resize', resize);
    resize();
    return { burst: burst, rain: rain, cannons: cannons, setPetals: setPetals, setAmbient: setAmbient, clear: clear, size: function () { return { w: W, h: H }; } };
  })();

  /* =========================================================
     3. ACTORES — el mapache y el ramo se colocan sobre los
     "slots" de la escena activa (layout por flexbox).
     ========================================================= */
  var mapache = $('#mapache-actor');
  var bouquet = $('#bouquet-actor');
  var MAP_BASE_W = 400, MAP_BASE_H = 400 * 250 / 350;
  var BQ_BASE_W = 300, BQ_BASE_H = 400;
  // fracciones del viewBox "-40 -30 350 250"
  var VB = { x: -40, y: -30, w: 350, h: 250 };
  var FR = {
    anchor: 0.46,               // punto horizontal que se centra en el slot (cuerpo ≈ 0.40, silueta ≈ 0.53)
    left: (15 - VB.x) / VB.w,   // punta de la oreja izquierda
    right: (274 - VB.x) / VB.w, // punta de la cola
    top: (-12 - VB.y) / VB.h,   // parte superior del birrete
    bottom: (198 - VB.y) / VB.h // pies + sombra
  };
  var state = { map: null, bq: null };

  function svgToScreen(m, x, y) {
    return { x: m.x + ((x - VB.x) / VB.w) * m.w, y: m.y + ((y - VB.y) / VB.h) * m.h };
  }

  function fitMapache(slot) {
    var r = slot.getBoundingClientRect();
    var vw = window.innerWidth;
    var cx = r.left + r.width / 2;
    var halfLeft = cx - Math.max(4, r.left - 14);
    var halfRight = Math.min(vw - 4, r.right + 14) - cx;
    var w = Math.min(
      halfLeft / (FR.anchor - FR.left),
      halfRight / (FR.right - FR.anchor),
      r.height / ((FR.bottom - FR.top) / 1.4),
      Math.max(560, Math.min(760, window.innerHeight * 0.8))
    );
    var h = w / 1.4;
    var x = cx - FR.anchor * w;
    var y = r.bottom - FR.bottom * h;
    return { x: x, y: y, w: w, h: h };
  }

  function fitBouquet(slot) {
    var r = slot.getBoundingClientRect();
    var h = Math.min(r.height, (r.width * BQ_BASE_H) / BQ_BASE_W, 560);
    var w = (h * BQ_BASE_W) / BQ_BASE_H;
    return { x: r.left + (r.width - w) / 2, y: r.top + (r.height - h) / 2, w: w, h: h };
  }

  function applyMap(m, animate, dur, ease) {
    state.map = m;
    setTransform(mapache, m.x, m.y, m.w / MAP_BASE_W, animate, dur, ease);
  }
  function applyBq(b, animate, dur, ease) {
    state.bq = b;
    setTransform(bouquet, b.x, b.y, b.w / BQ_BASE_W, animate, dur, ease);
  }
  function setTransform(el, x, y, s, animate, dur, ease) {
    if (animate && !reduceMotion) {
      el.style.setProperty('--move-dur', (dur || 1.2) + 's');
      if (ease) el.style.setProperty('--move-ease', ease); else el.style.removeProperty('--move-ease');
      el.classList.add('is-moving');
    } else {
      el.classList.remove('is-moving');
    }
    el.style.transform = 'translate3d(' + x.toFixed(2) + 'px,' + y.toFixed(2) + 'px,0) scale(' + s.toFixed(4) + ')';
  }

  function aimBubble(sceneEl) {
    var bubble = $('.bubble', sceneEl);
    if (!bubble || !state.map) return;
    var head = svgToScreen(state.map, 100, 60);
    var br = bubble.getBoundingClientRect();
    var tx = Math.max(26, Math.min(br.width - 26, head.x - br.left));
    bubble.style.setProperty('--tail-x', tx + 'px');
  }

  /* =========================================================
     4. ESCENAS
     ========================================================= */
  var scenes = [0, 1, 2, 3, 4].map(function (i) { return document.getElementById('scene-' + i); });
  var current = 0;
  var timers = [];
  function later(fn, ms) { var id = setTimeout(fn, reduceMotion ? Math.min(ms, 400) : ms); timers.push(id); return id; }
  function clearTimers() { timers.forEach(clearTimeout); timers = []; }

  function setActorClass(cls, on) { mapache.classList.toggle(cls, !!on); }
  function resetPose() {
    ['is-walking', 'is-bowing', 'is-talking', 'is-offering', 'is-happy', 'is-throwing', 'arms-up', 'is-celebrating'].forEach(function (c) { mapache.classList.remove(c); });
  }

  function showScene(i) {
    scenes.forEach(function (s, k) { s.classList.toggle('is-active', k === i); });
    body.setAttribute('data-scene', String(i));
    current = i;
    // en escenas con slot, recoloca sin animar los botones/globos ocultos
    $all('.btn-next', scenes[i]).forEach(function (b) { b.classList.remove('is-shown'); });
    $all('.bubble', scenes[i]).forEach(function (b) { b.classList.remove('is-shown'); });
  }

  // asegura telón abierto, luces y mapache visibles (para escenas posteriores)
  function ensureStage() {
    body.classList.add('curtains-open', 'lights-on', 'mapache-visible');
    FX.setAmbient(true);
  }

  function slotOf(i, name) { return $('[data-slot="' + name + '"]', scenes[i]); }

  function talk(ms) {
    setActorClass('is-talking', true);
    later(function () { setActorClass('is-talking', false); }, ms);
  }

  function showNext(i, ms) {
    later(function () { var b = $('.btn-next', scenes[i]); if (b) b.classList.add('is-shown'); }, ms);
  }

  // ---------- Escena 1: gran entrada ----------
  function scene1() {
    showScene(1);
    resetPose();
    bouquet.classList.remove('is-shown', 'is-swaying');
    body.classList.remove('curtains-open', 'lights-on');
    FX.setAmbient(true);

    var target = fitMapache(slotOf(1, 'mapache'));
    // empieza fuera del escenario, a la izquierda
    applyMap({ x: -target.w * 0.95, y: target.y, w: target.w, h: target.h }, false);
    body.classList.add('mapache-visible');

    later(function () { body.classList.add('curtains-open'); }, 350);
    later(function () { body.classList.add('lights-on'); }, 1100);
    later(function () {
      setActorClass('is-walking', true);
      applyMap(target, true, 2.3, 'cubic-bezier(.3,.1,.3,1)');
    }, 1500);
    later(function () {
      setActorClass('is-walking', false);
      setActorClass('is-bowing', true);
      Applause.ovation(0.95, 3.5, 4);
      var s = FX.size();
      FX.rain(90, 3);
      FX.burst(s.w / 2, s.h * 0.55, 50, 0.9);
    }, 3900);
    later(function () { setActorClass('is-bowing', false); }, 5800);
    later(function () {
      aimBubble(scenes[1]);
      $('#bubble-1').classList.add('is-shown');
      talk(2200);
    }, 5300);
    showNext(1, 7000);
  }

  // ---------- Escena 2: las flores ----------
  function scene2() {
    showScene(2);
    ensureStage();
    resetPose();
    var m = fitMapache(slotOf(2, 'mapache'));
    applyMap(m, true, 1.1);

    // el ramo aparece en las patitas del mapache
    var paw = svgToScreen(m, 100, 150);
    var startH = m.h * 0.55;
    var startW = (startH * BQ_BASE_W) / BQ_BASE_H;
    later(function () {
      var m2 = state.map;
      paw = svgToScreen(m2, 100, 148);
      applyBq({ x: paw.x - startW / 2, y: paw.y - startH * 0.72, w: startW, h: startH }, false);
      bouquet.classList.add('is-shown');
      setActorClass('is-offering', true);
    }, 1150);
    // ...y crece mientras se lo entrega
    later(function () {
      applyBq(fitBouquet(slotOf(2, 'bouquet')), true, 1.6, 'cubic-bezier(.34,1.25,.5,1)');
      Applause.ovation(0.8, 3, 4);
    }, 1900);
    later(function () {
      bouquet.classList.add('is-swaying');
      setActorClass('is-offering', false);
      FX.setPetals(5);
      var b = state.bq;
      FX.burst(b.x + b.w / 2, b.y + b.h * 0.3, 18, 0.5);
    }, 3500);
    later(function () {
      aimBubble(scenes[2]);
      $('#bubble-2').classList.add('is-shown');
      talk(2000);
    }, 3700);
    showNext(2, 5400);
  }

  // ---------- Escena 3: el reconocimiento ----------
  var scroll = $('#scroll');
  var paper = $('#paper');
  function scene3() {
    showScene(3);
    FX.setPetals(0);
    scenes[3].scrollTop = 0;
    scroll.classList.remove('is-unrolling', 'is-open', 'is-revealing');
    $('.d-seal').classList.remove('is-stamped');
    scroll.style.setProperty('--paper-h', paper.offsetHeight + 'px');

    var lines = $all('.rl', scroll);
    lines.forEach(function (el, k) { el.style.setProperty('--d', (k * 0.42) + 's'); });

    later(function () {
      bouquet.classList.remove('is-shown', 'is-swaying');
      scroll.classList.add('is-unrolling');
    }, 500);
    later(function () { scroll.classList.add('is-open'); scroll.classList.remove('is-unrolling'); }, 2250);
    later(function () { scroll.classList.add('is-revealing'); }, 1700);

    var revealEnd = 1700 + lines.length * 420 + 600;
    later(function () {
      var seal = $('.d-seal');
      seal.classList.add('is-stamped');
      Applause.ovation(0.85, 3, 4);
      var r = seal.getBoundingClientRect();
      FX.burst(r.left + r.width / 2, r.top + r.height / 2, 40, 0.65);
    }, revealEnd);
    showNext(3, revealEnd + 900);
  }

  // ---------- Escena 4: celebración final ----------
  function scene4() {
    showScene(4);
    ensureStage();
    resetPose();
    var text = $('.finale-text');
    text.classList.remove('is-writing');
    $('#btn-replay').classList.remove('is-shown');
    applyMap(fitMapache(slotOf(4, 'mapache')), false);

    later(function () {
      setActorClass('is-throwing', true);
      Applause.ovation(1, 6, 5);
    }, 900);
    // el birrete llega a lo más alto
    later(function () {
      var s = FX.size();
      FX.cannons(160);
      FX.rain(140, 4);
      Applause.whistle(0);
      Applause.whistle(0.9);
      text.classList.add('is-writing');
    }, 2150);
    later(function () {
      setActorClass('is-throwing', false);
      setActorClass('arms-up', true);
      setActorClass('is-happy', true);
      setActorClass('is-celebrating', true);
    }, 4500);
    later(function () {
      setActorClass('arms-up', false);
      setActorClass('is-celebrating', false);
    }, 7200);
    later(function () { setActorClass('is-happy', false); }, 9000);
    later(function () { $('#btn-replay').classList.add('is-shown'); }, 6000);
  }

  var runners = [null, scene1, scene2, scene3, scene4];
  function go(i) {
    clearTimers();
    runners[i]();
  }

  /* =========================================================
     5. CONTROLES
     ========================================================= */
  $('#btn-open').addEventListener('click', function () {
    Applause.start();   // crea/reanuda el AudioContext dentro del toque (iOS)
    go(1);
  });

  $all('.btn-next').forEach(function (b) {
    b.addEventListener('click', function () {
      if (!b.classList.contains('is-shown')) return;
      b.classList.remove('is-shown');
      go(parseInt(b.getAttribute('data-next'), 10));
    });
  });

  $('#btn-replay').addEventListener('click', function () {
    FX.clear();
    body.classList.remove('mapache-visible');
    go(1);
  });

  var btnSound = $('#btn-sound');
  var muted = false;
  try { muted = localStorage.getItem('jazz-muted') === '1'; } catch (e) { /* no-op */ }
  function renderSound() {
    btnSound.setAttribute('aria-pressed', muted ? 'true' : 'false');
    btnSound.setAttribute('aria-label', muted ? 'Activar los aplausos' : 'Silenciar los aplausos');
  }
  renderSound();
  Applause.setMuted(muted);
  btnSound.addEventListener('click', function () {
    muted = !muted;
    try { localStorage.setItem('jazz-muted', muted ? '1' : '0'); } catch (e) { /* no-op */ }
    renderSound();
    Applause.setMuted(muted);
  });

  // estrellas de la portada
  (function stars() {
    var box = $('.cover-stars');
    var n = window.innerWidth < 600 ? 34 : 60;
    for (var i = 0; i < n; i++) {
      var s = document.createElement('i');
      if (i % 7 === 0) s.className = 'star4';
      s.style.left = rand(2, 98) + '%';
      s.style.top = rand(2, 98) + '%';
      s.style.setProperty('--s', rand(1.5, 3.4).toFixed(1) + 'px');
      s.style.setProperty('--t', rand(2.2, 4.8).toFixed(2) + 's');
      s.style.setProperty('--d', rand(0, 4).toFixed(2) + 's');
      box.appendChild(s);
    }
  })();

  // recolocar actores al girar / redimensionar
  var resizeId = null;
  window.addEventListener('resize', function () {
    clearTimeout(resizeId);
    resizeId = setTimeout(function () {
      if (current === 1 || current === 2 || current === 4) {
        applyMap(fitMapache(slotOf(current, 'mapache')), false);
        if (current === 2 && bouquet.classList.contains('is-shown')) applyBq(fitBouquet(slotOf(2, 'bouquet')), false);
        aimBubble(scenes[current]);
      }
      scroll.style.setProperty('--paper-h', paper.offsetHeight + 'px');
    }, 120);
  });

  // para pruebas automáticas: ?escena=N
  var m = /[?&]escena=(\d)/.exec(location.search);
  if (m) { var n = +m[1]; if (n >= 1 && n <= 4) { go(n); } }
})();
