(() => {
'use strict';

/* ============================ DATOS ============================ */
const MONTHS = ['Ene','Feb','Mar','Abr','May','Jun','Jul','Ago','Sep','Oct','Nov','Dic'];
const PLATFORMS = [
  { id:'tiktok',    name:'TikTok',      color:'var(--s1)', hex:'#338ced' },
  { id:'instagram', name:'Instagram',   color:'var(--s2)', hex:'#e76624' },
  { id:'spotify',   name:'Spotify',     color:'var(--s3)', hex:'#00a888' },
  { id:'apple',     name:'Apple Music', color:'var(--s4)', hex:'#d28e05' },
];
const SERIES = {
  reach: { label:'Alcance mensual', unit:'k', fmt:v=>fmtK(v*1000), data:{
    tiktok:   [4.1,6.3,11.8,19.5,31.2,44.9,71.4,98.6,131.2,168.7,205.3,248.9],
    instagram:[3.2,4.4,7.9,12.6,18.4,25.1,36.8,48.2,61.9,77.4,92.8,109.6],
    spotify:  [0.9,1.3,2.8,4.9,8.1,12.7,19.8,27.4,36.9,52.6,68.1,84.3],
    apple:    [0.4,0.6,1.2,2.1,3.6,5.7,8.9,12.6,17.1,24.8,32.2,40.7],
  }},
  followers: { label:'Seguidores nuevos', unit:'', fmt:v=>fmtInt(v), data:{
    tiktok:   [210,340,780,1320,2210,3180,5240,7120,9310,11840,14260,17390],
    instagram:[150,220,510,890,1340,1810,2690,3510,4420,5560,6610,7820],
    spotify:  [40,70,160,310,520,840,1310,1890,2540,3620,4710,5880],
    apple:    [20,30,70,140,250,410,640,930,1270,1840,2410,3050],
  }},
  er: { label:'Engagement rate', unit:'%', fmt:v=>v.toFixed(1)+'%', data:{
    tiktok:   [2.1,2.4,4.8,5.6,6.1,6.9,8.2,8.9,9.4,10.1,10.6,11.2],
    instagram:[1.8,1.9,3.6,4.1,4.9,5.4,6.3,6.8,7.1,7.6,8.0,8.4],
    spotify:  [1.2,1.3,2.2,2.6,3.4,3.9,4.6,5.1,5.5,6.2,6.6,7.0],
    apple:    [0.9,1.0,1.7,2.0,2.7,3.1,3.7,4.1,4.4,5.0,5.3,5.7],
  }},
};
const PHASES = [
  {from:0,to:1,label:'F1 · BASE'},{from:2,to:3,label:'F2 · STORY'},{from:4,to:5,label:'F3 · PERMISOS'},
  {from:6,to:8,label:'F4 · MOTOR v1'},{from:9,to:11,label:'F5 · MOTOR v2'},
];
const STORY = {
  retention:{unit:'%', s:[68,54,61,57], d:[22,19,24,21]},
  er:       {unit:'%', s:[11.4,8.9,7.2,5.9], d:[4.1,3.6,2.9,2.4]},
  shares:   {unit:'',  s:[42,27,18,11], d:[13.5,9.8,6.1,4.2]},
};
const PERM = { rows:['Sin permisos','Permisos básicos','Permisos completos'],
  vals:[[38,24,19,12],[96,71,64,48],[212,168,151,122]] };
const ALGO = {
  tiktok:{r2:0.87, w:[['Retención primeros 3 s',0.31],['Tasa de finalización',0.24],['Re-visualizaciones',0.14],['Compartidos',0.12],['Audio en tendencia',0.08],['Comentarios',0.06],['Follows desde video',0.05]]},
  instagram:{r2:0.81, w:[['Guardados',0.26],['Compartidos por DM',0.22],['Tiempo de visualización',0.18],['Interacción en 1ª hora',0.13],['Visitas al perfil',0.09],['Uso de carrusel',0.07],['Hashtags de nicho',0.05]]},
  spotify:{r2:0.79, w:[['Guardados en biblioteca',0.29],['Skip rate < 30 s (inverso)',0.23],['Adds a playlists de usuario',0.17],['Escuchas repetidas',0.12],['Pre-saves',0.08],['Fuente externa (TikTok/IG)',0.07],['Follows del perfil',0.04]]},
  apple:{r2:0.74, w:[['Agregar a biblioteca',0.27],['Reproducción completa',0.24],['Shazam / búsquedas',0.16],['Inclusión en playlists',0.13],['Letras sincronizadas',0.09],['Escuchas repetidas',0.07],['Compartidos',0.04]]},
};
const RADAR_AXES = ['Alcance','Retención','Conversión','Viralidad','Estabilidad','Señal'];
const RADAR = { tiktok:[95,82,61,94,58,88], instagram:[72,68,66,62,77,74], spotify:[61,79,84,41,86,71], apple:[44,73,78,29,90,63] };
const FUNNEL = [
  ['Impresiones', 7940000],['Alcance único', 2009900],['Interacciones', 264300],
  ['Visitas al perfil', 198500],['Seguidores nuevos', 141680],['Clics a streaming', 72400],['Fans recurrentes', 18960],
];
const TIMELINE = [
  ['ENE','Arranque en frío','24 cuentas creadas, primeras 96 piezas IA. Los algoritmos tratan el contenido como “nuevo y sin historial”.','4.1k alcance TikTok'],
  ['FEB','Techo de la línea base','Sin intervención el alcance se estanca. Instagram limita la distribución a seguidores.','+12% mensual'],
  ['MAR','Entra el storytelling','Arco de 3 actos en 30 s. La retención en TikTok sube de 22% a 61% en dos semanas.','×2.8 retención'],
  ['ABR','Primer pico viral','La historia de ruptura (ahora con ex prometida) cruza 180k vistas. Spotify registra su primer salto de oyentes.','+75% streams'],
  ['MAY','Prueba de permisos','Cuentas profesionales + API de insights. Los datos finos permiten ajustar por hora.','+96% lift básico'],
  ['JUN','Separación clara','Las cuentas sin permisos se quedan en +24%. Las completas pasan de +150%.','Δ 4.4× entre grupos'],
  ['JUL','Motor de señales v1','El scheduler y el clasificador de hooks deciden qué y cuándo publicar.','+38% alcance'],
  ['AGO','Captions automáticos','El modelo reescribe captions y metadatos de audio. Instagram premia guardados.','+22% ER'],
  ['SEP','Primer playlist editorial','Spotify incluye un tema en una lista algorítmica de nicho. Apple Music lo replica.','36.9k streams/mes'],
  ['OCT','Motor v2 cross-platform','Picos de TikTok disparan publicaciones en cascada hacia Spotify y Apple Music.','+61% streams'],
  ['NOV','Bandit multibrazo','El sistema elige formato y narrativa por cuenta en tiempo real.','+19% retención'],
  ['DIC','Cierre del año','248.9k de alcance mensual en TikTok y 84.3k streams en Spotify. 141.7k seguidores nuevos.','×56 vs. enero'],
];

/* cuentas — generador determinista */
let seed = 7;
const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const HANDLES = {
  tiktok:['fraternidad.relatos','fraternidad.clips','frat.historias','fraternidad.oficial','frat.momentos','fraternidad.directo'],
  instagram:['fraternidad.mx','frat.carruseles','fraternidad.historias','fraternidad.visual','frat.reels','fraternidad.daily'],
  spotify:['Fraternidad','Fraternidad (Sessions)','Fraternidad Relatos','Frat Collective','Fraternidad Lo-Fi','Fraternidad Directo'],
  apple:['Fraternidad','Fraternidad Sessions','Fraternidad Relatos','Frat Collective','Fraternidad Acústico','Fraternidad Directo'],
};
const PERMS = ['Completos','Completos','Básicos','Básicos','Ninguno','Ninguno'];
const ACCOUNTS = [];
PLATFORMS.forEach((p, pi) => {
  HANDLES[p.id].forEach((h, i) => {
    const story = i % 2 === 0;
    const perm = PERMS[i];
    const permMul = perm === 'Completos' ? 2.4 : perm === 'Básicos' ? 1.5 : 0.7;
    const platMul = [1, .55, .38, .2][pi];
    const base = (story ? 1.7 : 1) * permMul * platMul;
    const followers = Math.round((5200 + rnd() * 3800) * base);
    const er = +((story ? 7.5 : 3.4) * (0.85 + rnd() * .3) * (perm === 'Ninguno' ? .8 : 1)).toFixed(1);
    const ret = Math.round((story ? 58 : 22) * (0.88 + rnd() * .24));
    const trend = []; let v = 1;
    for (let m = 0; m < 12; m++) { v *= 1 + (base * 0.12) * (0.6 + rnd() * 0.8); trend.push(v); }
    const status = base > 1.6 ? 'Escalando' : base > .7 ? 'Estable' : 'Limitada';
    ACCOUNTS.push({ handle:(p.id==='tiktok'||p.id==='instagram'?'@':'')+h, platform:p.id, type:story?'Storytelling':'Directo', perm, followers, er, ret, trend, status });
  });
});

/* ============================ UTILIDADES ============================ */
const $ = s => document.querySelector(s);
const NS = 'http://www.w3.org/2000/svg';
const fmtInt = v => Math.round(v).toLocaleString('es-MX');
const fmtK = v => v >= 1e6 ? (v/1e6).toFixed(2)+'M' : v >= 1e3 ? (v/1e3).toFixed(1)+'k' : Math.round(v)+'';
const easeOut = t => 1 - Math.pow(1 - t, 3);
const easeOutBack = t => { const c = 1.4; return 1 + (c+1)*Math.pow(t-1,3) + c*Math.pow(t-1,2); };
function tween(dur, fn, ease = easeOut) {
  return new Promise(res => {
    const t0 = performance.now();
    const step = now => {
      const t = Math.min(1, (now - t0) / dur);
      fn(ease(t), t);
      t < 1 ? requestAnimationFrame(step) : res();
    };
    requestAnimationFrame(step);
  });
}
function niceMax(v) {
  const p = Math.pow(10, Math.floor(Math.log10(v))); const n = v / p;
  return (n <= 1 ? 1 : n <= 2 ? 2 : n <= 2.5 ? 2.5 : n <= 5 ? 5 : 10) * p;
}
function onVisible(el, cb, threshold = 0.25) {
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { cb(); io.disconnect(); } }), { threshold });
  io.observe(el);
}
const tip = $('#tooltip');
function showTip(html, x, y) {
  tip.innerHTML = html; tip.classList.add('show');
  const w = tip.offsetWidth, h = tip.offsetHeight;
  let left = x + 16, top = y - h - 12;
  if (left + w > innerWidth - 8) left = x - w - 16;
  if (top < 8) top = y + 16;
  tip.style.left = left + 'px'; tip.style.top = top + 'px';
}
const hideTip = () => tip.classList.remove('show');
const hexToRgba = (hex, a) => { const n = parseInt(hex.slice(1),16); return `rgba(${n>>16},${(n>>8)&255},${n&255},${a})`; };
const RAMP = ['#1757ac','#1b64be','#2370cd','#257de0','#338ced','#519ced','#6aabf1','#84b9f3','#9dc8f7','#b6d5f8'];
const rampColor = t => RAMP[Math.max(0, Math.min(RAMP.length-1, Math.round(t * (RAMP.length-1))))];
const inkFor = t => t > 0.62 ? '#0b1730' : '#ffffff';

