/* app.js – Rumsorden. Engelska rumsord (prepositions of place), åk 4–6.
   Allt ritas i kod, ingen bildfil, ingen talsyntes – bara förinspelade mp3-filer. */
(function () {
'use strict';
const D = window.BL;
const $ = (s) => document.querySelector(s);

const S = {
  niva: 0, i: 0, stjarnor: [0, 0, 0], fel: 0,
  klar: false, ljud: true, samling: 0
};
let ACC = [];
let duckTimer = null;

function tala(text) {
  if (!S.ljud || !text) return;
  if (window.__rost && window.__rost(text)) return;
  console.warn('saknar mp3:', text);
}

function skicka(ev, extra) {
  if (window.skolappar && window.skolappar.event) window.skolappar.event(ev, extra);
}

/* ---------- Kotten (samma figur som i hela familjen) ---------- */
function kotten(uttryck) {
  const mun = {
    glad: 'M40 62 q20 16 40 0', tanker: 'M44 64 q16 8 32 -2',
    hejar: 'M38 60 q22 22 44 0', firar: 'M36 58 q24 26 48 0',
    nyfiken: 'M46 64 a10 10 0 0 0 20 0'
  }[uttryck] || 'M40 62 q20 16 40 0';
  const blick = uttryck === 'tanker' ? 'translate(-4,-3)' : uttryck === 'nyfiken' ? 'translate(4,2)' : '';
  return `<svg viewBox="0 0 120 120" role="img" aria-label="Kotten">
    <ellipse cx="60" cy="46" rx="30" ry="34" fill="#8A5A33"/>
    <ellipse cx="60" cy="40" rx="24" ry="26" fill="#A97245"/>
    <path d="M30 30 q6 -18 20 -14 q-2 12 -8 18z" fill="#8A5A33"/>
    <path d="M90 30 q-6 -18 -20 -14 q2 12 8 18z" fill="#8A5A33"/>
    <circle cx="60" cy="86" r="20" fill="#8A5A33"/>
    <circle cx="60" cy="84" r="16" fill="#A97245"/>
    <g transform="${blick}">
      <circle cx="48" cy="44" r="9" fill="#fff"/><circle cx="72" cy="44" r="9" fill="#fff"/>
      <circle cx="48" cy="45" r="4.6" fill="#2C2A26"/><circle cx="72" cy="45" r="4.6" fill="#2C2A26"/>
    </g>
    <circle cx="36" cy="58" r="4" fill="#E7A98F" opacity=".7"/>
    <circle cx="84" cy="58" r="4" fill="#E7A98F" opacity=".7"/>
    <path d="${mun}" stroke="#5C3A20" stroke-width="3" fill="none" stroke-linecap="round"/>
  </svg>`;
}

/* ---------- canvas ---------- */
const farg = (namn, fallback) => getComputedStyle(document.documentElement)
  .getPropertyValue(namn).trim() || fallback;

let duk, ctx, scen;

function layout() {
  const r = scen.getBoundingClientRect();
  if (!r.width || !r.height) return;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  duk.width = Math.round(r.width * dpr);
  duk.height = Math.round(r.height * dpr);
  duk.style.width = r.width + 'px';
  duk.style.height = r.height + 'px';
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  rita(ctx, r.width, r.height, uppgift(), niva());
  // nivå 2: rita om miniatyrbilderna i korten
  document.querySelectorAll('#svar canvas[data-pos]').forEach(function (c) {
    const cr = c.getBoundingClientRect();
    if (!cr.width) return;
    c.width = Math.round(cr.width * dpr);
    c.height = Math.round(cr.height * dpr);
    const cx = c.getContext('2d');
    cx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ritaScen(cx, cr.width, cr.height, c.dataset.pos, c.dataset.obj);
  });
}

/* ---------- ritade saker ---------- */
function kotteRita(c, x, base, s) {
  const hud = '#A97245', mork = '#8A5A33', ljus = '#D9B58B';
  c.lineJoin = 'round'; c.lineCap = 'round';
  // svans
  c.fillStyle = mork;
  c.beginPath();
  c.ellipse(x - s * 0.20, base - s * 0.30, s * 0.16, s * 0.26, 0.5, 0, Math.PI * 2);
  c.fill();
  // kropp
  c.fillStyle = hud;
  c.beginPath(); c.ellipse(x, base - s * 0.30, s * 0.19, s * 0.24, 0, 0, Math.PI * 2); c.fill();
  c.fillStyle = ljus;
  c.beginPath(); c.ellipse(x, base - s * 0.28, s * 0.12, s * 0.17, 0, 0, Math.PI * 2); c.fill();
  // fötter
  c.fillStyle = mork;
  c.beginPath(); c.ellipse(x - s * 0.10, base - s * 0.01, s * 0.07, s * 0.035, 0, 0, Math.PI * 2); c.fill();
  c.beginPath(); c.ellipse(x + s * 0.10, base - s * 0.01, s * 0.07, s * 0.035, 0, 0, Math.PI * 2); c.fill();
  // öron
  c.fillStyle = mork;
  c.beginPath(); c.moveTo(x - s * 0.17, base - s * 0.82);
  c.quadraticCurveTo(x - s * 0.22, base - s * 1.02, x - s * 0.05, base - s * 0.93); c.closePath(); c.fill();
  c.beginPath(); c.moveTo(x + s * 0.17, base - s * 0.82);
  c.quadraticCurveTo(x + s * 0.22, base - s * 1.02, x + s * 0.05, base - s * 0.93); c.closePath(); c.fill();
  // huvud
  c.fillStyle = hud;
  c.beginPath(); c.arc(x, base - s * 0.72, s * 0.22, 0, Math.PI * 2); c.fill();
  // ögon
  c.fillStyle = '#fff';
  c.beginPath(); c.arc(x - s * 0.075, base - s * 0.75, s * 0.055, 0, Math.PI * 2); c.fill();
  c.beginPath(); c.arc(x + s * 0.075, base - s * 0.75, s * 0.055, 0, Math.PI * 2); c.fill();
  c.fillStyle = '#2C2A26';
  c.beginPath(); c.arc(x - s * 0.070, base - s * 0.745, s * 0.028, 0, Math.PI * 2); c.fill();
  c.beginPath(); c.arc(x + s * 0.080, base - s * 0.745, s * 0.028, 0, Math.PI * 2); c.fill();
  // nos och mun
  c.fillStyle = '#5C3A20';
  c.beginPath(); c.arc(x, base - s * 0.68, s * 0.022, 0, Math.PI * 2); c.fill();
  c.strokeStyle = '#5C3A20'; c.lineWidth = Math.max(1.2, s * 0.018);
  c.beginPath(); c.arc(x, base - s * 0.665, s * 0.055, 0.25, Math.PI - 0.25); c.stroke();
}

function ladaRita(c, cx, base, bw, bh) {
  const front = '#C08A52', mork = '#8E5B2E', lock = '#D2A06A';
  c.fillStyle = front;
  c.beginPath(); c.roundRect(cx - bw / 2, base - bh, bw, bh, Math.min(8, bw * 0.05)); c.fill();
  c.strokeStyle = mork; c.lineWidth = Math.max(2, bw * 0.03); c.stroke();
  // lock
  c.fillStyle = lock;
  c.beginPath(); c.roundRect(cx - bw * 0.54, base - bh, bw * 1.08, bh * 0.17, Math.min(6, bw * 0.04)); c.fill();
  c.strokeStyle = mork; c.lineWidth = Math.max(2, bw * 0.025); c.stroke();
  // ribbor
  c.strokeStyle = mork; c.lineWidth = Math.max(1.5, bw * 0.018);
  [-0.28, 0.28].forEach(function (f) {
    c.beginPath(); c.moveTo(cx + bw * f, base - bh * 0.78);
    c.lineTo(cx + bw * f, base - bh * 0.05); c.stroke();
  });
}

function bordRita(c, cx, floor, tw, th) {
  const skiva = '#C9A06A', ben = '#8E5B2E';
  c.fillStyle = skiva;
  c.beginPath(); c.roundRect(cx - tw / 2, floor - th - tw * 0.10, tw, tw * 0.10, 6); c.fill();
  c.strokeStyle = ben; c.lineWidth = Math.max(2, tw * 0.02); c.stroke();
  c.fillStyle = ben;
  [-0.40, 0.40].forEach(function (f) {
    const lw = tw * 0.055;
    c.beginPath(); c.roundRect(cx + tw * f - lw / 2, floor - th, lw, th, 3); c.fill();
  });
  c.fillStyle = '#B98A55';
  c.beginPath(); c.roundRect(cx - tw * 0.46, floor - th + th * 0.18, tw * 0.92, th * 0.07, 3); c.fill();
}

function ritaScen(c, w, h, u, nv) {
  if (!u) return;
  const papper = farg('--papper', '#FBF7EF');
  c.clearRect(0, 0, w, h);
  c.fillStyle = papper; c.fillRect(0, 0, w, h);
  const floor = h * 0.84;
  c.fillStyle = '#F2E9D8'; c.fillRect(0, floor, w, h - floor);
  c.strokeStyle = '#E3D9C7'; c.lineWidth = 2;
  c.beginPath(); c.moveTo(0, floor); c.lineTo(w, floor); c.stroke();

  const s = Math.min(w, h) * 0.52;
  const bw = Math.min(w * 0.34, h * 0.46), bh = bw * 0.78;
  const tw = Math.min(w * 0.52, h * 0.72), th = h * 0.30;
  const pos = u.pos, obj = u.obj;

  if (obj === 'box') {
    const bx = w * 0.58;
    if (pos === 'next to') {
      ladaRita(c, w * 0.68, floor, bw, bh);
      kotteRita(c, w * 0.30, floor, s * 0.92);
    } else if (pos === 'behind') {
      kotteRita(c, bx, floor - bh * 0.42, s);
      ladaRita(c, bx, floor, bw, bh);
    } else if (pos === 'in') {
      kotteRita(c, bx, floor - bh * 0.34, s);
      ladaRita(c, bx, floor, bw, bh);
    } else if (pos === 'on') {
      ladaRita(c, bx, floor, bw, bh);
      kotteRita(c, bx, floor - bh, s * 0.86);
    } else { /* in front of */
      ladaRita(c, bx, floor, bw, bh);
      kotteRita(c, w * 0.50, floor + h * 0.01, s);
    }
  } else {
    const tx = w * 0.58;
    if (pos === 'next to') {
      bordRita(c, w * 0.68, floor, tw, th);
      kotteRita(c, w * 0.28, floor, s * 0.86);
    } else if (pos === 'behind') {
      kotteRita(c, tx, floor - th * 0.30, s);
      bordRita(c, tx, floor, tw, th);
    } else if (pos === 'under') {
      bordRita(c, tx, floor, tw, th);
      kotteRita(c, tx, floor, s * 0.78);
    } else if (pos === 'on') {
      bordRita(c, tx, floor, tw, th);
      kotteRita(c, tx, floor - th - tw * 0.10, s * 0.74);
    } else { /* in front of */
      bordRita(c, tx, floor, tw, th);
      kotteRita(c, w * 0.48, floor + h * 0.01, s * 0.88);
    }
  }
}

function rita(c, w, h, u, nv) {
  ritaScen(c, w, h, u, nv);
}

/* ---------- uppgiftsflöde ---------- */
function niva() { return D.nivaer[S.niva]; }
function uppgift() { return niva().uppgifter[S.i]; }

function blanda(alts) {
  const a = alts.slice();
  for (let i = a.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    const t = a[i]; a[i] = a[j]; a[j] = t;
  }
  return a;
}

function visaPrickar() {
  const p = $('#prickar');
  p.innerHTML = '';
  niva().uppgifter.forEach(function (_, k) {
    const i = document.createElement('i');
    if (k < S.i) i.className = 'gjord';
    if (k === S.i) i.className = 'nu';
    p.appendChild(i);
  });
}

function byggSvar() {
  const wrap = $('#svar');
  wrap.innerHTML = '';
  const u = uppgift(), nv = niva();
  ACC = blanda(D.alternativ(u, nv));
  ACC.forEach(function (alt, idx) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'svarKnapp' + (nv.typ === 'bildval' ? ' bilj' : '');
    b.dataset.idx = String(idx);
    b.setAttribute('aria-label', 'Svar ' + alt.t);
    if (nv.typ === 'bildval') {
      const cv = document.createElement('canvas');
      cv.dataset.pos = alt.pos;
      cv.dataset.obj = alt.obj;
      cv.setAttribute('aria-hidden', 'true');
      b.appendChild(cv);
    } else {
      b.textContent = alt.t;
    }
    b.addEventListener('click', function () { svara(idx); });
    wrap.appendChild(b);
  });
}

function startaBild(tyst) {
  S.klar = false;
  S.fel = 0;
  clearTimeout(duckTimer);
  duckTimer = null;
  const u = uppgift(), nv = niva();
  $('#fragText').textContent = D.vis(u, nv);
  $('#svarText').textContent = '';
  $('#svarText').className = '';
  visaPrickar();
  byggSvar();
  layout();
  if (!tyst) tala(D.fraga(u, nv));
}

function startaNiva(nr, tyst) {
  S.niva = nr;
  S.i = 0;
  skicka('level', nr + 1);
  $('#nivaKnapp').textContent = niva().namn;
  $('#ruta').hidden = true;
  $('#stjarnText').textContent = S.stjarnor[nr];
  startaBild(tyst);
  if (!tyst) tala(niva().intro);
}

function svara(idx) {
  if (S.klar) return;
  const alt = ACC[idx];
  const btn = $('#svar').children[idx];
  if (alt.ratt) {
    S.klar = true;
    if (S.fel === 0) {
      S.stjarnor[S.niva] += 1;
      S.samling += 1;
      $('#stjarnText').textContent = S.stjarnor[S.niva];
    }
    const txt = D.bra(uppgift(), niva());
    $('#svarText').textContent = txt;
    $('#svarText').className = 'ratt';
    btn.classList.add('ratt');
    tala(txt);
    skicka('round_done', Math.round((S.samling / (D.nivaer.length * D.FIGURER)) * 100));
    visaPrickar();
    stegaVidare(1700);
    return;
  }
  S.fel += 1;
  if (btn) btn.classList.add('felval');
  if (S.fel === 1) {
    const txt = D.fel1(niva());
    $('#svarText').textContent = txt;
    $('#svarText').className = '';
    tala(txt);
    return;
  }
  S.klar = true;
  const txt = D.fel2(uppgift(), niva());
  $('#svarText').textContent = txt;
  $('#svarText').className = '';
  tala(txt);
  skicka('hint');
  ACC.forEach(function (a, i2) {
    const b = $('#svar').children[i2];
    if (!b) return;
    b.disabled = true;
    if (a.ratt) b.classList.add('pulse');
  });
  stegaVidare(2000);
}

function stegaVidare(extra) {
  duckTimer = setTimeout(function () {
    if ($('#spel').hidden || !S.klar) return;
    S.i += 1;
    if (S.i >= niva().uppgifter.length) return klartNiva();
    startaBild();
  }, extra);
}

function klartNiva() {
  const sista = S.niva === D.nivaer.length - 1;
  $('#ruta').hidden = false;
  $('#rutaKotte').innerHTML = kotten(sista ? 'firar' : 'hejar');
  $('#rutaText').textContent = sista ? D.FRASER.klar : D.FRASER.klarniva;
  $('#rutaSiffra').textContent =
    'Du har ' + S.stjarnor.reduce(function (a, b) { return a + b; }, 0) + ' av ' +
    (D.nivaer.length * D.FIGURER) + ' stjärnor';
  $('#rutaKnapp').textContent = sista ? '↺' : '▶';
  tala(sista ? D.FRASER.klar : D.FRASER.klarniva);
}

/* ---------- start ---------- */
function starta() {
  $('#startskarm').hidden = true;
  $('#hud').hidden = false;
  $('#spel').hidden = false;
  startaNiva(0);
  layout();
  tala(D.FRASER.start);
  skicka('round_start');
}

function init() {
  duk = $('#duk');
  ctx = duk.getContext('2d');
  scen = $('#scen');
  $('#startkotte').innerHTML = kotten('glad');

  $('#spela').addEventListener('click', starta);

  $('#nivaKnapp').addEventListener('click', function () {
    startaNiva((S.niva + 1) % D.nivaer.length, true);
  });

  $('#rutaKnapp').addEventListener('click', function () {
    const n2 = S.niva + 1;
    if (n2 >= D.nivaer.length) {
      S.stjarnor = [0, 0, 0];
      S.samling = 0;
      startaNiva(0, true);
    } else {
      startaNiva(n2, true);
    }
  });

  $('#ljud').addEventListener('click', function () {
    S.ljud = !S.ljud;
    this.textContent = S.ljud ? '🔊' : '🔇';
    this.setAttribute('aria-pressed', String(S.ljud));
    this.setAttribute('aria-label', S.ljud ? 'Stäng av ljudet' : 'Sätt på ljudet');
    if (!S.ljud) {
      if (window.__rostStopp) window.__rostStopp();
      skicka('sound_off');
    }
  });

  document.addEventListener('keydown', function (ev) {
    if ($('#spel').hidden) return;
    if (ev.key >= '1' && ev.key <= '3') {
      const b = $('#svar').children[Number(ev.key) - 1];
      if (b && !b.disabled) b.click();
      ev.preventDefault();
    }
    if (ev.key === 'Enter' && !$('#ruta').hidden) { $('#rutaKnapp').click(); ev.preventDefault(); }
  });

  window.addEventListener('resize', function () { if (!$('#spel').hidden) layout(); });

  window.__game = {
    S: S, starta: starta, startaNiva: startaNiva, niva: niva,
    uppgift: uppgift, svara: svara, ACC: function () { return ACC; },
    kotten: kotten, D: D, ritaScen: ritaScen
  };
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
else init();
})();
