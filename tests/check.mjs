// Controlli su dati, regole e PDF:  node tests/check.mjs [file.pdf di prova]
import assert from 'node:assert/strict';
import { writeFileSync } from 'node:fs';
const js = '../app/js/';
for (const f of ['data-base', 'data-types', 'data-descriptors', 'data-foci-core', 'data-foci-extra', 'data-equip', 'data-cyphers', 'rules', 'generator', 'pdf', 'dossier']) await import(js + f + '.js');
const { TS } = globalThis, R = TS.rules;

const checkAbility = (a, where) => {
  assert.ok(a.name && a.en && a.text, `${where}: campi mancanti (${a.name})`);
  assert.ok(['A', 'P'].includes(a.kind), `${where}: tipo "${a.kind}" (${a.name})`);
  assert.match(a.cost, /^$|^\d+\+?[MSI](\+\d+\+?[MSI])?$/, `${where}: costo "${a.cost}" (${a.name})`);
  for (const k of Object.keys(a.bonus || {})) assert.ok(['M', 'S', 'I', 'eM', 'eS', 'eI', 'arm', 'cyp'].includes(k), `${where}: bonus ${k}`);
};
for (const t of TS.types) for (const g of ['auto', 'pick', 'extra']) for (let n = 1; n <= 6; n++) t[g][n].forEach((a) => checkAbility(a, t.id));
for (const f of TS.foci) for (let n = 1; n <= 6; n++) {
  assert.ok(f.tiers[n].length, `${f.id}: livello ${n} vuoto`);
  f.tiers[n].forEach((a) => checkAbility(a, f.id));
}
assert.equal(new Set(TS.foci.map((f) => f.id)).size, TS.foci.length, 'id focus duplicati');
assert.equal(TS.foci.length, 62);
assert.equal(TS.descriptors.length, 32);

// Esempio del manuale (p. 412): Vector affascinante, punti 3/1/2 -> 13/11/12
const c = R.newCharacter();
c.free = { M: 3, S: 1, I: 2 };
let s = R.stats(c);
assert.deepEqual(s.pool, { M: 13, S: 11, I: 12 });
assert.deepEqual(s.edge, { M: 1, S: 1, I: 0 });
assert.equal(s.cyphers, 2);
assert.equal(R.picksAllowed(c), 2);

assert.equal(R.effortCost(3), 7);
assert.deepEqual(R.realCost(c, '1M', 1), { M: 3, S: 0, I: 0 });   // 1 + 3 - vantaggio 1
assert.equal(R.costLabel('6I+2M'), '6 Intelletto + 2 Vigore');
assert.equal(R.pay(c, { M: 99, S: 0, I: 0 }), false);
assert.equal(c.spent.M, 0);

c.bought = ['pool', 'edge', 'effort', 'skill'].map((kind) => ({ kind, stat: 'M', note: kind }));
assert.equal(R.tier(c), 2);
assert.deepEqual(R.currentAdvances(c), []);
s = R.stats(c);
assert.equal(s.effort, 2);
assert.equal(s.edge.M, 2);
assert.equal(R.picksAllowed(c), 3);

// Il focus dà bonus solo nella ricorsione in cui è attivo
c.forms[0].focusId = 'abides-in-stone';
const ruk = R.newForm('Ruk'); ruk.focusId = 'spawns'; c.forms.push(ruk);
assert.equal(R.stats(c).pool.M, 18);
c.activeForm = ruk.id;
assert.equal(R.stats(c).pool.M, 13);

const again = R.normalize(JSON.parse(JSON.stringify(c)));
assert.deepEqual(again, c);

// Abilità: somma e annullamento
const k = R.newCharacter();
k.descriptorId = 'graceful'; k.skills = [{ name: 'equilibrio', level: 'Addestrato' }, { name: 'Difesa di Velocità', level: 'Debolezza' }];
const sign = (n) => R.skills(k).find((x) => x.name === n).sign;
assert.equal(sign('Equilibrio'), '++');
assert.equal(sign('Difesa di Velocità'), '');