/* ============================ RELOJ / NAV ============================ */
const clock = $('#clock');
setInterval(() => { clock.textContent = new Date().toLocaleTimeString('es-MX', { hour12:false }); }, 1000);
const navLinks = [...document.querySelectorAll('.nav a')];
const sections = navLinks.map(a => document.querySelector(a.getAttribute('href')));
addEventListener('scroll', () => {
  let idx = 0; sections.forEach((s, i) => { if (s.getBoundingClientRect().top < 140) idx = i; });
  navLinks.forEach((a, i) => a.classList.toggle('active', i === idx));
}, { passive:true });

/* ============================ CONTADORES ============================ */
function formatCount(v, f) {
  if (f === 'compact') return fmtK(v);
  if (f === 'pct') return '+' + Math.round(v) + '%';
  if (f === 'pctplain') return (v > 0 ? '+' : '') + Math.round(v) + '%';
  if (f === 'x') return '×' + v.toFixed(1);
  return fmtInt(v);
}
document.querySelectorAll('[data-count]').forEach(el => {
  const target = parseFloat(el.dataset.count), f = el.dataset.format;
  onVisible(el, () => tween(1800, e => { el.textContent = formatCount(target * e, f); }), .5);
});

/* ============================ RADAR ============================ */
(function radar() {
  const svg = $('#radar'); const cx = 160, cy = 150, R = 110, n = RADAR_AXES.length;
  const pt = (i, r) => { const a = -Math.PI/2 + i * 2*Math.PI/n; return [cx + Math.cos(a)*r, cy + Math.sin(a)*r]; };
  let g = '';
  [0.25,.5,.75,1].forEach(k => { g += `<polygon points="${RADAR_AXES.map((_,i)=>pt(i,R*k).join(',')).join(' ')}" fill="none" stroke="#262a35"/>`; });
  RADAR_AXES.forEach((a, i) => {
    const [x,y] = pt(i,R); const [lx,ly] = pt(i,R+20);
    g += `<line x1="${cx}" y1="${cy}" x2="${x}" y2="${y}" stroke="#262a35"/>`;
    g += `<text x="${lx}" y="${ly+4}" text-anchor="middle" fill="#9aa1b2" font-size="11">${a}</text>`;
  });
  PLATFORMS.forEach(p => g += `<polygon class="rp" data-p="${p.id}" fill="${hexToRgba(p.hex,.14)}" stroke="${p.hex}" stroke-width="2" stroke-linejoin="round"/>`);
  svg.innerHTML = g;
  $('#radar-legend').innerHTML = PLATFORMS.map(p => `<li><span class="sw" style="background:${p.color}"></span>${p.name}</li>`).join('');
  const polys = [...svg.querySelectorAll('.rp')];
  const draw = e => polys.forEach((poly, k) => {
    const vals = RADAR[PLATFORMS[k].id];
    const local = Math.max(0, Math.min(1, e * 1.6 - k * 0.18));
    poly.setAttribute('points', vals.map((v,i) => pt(i, R * v/100 * easeOutBack(local)).join(',')).join(' '));
  });
  draw(0);
  onVisible(svg, () => tween(2200, draw, t => t), .3);
  polys.forEach((poly, k) => {
    poly.addEventListener('mousemove', ev => {
      const p = PLATFORMS[k];
      showTip(`<div class="tt-h"><span class="sw" style="background:${p.hex}"></span>${p.name}</div>` +
        RADAR_AXES.map((a,i)=>`<div class="tt-r">${a}<b>${RADAR[p.id][i]}</b></div>`).join(''), ev.clientX, ev.clientY);
    });
    poly.addEventListener('mouseleave', hideTip);
  });
})();

