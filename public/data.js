/* Rumsorden – data och ALL text appen SÄGER, inklusive ihopsatta meningar.
   Engelska rumsord (prepositions of place) i engelska åk 4–6.
   generate.py läser denna fil med node och plockar ut exakt samma strängar som
   appen kommer att tala, så varje mening får en mp3-fil. */
(function () {
  var G = (typeof window !== 'undefined') ? window : globalThis;

  /* Rumsorden. en = det engelska ordet, sv = det svenska (bara för vuxna). */
  var POS = {
    'in':         { en: 'in',         sv: 'i' },
    'on':         { en: 'on',         sv: 'på' },
    'under':      { en: 'under',      sv: 'under' },
    'behind':     { en: 'behind',     sv: 'bakom' },
    'in front of':{ en: 'in front of',sv: 'framför' },
    'next to':    { en: 'next to',    sv: 'bredvid' }
  };
  var OBJ = {
    box:   { en: 'the box',   sv: 'lådan' },
    table: { en: 'the table', sv: 'bordet' }
  };

  function fras(pos, obj) { return POS[pos].en + ' ' + OBJ[obj].en; }

  /* ------------------------------------------------------------------
     NIVÅ 1 – Var är katten? Se på bilden och välj rätt engelsk rad.
     ------------------------------------------------------------------ */
  var niva1 = {
    nr: 1, namn: 'Nivå 1', typ: 'bild',
    intro: 'Nivå 1. Var är katten? Lyssna och välj rätt rad.',
    fel1: 'Inte den. Lyssna på meningen en gång till och titta på bilden.',
    uppgifter: [
      { pos: 'in', obj: 'box', dist: ['on', 'next to'] },
      { pos: 'on', obj: 'box', dist: ['in', 'under'] },
      { pos: 'under', obj: 'table', dist: ['on', 'next to'] },
      { pos: 'behind', obj: 'box', dist: ['in front of', 'next to'] },
      { pos: 'next to', obj: 'box', dist: ['behind', 'in'] }
    ]
  };
  niva1.fraga = function (u) { return 'Where is the cat?'; };
  niva1.vis = function (u) { return 'Where is the cat?'; };
  niva1.bra = function (u) { return 'Yes! The cat is ' + fras(u.pos, u.obj) + '.'; };
  niva1.fel2 = function (u) { return 'The cat is ' + fras(u.pos, u.obj) + '.'; };
  niva1.alternativ = function (u) {
    var keys = [u.pos].concat(u.dist);
    return keys.map(function (k) {
      return { t: fras(k, u.obj), k: k, pos: k, obj: u.obj, ratt: k === u.pos };
    });
  };

  /* ------------------------------------------------------------------
     NIVÅ 2 – Lyssna på instruktionen och välj rätt bild.
     ------------------------------------------------------------------ */
  var niva2 = {
    nr: 2, namn: 'Nivå 2', typ: 'bildval',
    intro: 'Nivå 2. Lyssna och välj den bild som stämmer.',
    fel1: 'Inte den bilden. Lyssna på rumsordet en gång till.',
    uppgifter: [
      { pos: 'in front of', obj: 'box', dist: ['behind', 'next to'] },
      { pos: 'under', obj: 'table', dist: ['on', 'next to'] },
      { pos: 'behind', obj: 'box', dist: ['in front of', 'in'] },
      { pos: 'on', obj: 'table', dist: ['under', 'next to'] },
      { pos: 'next to', obj: 'box', dist: ['behind', 'in front of'] }
    ]
  };
  niva2.fraga = function (u) { return 'Put the cat ' + fras(u.pos, u.obj) + '.'; };
  niva2.vis = function (u) { return 'Put the cat ' + fras(u.pos, u.obj) + '.'; };
  niva2.bra = function (u) { return 'Yes! The cat is ' + fras(u.pos, u.obj) + '.'; };
  niva2.fel2 = function (u) { return 'The cat is ' + fras(u.pos, u.obj) + '.'; };
  niva2.alternativ = function (u) {
    var keys = [u.pos].concat(u.dist);
    return keys.map(function (k) {
      return { t: fras(k, u.obj), k: k, pos: k, obj: u.obj, ratt: k === u.pos };
    });
  };

  /* ------------------------------------------------------------------
     NIVÅ 3 – Luckan: vilket rumsord fattas i meningen?
     ------------------------------------------------------------------ */
  var niva3 = {
    nr: 3, namn: 'Nivå 3', typ: 'lucka',
    intro: 'Nivå 3. Vilket rumsord fattas i meningen?',
    fel1: 'Inte det ordet. Läs meningen med bilden framför dig.',
    uppgifter: [
      { pos: 'in', obj: 'box', dist: ['on', 'behind'] },
      { pos: 'on', obj: 'table', dist: ['under', 'next to'] },
      { pos: 'under', obj: 'table', dist: ['on', 'in front of'] },
      { pos: 'next to', obj: 'box', dist: ['behind', 'on'] },
      { pos: 'in front of', obj: 'box', dist: ['behind', 'under'] }
    ]
  };
  niva3.fraga = function (u) { return 'The cat is ' + fras(u.pos, u.obj) + '.'; };
  niva3.vis = function (u) { return 'The cat is ___ ' + OBJ[u.obj].en + '.'; };
  niva3.bra = function (u) { return 'Yes! The cat is ' + fras(u.pos, u.obj) + '.'; };
  niva3.fel2 = function (u) { return 'The cat is ' + fras(u.pos, u.obj) + '.'; };
  niva3.alternativ = function (u) {
    var keys = [u.pos].concat(u.dist);
    return keys.map(function (k) {
      return { t: POS[k].en, k: k, pos: k, obj: u.obj, ratt: k === u.pos };
    });
  };

  var nivaer = [niva1, niva2, niva3];

  var FRASER = {
    start: 'Välkommen! Här tränar du engelska rumsord. Lyssna och titta på bilden.',
    klarniva: 'Nivån är klar!',
    klar: 'Alla nivåer är klara! Du kan rumsorden på engelska!',
    saknasLjud: 'Ljudet är av. Du kan fortsätta tyst.'
  };

  G.BL = {
    POS: POS, OBJ: OBJ, fras: fras, nivaer: nivaer,
    fraga: function (u, nv) { return nv.fraga(u); },
    vis: function (u, nv) { return nv.vis(u); },
    bra: function (u, nv) { return nv.bra(u); },
    fel1: function (nv) { return nv.fel1; },
    fel2: function (u, nv) { return nv.fel2(u); },
    alternativ: function (u, nv) { return nv.alternativ(u); },
    FRASER: FRASER, FIGURER: 5
  };
})();
