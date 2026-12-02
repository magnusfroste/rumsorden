#!/usr/bin/env python3
"""generate.py – samlar exakt de meningar appen SÄGER (ihopsatta inkluderade)
till stemmer.json, med rätt röst per mening: svenska förklaringar på svenska,
engelska meningar på engelska. Kör: python3 generate.py"""
import json
import os
import subprocess

HERE = os.path.dirname(os.path.abspath(__file__))
JS = """
require('./public/data.js');
const D = globalThis.BL;
const SV = [], EN = [];
Object.values(D.FRASER).forEach(t => SV.push(t));
for (const nv of D.nivaer) {
  SV.push(nv.intro);
  SV.push(D.fel1(nv));
  for (const u of nv.uppgifter) {
    EN.push(D.fraga(u, nv));
    EN.push(D.bra(u, nv));
    EN.push(D.fel2(u, nv));
  }
}
const ut = [];
const sedd = new Set();
for (const [lista, voice] of [[SV, 'sv-SE-SofieNeural'], [EN, 'en-GB-SoniaNeural']]) {
  for (const text of lista) {
    if (sedd.has(text)) continue;
    sedd.add(text);
    ut.push({ text, voice });
  }
}
console.log(JSON.stringify(ut, null, 1));
"""
out = subprocess.run(["node", "-e", JS], cwd=HERE, capture_output=True, text=True)
assert out.returncode == 0, out.stderr
lista = json.loads(out.stdout)
with open(os.path.join(HERE, "stemmer.json"), "w", encoding="utf-8") as f:
    json.dump(lista, f, ensure_ascii=False, indent=1)
print(len(lista), "meningar")