/* ============================ LÍNEAS ============================ */
(function lineChart() {
  const svg = $('#line-chart'), wrap = $('#line-wrap');
  let metric = 'reach', hidden = new Set(), animP = 0, animY = 1;
  const M = { t:26, r:96, b:30, l:52 };

  const legend = $('#line-legend');
  legend.innerHTML = PLATFORMS.map(p => `<li data-p="${p.id}"><span class="sw" style="background:${p.color}"></span>${p.name}</li>`).join('');
  legend.querySelectorAll('li').forEach(li => li.addEventListener('click', () => {
    const id = li.dataset.p; hidden.has(id) ? hidden.delete(id) : hidden.add(id);
    li.classList.toggle('off', hidden.has(id)); grow();
  }));

  function geom() {
    const W = wrap.clientWidth, H = 380;
    const S = SERIES[metric];
    const vis = PLATFORMS.filter(p => !hidden.has(p.id));
    const max = niceMax(Math.max(1, ...vis.flatMap(p => S.data[p.id])));
    const x = i => M.l + i * (W - M.l - M.r) / 11;
    const y = v => H - M.b - (v / max) * (H - M.t - M.b);
    return { W, H, S, vis, max, x, y };
  }

  function render() {
    const { W, H, S, vis, max, x, y } = geom();
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    let g = `<defs><filter id="glow" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="4" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>${PLATFORMS.map(p=>`<linearGradient id="ga-${p.id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${p.hex}" stop-opacity=".35"/><stop offset="1" stop-color="${p.hex}" stop-opacity="0"/></linearGradient>`).join('')}</defs>`;
    PHASES.forEach((ph, k) => {
      const x0 = x(ph.from) - (ph.from ? (x(1)-x(0))/2 : 0), x1 = x(ph.to) + (ph.to < 11 ? (x(1)-x(0))/2 : 0);
      g += `<rect class="phase-band ${k%2?'alt':''}" x="${x0}" y="${M.t-8}" width="${x1-x0}" height="${H-M.b-M.t+8}"/>`;
      g += `<text class="phase-label" x="${x0+6}" y="${M.t+4}">${ph.label}</text>`;
      if (ph.from) g += `<line x1="${x0}" x2="${x0}" y1="${M.t-8}" y2="${H-M.b}" stroke="#2c3140" stroke-dasharray="2 4"/>`;
    });
    for (let k = 0; k <= 4; k++) {
      const v = max * k / 4, yy = y(v);
      g += `<line class="gridline" x1="${M.l}" x2="${W-M.r+10}" y1="${yy}" y2="${yy}"/>`;
      g += `<text class="axis" x="${M.l-10}" y="${yy+4}" text-anchor="end" fill="#6b7285" font-size="11">${metric==='er'?v.toFixed(0)+'%':fmtK(metric==='reach'?v*1000:v)}</text>`;
    }
    MONTHS.forEach((m,i) => g += `<text x="${x(i)}" y="${H-8}" text-anchor="middle" fill="#6b7285" font-size="11">${m}</text>`);

    const P = animP; // 0..11 progreso horizontal
    vis.forEach(p => {
      const d = S.data[p.id].map(v => v * animY);
      const full = Math.floor(P), frac = P - full;
      const pts = [];
      for (let i = 0; i <= full && i < 12; i++) pts.push([x(i), y(d[i])]);
      if (full < 11 && frac > 0) {
        const xi = x(full) + (x(full+1)-x(full))*frac, yi = d[full] + (d[full+1]-d[full])*frac;
        pts.push([xi, y(yi)]);
      }
      if (pts.length < 1) return;
      const line = pts.map((q,i)=>(i?'L':'M')+q[0].toFixed(1)+','+q[1].toFixed(1)).join('');
      const area = line + `L${pts[pts.length-1][0]},${y(0)}L${pts[0][0]},${y(0)}Z`;
      g += `<path d="${area}" fill="url(#ga-${p.id})"/>`;
      g += `<path d="${line}" stroke="${p.hex}" class="line" filter="url(#glow)"/>`;
      const last = pts[pts.length-1];
      g += `<circle cx="${last[0]}" cy="${last[1]}" r="4.5" fill="${p.hex}" stroke="#14161c" stroke-width="2"/>`;
      if (P >= 11) g += `<text class="end-label" data-end="${p.id}" x="${last[0]+10}" y="${last[1]+4}">${p.name}</text>`;
    });
    g += `<g id="hover-layer"></g><rect id="hit" x="${M.l-10}" y="0" width="${W-M.l-M.r+20}" height="${H}" fill="transparent"/>`;
    svg.innerHTML = g;

    // evitar choques de etiquetas finales
    const labels = [...svg.querySelectorAll('[data-end]')].sort((a,b)=>+a.getAttribute('y')-+b.getAttribute('y'));
    for (let i = 1; i < labels.length; i++) {
      const prev = +labels[i-1].getAttribute('y'), cur = +labels[i].getAttribute('y');
      if (cur - prev < 15) labels[i].setAttribute('y', prev + 15);
    }

    const hit = svg.querySelector('#hit'), layer = svg.querySelector('#hover-layer');
    hit.addEventListener('mousemove', ev => {
      const r = svg.getBoundingClientRect(); const mx = (ev.clientX - r.left) * W / r.width;
      const i = Math.max(0, Math.min(11, Math.round((mx - M.l) / ((W-M.l-M.r)/11))));
      let h = `<line class="crosshair" x1="${x(i)}" x2="${x(i)}" y1="${M.t-8}" y2="${H-M.b}"/>`;
      vis.forEach(p => h += `<circle class="hover-dot" cx="${x(i)}" cy="${y(S.data[p.id][i])}" r="5" fill="${p.hex}"/>`);
      layer.innerHTML = h;
      const ph = PHASES.find(f => i >= f.from && i <= f.to);
      showTip(`<div class="tt-h">${MONTHS[i]} 2025 · <span class="muted">${ph.label}</span></div>` +
        vis.slice().sort((a,b)=>S.data[b.id][i]-S.data[a.id][i]).map(p =>
          `<div class="tt-r"><span><span class="sw" style="background:${p.hex}"></span>${p.name}</span><b>${S.fmt(S.data[p.id][i])}</b></div>`).join(''),
        ev.clientX, ev.clientY);
    });
    hit.addEventListener('mouseleave', () => { layer.innerHTML = ''; hideTip(); });
  }

  function grow() {
    animP = 0; animY = 0;
    return tween(2600, (e, t) => { animP = 11 * Math.min(1, t * 1.15); animY = easeOut(Math.min(1, t * 1.3)); render(); }, t => t);
  }

  function table() {
    const S = SERIES[metric];
    $('#line-table').innerHTML = `<table><thead><tr><th>${S.label}</th>${MONTHS.map(m=>`<th>${m}</th>`).join('')}</tr></thead><tbody>` +
      PLATFORMS.map(p => `<tr><td>${p.name}</td>${S.data[p.id].map(v=>`<td>${S.fmt(v)}</td>`).join('')}</tr>`).join('') + '</tbody></table>';
  }

  document.querySelectorAll('#metric-seg button').forEach(b => b.addEventListener('click', () => {
    document.querySelectorAll('#metric-seg button').forEach(x => x.classList.toggle('on', x === b));
    metric = b.dataset.metric; table(); grow();
  }));
  $('#table-toggle').addEventListener('click', e => {
    const t = $('#line-table'); t.hidden = !t.hidden; e.target.textContent = t.hidden ? 'Ver tabla' : 'Ocultar tabla';
  });
  table(); render();
  onVisible(svg, grow, .3);
  addEventListener('resize', render);
})();

