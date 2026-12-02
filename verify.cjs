#!/usr/bin/env node
/* verify.cjs – Rumsorden. Handskrivet facit oberoende av appens data:
   0 fel krävs innan appen publiceras. */
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const HERE = __dirname;
const PUB = path.join(HERE, 'public');

const sandbox = { window: {}, console };
vm.createContext(sandbox);
vm.runInContext(fs.readFileSync(path.join(PUB, 'data.js'), 'utf8'), sandbox);
const D = sandbox.window.BL;

let fel = 0;
function felsa(msg) { fel += 1; console.log('FEL:', msg); }
function ok(msg) { console.log('ok:', msg); }

/* Handskrivet facit: vilket engelskt ord hör till vilken position. Oberoende av data.js. */
const FACIT = {
  'in': 'in',
  'on': 'on',
  'under': 'under',
  'behind': 'behind',
  'in front of': 'in front of',
  'next to': 'next to'
};
const OBJ_FACIT = { box: 'the box', table: 'the table' };

if (D.nivaer.length !== 3) felsa('ska vara tre nivåer');
D.nivaer.forEach(function (nv) {
  if (nv.uppgifter.length !== 5) felsa(nv.namn + ' har ' + nv.uppgifter.length + ' uppgifter (ska vara 5)');
  nv.uppgifter.forEach(function (u, i) {
    const namn = nv.namn + ' u' + i;
    if (!FACIT[u.pos]) felsa(namn + ': okänt rumsord ' + u.pos);
    if (!OBJ_FACIT[u.obj]) felsa(namn + ': okänt föremål ' + u.obj);
    if (u.dist.length !== 2) felsa(namn + ': ska ha två lockbeten');
    if (u.dist.indexOf(u.pos) >= 0) felsa(namn + ': lockbete är samma som rätt svar');
    if (new Set(u.dist).size !== 2) felsa(namn + ': dubbelt lockbete');
    u.dist.forEach(function (k) { if (!FACIT[k]) felsa(namn + ': okänt lockbete ' + k); });

    const a = D.alternativ(u, nv);
    if (a.length !== 3) felsa(namn + ': ' + a.length + ' brickor');
    const ratt = a.filter(function (x) { return x.ratt; });
    if (ratt.length !== 1) felsa(namn + ': ' + ratt.length + ' rätta brickor');
    const texter = a.map(function (x) { return x.t; });
    if (new Set(texter).size !== 3) felsa(namn + ': två brickor har samma text: ' + texter.join(' | '));
    if (ratt[0] && ratt[0].t !== (nv.typ === 'lucka' ? FACIT[u.pos] : FACIT[u.pos] + ' ' + OBJ_FACIT[u.obj])) {
      felsa(namn + ': rätt bricka "' + (ratt[0] && ratt[0].t) + '" stämmer inte med facit');
    }
    if (nv.typ === 'lucka') {
      a.forEach(function (x) {
        if (x.t !== FACIT[x.k]) felsa(namn + ': luckbrickan ' + x.k + ' visar "' + x.t + '"');
      });
      if (D.vis(u, nv).indexOf('___') < 0) felsa(namn + ': luckan syns inte i texten');
      if (D.vis(u, nv).indexOf(FACIT[u.pos]) >= 0) felsa(namn + ': texten avslöjar svaret');
    } else if (nv.typ === 'bildval') {
      if (D.vis(u, nv) !== 'Put Kotten ' + FACIT[u.pos] + ' ' + OBJ_FACIT[u.obj] + '.') {
        felsa(namn + ': instruktionen stämmer inte: ' + D.vis(u, nv));
      }
    } else {
      if (D.vis(u, nv) !== 'Where is Kotten?') felsa(namn + ': frågetexten är ' + D.vis(u, nv));
    }

    /* replikerna talas på engelska – inga svenska tecken, ingen tom sträng */
    [D.fraga(u, nv), D.bra(u, nv), D.fel2(u, nv)].forEach(function (t) {
      if (!t || !String(t).trim()) felsa(namn + ': tom replik');
      if (/[åäöÅÄÖ]/.test(t)) felsa(namn + ': engelsk replik har svenska tecken: ' + t);
    });
    if (nv.typ !== 'bild' && D.fraga(u, nv).indexOf(FACIT[u.pos]) < 0) felsa(namn + ': frågan saknar rumsordet');
  });

  const nycklar = nv.uppgifter.map(function (u) { return u.pos + '/' + u.obj; });
  if (new Set(nycklar).size !== nycklar.length) felsa(nv.namn + ': samma bild två gånger');
});
ok('15 uppgifter, tre brickor med exakt en rätt, rätt ord mot handskrivet facit');

