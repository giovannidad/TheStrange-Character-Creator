// Regole: calcoli puri, senza interfaccia (usati anche dai test).
(function () {
  const R = {};
  const byId = function (list, id) { return list.find(function (x) { return x.id === id; }); };

  R.uid = function () { return Date.now().toString(36) + Math.random().toString(36).slice(2, 7); };

  R.newForm = function (recursion) {
    return { id: R.uid(), recursion: recursion || 'Terra', focusId: '', look: '', money: '', connection: '',
      weapons: [], armor: [], gear: '' };
  };

  R.newCharacter = function () {
    const form = R.newForm('Terra');
    return {
      id: R.uid(), name: '', player: '', typeId: 'vettore', descriptorId: 'appealing',
      free: { M: 2, S: 2, I: 2 },            // 6 punti liberi alla creazione
      adv: { pool: { M: 0, S: 0, I: 0 } },   // punti presi con gli avanzamenti
      bought: [],                            // avanzamenti acquistati: {kind, stat, pts, note}
      mod: { M: 0, S: 0, I: 0, eM: 0, eS: 0, eI: 0, arm: 0, cyp: 0, effort: 0 },
      spent: { M: 0, S: 0, I: 0, L: 0 },     // punti persi/spesi dalle riserve
      damage: 0, recoveries: [false, false, false, false, false], xp: 0,
      picks: [],                             // chiavi "gruppo:rango:indice" delle abilità di tipo scelte
      skills: [], choices: {}, gmDrag: false, cyphers: [], artifacts: '', custom: [], created: Date.now(),
      forms: [form], activeForm: form.id,
      origin: '', background: '', notes: '', portrait: ''
    };
  };

  R.type = function (c) { return byId(TS.types, c.typeId) || TS.types[0]; };
  R.descriptor = function (c) { return byId(TS.descriptors, c.descriptorId) || TS.descriptors[0]; };
  R.form = function (c) { return byId(c.forms, c.activeForm) || c.forms[0]; };
  R.focus = function (c) { return byId(TS.foci, R.form(c).focusId) || null; };

  // Ogni 4 avanzamenti (uno per tipo) si sale di rango.
  R.tier = function (c) { return Math.min(6, 1 + Math.floor(c.bought.length / 4)); };
  R.currentAdvances = function (c) {
    const done = c.bought.length >= 20 ? c.bought.slice(20) : c.bought.slice(Math.floor(c.bought.length / 4) * 4);
    return done.map(function (b) { return b.kind; });
  };

  R.pickKey = function (group, tier, index) { return group + ':' + tier + ':' + index; };
  R.abilityByKey = function (c, key) {
    const p = key.split(':');
    const type = R.type(c);
    return type[p[0]] && type[p[0]][p[1]] && type[p[0]][p[1]][Number(p[2])];
  };

  // Scelte di tipo concesse: 2 al rango 1, poi 1 per rango, più quelle comprate.
  R.picksAllowed = function (c) {
    return 1 + R.tier(c) + c.bought.filter(function (b) { return b.kind === 'skill' && b.alt === 'power'; }).length;
  };

  // Tutte le abilità attive, con la loro fonte.
  R.abilities = function (c) {
    const tier = R.tier(c), type = R.type(c), focus = R.focus(c), out = [];
    for (let t = 1; t <= tier; t++) {
      type.auto[t].forEach(function (a, i) { out.push(Object.assign({ key: 'auto:' + t + ':' + i, source: 'tipo', tier: t }, a)); });
    }
    c.picks.forEach(function (key) {
      const a = R.abilityByKey(c, key);
      if (a) out.push(Object.assign({ key: key, source: 'tipo', tier: Number(key.split(':')[1]), picked: true }, a));
    });
    if (focus) {
      for (let t = 1; t <= tier; t++) {
        focus.tiers[t].forEach(function (a, i) {
          const card = R.applyChoice(c, focus, t, Object.assign({ key: 'focus:' + t + ':' + i, source: 'focus', tier: t }, a));
          if (card) out.push(card);
        });
      }
    }
    c.custom.forEach(function (a) { out.push(Object.assign({ key: 'custom:' + a.id, source: 'custom', tier: 0 }, a)); });
    return out;
  };

  R.stats = function (c) {
    const type = R.type(c), desc = R.descriptor(c), form = R.form(c);
    const s = { pool: {}, edge: {}, armor: desc.armor || 0, cyphers: type.cyphers[R.tier(c) - 1], effort: 1, recovery: R.tier(c) };
    ['M', 'S', 'I'].forEach(function (k) {
      s.pool[k] = type.pools[k] + (c.free[k] || 0) + (desc.pools[k] || 0) + (c.adv.pool[k] || 0) + (c.mod[k] || 0);
      s.edge[k] = type.edge[k] + (c.mod['e' + k] || 0);
    });
    c.bought.forEach(function (b) {
      if (b.kind === 'edge') s.edge[b.stat] += 1;
      if (b.kind === 'effort') s.effort += 1;
      if (b.kind === 'skill' && b.alt === 'recovery') s.recovery += 2;
    });
    R.abilities(c).forEach(function (a) {
      const b = a.bonus;
      if (!b) return;
      ['M', 'S', 'I'].forEach(function (k) {
        s.pool[k] += b[k] || 0;
        s.edge[k] += b['e' + k] || 0;
      });
      s.armor += b.arm || 0;
      s.cyphers += b.cyp || 0;
    });
    form.armor.forEach(function (a) { s.armor += Number(a.armor) || 0; });
    s.armor += c.mod.arm || 0;
    s.cyphers += c.mod.cyp || 0;
    s.effort = Math.min(6, s.effort + (c.mod.effort || 0));
    s.recovery += desc.recovery || 0;
    s.luck = desc.luck || 0;
    return s;
  };

  // "6I+2M" -> [{stat:'I', n:6, plus:false}, {stat:'M', n:2, plus:false}]
  R.parseCost = function (cost) {
    const out = [];
    const re = /(\d+)(\+?)([MSI])/g;
    let m;
    while ((m = re.exec(cost || ''))) out.push({ n: Number(m[1]), plus: m[2] === '+', stat: m[3] });
    return out;
  };
  R.costLabel = function (cost) {
    return R.parseCost(cost).map(function (p) { return p.n + (p.plus ? '+' : '') + ' ' + TS.stats[p.stat]; }).join(' + ');
  };
  R.effortCost = function (levels) { return levels > 0 ? 3 + 2 * (levels - 1) : 0; };

  // Costo reale: il Vantaggio si applica una sola volta per azione, alla prima riserva usata.
  R.realCost = function (c, cost, effortLevels, effortStat) {
    const stats = R.stats(c), total = { M: 0, S: 0, I: 0 };
    const parts = R.parseCost(cost);
    parts.forEach(function (p) { total[p.stat] += p.n; });
    const main = effortStat || (parts[0] && parts[0].stat);
    if (effortLevels && main) total[main] += R.effortCost(effortLevels);
    const edged = parts[0] ? parts[0].stat : main;
    if (edged) total[edged] = Math.max(0, total[edged] - stats.edge[edged]);
    return total;
  };

  // Paga un costo se le riserve bastano.
  R.pay = function (c, total) {
    const stats = R.stats(c);
    const ok = ['M', 'S', 'I'].every(function (k) { return stats.pool[k] - c.spent[k] >= total[k]; });
    if (ok) ['M', 'S', 'I'].forEach(function (k) { c.spent[k] += total[k]; });
    return ok;
  };

  // Ripara un personaggio importato o salvato da una versione precedente.
  R.normalize = function (raw) {
    const base = R.newCharacter();
    const c = Object.assign(base, raw);
    ['free', 'mod', 'spent', 'choices'].forEach(function (k) { c[k] = Object.assign(R.newCharacter()[k], raw[k]); });
    c.adv = { pool: Object.assign({ M: 0, S: 0, I: 0 }, raw.adv && raw.adv.pool) };
    if (!Array.isArray(c.forms) || !c.forms.length) c.forms = [R.newForm('Terra')];
    c.forms = c.forms.map(function (f) { return Object.assign(R.newForm(f.recursion), f); });
    ['bought', 'picks', 'skills', 'cyphers', 'custom', 'recoveries'].forEach(function (k) {
      if (!Array.isArray(c[k])) c[k] = R.newCharacter()[k];
    });
    if (!byId(c.forms, c.activeForm)) c.activeForm = c.forms[0].id;
    // Testi salvati da versioni precedenti, con i vecchi nomi di Tenacia e crypto.
    const rename = function (s) { return typeof s === 'string' ? s.replace(/d’Impegno/g, 'di Tenacia').replace(/Impegno/g, 'Tenacia').replace(/\b([Cc])ypher\b/g, '$1rypto') : s; };
    c.bought = c.bought.map(function (b) { return Object.assign({}, b, { note: rename(b.note) }); });
    c.cyphers = c.cyphers.map(function (x) { return Object.assign({}, x, { name: rename(x.name), effect: rename(x.effect) }); });
    c.created = Number(raw.created) || 0;   // schede vecchie: fissata alla prima esportazione
    return c;
  };

  /* ---------- scelte obbligatorie di tipo, descrittore e focus ---------- */
  const KNOWLEDGE = ['Astronomia', 'Biologia', 'Botanica', 'Filosofia', 'Geografia', 'Geologia', 'Informatica', 'Scienza forense', 'Storia'];
  const BLESSINGS = ['Commercio', 'Morte', 'Desiderio', 'Legge', 'Sapere', 'Silenzio', 'Guerra'];
  // count: quante scelte diverse; skill: la scelta diventa un'abilità addestrata; free: si può scrivere altro.
  const TYPE_CHOICES = {
    vettore: { label: 'Abilità fisica', count: 2, options: ['Equilibrio', 'Arrampicarsi', 'Saltare', 'Correre', 'Nuotare'], skill: true },
    paradosso: { label: 'Campo del sapere', count: 1, options: KNOWLEDGE, skill: true, free: true },
    spinner: { label: 'Abilità sociale del tipo', count: 1, options: ['Ingannare', 'Persuadere', 'Intimidire'], skill: true }
  };
  const DESC_CHOICES = {
    intelligent: { label: 'Campo del sapere (descrittore)', options: KNOWLEDGE, skill: true, free: true },
    creative: { label: 'Abilità creativa', options: ['Scrittura', 'Programmazione', 'Composizione musicale', 'Disegno', 'Scultura', 'Regia'], skill: true, free: true },
    extroverted: { label: 'Abilità sociale', options: ['Ballo', 'Karaoke', 'Sport di squadra', 'Degustazione di vini', 'Giochi da tavolo'], skill: true, free: true },
    strange: { label: 'Conoscenza del descrittore', options: ['Riconoscere lo Strange', 'Surf frattale', 'Navigazione nella Chaosfera'], skill: true }
  };
  // ability: nome inglese della carta a cui si riferisce la scelta.
  const FOCUS_CHOICES = {
    'conducts-weird-science': { label: 'Scienza studiata', options: ['Biologia', 'Chimica', 'Fisica', 'Geologia', 'Astronomia', 'Informatica'], skill: true, free: true },
    'processes-information': { label: 'Campo del sapere (focus)', count: 3, options: KNOWLEDGE, skill: true, free: true },
    'casts-spells': { label: 'Primo incantesimo', options: ['Dardo arcano', 'Scudo magico'], ability: 'Spell' },
    'embraces-qephilim-ancestry': { label: 'Incarnazione di stirpe', options: BLESSINGS, ability: 'Kindred' },
    'channels-divine-blessings': { label: 'Benedizione', count: 2, options: BLESSINGS, ability: 'Blessing of the Sacred Incarnations' },
    'masters-wuxia': { label: 'Elemento', options: ['Chi', 'Fuoco', 'Fulmine', 'Ombra'], ability: 'Elemental Fist' }
  };

  R.choiceDefs = function (c) {
    const out = [], focus = R.focus(c);
    const push = function (prefix, def) {
      if (!def) return;
      const n = def.count || 1;
      for (let i = 0; i < n; i++) out.push(Object.assign({}, def, { id: prefix + ':' + i, group: prefix, label: def.label + (n > 1 ? ' ' + (i + 1) : '') }));
    };
    push('type_' + c.typeId, TYPE_CHOICES[c.typeId]);
    push('desc_' + c.descriptorId, DESC_CHOICES[c.descriptorId]);
    if (focus) push('focus_' + focus.id, FOCUS_CHOICES[focus.id]);
    return out;
  };

  // Scelte vuote o ripetute.
  R.missingChoices = function (c) {
    const seen = {};
    return R.choiceDefs(c).filter(function (d) {
      const v = String(c.choices[d.id] || '').trim().toLowerCase();
      if (!v || (!d.free && !d.options.some(function (o) { return o.toLowerCase() === v; }))) return true;
      const k = d.group + '|' + v;
      if (seen[k]) return true;
      seen[k] = true;
      return false;
    });
  };

  R.applyChoice = function (c, focus, tier, card) {
    const def = FOCUS_CHOICES[focus.id];
    if (tier !== 1 || !def || !def.ability) return card;
    const picked = [];
    for (let i = 0; i < (def.count || 1); i++) {
      const v = c.choices['focus_' + focus.id + ':' + i];
      if (v) picked.push(v);
    }
    if (def.ability === 'Spell') {
      // Si conosce solo l'incantesimo scelto.
      return !picked.length || card.name.indexOf(picked[0]) === 0 ? card : null;
    }
    if (card.en !== def.ability || !picked.length) return card;
    card.text = 'Scelta: ' + picked.join(', ') + '. ' + card.text;
    if (picked[0] === 'Chi') card.bonus = { S: 3 };
    return card;
  };

  /* ---------- abilità: + addestrato, ++ specializzato, − debolezza ---------- */
  const LEVEL = { Addestrato: 1, Specializzato: 2, Debolezza: -1 };
  R.sign = function (n) { return n >= 2 ? '++' : n === 1 ? '+' : n < 0 ? '−' : ''; };
  R.levelSign = function (level) { return R.sign(LEVEL[level] || 0); };

  // Somma le fonti: due volte addestrato = specializzato, addestrato e debolezza si annullano.
  R.skills = function (c) {
    const map = new Map();
    const add = function (name, value, manual) {
      name = String(name || '').trim();
      if (!name) return;
      const key = name.toLowerCase();
      const e = map.get(key) || { name: name, total: 0, manual: [] };
      e.total += value;
      if (manual !== undefined) e.manual.push(manual);
      map.set(key, e);
    };
    const d = R.descriptor(c);
    d.skills.forEach(function (n) { add(n, 1); });
    d.inab.forEach(function (n) { add(n, -1); });
    if (c.typeId === 'paradosso') add('Conoscenza dello Strange', 1);
    R.choiceDefs(c).forEach(function (def) { if (def.skill) add(c.choices[def.id], 1); });
    c.skills.forEach(function (k, i) { add(k.name, LEVEL[k.level] || 0, i); });
    return Array.from(map.values()).map(function (e) {
      e.total = Math.max(-1, Math.min(2, e.total));
      e.sign = R.sign(e.total);
      return e;
    });
  };

  /* ---------- focus ammessi ---------- */
  const AFTER_TRANSLATION = ['translates', 'manipulates-strange-energy'];
  // La prima forma è quella di partenza.
  R.focusAllowed = function (c, form, f) {
    const starting = form.id === c.forms[0].id;
    if (AFTER_TRANSLATION.indexOf(f.id) >= 0) return !starting;
    if (form.recursion === 'Altra ricorsione' || f.rec === form.recursion) return true;
    if (!f.drag) return false;
    return c.gmDrag || c.forms.some(function (o) { return o.id !== form.id && o.focusId === f.id; });
  };

  TS.rules = R;
})();