/* ============================ STORYTELLING ============================ */
(function storyChart() {
  const svg = $('#story-chart'); let key = 'retention', prog = 0;
  const M = { t:24, r:12, b:34, l:44 };
  function render() {
    const W = svg.clientWidth || 600, H = 330; svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    const D = STORY[key]; const max = niceMax(Math.max(...D.s));
    const y = v => H - M.b - v / max * (H - M.t - M.b);
    const gw = (W - M.l - M.r) / 4, bw = Math.min(46, gw * 0.3);
    let g = '';
    for (let k = 0; k <= 4; k++) { const v = max*k/4; g += `<line class="gridline" x1="${M.l}" x2="${W-M.r}" y1="${y(v)}" y2="${y(v)}"/><text x="${M.l-8}" y="${y(v)+4}" text-anchor="end" fill="#6b7285" font-size="11">${+v.toFixed(1)}${D.unit}</text>`; }
    PLATFORMS.forEach((p, i) => {
      const cx = M.l + gw * i + gw / 2;
      [['s','var(--story)','#9887ef','Storytelling'],['d','var(--direct)','#6b7280','Directo']].forEach(([k, c, hex, name], j) => {
        const local = Math.max(0, Math.min(1, prog * 1.6 - i * 0.12 - j * 0.08));
        const v = D[k][i] * easeOutBack(local);
        const x = cx + (j ? 1 : -bw - 2) ;
        const top = y(Math.max(0, v)), h = y(0) - top;
        g += `<path class="bar" data-i="${i}" d="M${x},${y(0)}V${top+Math.min(4,h)}Q${x},${top} ${x+4},${top}H${x+bw-4}Q${x+bw},${top} ${x+bw},${top+Math.min(4,h)}V${y(0)}Z" fill="${hex}"/>`;
        if (local > .6) g += `<text x="${x+bw/2}" y="${top-7}" text-anchor="middle" fill="#eceef3" font-size="11.5" font-weight="600" opacity="${(local-.6)/.4}">${+(D[k][i]).toFixed(1)}${D.unit}</text>`;
      });
      g += `<text x="${cx}" y="${H-10}" text-anchor="middle" fill="#9aa1b2" font-size="12">${p.name}</text>`;
      g += `<rect class="sh" data-i="${i}" x="${cx-gw/2}" y="${M.t}" width="${gw}" height="${H-M.t-M.b}" fill="transparent"/>`;
    });
    svg.innerHTML = g;
    svg.querySelectorAll('.sh').forEach(r => {
      r.addEventListener('mousemove', ev => {
        const i = +r.dataset.i, s = D.s[i], d = D.d[i];
        showTip(`<div class="tt-h">${PLATFORMS[i].name}</div><div class="tt-r"><span><span class="sw" style="background:#9887ef"></span>Storytelling</span><b>${s}${D.unit}</b></div><div class="tt-r"><span><span class="sw" style="background:#6b7280"></span>Directo</span><b>${d}${D.unit}</b></div><div class="tt-r">Lift<b style="color:#4ade80">+${Math.round((s/d-1)*100)}%</b></div>`, ev.clientX, ev.clientY);
      });
      r.addEventListener('mouseleave', hideTip);
    });
  }
  const grow = () => tween(1800, e => { prog = e; render(); }, t => t);
  document.querySelectorAll('#story-seg button').forEach(b => b.addEventListener('click', () => {
    document.querySelectorAll('#story-seg button').forEach(x => x.classList.toggle('on', x === b)); key = b.dataset.k; grow();
  }));
  render(); onVisible(svg, grow, .3); addEventListener('resize', render);

  // curva de retención
  const rc = $('#retention-curve');
  const story = [100,93,88,85,83,81,80,79,78,77,76,75,74,73,73,72,71,70,70,69,68,68,67,67,66,66,65,65,66,68,70];
  const direct = [100,71,55,46,40,36,33,31,29,27,26,25,24,23,23,22,22,21,21,21,20,20,20,19,19,19,19,18,18,18,18];
  function curve(p) {
    const W = rc.clientWidth || 400, H = 150; rc.setAttribute('viewBox', `0 0 ${W} ${H}`);
    const x = i => 30 + i * (W - 40) / 30, y = v => H - 20 - v / 100 * (H - 30);
    const n = Math.max(1, Math.floor(30 * p));
    const path = arr => arr.slice(0, n + 1).map((v,i)=>(i?'L':'M')+x(i)+','+y(v * Math.min(1, p*1.4))).join('');
    rc.innerHTML = [0,50,100].map(v=>`<line class="gridline" x1="30" x2="${W-10}" y1="${y(v)}" y2="${y(v)}"/><text x="24" y="${y(v)+4}" text-anchor="end" fill="#6b7285" font-size="10">${v}%</text>`).join('') +
      [0,10,20,30].map(s=>`<text x="${x(s)}" y="${H-4}" text-anchor="middle" fill="#6b7285" font-size="10">${s}s</text>`).join('') +
      `<path d="${path(direct)}" stroke="#6b7280" class="line"/><path d="${path(story)}" stroke="#9887ef" class="line"/>`;
  }
  curve(0); onVisible(rc, () => tween(2000, curve), .4);
})();