// Focus ammessi
const byId = (id) => TS.foci.find((f) => f.id === id);
assert.equal(R.focusAllowed(k, k.forms[0], byId('spawns')), false);        // Ruk, partendo dalla Terra
assert.equal(R.focusAllowed(k, k.forms[0], byId('translates')), false);
assert.equal(R.focusAllowed(k, k.forms[0], byId('leads')), true);
const other = R.newForm('Ardeyn'); k.forms.push(other);
assert.equal(R.focusAllowed(k, other, byId('leads')), false);
k.forms[0].focusId = 'leads';
assert.equal(R.focusAllowed(k, other, byId('leads')), true);               // trascinato
assert.equal(R.focusAllowed(k, other, byId('translates')), true);

// Generatore: ogni risultato rispetta i vincoli
let seed = 7;
const rnd = () => (seed = (seed * 48271) % 2147483647) / 2147483647;
const seenFoci = new Set();
for (let i = 0; i < 4000; i++) {
  const g = TS.randomCharacter({ recursion: i % 2 ? '' : 'Terra' }, rnd);
  assert.equal(g.free.M + g.free.S + g.free.I, 6);
  assert.equal(new Set(g.picks).size, 2);
  assert.ok(g.picks.every((p) => R.abilityByKey(g, p) && p.split(':')[1] === '1'));
  assert.ok(R.focusAllowed(g, g.forms[0], R.focus(g)), R.focus(g).id);
  assert.deepEqual(R.missingChoices(g), []);
  assert.ok(g.forms[0].weapons.every((w) => w.damage <= { paradosso: 2, spinner: 4, vettore: 6 }[g.typeId]));
  seenFoci.add(g.forms[0].focusId);
  if (i < 50) TS.buildPDF(g);
}
for (const [k, set] of Object.entries(TS.names)) {
  const g = TS.randomCharacter({ nation: k }, rnd);
  assert.ok(set.first.some((f) => g.name.startsWith(f + ' ') && set.last.includes(g.name.slice(f.length + 1))), k + ': ' + g.name);
}
assert.ok(seenFoci.size > 50, 'poca varietà: ' + seenFoci.size);

// Cypher: la tabella d100 è coperta senza buchi e i tiri sono validi
for (let n = 1; n <= 100; n++) assert.equal(TS.cyphers.filter((x) => n >= x.from && n <= x.to).length, 1, 'd100 ' + n);
for (const x of TS.cyphers) {
  assert.ok(x.name && x.en && x.text && x.bonus >= 0 && x.bonus <= 4, x.name);
  if (x.table) assert.equal(x.table.rows.at(-1)[0], x.table.die, x.name);
  for (const r of [0, 0.5, 0.999999]) {
    const made = TS.makeCypher(x, () => r);
    assert.ok(Number(made.level) >= 1 + x.bonus && Number(made.level) <= 6 + x.bonus && !made.effect.includes('undefined'), x.name);
  }
}
assert.ok(TS.randomCypher(rnd).name);

c.name = 'Ève (prova) \\ Dàrio'; c.notes = 'riga uno\nriga due – “virgolette” €';
c.picks = ['pick:1:0', 'pick:1:1', 'extra:2:0'];
c.cyphers = [{ name: 'Pillola', level: '3', effect: 'Ripristina 4 punti' }];
const pdf = TS.buildPDF(c);
assert.ok(pdf.length > 5000);
if (process.argv[2]) writeFileSync(process.argv[2], pdf);
// Fascicolo: a colori e in bianco e nero, con la data di creazione nel codice a barre
c.created = new Date(2026, 11, 19, 10, 30, 5).getTime();
for (const bw of [false, true]) {
  const d = Buffer.from(TS.buildDossier(c, { bw })).toString('latin1');
  assert.ok(d.includes('(20261219103005)') && d.includes('Materiale di gioco per The Strange') && !d.includes('immaginaria'));
}
console.log(`OK: ${TS.types.length} tipi, ${TS.descriptors.length} descrittori, ${TS.foci.length} focus, PDF ${pdf.length} byte`);
