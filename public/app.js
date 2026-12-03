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

/* ---------- Kotten: Skolappar's official picture, only on the result screen ----------
   Years 4–6: a small jublar.svg there; the game figure is a cat (bilder/katt.svg). */
function kotten(uttryck) {
  return uttryck === 'firar' || uttryck === 'hejar'
    ? '<img src="kotten/jublar.svg" alt="" width="72" height="72">' : '';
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
    ritaScen(cx, cr.width, cr.height, { pos: c.dataset.pos, obj: c.dataset.obj });
  });
}

/* ---------- ritade saker ---------- */
const KATT_BILD = new Image();
KATT_BILD.onload = function () { if (!$('#spel').hidden) layout(); };
KATT_BILD.src = 'bilder/katt.svg';
let utanKatt = false;
function kattRita(c, x, base, s) {
  /* the cat in the scene (drawn with Shipholm's draw), feet on (x, base) */
  if (utanKatt || !KATT_BILD.complete || !KATT_BILD.naturalWidth) return;
  const d = s * 0.86;
  c.drawImage(KATT_BILD, x - d / 2, base - d * 0.975, d, d);
}

/* an open box: the back wall and the dark inside, drawn before what is in it */
function ladaOppning(c, cx, base, bw, bh) {
  const mork = '#8E5B2E', insida = '#5E3B1C';
  const top = base - bh, h = bh * 0.16;
  c.fillStyle = insida;
  c.beginPath(); c.roundRect(cx - bw / 2, top - h, bw, h + bh * 0.2, Math.min(6, bw * 0.04)); c.fill();
  c.strokeStyle = mork; c.lineWidth = Math.max(2, bw * 0.03); c.stroke();
}

function ladaRita(c, cx, base, bw, bh, oppen) {
  const front = '#C08A52', mork = '#8E5B2E', lock = '#D2A06A';
  c.fillStyle = front;
  c.beginPath(); c.roundRect(cx - bw / 2, base - bh, bw, bh, Math.min(8, bw * 0.05)); c.fill();
  c.strokeStyle = mork; c.lineWidth = Math.max(2, bw * 0.03); c.stroke();
  if (oppen) {
    // the front edge of the open box
    c.fillStyle = lock;
    c.beginPath(); c.roundRect(cx - bw / 2, base - bh, bw, bh * 0.1, Math.min(4, bw * 0.03)); c.fill();
    c.strokeStyle = mork; c.lineWidth = Math.max(2, bw * 0.025); c.stroke();
    c.strokeStyle = mork; c.lineWidth = Math.max(1.5, bw * 0.018);
    [-0.28, 0.28].forEach(function (f) {
      c.beginPath(); c.moveTo(cx + bw * f, base - bh * 0.78);
      c.lineTo(cx + bw * f, base - bh * 0.05); c.stroke();
    });
    return;
  }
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
      kattRita(c, w * 0.30, floor, s * 0.92);
    } else if (pos === 'behind') {
      /* behind: off to one side, half hidden by the closed box, tail beside it */
      kattRita(c, bx + bw * 0.42, floor - bh * 0.16, s * 0.92);
      ladaRita(c, bx, floor, bw, bh);
    } else if (pos === 'in') {
      /* in: an open box, only the head and ears stick up out of it */
      ladaOppning(c, bx, floor, bw, bh);
      kattRita(c, bx, floor - bh + s * 0.9 * 0.86 * 0.42, s * 0.9);
      ladaRita(c, bx, floor, bw, bh, true);
    } else if (pos === 'on') {
      ladaRita(c, bx, floor, bw, bh);
      kattRita(c, bx, floor - bh, s * 0.86);
    } else { /* in front of */
      ladaRita(c, bx, floor, bw, bh);
      kattRita(c, w * 0.50, floor + h * 0.01, s);
    }
  } else {
    const tx = w * 0.58;
    if (pos === 'next to') {
      bordRita(c, w * 0.68, floor, tw, th);
      kattRita(c, w * 0.28, floor, s * 0.86);
    } else if (pos === 'behind') {
      kattRita(c, tx, floor - th * 0.30, s);
      bordRita(c, tx, floor, tw, th);
    } else if (pos === 'under') {
      bordRita(c, tx, floor, tw, th);
      kattRita(c, tx, floor, s * 0.78);
    } else if (pos === 'on') {
      bordRita(c, tx, floor, tw, th);
      kattRita(c, tx, floor - th - tw * 0.10, s * 0.74);
    } else { /* in front of */
      bordRita(c, tx, floor, tw, th);
      kattRita(c, w * 0.48, floor + h * 0.01, s * 0.88);
    }
  }
}

function rita(c, w, h, u, nv) {
  /* level 2: the big picture shows only the box or the table – the cat is in the three answers */
  utanKatt = !!(nv && nv.typ === 'bildval');
  ritaScen(c, w, h, u, nv);
  utanKatt = false;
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