/* ============================ PERMISOS ============================ */
(function perms() {
  const el = $('#perm-heat'); const max = 212;
  let h = '<div></div>' + PLATFORMS.map(p => `<div class="h-col">${p.name}</div>`).join('');
  PERM.rows.forEach((r, ri) => {
    h += `<div class="h-row">${r}</div>`;
    PERM.vals[ri].forEach((v, ci) => {
      const t = v / max;
      h += `<div class="cell" data-v="${v}" data-r="${ri}" data-c="${ci}" style="background:${rampColor(t)};color:${inkFor(t)};transition-delay:${(ri*4+ci)*70}ms">+0%</div>`;
    });
  });
  el.innerHTML = h;
  const cells = [...el.querySelectorAll('.cell')];
  cells.forEach(c => {
    c.addEventListener('mousemove', ev => showTip(`<div class="tt-h">${PLATFORMS[+c.dataset.c].name}</div><div class="tt-r">${PERM.rows[+c.dataset.r]}<b>+${c.dataset.v}%</b></div><div class="tt-r">Cuentas<b>2</b></div>`, ev.clientX, ev.clientY));
    c.addEventListener('mouseleave', hideTip);
  });
  onVisible(el, () => { el.classList.add('in'); tween(1800, e => cells.forEach(c => c.textContent = '+' + Math.round(c.dataset.v * e) + '%')); });

  const scopes = ['Cuenta pro','API insights','Publicación API','Panel artista','Licencia audio'];
  const sc = $('#scopes');
  let s = '<div></div>' + scopes.map(x => `<div class="sh">${x}</div>`).join('');
  const sample = ACCOUNTS.filter((_, i) => i % 6 < 3 || i % 6 === 4).slice(0, 12);
  sample.forEach((a, k) => {
    const p = PLATFORMS.find(p => p.id === a.platform);
    s += `<div class="sn"><span class="sw" style="background:${p.hex}"></span>${a.handle}</div>`;
    scopes.forEach((_, j) => {
      const st = a.perm === 'Completos' ? 'y' : a.perm === 'Básicos' ? (j < 2 ? 'y' : j === 2 ? 'p' : 'n') : (j === 0 ? 'p' : 'n');
      s += `<div class="scope ${st}" style="transition-delay:${(k*5+j)*25}ms">${st==='y'?'✓':st==='p'?'~':'✕'}</div>`;
    });
  });
  sc.innerHTML = s;
  onVisible(sc, () => sc.classList.add('in'));
})();

