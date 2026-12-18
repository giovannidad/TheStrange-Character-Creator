// Generatore casuale: segue gli stessi vincoli della creazione manuale.
(function () {
  const R = TS.rules;
  // Nomi e cognomi per nazionalità.
  const n = function (label, first, last) { return { label: label, first: first.split(', '), last: last.split(', ') }; };
  TS.names = {
    it: n('Italiana', 'Ada, Bruno, Carla, Dario, Elena, Fabio, Gaia, Ivo, Livia, Marco, Nadia, Orlando, Petra, Rocco, Silvia, Tommaso, Vera, Zeno', 'Valli, Serra, Moretti, Ferrante, Basile, Conti, Greco, Rinaldi, Sartori, Marchetti, De Luca, Fontana'),
    en: n('Inglese / americana', 'Alice, Ben, Claire, Daniel, Emma, Frank, Grace, Henry, Iris, Jack, Lucy, Miles, Nora, Owen, Ruby, Samuel, Tessa, Wade', 'Archer, Bennett, Carter, Dawson, Ellis, Fletcher, Harper, Hayes, Morgan, Parker, Reed, Walker'),
    fr: n('Francese', 'Amélie, Antoine, Camille, Chloé, Élodie, Étienne, Hugo, Inès, Julien, Léa, Lucas, Manon, Mathis, Noémie, Rémi, Théo', 'Bernard, Dubois, Durand, Fontaine, Girard, Lambert, Laurent, Lefèvre, Martin, Moreau, Petit, Roux'),
    de: n('Tedesca', 'Anja, Bastian, Clara, Dieter, Elke, Felix, Greta, Hanna, Jonas, Katrin, Lukas, Mara, Moritz, Nina, Stefan, Till', 'Becker, Fischer, Hoffmann, Keller, Krüger, Lange, Müller, Richter, Schmidt, Schneider, Vogel, Wagner'),
    es: n('Spagnola', 'Alba, Álvaro, Carmen, Diego, Elena, Hugo, Inés, Javier, Lucía, Marcos, Marta, Nicolás, Pablo, Rocío, Sergio, Valeria', 'Castro, Delgado, García, Herrera, López, Martínez, Navarro, Ortega, Romero, Ruiz, Serrano, Vega'),
    jp: n('Giapponese', 'Aiko, Daichi, Emi, Haruto, Hina, Kaito, Kenji, Mika, Naoki, Ren, Riko, Sakura, Sora, Takumi, Yui, Yuto', 'Abe, Fujita, Hayashi, Ito, Kato, Kobayashi, Mori, Nakamura, Sato, Suzuki, Tanaka, Watanabe')
  };

  const pick = function (list, rnd) { return list[Math.floor(rnd() * list.length)]; };
  const shuffle = function (list, rnd) {
    const a = list.slice();
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); const t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  };

  // Armi e armatura secondo il testo dell'equipaggiamento del focus e i limiti del tipo.
  function outfit(c, rnd) {
    const form = R.form(c), focus = R.focus(c), eq = TS.equipment[form.recursion] || TS.equipment.Terra;
    const text = focus.equip.toLowerCase();
    const maxDamage = { paradosso: 2, spinner: 4, vettore: 6 }[c.typeId];
    let pool = eq.weapons.filter(function (w) { return w.name !== 'Disarmato' && w.damage <= maxDamage; });
    const only = function (re) { const p = pool.filter(function (w) { return re.test(w.name); }); if (p.length) pool = p; };
    if (/arco/.test(text)) only(/^Arco/);
    else if (/da fuoco|pistola/.test(text)) only(/Pistola|Fucile|Mitraglietta/);
    let n = 0;
    if (/due armi/.test(text)) n = 2; else if (/arma|pistola|arco|talwar|blaster/.test(text)) n = 1;
    if (/due armi leggere/.test(text)) pool = pool.filter(function (w) { return w.damage === 2; });
    shuffle(pool, rnd).slice(0, n).forEach(function (w) { form.weapons.push(Object.assign({}, w)); });
    let level = 0;
    if (/armatura leggera o media/.test(text)) level = 1 + Math.floor(rnd() * 2);
    else if (/armatura leggera/.test(text)) level = 1;
    else if (/armatura a scelta/.test(text)) level = 1 + Math.floor(rnd() * 3);
    if (level) form.armor.push(Object.assign({}, pick(eq.armor.filter(function (a) { return a.armor === level; }), rnd)));
    form.gear = focus.equip;
    const money = focus.equip.match(/(\d[\d.]*) (€|corone|bit)/);
    let amount = money ? Number(money[1].replace(/\./g, '')) : 0;
    if (c.descriptorId === 'clever') amount += 200;
    form.money = amount ? String(amount) : '';
  }

  TS.randomName = function (nation, rnd) {
    rnd = rnd || Math.random;
    const names = TS.names[nation] || TS.names[pick(Object.keys(TS.names), rnd)];
    return pick(names.first, rnd) + ' ' + pick(names.last, rnd);
  };

  // opts: { recursion, typeId, nation } (vuoti = a caso)
  TS.randomCharacter = function (opts, rnd) {
    opts = opts || {}; rnd = rnd || Math.random;
    const c = R.newCharacter(), form = c.forms[0];
    c.name = TS.randomName(opts.nation, rnd);
    c.typeId = opts.typeId || pick(TS.types, rnd).id;
    c.descriptorId = pick(TS.descriptors, rnd).id;
    form.recursion = opts.recursion || pick(TS.recursions.slice(0, 3), rnd);
    form.focusId = pick(TS.foci.filter(function (f) { return R.focusAllowed(c, form, f); }), rnd).id;
    c.free = { M: 0, S: 0, I: 0 };
    for (let i = 0; i < 6; i++) c.free[pick(['M', 'S', 'I'], rnd)] += 1;
    const type = R.type(c), keys = [];
    ['pick', 'extra'].forEach(function (g) { type[g][1].forEach(function (a, i) { keys.push(R.pickKey(g, 1, i)); }); });
    c.picks = shuffle(keys, rnd).slice(0, R.picksAllowed(c));
    // Prima le scelte senza doppioni rispetto alle abilità già possedute.
    R.choiceDefs(c).forEach(function (d) {
      const have = R.skills(c).map(function (s) { return s.name; });
      const used = R.choiceDefs(c).filter(function (o) { return o.group === d.group; }).map(function (o) { return c.choices[o.id]; });
      const free = d.options.filter(function (o) { return used.indexOf(o) < 0; });
      const fresh = free.filter(function (o) { return !d.skill || have.indexOf(o) < 0; });
      c.choices[d.id] = pick(fresh.length ? fresh : free, rnd);
    });
    c.origin = pick(TS.origins.slice(0, -1), rnd);
    outfit(c, rnd);
    return TS.startingCyphers(c, rnd);
  };
})();