/* röst: varje talad mening har nyckel OCH fil */
const talade = [];
Object.keys(D.FRASER).forEach(function (k) { talade.push(D.FRASER[k]); });
D.nivaer.forEach(function (nv) {
  talade.push(nv.intro);
  talade.push(nv.fel1);
  nv.uppgifter.forEach(function (u) {
    talade.push(D.fraga(u, nv));
    talade.push(D.bra(u, nv));
    talade.push(D.fel2(u, nv));
  });
});
const unika = [...new Set(talade)];
const linesSrc = fs.readFileSync(path.join(PUB, 'ljud', 'lines.js'), 'utf8');
const lines = JSON.parse(linesSrc.replace(/^window\.__ROST = /, '').replace(/;\s*$/, ''));
let saknas = 0, filSaknas = 0;
unika.forEach(function (t) {
  if (!lines[t]) { saknas += 1; console.log('SAKNAR nyckel:', t); }
  else if (!fs.existsSync(path.join(PUB, 'ljud', lines[t] + '.mp3'))) { filSaknas += 1; console.log('SAKNAR fil:', t); }
});
if (saknas) felsa(saknas + ' meningar utan nyckel');
if (filSaknas) felsa(filSaknas + ' nycklar utan mp3-fil');
ok(unika.length + ' talade meningar, alla med nyckel och fil (' + Object.keys(lines).length + ' i lines.js)');

/* engelska meningar ska ha den engelska rösten i stemmer.json */
const stemmer = JSON.parse(fs.readFileSync(path.join(HERE, 'stemmer.json'), 'utf8'));
const engelska = new Set();
D.nivaer.forEach(function (nv) {
  nv.uppgifter.forEach(function (u) {
    engelska.add(D.fraga(u, nv)); engelska.add(D.bra(u, nv)); engelska.add(D.fel2(u, nv));
  });
});
stemmer.forEach(function (p) {
  if (engelska.has(p.text) && p.voice !== 'en-GB-SoniaNeural') felsa('engelsk mening med svensk röst: ' + p.text);
  if (!engelska.has(p.text) && p.voice !== 'sv-SE-SofieNeural') felsa('svensk mening med engelsk röst: ' + p.text);
});
ok('rätt röst per mening i stemmer.json');

/* ingen talsyntes, scriptordning, kodsnutt, vuxensektion, lgr22 */
const appSrc = fs.readFileSync(path.join(PUB, 'app.js'), 'utf8');
const htmlSrc = fs.readFileSync(path.join(PUB, 'index.html'), 'utf8');
if (/speechSynthesis/.test(appSrc) || /speechSynthesis/.test(htmlSrc)) felsa('speechSynthesis finns i koden');
const iLines = htmlSrc.indexOf('ljud/lines.js');
const iRost = htmlSrc.indexOf('ljud/rosten.js');
if (iLines < 0 || iRost < 0 || iLines > iRost) felsa('lines.js måste laddas FÖRE rosten.js');
if (!htmlSrc.includes('skolappar.org/kotten.js')) felsa('kodsnutten saknas');
if (!htmlSrc.includes('lang="sv"')) felsa('lang="sv" saknas');
if (!htmlSrc.includes('För dig som är vuxen')) felsa('vuxensektion saknas');
['EN.4-6.2.8', 'EN.4-6.1.2'].forEach(function (p) { if (!htmlSrc.includes(p)) felsa('Lgr22-punkten ' + p + ' saknas'); });
ok('ingen speechSynthesis, scriptordning korrekt, kodsnutt + vuxensektion + lgr22 finns');

if (!appSrc.includes('window.__game')) felsa('state-objekt saknas (verktyg för test)');
if (!appSrc.includes('ritaScen')) felsa('ritaScen saknas (korten i nivå 2 ritas av samma funktion)');
ok('window.__game exponerad');

console.log('\n' + (fel === 0 ? 'ALLT OK' : fel + ' FEL'));
process.exit(fel === 0 ? 0 : 1);