/* ============================ ALGORITMOS ============================ */
(function algo() {
  const svg = $('#algo-chart'); let pid = 'tiktok', prog = 0;
  const seg = $('#algo-seg');
  seg.innerHTML = PLATFORMS.map((p,i) => `<button class="${i?'':'on'}" data-p="${p.id}">${p.name}</button>`).join('');
  function render() {
    const W = svg.clientWidth || 600, H = 330; svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    const P = PLATFORMS.find(p => p.id === pid), A = ALGO[pid];
    const L = Math.min(210, W * 0.42), rowH = (H - 10) / A.w.length, bh = Math.min(22, rowH * .55);
    const x = v => L + v / 0.35 * (W - L - 50);
    let g = '';
    [0,.1,.2,.3].forEach(v => g += `<line class="gridline" x1="${x(v)}" x2="${x(v)}" y1="0" y2="${H-14}"/><text x="${x(v)}" y="${H}" text-anchor="middle" fill="#6b7285" font-size="10">${v.toFixed(1)}</text>`);
    A.w.forEach(([name, w], i) => {
      const local = Math.max(0, Math.min(1, prog * 1.5 - i * 0.07));
      const yy = i * rowH + (rowH - bh) / 2;
      const ww = Math.max(0, x(w * easeOutBack(local)) - L);
      g += `<text x="${L-12}" y="${yy+bh/2+4}" text-anchor="end" fill="#c7cbd8" font-size="12">${name}</text>`;
      g += `<rect class="ab" data-i="${i}" x="${L}" y="${yy}" width="${ww}" height="${bh}" rx="4" fill="${P.hex}" opacity="${1 - i*0.08}"/>`;
      if (local > .5) g += `<text x="${L+ww+8}" y="${yy+bh/2+4}" fill="#eceef3" font-size="11.5" font-weight="600">${(w*100).toFixed(0)}%</text>`;
    });
    svg.innerHTML = g;
    svg.querySelectorAll('.ab').forEach(r => {
      r.addEventListener('mousemove', ev => { const [n, w] = A.w[+r.dataset.i]; showTip(`<div class="tt-h">${P.name}</div><div class="tt-r">${n}<b>${(w*100).toFixed(0)}%</b></div>`, ev.clientX, ev.clientY); });
      r.addEventListener('mouseleave', hideTip);
    });
    $('#algo-title').textContent = `Importancia de señales · ${P.name}`;
  }
  const grow = () => { const r2 = ALGO[pid].r2; return tween(1500, e => { prog = e; render(); $('#algo-r2').textContent = (r2 * e).toFixed(2); }, t => t); };
  seg.querySelectorAll('button').forEach(b => b.addEventListener('click', () => {
    seg.querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b)); pid = b.dataset.p; grow(); hours();
  }));
  render(); onVisible(svg, grow, .3); addEventListener('resize', render);

  // mapa de horas
  const hh = $('#hour-heat');
  const DAYS = ['Lun','Mar','Mié','Jue','Vie','Sáb','Dom'];
  const PEAK = { tiktok:[19,21], instagram:[13,20], spotify:[8,22], apple:[7,18] };
  function hours() {
    const [a, b] = PEAK[pid];
    let h = '<div></div>' + Array.from({length:12}, (_, i) => `<div class="ht">${String(i*2).padStart(2,'0')}</div>`).join('');
    DAYS.forEach((d, di) => {
      h += `<div class="hl">${d}</div>`;
      for (let i = 0; i < 12; i++) {
        const hr = i * 2 + 1;
        const v = Math.max(0.04, Math.exp(-Math.pow((hr - a)/2.6, 2)) * .75 + Math.exp(-Math.pow((hr - b)/2.4, 2)) + (di >= 4 ? .12 : 0) - (hr < 6 ? .3 : 0) + ((di * 7 + i * 3) % 5) * .03);
        const t = Math.min(1, v / 1.15);
        h += `<div class="hc" title="${d} ${String(i*2).padStart(2,'0')}:00 – índice ${Math.round(t*100)}" style="background:${rampColor(t)};transition-delay:${(di*12+i)*8}ms"></div>`;
      }
    });
    hh.classList.remove('in'); hh.innerHTML = h;
    requestAnimationFrame(() => requestAnimationFrame(() => hh.dataset.seen && hh.classList.add('in')));
  }
  hours();
  onVisible(hh, () => { hh.dataset.seen = 1; hh.classList.add('in'); });

  // embudo
  const fn = $('#funnel'); const fmax = FUNNEL[0][1];
  fn.innerHTML = FUNNEL.map(([n, v], i) => {
    const pct = Math.max(2.5, Math.pow(v / fmax, 0.32) * 100);
    const conv = i ? ((v / FUNNEL[i-1][1]) * 100).toFixed(1) + '%' : '100%';
    return `<div class="f-row"><span class="fl">${n}</span><div><div class="f-bar" data-w="${pct}" style="background:${RAMP[Math.min(9, i+1)]};color:${i>4?'#0b1730':'#fff'};transition-delay:${i*120}ms">${conv}</div></div><span class="fv" data-v="${v}">0</span></div>`;
  }).join('');
  onVisible(fn, () => {
    fn.querySelectorAll('.f-bar').forEach(b => b.style.width = b.dataset.w + '%');
    const vs = [...fn.querySelectorAll('.fv')];
    tween(1800, e => vs.forEach(s => s.textContent = fmtK(+s.dataset.v * e)));
  });
})();

/* ============================ CÓDIGO ============================ */
(function code() {
  const FILES = [
    { name:'signal_engine.py', src:
`# fraternidad-signal-engine · núcleo del ajuste algorítmico
from engine.platforms import TikTok, Instagram, Spotify, AppleMusic
from engine.models import SignalModel, Bandit
from engine.content import AIContentFactory

PLATFORMS = [TikTok(), Instagram(), Spotify(), AppleMusic()]
model = SignalModel.load("models/signals_v2.3.pkl")
bandit = Bandit(arms=["storytelling", "directo", "hibrido"], eps=0.08)

def tune(account):
    """Reescribe los parámetros de publicación según las señales."""
    signals = account.platform.fetch_signals(account, window="72h")
    weights = model.weights(account.platform.name)        # R² 0.87 TikTok
    score = sum(weights[k] * signals[k] for k in weights)

    params = {
        "hook_seconds": 1.4 if signals["retention_3s"] < 0.6 else 2.2,
        "post_at":      model.best_slot(account, tz="America/Mexico_City"),
        "format":       bandit.choose(context=signals),
        "caption":      model.rewrite_caption(account.last_caption, score),
        "cadence_h":    max(6, 24 - int(score * 10)),
    }
    account.apply(params)
    return score

if __name__ == "__main__":
    for platform in PLATFORMS:
        for acc in platform.accounts(project="fraternidad"):
            s = tune(acc)
            print(f"[{platform.name}] {acc.handle} → score {s:.3f}")` },
    { name:'tiktok_hooks.py', src:
`# Clasificador de hooks · TikTok (retención primeros 3 s = 31% del peso)
import numpy as np
from engine.vision import frame_embeddings
from engine.audio import trending_sounds

HOOK_TYPES = ["pregunta", "conflicto", "revelación", "loop", "personaje"]

def score_hook(video):
    emb = frame_embeddings(video, seconds=3)
    probs = hook_classifier.predict_proba(emb)
    retention_hat = float(np.dot(probs, HOOK_RETENTION))   # aprendido en F2
    sound_boost = 0.08 if video.sound_id in trending_sounds(region="MX") else 0
    return retention_hat + sound_boost

def pick_variant(variants):
    # generamos 4 variantes con IA y publicamos solo la de mayor score
    ranked = sorted(variants, key=score_hook, reverse=True)
    return ranked[0], [score_hook(v) for v in ranked]

# Observación F2: "pregunta" + cierre del arco en los últimos 2 s
# multiplica los compartidos ×3.1 frente al contenido directo.` },
    { name:'instagram_saves.py', src:
`# Instagram · optimización de guardados y DMs
from engine.platforms import Instagram

ig = Instagram(scopes=["insights", "content_publish", "comments"])

def carousel_plan(story):
    """Divide una historia IA en un carrusel que fuerza el guardado."""
    slides = story.split_beats(n=7)
    slides[-1].add_cta("Guárdalo para escucharlo completo")
    slides[0].hook = story.strongest_question()
    return slides

def first_hour_boost(post):
    # Interacción en 1ª hora = 13% del peso → cascada interna
    for acc in ig.accounts(project="fraternidad", exclude=post.account):
        acc.share_to_story(post, delay_min=12 + acc.index * 7)

def evaluate(post):
    m = ig.insights(post, metrics=["saves", "shares", "reach", "plays"])
    return 0.26 * m.saves_rate + 0.22 * m.dm_shares_rate + 0.18 * m.watch_ratio` },
    { name:'spotify_pipeline.py', src:
`# Spotify · de TikTok al stream (ventana de 72 h)
from engine.platforms import Spotify, TikTok
from engine.graph import CrossPlatformGraph

sp = Spotify(artist="Fraternidad", scopes=["s4a.audience", "s4a.pitch"])
graph = CrossPlatformGraph.load("graphs/fraternidad.json")

def on_tiktok_spike(video):
    track = graph.track_for(video)
    if video.velocity("views", hours=6) > 3.0:          # pico detectado
        sp.schedule_canvas(track, clip=video.best_loop())
        sp.pitch_editorial(track, mood=track.mood, lead_days=7)
        sp.push_presave(track.next_release, audience="tiktok_lookalike")
        AppleMusic().mirror(track)                    # cascada a Apple Music

def skip_guard(track):
    # skip < 30 s pesa 23% → reordenamos el intro generado por IA
    if sp.audience(track).skip_rate_30s > 0.35:
        return track.regenerate_intro(max_seconds=6, energy="+1")` },
    { name:'config.yaml', src:
`# Configuración del experimento · 2025
project: fraternidad
cuentas: 24
plataformas: [tiktok, instagram, spotify, apple_music]

tratamientos:
  contenido:  [storytelling, directo]       # 12 / 12
  permisos:   [completos, basicos, ninguno] # 8 / 8 / 8

generacion_ia:
  video:  { modelo: "gen-video-v4", duracion: [15, 30, 45] }
  voz:    { modelo: "voice-clone-fraternidad", idioma: es-MX }
  musica: { modelo: "music-gen-pro", bpm: [78, 96, 120] }
  piezas_2025: 1412

motor:
  version: 2.3
  bandit_eps: 0.08
  ventana_senales: 72h
  cross_platform: true
  reentrenamiento: semanal` },
  ];

  const tabs = $('#code-tabs'), view = $('#code-view'), gut = $('#gutter'), fileLbl = $('#code-file');
  tabs.innerHTML = FILES.map((f,i) => `<button class="${i?'':'on'}" data-i="${i}">${f.name}</button>`).join('');
  const esc = s => s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
  function hl(src) {
    return src.split('\n').map(line => {
      const ci = line.indexOf('#');
      let codePart = ci >= 0 ? line.slice(0, ci) : line, com = ci >= 0 ? line.slice(ci) : '';
      let out = esc(codePart)
        .replace(/("[^"]*"|f"[^"]*")/g, '<span class="tk-s">$1</span>')
        .replace(/\b(from|import|def|return|for|in|if|else|max|sum|float|not|and|or|as|__name__|print)\b/g, '<span class="tk-k">$1</span>')
        .replace(/\b(\d+(\.\d+)?)\b(?![^<]*>)/g, '<span class="tk-n">$1</span>')
        .replace(/^(\s*)([a-z_]+):/g, '$1<span class="tk-d">$2</span>:');
      return out + (com ? `<span class="tk-c">${esc(com)}</span>` : '');
    }).join('\n');
  }
  let typing = 0;
  function open(i) {
    const f = FILES[i], my = ++typing; fileLbl.textContent = 'src/' + f.name;
    const lines = f.src.split('\n');
    gut.textContent = lines.map((_, k) => k + 1).join('\n');
    let n = 0;
    const step = () => {
      if (my !== typing) return;
      n = Math.min(f.src.length, n + 9);
      view.innerHTML = hl(f.src.slice(0, n)) + (n < f.src.length ? '<span class="caret"></span>' : '');
      if (n < f.src.length) setTimeout(step, 14);
    };
    step();
  }
  tabs.querySelectorAll('button').forEach(b => b.addEventListener('click', () => {
    tabs.querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b)); open(+b.dataset.i);
  }));
  onVisible(view, () => open(0), .2);

  // terminal
  const term = $('#term');
  const LOG = [
    ['i','$ python signal_engine.py --project fraternidad'],
    ['','cargando modelo signals_v2.3.pkl … ok'],
    ['p','[TikTok] @fraternidad.relatos → score 0.912'],
    ['p','[TikTok] @frat.historias → score 0.874'],
    ['ok','  ✓ hook «pregunta» seleccionado (ret. esperada 64%)'],
    ['p','[Instagram] @fraternidad.historias → score 0.803'],
    ['ok','  ✓ carrusel 7 slides · CTA de guardado'],
    ['w','  ! @fraternidad.daily sin scope insights → modo ciego'],
    ['p','[Spotify] Fraternidad Relatos → score 0.781'],
    ['i','  ↳ pico TikTok detectado (vel. 3.4×) → pitch editorial'],
    ['ok','  ✓ canvas programado · pre-save activado'],
    ['p','[Apple Music] Fraternidad → score 0.702'],
    ['ok','  ✓ mirror de lanzamiento + letras sincronizadas'],
    ['','bandit: storytelling 71% · híbrido 21% · directo 8%'],
    ['i','reentrenando pesos con 1,412 publicaciones …'],
    ['ok','✓ R² TikTok 0.87 · IG 0.81 · Spotify 0.79 · Apple 0.74'],
    ['','siguiente ciclo en 6 h · 24/24 cuentas sincronizadas'],
  ];
  let li = 0;
  const pushLine = () => {
    const [c, t] = LOG[li % LOG.length]; li++;
    const d = document.createElement('div'); d.className = c;
    d.textContent = `${new Date().toLocaleTimeString('es-MX',{hour12:false})}  ${t}`;
    term.appendChild(d); while (term.children.length > 26) term.firstChild.remove();
  };
  onVisible(term, () => { pushLine(); setInterval(pushLine, 900); }, .2);
})();

/* ============================ CUENTAS ============================ */
(function accounts() {
  const tb = $('#acc-table tbody'); let filter = 'all', sortK = 'followers', dir = -1;
  const permRank = { Completos:3, 'Básicos':2, Ninguno:1 };
  function spark(tr, hex) {
    const max = Math.max(...tr), W = 110, H = 28;
    const pts = tr.map((v,i) => `${(i*(W-4)/11+2).toFixed(1)},${(H-3-(v/max)*(H-6)).toFixed(1)}`).join(' ');
    return `<svg class="spark" viewBox="0 0 ${W} ${H}"><polyline points="${pts}" fill="none" stroke="${hex}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1"><animate attributeName="stroke-dashoffset" from="1" to="0" dur="1.4s" fill="freeze"/></polyline></svg>`;
  }
  function render() {
    let rows = ACCOUNTS.filter(a => filter === 'all' || a.platform === filter);
    rows.sort((a,b) => {
      let va = a[sortK], vb = b[sortK];
      if (sortK === 'perm') { va = permRank[va]; vb = permRank[vb]; }
      return (va > vb ? 1 : va < vb ? -1 : 0) * dir;
    });
    tb.innerHTML = rows.map((a,i) => {
      const p = PLATFORMS.find(p => p.id === a.platform);
      const st = a.status === 'Escalando' ? 'st-g' : a.status === 'Estable' ? 'st-w' : 'st-b';
      return `<tr style="animation-delay:${i*35}ms">
        <td class="handle">${a.handle}</td>
        <td><span class="pl"><span class="sw" style="background:${p.hex}"></span>${p.name}</span></td>
        <td><span class="pill ${a.type==='Storytelling'?'story':''}">${a.type}</span></td>
        <td>${a.perm}</td>
        <td class="num">${fmtInt(a.followers)}</td>
        <td class="num">${a.er.toFixed(1)}%</td>
        <td class="num">${a.ret}%</td>
        <td>${spark(a.trend, p.hex)}</td>
        <td><span class="status ${st}">${a.status}</span></td></tr>`;
    }).join('');
  }
  document.querySelectorAll('#acc-table th[data-s]').forEach(th => th.addEventListener('click', () => {
    const k = th.dataset.s; dir = sortK === k ? -dir : -1; sortK = k; render();
  }));
  document.querySelectorAll('#acc-filter button').forEach(b => b.addEventListener('click', () => {
    document.querySelectorAll('#acc-filter button').forEach(x => x.classList.toggle('on', x === b)); filter = b.dataset.f; render();
  }));
  onVisible(tb.closest('table'), render, .1);
})();

/* ============================ BITÁCORA ============================ */
(function timeline() {
  const el = $('#timeline');
  el.innerHTML = TIMELINE.map(([m,h,p,met]) => `<div class="tl card"><span class="m">${m} 2025</span><h4>${h}</h4><p>${p}</p><div class="met">▲ ${met}</div></div>`).join('');
  [...el.children].forEach((c, i) => onVisible(c, () => setTimeout(() => c.classList.add('in'), (i % 4) * 110), .2));
})();

/* ============================ NOTAS ============================ */
(function notes() {
  const CMP = [
    ['Retención media', 41, 66, '%'],
    ['Comentarios / 1k', 9.2, 27.5, ''],
    ['Compartidos / 1k', 14, 38, ''],
    ['Guardados en Spotify', 22, 64, '%'],
    ['Finalización del video', 29, 58, '%'],
  ];
  const el = $('#note-cmp');
  el.innerHTML = CMP.map(([n, a, b, u]) => {
    const m = Math.max(a, b) * 1.15;
    return `<div class="cmp-row"><span class="cmp-l">${n}</span>
      <div class="cmp-bars"><div class="cb old" data-w="${a/m*100}"><em data-v="${a}" data-u="${u}">0</em></div>
      <div class="cb new" data-w="${b/m*100}"><em data-v="${b}" data-u="${u}">0</em></div></div>
      <span class="cmp-lift">+${Math.round((b/a-1)*100)}%</span></div>`;
  }).join('');
  onVisible(el, () => {
    el.querySelectorAll('.cb').forEach((b, i) => setTimeout(() => b.style.width = b.dataset.w + '%', i * 90));
    const ems = [...el.querySelectorAll('em')];
    tween(1800, e => ems.forEach(x => { const v = +x.dataset.v * e; x.textContent = (v % 1 && +x.dataset.v % 1 ? v.toFixed(1) : Math.round(v)) + x.dataset.u; }));
  });

  // texto tipo máquina en la nota
  document.querySelectorAll('[data-type]').forEach(p => {
    const full = p.textContent; p.textContent = '';
    onVisible(p, () => { let n = 0; const s = () => { n += 2; p.textContent = full.slice(0, n); if (n < full.length) setTimeout(s, 16); else p.closest('.note').classList.add('swapped'); }; s(); });
  });

  // actos
  const acts = $('#acts');
  onVisible(acts, () => [...acts.children].forEach((li, i) => setTimeout(() => li.classList.add('in'), i * 260)));

  // emociones detectadas en comentarios
  const EMO = [['Nostalgia', 34], ['Tristeza', 27], ['Identificación', 22], ['Esperanza', 11], ['Otro', 6]];
  const em = $('#emotions');
  em.innerHTML = '<p class="note-date">Emociones en comentarios (NLP, n = 18,420)</p>' +
    EMO.map(([n, v], i) => `<div class="emo"><span>${n}</span><div class="emo-track"><i style="background:${i < 4 ? RAMP[8 - i*2] : '#6b7280'}" data-w="${v/34*100}"></i></div><b data-v="${v}">0%</b></div>`).join('');
  onVisible(em, () => {
    em.querySelectorAll('i').forEach((b, i) => setTimeout(() => b.style.width = b.dataset.w + '%', i * 120));
    const bs = [...em.querySelectorAll('b')]; tween(1600, e => bs.forEach(b => b.textContent = Math.round(b.dataset.v * e) + '%'));
  });
})();

/* barra de progreso de lectura */
const prog = $('#progress');
addEventListener('scroll', () => { const h = document.documentElement; prog.style.transform = `scaleX(${h.scrollTop / (h.scrollHeight - h.clientHeight)})`; }, { passive:true });

/* reveal general */
document.querySelectorAll('.kpi, .phase, .ver, .concl, .chart-card, .funnel-card, .ide, .terminal, .note').forEach(el => {
  el.classList.add('reveal'); onVisible(el, () => el.classList.add('in'), .1);
});

})();
