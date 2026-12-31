// Interfaccia: elenco personaggi, creazione, scheda, poteri, zaino, avanzamento, esportazione.
(function () {
  const R = TS.rules;
  const KEY = 'ricorsore.v1';
  const $ = function (s) { return document.querySelector(s); };
  const esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (ch) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]; }); };
  const STATS = ['M', 'S', 'I'];

  let db = load();
  let ui = { screen: 'home', tab: 'scheda', filter: 'tutte', effort: 0, wizard: null };

  function load() {
    try {
      const raw = JSON.parse(localStorage.getItem(KEY));
      return { chars: (raw && raw.chars || []).map(R.normalize), current: raw && raw.current };
    } catch (e) {
      try { localStorage.setItem(KEY + '.recupero-' + Date.now(), localStorage.getItem(KEY)); } catch (err) { /* memoria non disponibile */ }
      return { chars: [], current: null };
    }
  }
  let pendingSave;
  function save() {
    clearTimeout(pendingSave);
    pendingSave = 0;
    try { localStorage.setItem(KEY, JSON.stringify(db)); }
    catch (e) { toast('Memoria piena: esporta le schede in JSON.'); }
  }
  const saveSoon = function () { clearTimeout(pendingSave); pendingSave = setTimeout(save, 400); };
  const flush = function () { if (pendingSave) save(); };
  // Chiudendo o lasciando l'app non si perde l'ultima modifica.
  addEventListener('pagehide', flush);
  document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'hidden') flush(); });
  const cur = function () { return db.chars.find(function (c) { return c.id === db.current; }); };

  let toastTimer;
  function toast(msg) {
    const t = $('#toast');
    t.textContent = msg;
    t.classList.add('on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.classList.remove('on'); }, 2600);
  }

  /* ---------- pezzi comuni ---------- */
  const opt = function (value, label, sel) { return '<option value="' + esc(value) + '"' + (value === sel ? ' selected' : '') + '>' + esc(label) + '</option>'; };
  const field = function (label, path, value, type) {
    return '<label>' + label + '<input data-bind="' + path + '" type="' + (type || 'text') + '" value="' + esc(value) + '"' + (type === 'number' ? ' inputmode="numeric"' : '') + '></label>';
  };
  const area = function (label, path, value) { return '<label>' + label + '<textarea data-bind="' + path + '">' + esc(value) + '</textarea></label>'; };

  const nationSelect = function (id) {
    return '<select id="' + id + '" aria-label="Nazionalità del nome">' + opt('', 'Nazionalità a caso', ui.nation || '') +
      Object.keys(TS.names).map(function (k) { return opt(k, TS.names[k].label, ui.nation); }).join('') + '</select>';
  };
  const nameTools = function () {
    return '<div class="row namegen">' + nationSelect('namenat') + '<button data-act="gen-name">🎲 Genera solo il nome</button></div>';
  };

  function focusOptions(c) {
    const form = R.form(c);
    const groups = ['Terra', 'Ardeyn', 'Ruk', 'Speciale'];
    const first = form.recursion;
    groups.sort(function (a, b) { return (b === first) - (a === first); });
    return opt('', '— scegli un focus —', form.focusId) + groups.map(function (g) {
      const list = TS.foci.filter(function (f) { return f.rec === g && (f.id === form.focusId || R.focusAllowed(c, form, f)); }).map(function (f) {
        return opt(f.id, f.name + (f.drag ? ' (D)' : ''), form.focusId);
      }).join('');
      return list ? '<optgroup label="' + g + '">' + list + '</optgroup>' : '';
    }).join('');
  }

  // Focus a caso tra quelli ammessi, evitando se possibile quelli delle altre ricorsioni.
  function randomFocus(c, form) {
    const allowed = TS.foci.filter(function (f) { return R.focusAllowed(c, form, f); });
    const fresh = allowed.filter(function (f) { return !c.forms.some(function (o) { return o.focusId === f.id; }); });
    const list = fresh.length ? fresh : allowed;
    form.focusId = list.length ? list[Math.floor(Math.random() * list.length)].id : '';
    form.autoFocus = true;
  }

  const gmDragBox = function (c) {
    return '<label class="check"><input type="checkbox" data-gmdrag' + (c.gmDrag ? ' checked' : '') + '> Il GM consente focus trascinabili (D) di altre ricorsioni</label>';
  };
  const focusWarning = function (c) {
    const f = R.focus(c);
    return f && !R.focusAllowed(c, R.form(c), f) ? '<p class="warn">Questo focus non è ammesso qui dalle regole: scegline un altro o chiedi al GM.</p>' : '';
  };
  // Scelte richieste da tipo, descrittore e focus.
  function choicesHTML(c) {
    const defs = R.choiceDefs(c);
    if (!defs.length) return '';
    return '<div class="fields">' + defs.map(function (d) {
      const v = c.choices[d.id] || '';
      return '<label>' + esc(d.label) + (d.free
        ? '<input data-choice="' + d.id + '" list="dl-' + d.id + '" value="' + esc(v) + '" placeholder="Scegli o scrivi"><datalist id="dl-' + d.id + '">' + d.options.map(function (o) { return '<option value="' + esc(o) + '">'; }).join('') + '</datalist>'
        : '<select data-choice="' + d.id + '">' + opt('', '— scegli —', v) + d.options.map(function (o) { return opt(o, o, v); }).join('') + '</select>') + '</label>';
    }).join('') + '</div>';
  }

  function cardHTML(a, c, usable) {
    const src = a.source === 'focus' ? 'Focus' : a.source === 'custom' ? 'Personale' : 'Tipo';
    const cost = R.costLabel(a.cost);
    let btn = '';
    if (usable && cost) {
      const total = R.realCost(c, a.cost, ui.effort);
      const txt = STATS.filter(function (k) { return total[k]; }).map(function (k) { return total[k] + ' ' + TS.stats[k]; }).join(' + ') || 'gratis';
      btn = '<button class="sm primary" data-act="use" data-key="' + a.key + '">Usa · ' + txt + '</button>';
    }
    return '<article class="card ' + (a.source === 'focus' ? 'focus' : a.source === 'custom' ? 'custom' : 'tipo') + '">' +
      '<div><h3>' + esc(a.name) + '</h3>' + (a.en ? '<div class="en">' + esc(a.en) + (a.page ? ' · ' + esc(a.page) : '') + '</div>' : '') + '</div>' +
      '<div class="tags"><span class="tag">' + src + (a.tier ? ' · rango ' + a.tier : '') + '</span><span class="tag">' + (a.kind === 'A' ? 'Azione' : 'Passiva') + '</span>' +
      (cost ? '<span class="tag cost">' + cost + '</span>' : '') + '</div>' +
      '<p>' + esc(a.text) + '</p>' + btn +
      (a.source === 'custom' && usable ? '<button class="sm danger ghost" data-act="del-custom" data-id="' + a.key.split(':')[1] + '">Elimina carta</button>' : '') +
      '</article>';
  }

  /* ---------- schermate ---------- */
  function header(title, sub, back) {
    $('#top').innerHTML = (back ? '<button class="sm ghost" data-act="home" aria-label="Torna all\'elenco">‹</button>' : '') +
      '<h1>' + esc(title) + (sub ? '<small>' + sub + '</small>' : '') + '</h1>';
  }

  function home() {
    header('The Strange Character Creator', 'Schede personaggio in italiano');
    $('#tabs').innerHTML = '';
    const list = db.chars.map(function (c) {
      return '<button class="card tipo" data-act="open" data-id="' + c.id + '"><h3>' + esc(c.name || 'Senza nome') + '</h3>' +
        '<p>' + sentence(c) + '</p><div class="tags"><span class="tag">Rango ' + R.tier(c) + '</span><span class="tag">' + esc(R.form(c).recursion) + '</span></div></button>';
    }).join('');
    $('#view').innerHTML =
      (db.chars.length ? '' : '<div class="hero"><h3>Nessun ricorsore, per ora</h3><p class="mut">Crea un personaggio o apri un file JSON salvato.</p></div>') +
      '<div class="row home" style="margin-bottom:12px"><button class="primary grow" data-act="new">+ Crea manualmente</button>' +
      '<button class="primary grow" data-act="random">🎲 Genera a caso</button>' +
      '<button class="grow" data-act="import">Apri JSON</button>' +
      (db.chars.length > 1 ? '<button class="grow" data-act="export-all">Salva tutti (JSON)</button>' : '') + '</div>' +
      '<div class="cards">' + list + '</div>' +
      '<p class="mut">Le schede restano salvate in questo browser. Salva un file JSON per conservarle o spostarle su un altro dispositivo. Le descrizioni sono sintesi: per le regole fa fede il manuale.</p>';
  }

  // Restituisce HTML: tipo, descrittore e focus in grassetto.
  function sentence(c) {
    const f = R.focus(c), b = function (s) { return '<b>' + esc(s) + '</b>'; };
    return (/^S/.test(R.type(c).name) ? 'Uno ' : 'Un ') + b(R.type(c).name) + ' ' + b(R.descriptor(c).name) + ' che ' + (f ? b(f.name) : '…');
  }

  /* ---------- creazione guidata ---------- */
  const STEPS = ['Identità', 'Riserve', 'Descrittore', 'Focus', 'Poteri'];
  function wizard() {
    const w = ui.wizard, c = w.c, step = w.step, type = R.type(c);
    header('Nuovo personaggio', 'Passo ' + (step + 1) + ' di ' + STEPS.length + ' · ' + STEPS[step], true);
    $('#tabs').innerHTML = '';
    let html = '';
    if (step === 0) {
      html = '<div class="panel"><div class="fields">' + field('Nome del personaggio', 'name', c.name) + field('Giocatore', 'player', c.player) + '</div>' + nameTools() + '</div>' +
        '<h2>Tipo</h2><div class="cards">' + TS.types.map(function (t) {
          return '<button class="card tipo' + (t.id === c.typeId ? ' sel' : '') + '" data-act="pick-type" data-id="' + t.id + '"><h3>' + t.name + '</h3><div class="en">' + t.en + ' · p. ' + t.page + '</div><p>' + t.blurb + '</p>' +
            '<div class="tags">' + STATS.map(function (k) { return '<span class="tag">' + TS.stats[k] + ' ' + t.pools[k] + '</span>'; }).join('') + '</div></button>';
        }).join('') + '</div>';
    } else if (step === 1) {
      const left = 6 - STATS.reduce(function (n, k) { return n + c.free[k]; }, 0);
      html = '<div class="panel"><h2>Distribuisci 6 punti</h2><p class="mut">Rimasti: <b>' + left + '</b></p><div class="stats">' + STATS.map(function (k) {
        return '<div class="stat ' + k + '"><span class="nm">' + TS.stats[k] + '</span><b>' + (type.pools[k] + c.free[k]) + '</b><div class="row">' +
          '<button data-act="free" data-k="' + k + '" data-d="-1"' + (c.free[k] <= 0 ? ' disabled' : '') + ' aria-label="Meno ' + TS.stats[k] + '">−</button>' +
          '<button data-act="free" data-k="' + k + '" data-d="1"' + (left <= 0 ? ' disabled' : '') + ' aria-label="Più ' + TS.stats[k] + '">+</button></div></div>';
      }).join('') + '</div></div>';
    } else if (step === 2) {
      html = '<div class="cards">' + TS.descriptors.map(function (d) {
        return '<button class="card tipo' + (d.id === c.descriptorId ? ' sel' : '') + '" data-act="pick-desc" data-id="' + d.id + '"><h3>' + d.name + '</h3><div class="en">' + d.en + ' · ' + d.page + '</div>' + descHTML(d) + '</button>';
      }).join('') + '</div>';
    } else if (step === 3) {
      const form = R.form(c), f = R.focus(c);
      html = '<div class="panel"><div class="fields"><label>Ricorsione di partenza<select data-bind="form.recursion" data-rerender>' + TS.recursions.map(function (r) { return opt(r, r, form.recursion); }).join('') + '</select></label>' +
        '<label>Focus<select data-bind="form.focusId" data-rerender>' + focusOptions(c) + '</select></label></div>' + gmDragBox(c) +
        (f ? '<p class="mut">' + esc(f.en) + ' · ' + f.page + (f.drag ? ' · trascinabile' : '') + '<br>Equipaggiamento: ' + esc(f.equip) + '</p>' : '') + '</div>' +
        (f ? '<div class="cards">' + [1, 2, 3, 4, 5, 6].map(function (t) {
          return f.tiers[t].map(function (a) { return cardHTML(Object.assign({ source: 'focus', tier: t }, a), c, false); }).join('');
        }).join('') + '</div>' : '');
    } else {
      const ch = choicesHTML(c);
      html = (ch ? '<div class="panel"><h2>Scelte richieste</h2>' + ch + '</div>' : '') + '<p class="mut">Scegli ' + R.picksAllowed(c) + ' ' + type.powers.toLowerCase() + ' di primo rango: ' + c.picks.length + ' scelte.</p>' + pickCards(c, 1);
    }
    $('#view').innerHTML = html + '<div class="row" style="margin-top:14px">' +
      (step ? '<button class="grow" data-act="step" data-d="-1">Indietro</button>' : '') +
      '<button class="primary grow" data-act="step" data-d="1">' + (step === STEPS.length - 1 ? 'Crea scheda' : 'Avanti') + '</button></div>';
  }

  function descHTML(d) {
    const bits = [];
    const pools = STATS.filter(function (k) { return d.pools[k]; }).map(function (k) { return '+' + d.pools[k] + ' ' + TS.stats[k]; });
    if (d.armor) pools.push('+' + d.armor + ' Armatura');
    if (pools.length) bits.push('<b>' + pools.join(', ') + '</b>');
    d.skills.forEach(function (s) { bits.push('<b>+</b> ' + esc(s)); });
    d.inab.forEach(function (s) { bits.push('<b>−</b> ' + esc(s)); });
    d.traits.forEach(function (t) { bits.push(esc(t)); });
    return '<p>' + bits.join('<br>') + '</p>';
  }

  function pickCards(c, maxTier) {
    const type = R.type(c), full = c.picks.length >= R.picksAllowed(c);
    let html = '';
    for (let t = 1; t <= maxTier; t++) {
      html += '<h2>Rango ' + t + '</h2><div class="cards" style="margin-bottom:12px">' + ['pick', 'extra'].map(function (g) {
        return type[g][t].map(function (a, i) {
          const key = R.pickKey(g, t, i), on = c.picks.indexOf(key) >= 0;
          const cost = R.costLabel(a.cost);
          return '<button class="card tipo' + (on ? ' sel' : '') + '" data-act="toggle-pick" data-key="' + key + '" aria-pressed="' + on + '"' + (!on && full ? ' style="opacity:.55"' : '') + '>' +
            '<h3>' + (on ? '✓ ' : '') + esc(a.name) + '</h3><div class="en">' + esc(a.en) + ' · ' + a.page + '</div>' +
            '<div class="tags"><span class="tag">' + (a.kind === 'A' ? 'Azione' : 'Passiva') + '</span>' + (cost ? '<span class="tag cost">' + cost + '</span>' : '') + '</div><p>' + esc(a.text) + '</p></button>';
        }).join('');
      }).join('') + '</div>';
    }
    return html;
  }

  /* ---------- scheda ---------- */
  const TABS = [['scheda', '◈', 'Scheda'], ['poteri', '✦', 'Poteri'], ['zaino', '⚔', 'Zaino'], ['crescita', '▲', 'Crescita'], ['altro', '☰', 'Storia']];

  function sheet() {
    const c = cur();
    if (!c) { ui.screen = 'home'; return home(); }
    header(c.name || 'Senza nome', sentence(c) + ' · rango ' + R.tier(c), true);
    $('#top').insertAdjacentHTML('beforeend', '<button class="sm" data-act="menu" aria-haspopup="dialog">☰ Azioni</button>');
    $('#tabs').innerHTML = TABS.map(function (t) {
      return '<button class="' + (ui.tab === t[0] ? 'on' : '') + '" data-act="tab" data-id="' + t[0] + '"><i aria-hidden="true">' + t[1] + '</i>' + t[2] + '</button>';
    }).join('');
    $('#view').innerHTML = ({ scheda: tabSheet, poteri: tabPowers, zaino: tabGear, crescita: tabGrowth, altro: tabStory })[ui.tab](c);
  }

  function recursionBar(c) {
    return '<div class="panel"><h2>Ricorsione attiva</h2><div class="seg">' + c.forms.map(function (f) {
      return '<button class="' + (f.id === c.activeForm ? 'on' : '') + '" data-act="form" data-id="' + f.id + '">' + esc(f.recursion) + '</button>';
    }).join('') + '<button class="ghost" data-act="add-form">+ Aggiungi</button></div>' +
      '<div class="fields" style="margin-top:10px"><label>Luogo<select data-bind="form.recursion" data-rerender>' + TS.recursions.map(function (r) { return opt(r, r, R.form(c).recursion); }).join('') + '</select></label>' +
      '<label>Focus in questa ricorsione<select data-bind="form.focusId" data-rerender>' + focusOptions(c) + '</select></label></div>' + focusWarning(c) + (c.forms.length > 1 ? gmDragBox(c) : '') +
      (c.forms.length > 1 ? '<button class="sm ghost danger" data-act="del-form">Rimuovi questa ricorsione</button>' : '') + '</div>';
  }

  function tabSheet(c) {
    const s = R.stats(c);
    const pools = STATS.map(function (k) { return [k, TS.stats[k], s.pool[k], s.edge[k]]; });
    if (s.luck) pools.push(['L', 'Fortuna', s.luck, null]);
    const stats = '<div class="panel"><h2>Riserve</h2><div class="stats">' + pools.map(function (p) {
      const now = Math.max(0, p[2] - (c.spent[p[0]] || 0));
      return '<div class="stat ' + p[0] + '"><span class="nm">' + p[1] + '</span><b>' + now + '</b><span class="mut">di ' + p[2] + (p[3] != null ? ' · Vant. ' + p[3] : '') + '</span>' +
        '<div class="row"><button data-act="pool" data-k="' + p[0] + '" data-d="1" aria-label="Perdi 1 ' + p[1] + '">−</button>' +
        '<button data-act="pool" data-k="' + p[0] + '" data-d="-1" aria-label="Recupera 1 ' + p[1] + '">+</button></div></div>';
    }).join('') + '</div><div class="kv"><div><b>' + s.effort + '</b><span>Tenacia</span></div><div><b>' + s.armor + '</b><span>Armatura</span></div>' +
      '<div><b>' + s.cyphers + '</b><span>Limite crypto</span></div><div><b>' + c.xp + '</b><span>PE</span></div></div></div>';

    const cond = '<div class="panel"><h2>Traccia dei danni</h2><div class="seg">' + TS.damageTrack.map(function (d, i) {
      return '<button class="' + (c.damage === i ? 'on' : '') + '" data-act="damage" data-i="' + i + '">' + d + '</button>';
    }).join('') + '</div><h2 style="margin-top:14px">Tiri di recupero · 1d6+' + s.recovery + '</h2><ul class="list">' +
      (R.descriptor(c).extraRecovery ? ['1 azione (extra)'] : []).concat(TS.recoveries).map(function (r, i) {
        return '<li><span>' + r + '</span><input type="checkbox" data-rec="' + i + '" aria-label="Recupero ' + r + '"' + (c.recoveries[i] ? ' checked' : '') + '></li>';
      }).join('') + '</ul><div class="row"><button class="sm" data-act="roll">Tira recupero</button><button class="sm ghost" data-act="rest">Riposo completo</button></div></div>';

    const d = R.descriptor(c);
    const skills = '<div class="panel"><h2>Abilità</h2><p class="mut">+ addestrato · ++ specializzato · − debolezza</p><ul class="list">' + R.skills(c).map(function (k) {
      return '<li><span>' + esc(k.name) + '</span><b class="sign">' + (k.sign || '±') + '</b></li>';
    }).join('') + '</ul>' + (c.skills.length ? '<h2 style="margin-top:14px">Aggiunte da te</h2><ul class="list">' + c.skills.map(function (k, i) {
      return '<li><span>' + esc(k.name) + '</span><select style="width:auto" data-bind="skills.' + i + '.level" data-rerender aria-label="Livello di ' + esc(k.name) + '">' +
        ['Addestrato', 'Specializzato', 'Debolezza'].map(function (l) { return opt(l, R.levelSign(l), k.level); }).join('') + '</select><button class="sm ghost danger" data-act="del" data-list="skills" data-i="' + i + '" aria-label="Elimina">✕</button></li>';
    }).join('') + '</ul>' : '') + '<div class="row"><input class="grow" id="newskill" list="skillideas" placeholder="Nuova abilità" style="width:auto"><datalist id="skillideas">' +
      TS.skillIdeas.map(function (n) { return '<option value="' + esc(n) + '">'; }).join('') + '</datalist><button data-act="add-skill">Aggiungi</button></div></div>';

    const desc = '<div class="panel"><h2>Descrittore: ' + d.name + '</h2>' + descHTML(d) + '</div>';

    const todo = R.missingChoices(c).length ? '<div class="panel"><h2>Scelte da completare</h2>' + choicesHTML(c) + '</div>' : '';

    return recursionBar(c) + todo + stats + '<div class="grid">' + cond + skills + '</div>' + desc;
  }

  function tabPowers(c) {
    const s = R.stats(c), list = R.abilities(c);
    const shown = list.filter(function (a) { return ui.filter === 'tutte' || a.source === ui.filter || (ui.filter === 'azioni' && a.kind === 'A'); });
    const filters = [['tutte', 'Tutte'], ['azioni', 'Azioni'], ['tipo', 'Tipo'], ['focus', 'Focus'], ['custom', 'Personali']];
    const efforts = [];
    for (let i = 0; i <= s.effort; i++) efforts.push('<button class="sm' + (ui.effort === i ? ' on' : '') + '" data-act="effort" data-i="' + i + '">' + i + '</button>');
    const allowed = R.picksAllowed(c);
    return '<div class="panel"><div class="row">' + STATS.map(function (k) {
      return '<span class="tag ' + k + '" style="color:var(--c);border-color:var(--c)">' + TS.stats[k] + ' ' + Math.max(0, s.pool[k] - c.spent[k]) + '/' + s.pool[k] + '</span>';
    }).join('') + '</div><div class="row" style="margin-top:8px"><span class="mut">Tenacia</span><div class="seg">' + efforts.join('') + '</div></div></div>' +
      '<div class="seg" style="margin-bottom:10px">' + filters.map(function (f) {
        return '<button class="sm' + (ui.filter === f[0] ? ' on' : '') + '" data-act="filter" data-id="' + f[0] + '">' + f[1] + '</button>';
      }).join('') + '</div>' +
      (c.picks.length !== allowed ? '<div class="panel"><p>' + R.type(c).powers + ' scelte: <b>' + c.picks.length + ' di ' + allowed + '</b>.</p></div>' : '') +
      (R.focus(c) ? '' : '<div class="panel"><p>Scegli un focus nella scheda per vedere le sue abilità.</p></div>') +
      '<div class="cards">' + shown.map(function (a) { return cardHTML(a, c, true); }).join('') + '</div>' +
      '<div class="row" style="margin-top:12px"><button class="grow" data-act="choose">Scegli ' + R.type(c).powers.toLowerCase() + '</button><button class="grow" data-act="new-card">+ Carta personale</button></div>' +
      (ui.choosing ? '<div style="margin-top:14px">' + pickCards(c, R.tier(c)) + '</div>' : '');
  }

  function tabGear(c) {
    const form = R.form(c), eq = TS.equipment[form.recursion] || TS.equipment.Terra, f = R.focus(c);
    const s = R.stats(c);
    const items = function (list) { return list.map(function (x, i) { return opt(String(i), x.name + (x.damage ? ' (' + x.damage + ' danni)' : ' (+' + x.armor + ')') + ' – ' + x.price, ''); }).join(''); };
    const weapons = '<div class="panel"><h2>Armi e attacchi</h2><ul class="list">' + form.weapons.map(function (w, i) {
      return '<li><span>' + esc(w.name) + (w.note ? ' <span class="mut">' + esc(w.note) + '</span>' : '') + '</span><b>' + w.damage + ' danni</b><button class="sm ghost danger" data-act="del" data-list="form.weapons" data-i="' + i + '" aria-label="Elimina">✕</button></li>';
    }).join('') + '</ul><select id="addweapon" aria-label="Aggiungi arma dal listino"><option value="">+ dal listino…</option>' + items(eq.weapons) + '</select>' +
      '<div class="row" style="margin-top:8px"><input class="grow" id="wname" placeholder="Arma personalizzata" style="width:auto"><input id="wdmg" type="number" placeholder="Danni" style="width:90px"><button data-act="add-weapon">Aggiungi</button></div></div>';
    const armor = '<div class="panel"><h2>Armatura · totale ' + s.armor + '</h2><ul class="list">' + form.armor.map(function (a, i) {
      return '<li><span>' + esc(a.name) + '</span><b>+' + a.armor + '</b><button class="sm ghost danger" data-act="del" data-list="form.armor" data-i="' + i + '" aria-label="Elimina">✕</button></li>';
    }).join('') + '</ul><select id="addarmor" aria-label="Aggiungi armatura dal listino"><option value="">+ dal listino…</option>' + items(eq.armor) + '</select></div>';
    const cyph = '<div class="panel"><h2>Crypto · ' + c.cyphers.length + ' di ' + s.cyphers + '</h2><ul class="list">' + c.cyphers.map(function (x, i) {
      return '<li class="cypher"><div class="row"><input class="grow" data-bind="cyphers.' + i + '.name" value="' + esc(x.name) + '" placeholder="Nome" aria-label="Nome crypto">' +
        '<input data-bind="cyphers.' + i + '.level" value="' + esc(x.level) + '" placeholder="Liv." aria-label="Livello del crypto"><button class="sm ghost danger" data-act="del" data-list="cyphers" data-i="' + i + '" aria-label="Elimina">✕</button></div>' +
        '<textarea data-bind="cyphers.' + i + '.effect" placeholder="Effetto" aria-label="Effetto">' + esc(x.effect) + '</textarea></li>';
    }).join('') + '</ul><div class="row"><button class="grow" data-act="cypher-list">Lista dei crypto</button><button class="grow" data-act="random-cypher">🎲 A caso</button><button class="grow" data-act="add-cypher">+ Vuoto</button></div>' +
      (c.cyphers.length > s.cyphers ? '<p style="color:var(--bad)">Hai superato il limite.</p>' : '') + '</div>';
    const gear = '<div class="panel"><h2>Zaino (' + esc(form.recursion) + ')</h2>' + (f ? '<p class="mut">Dal focus: ' + esc(f.equip) + '</p>' : '') +
      field('Denaro (' + eq.money + ')', 'form.money', form.money) + area('Equipaggiamento', 'form.gear', form.gear) + area('Artefatti', 'artifacts', c.artifacts) + '</div>';
    return '<div class="grid">' + weapons + armor + cyph + gear + '</div>';
  }

  const ADV = [['pool', 'Accrescere le capacità', '+4 punti alle riserve'], ['edge', 'Verso la perfezione', '+1 a un Vantaggio'], ['effort', 'Tenacia extra', '+1 Tenacia'], ['skill', 'Abilità (o alternativa)', 'Addestramento, nuovo potere, recupero…']];
  function tabGrowth(c) {
    const have = R.currentAdvances(c), tier = R.tier(c);
    const buy = '<div class="panel"><h2>Rango ' + tier + (tier < 6 ? ' → ' + (tier + 1) : ' (massimo)') + '</h2><div class="row">' + field('Punti esperienza', 'xp', c.xp, 'number') + '</div>' +
      '<p class="mut">Ogni avanzamento costa 4 PE. Acquistati tutti e quattro, sali di rango.</p><ul class="list">' + ADV.map(function (a) {
        const done = have.indexOf(a[0]) >= 0;
        return '<li><span><b>' + a[1] + '</b><br><span class="mut">' + a[2] + '</span></span><button class="sm' + (done ? '' : ' primary') + '" data-act="buy" data-id="' + a[0] + '"' + (done ? ' disabled' : '') + '>' + (done ? '✓' : '4 PE') + '</button></li>';
      }).join('') + '</ul></div>';
    const hist = '<div class="panel"><h2>Storico</h2><ul class="list">' + c.bought.map(function (b, i) {
      return '<li><span>Rango ' + (Math.floor(i / 4) + 1) + ': ' + esc(b.note) + '</span></li>';
    }).join('') + '</ul>' + (c.bought.length ? '<button class="sm ghost danger" data-act="undo">Annulla l\'ultimo</button>' : '<p class="mut">Nessun avanzamento.</p>') + '</div>';
    const mods = '<div class="panel"><h2>Modifiche manuali</h2><p class="mut">Per bonus da oggetti, scelte del GM o abilità condizionali.</p><div class="fields">' +
      [['mod.M', 'Vigore'], ['mod.S', 'Velocità'], ['mod.I', 'Intelletto'], ['mod.eM', 'Vant. Vigore'], ['mod.eS', 'Vant. Velocità'], ['mod.eI', 'Vant. Intelletto'], ['mod.arm', 'Armatura'], ['mod.cyp', 'Crypto'], ['mod.effort', 'Tenacia']].map(function (m) {
        return field(m[1], m[0], c.mod[m[0].split('.')[1]] || 0, 'number');
      }).join('') + '</div></div>';
    return '<div class="grid">' + buy + hist + mods + '</div>';
  }

  function tabStory(c) {
    const form = R.form(c);
    return '<div class="grid"><div class="panel"><h2>Identità</h2><div class="fields">' + field('Nome', 'name', c.name) + field('Giocatore', 'player', c.player) +
      '<label>Tipo<select data-act-change="type">' + TS.types.map(function (t) { return opt(t.id, t.name, c.typeId); }).join('') + '</select></label>' +
      '<label>Descrittore<select data-bind="descriptorId" data-rerender>' + TS.descriptors.map(function (d) { return opt(d.id, d.name, c.descriptorId); }).join('') + '</select></label>' +
      '<label>Come hai scoperto lo Strange<select data-bind="origin">' + opt('', '—', c.origin) + TS.origins.map(function (o) { return opt(o, o, c.origin); }).join('') + '</select></label></div>' + nameTools() +
      '<div class="row" style="margin-top:10px">' + (c.portrait ? '<img class="portrait" src="' + esc(c.portrait) + '" alt="Ritratto">' : '') +
      '<label class="grow">Ritratto<input type="file" accept="image/*" id="portrait"></label></div></div>' +
      '<div class="panel"><h2>Storia</h2>' + area('Background', 'background', c.background) + area('Aspetto in ' + form.recursion, 'form.look', form.look) + area('Legame con un altro PG', 'form.connection', form.connection) + area('Note di gioco', 'notes', c.notes) + '</div>' + '</div>';
  }

  function render() {
    const y = window.scrollY;
    if (ui.screen === 'wizard') wizard(); else if (ui.screen === 'sheet') sheet(); else home();
    window.scrollTo(0, y);
  }
  function go(screen) { ui.screen = screen; render(); window.scrollTo(0, 0); }

  /* ---------- file ---------- */
  function download(name, data, mime) {
    const file = new File([data], name, { type: mime });
    const url = URL.createObjectURL(file);
    const save = function () {
      const a = document.createElement('a');
      a.href = url; a.download = name;
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(function () { URL.revokeObjectURL(url); }, 30000);
    };
    // Sui telefoni il foglio di condivisione permette di salvare in File o inviare.
    if (matchMedia('(pointer: coarse)').matches && navigator.canShare && navigator.canShare({ files: [file] })) {
      navigator.share({ files: [file] }).catch(function (e) { if (e.name !== 'AbortError') save(); });
    } else save();
  }
  const slug = function (s) { return (s || 'personaggio').normalize('NFD').replace(/[^\w -]/g, '').trim().replace(/\s+/g, '-').toLowerCase() || 'personaggio'; };

  // "The Strange - Nome Personaggio.pdf": si tolgono solo i caratteri vietati nei nomi di file.
  const pdfName = function (name) {
    const clean = String(name || '').replace(/[\\/:*?"<>|\x00-\x1f]/g, ' ').replace(/\s+/g, ' ').trim();
    return 'The Strange - ' + (clean || 'Senza nome') + '.pdf';
  };

  function exportJSON(chars) {
    const name = chars.length === 1 ? slug(chars[0].name) : 'schede-the-strange';
    download(name + '.json', JSON.stringify({ app: 'ricorsore', version: 1, characters: chars }, null, 2), 'application/json');
  }

  // Il codice a barre del fascicolo è la data di creazione: alle schede vecchie si assegna ora.
  function exportDossier(bw) {
    $('#dlg').close();
    const c = cur();
    if (!c.created) { c.created = Date.now(); save(); }
    const send = function (portrait) {
      download(pdfName(c.name).replace(/\.pdf$/, bw ? ' - Fascicolo BN.pdf' : ' - Fascicolo.pdf'), TS.buildDossier(c, { bw: bw, portrait: portrait }), 'application/pdf');
    };
    if (bw && c.portrait) toJpeg(c.portrait, { gray: true }, send); else send(c.portrait);
  }
  // Ridisegna un'immagine come JPEG su fondo bianco, ridotta a max pixel e se serve in toni di grigio.
  function toJpeg(src, opts, done, fail) {
    const img = new Image();
    img.onload = function () {
      const k = opts.max ? Math.min(1, opts.max / Math.max(img.width, img.height)) : 1;
      const cv = document.createElement('canvas'), ctx = cv.getContext('2d');
      cv.width = Math.round(img.width * k); cv.height = Math.round(img.height * k);
      ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, cv.width, cv.height);
      ctx.drawImage(img, 0, 0, cv.width, cv.height);
      if (opts.gray) {
        const px = ctx.getImageData(0, 0, cv.width, cv.height), d = px.data;
        for (let i = 0; i < d.length; i += 4) d[i] = d[i + 1] = d[i + 2] = d[i] * 0.299 + d[i + 1] * 0.587 + d[i + 2] * 0.114;
        ctx.putImageData(px, 0, 0);
      }
      done(cv.toDataURL('image/jpeg', opts.quality || 0.85));
    };
    img.onerror = fail || function () { done(''); };
    img.src = src;
  }

  function importJSON(text) {
    const data = JSON.parse(text);
    const list = data && data.app === 'ricorsore' && Array.isArray(data.characters) ? data.characters : null;
    if (!list || !list.length) throw new Error('formato');
    let last;
    list.forEach(function (raw) {
      const c = R.normalize(raw);
      // Il ritratto deve essere un'immagine incorporata, non un indirizzo esterno.
      if (!/^data:image\//.test(c.portrait)) c.portrait = '';
      else if (!/^data:image\/jpeg/.test(c.portrait)) toJpeg(c.portrait, {}, function (url) { c.portrait = url; save(); });
      c.id = String(c.id).replace(/[^\w-]/g, '') || R.uid();
      c.forms.forEach(function (f) {
        const old = f.id;
        f.id = String(f.id).replace(/[^\w-]/g, '') || R.uid();
        if (c.activeForm === old) c.activeForm = f.id;
        f.weapons.forEach(function (w) { w.damage = Number(w.damage) || 0; });
        f.armor.forEach(function (a) { a.armor = Number(a.armor) || 0; });
      });
      c.custom.forEach(function (a) { a.id = String(a.id).replace(/[^\w-]/g, '') || R.uid(); });
      c.picks = c.picks.filter(function (k) { return typeof k === 'string' && /^(pick|extra):[1-6]:\d+$/.test(k); });
      c.damage = Number(c.damage) || 0;
      c.xp = Number(c.xp) || 0;
      const i = db.chars.findIndex(function (x) { return x.id === c.id; });
      if (i >= 0 && !confirm('Esiste già "' + (db.chars[i].name || 'Senza nome') + '". Sostituirlo con la versione del file?\n(Annulla = importa come copia)')) c.id = R.uid();
      const j = db.chars.findIndex(function (x) { return x.id === c.id; });
      if (j >= 0) db.chars[j] = c; else db.chars.push(c);
      last = c.id;
    });
    db.current = last;
    save();
    toast(list.length === 1 ? 'Scheda aperta.' : list.length + ' schede aperte.');
    if (list.length === 1) { ui.tab = 'scheda'; go('sheet'); } else go('home');
  }

  /* ---------- azioni ---------- */
  function setPath(c, path, value) {
    const parts = path.split('.');
    let obj = parts[0] === 'form' ? R.form(c) : c;
    if (parts[0] === 'form') parts.shift();
    while (parts.length > 1) obj = obj[parts.shift()];
    obj[parts[0]] = value;
  }
  const target = function () { return ui.screen === 'wizard' ? ui.wizard.c : cur(); };

  function togglePick(c, key) {
    const i = c.picks.indexOf(key);
    if (i >= 0) c.picks.splice(i, 1);
    else if (c.picks.length < R.picksAllowed(c)) c.picks.push(key);
    else toast('Hai già fatto tutte le scelte: deselezionane una.');
  }

  function randomDialog(opts) {
    const c = ui.random = TS.randomCharacter(opts), s = R.stats(c), dlg = $('#dlg');
    const powers = R.abilities(c).filter(function (a) { return a.picked || (a.source === 'focus'); }).map(function (a) { return a.name; });
    dlg.innerHTML = '<h3>Personaggio casuale</h3><div class="fields" style="margin-top:8px">' +
      '<label>Ricorsione<select id="rrec">' + opt('', 'A caso', opts.recursion) + TS.recursions.slice(0, 3).map(function (r) { return opt(r, r, opts.recursion); }).join('') + '</select></label>' +
      '<label>Tipo<select id="rtype">' + opt('', 'A caso', opts.typeId) + TS.types.map(function (t) { return opt(t.id, t.name, opts.typeId); }).join('') + '</select></label></div>' +
      '<label style="margin-top:10px">Nome<input id="rname" value="' + esc(c.name) + '"></label>' +
      '<div class="row namegen">' + nationSelect('rnat') + '<button data-act="rename-random">🎲 Solo il nome</button></div>' +
      '<p>' + sentence(c) + '</p>' +
      '<p class="mut">' + STATS.map(function (k) { return TS.stats[k] + ' ' + s.pool[k]; }).join(' · ') + '<br>Abilità: ' +
      R.skills(c).filter(function (k) { return k.sign; }).map(function (k) { return k.sign + ' ' + esc(k.name); }).join(', ') + '<br>Poteri: ' + esc(powers.join(', ')) +
      '<br>Crypto: ' + c.cyphers.map(function (x) { return esc(x.name) + ' (liv. ' + esc(x.level) + ')'; }).join(', ') + '</p>' +
      '<div class="row"><button class="grow" data-act="close">Annulla</button><button class="grow" data-act="reroll">🎲 Rigenera</button><button class="primary grow" data-act="keep-random">Tieni</button></div>';
    if (!dlg.open) dlg.showModal();
  }

  // Catalogo dei cypher: nome, livello, effetto, con ricerca.
  function cypherDialog() {
    const dlg = $('#dlg');
    dlg.innerHTML = '<h3>Lista dei crypto</h3><p class="mut">Il livello si tira quando aggiungi il crypto; puoi modificarlo.</p>' +
      '<input id="cyfind" type="search" placeholder="Cerca per nome o effetto" aria-label="Cerca un crypto">' +
      '<div class="cylist">' + TS.cyphers.map(function (x, i) {
        return '<article class="card custom"><h3>' + esc(x.name) + '</h3><div class="en">' + esc(x.en) + '</div>' +
          '<div class="tags"><span class="tag cost">Livello 1d6' + (x.bonus ? ' + ' + x.bonus : '') + '</span></div><p>' + esc(x.text) + '</p>' +
          '<button class="sm primary" data-act="take-cypher" data-i="' + i + '">Aggiungi</button></article>';
      }).join('') + '</div><button data-act="close">Chiudi</button>';
    dlg.showModal();
  }
  function addCypher(x) { cur().cyphers.push(x); save(); render(); toast(x.name + ' (livello ' + x.level + ') aggiunto.'); }

  function buyDialog(c, kind) {
    const dlg = $('#dlg');
    let body = '';
    if (kind === 'pool') body = '<p>Distribuisci 4 punti.</p><div class="fields">' + STATS.map(function (k) { return '<label>' + TS.stats[k] + '<input type="number" inputmode="numeric" min="0" max="4" id="adv' + k + '" value="0"></label>'; }).join('') + '</div>';
    if (kind === 'edge') body = '<label>Vantaggio da aumentare<select id="advstat">' + STATS.map(function (k) { return opt(k, TS.stats[k], ''); }).join('') + '</select></label>';
    if (kind === 'skill') body = '<label>Cosa prendi<select id="advalt">' + opt('skill', 'Addestramento in un\'abilità', '') + opt('power', 'Nuovo potere del tipo (rango pari o inferiore)', '') + opt('recovery', '+2 ai tiri di recupero', '') + opt('armor', 'Costi dell\'armatura ridotti di 1', '') + '</select></label><label>Nome dell\'abilità<input id="advname"></label>';
    if (kind === 'effort') body = '<p>La tua Tenacia aumenta di 1.</p>';
    dlg.innerHTML = '<h3>Avanzamento (4 PE)</h3>' + body + (c.xp < 4 ? '<p style="color:var(--warn)">Hai solo ' + c.xp + ' PE: verrà registrato comunque.</p>' : '') +
      '<div class="row" style="margin-top:12px"><button class="grow" data-act="close">Annulla</button><button class="primary grow" data-act="confirm-buy" data-id="' + kind + '">Conferma</button></div>';
    dlg.showModal();
  }

  function confirmBuy(c, kind) {
    const b = { kind: kind };
    if (kind === 'pool') {
      b.pts = {};
      STATS.forEach(function (k) { b.pts[k] = Math.max(0, parseInt($('#adv' + k).value, 10) || 0); });
      if (b.pts.M + b.pts.S + b.pts.I !== 4) return toast('I punti devono essere esattamente 4.');
      STATS.forEach(function (k) { c.adv.pool[k] += b.pts[k]; });
      b.note = '+' + STATS.filter(function (k) { return b.pts[k]; }).map(function (k) { return b.pts[k] + ' ' + TS.stats[k]; }).join(', ');
    } else if (kind === 'edge') {
      b.stat = $('#advstat').value;
      b.note = '+1 Vantaggio ' + TS.stats[b.stat];
    } else if (kind === 'effort') b.note = '+1 Tenacia';
    else {
      b.alt = $('#advalt').value;
      const name = $('#advname').value.trim();
      if (b.alt === 'skill') {
        if (!name) return toast('Scrivi il nome dell\'abilità.');
        const old = c.skills.find(function (s) { return s.name.toLowerCase() === name.toLowerCase(); });
        b.skill = name;
        b.prev = old ? old.level : null;
        if (old) old.level = 'Specializzato'; else c.skills.push({ name: name, level: 'Addestrato' });
        // Se descrittore o scelte la danno già, la somma la rende specializzata.
        b.note = 'Abilità: ' + name;
      } else b.note = { power: 'Nuovo potere del tipo', recovery: '+2 ai recuperi', armor: 'Costi armatura ridotti' }[b.alt];
    }
    const before = R.tier(c);
    c.bought.push(b);
    c.xp = Math.max(0, c.xp - 4);
    $('#dlg').close();
    save(); render();
    if (R.tier(c) > before) toast('Sei salito al rango ' + R.tier(c) + '! Controlla i nuovi poteri.');
  }

  const ACT = {
    home: function () { ui.wizard = null; ui.choosing = false; go('home'); },
    'new': function () { ui.wizard = { c: R.newCharacter(), step: 0 }; go('wizard'); },
    random: function () { randomDialog({ recursion: 'Terra', typeId: '', nation: ui.nation || '' }); },
    'gen-name': function () {
      const c = target();
      ui.nation = $('#namenat').value;
      c.name = TS.randomName(ui.nation);
      if (ui.screen === 'sheet') save();
      render();
    },
    'rename-random': function () { ui.nation = $('#rnat').value; $('#rname').value = ui.random.name = TS.randomName(ui.nation); },
    rename: function () {
      const dlg = $('#dlg');
      dlg.innerHTML = '<h3>Cambia nome</h3><label style="margin-top:8px">Nome<input id="newname" value="' + esc(cur().name) + '"></label>' +
        '<div class="row namegen">' + nationSelect('dnat') + '<button data-act="suggest-name">🎲 Genera un nome</button></div>' +
        '<div class="row" style="margin-top:14px"><button class="grow" data-act="close">Annulla</button><button class="primary grow" data-act="save-name">Salva</button></div>';
      if (!dlg.open) dlg.showModal();
    },
    'suggest-name': function () { ui.nation = $('#dnat').value; $('#newname').value = TS.randomName(ui.nation); },
    'save-name': function () { cur().name = $('#newname').value.trim(); $('#dlg').close(); save(); render(); },
    reroll: function () { ui.nation = $('#rnat').value; randomDialog({ recursion: $('#rrec').value, typeId: $('#rtype').value, nation: ui.nation }); },
    'keep-random': function () {
      const c = ui.random; ui.random = null; $('#dlg').close();
      db.chars.push(c); db.current = c.id; ui.tab = 'scheda'; ui.effort = 0; save(); go('sheet');
    },
    open: function (el) { db.current = el.dataset.id; ui.tab = 'scheda'; ui.effort = 0; ui.choosing = false; save(); go('sheet'); },
    'import': function () { $('#file').value = ''; $('#file').click(); },
    'export-all': function () { exportJSON(db.chars); },
    menu: function () {
      const dlg = $('#dlg');
      dlg.innerHTML = '<h3>Azioni</h3><div class="menu"><button class="primary" data-act="pdf">Esporta PDF compilabile</button>' +
        '<button data-act="dossier">Esporta fascicolo top secret</button><button data-act="dossier-bw">Fascicolo in bianco e nero</button>' +
        '<button data-act="rename">Cambia nome</button>' +
        '<button data-act="export">Salva JSON</button><button data-act="dup">Duplica personaggio</button>' +
        '<button class="danger" data-act="delete">Elimina personaggio</button><button class="ghost" data-act="close">Chiudi</button></div>' +
        '<p class="mut">Il PDF ha i valori di gioco in campi modificabili con un lettore PDF. Il JSON si riapre con "Apri JSON" dall\'elenco personaggi.</p>';
      dlg.showModal();
    },
    'export': function () { $('#dlg').close(); exportJSON([cur()]); },
    pdf: function () {
      $('#dlg').close();
      const c = cur();
      download(pdfName(c.name), TS.buildPDF(c), 'application/pdf');
    },
    dossier: function () { exportDossier(false); },
    'dossier-bw': function () { exportDossier(true); },
    'pick-type': function (el) { const c = target(); if (c.typeId !== el.dataset.id) { c.typeId = el.dataset.id; c.picks = []; } render(); },
    'pick-desc': function (el) { target().descriptorId = el.dataset.id; render(); },
    free: function (el) { const c = target(); c.free[el.dataset.k] += Number(el.dataset.d); render(); },
    'toggle-pick': function (el) { togglePick(target(), el.dataset.key); if (ui.screen === 'sheet') save(); render(); },
    step: function (el) {
      const w = ui.wizard, d = Number(el.dataset.d), c = w.c;
      if (d > 0 && w.step === 1 && c.free.M + c.free.S + c.free.I !== 6) return toast('Distribuisci tutti i 6 punti.');
      if (d > 0 && w.step === 3 && !R.form(c).focusId) return toast('Scegli un focus.');
      if (d > 0 && w.step === 3 && !R.focusAllowed(c, R.form(c), R.focus(c))) return toast('Questo focus non è ammesso in questa ricorsione.');
      if (d > 0 && w.step === STEPS.length - 1) {
        const missing = R.missingChoices(c)[0];
        if (missing) return toast('Completa (senza ripetizioni): ' + missing.label + '.');
        if (c.picks.length < R.picksAllowed(c)) return toast('Scegli ' + R.picksAllowed(c) + ' ' + R.type(c).powers.toLowerCase() + '.');
        TS.startingCyphers(c);
        db.chars.push(c); db.current = c.id; ui.wizard = null; ui.tab = 'scheda'; save(); return go('sheet');
      }
      w.step += d; render(); window.scrollTo(0, 0);
    },
    tab: function (el) { ui.tab = el.dataset.id; ui.choosing = false; render(); window.scrollTo(0, 0); },
    filter: function (el) { ui.filter = el.dataset.id; render(); },
    effort: function (el) { ui.effort = Number(el.dataset.i); render(); },
    choose: function () { ui.choosing = !ui.choosing; render(); },
    use: function (el) {
      const c = cur(), a = R.abilities(c).find(function (x) { return x.key === el.dataset.key; });
      const total = R.realCost(c, a.cost, ui.effort);
      if (!R.pay(c, total)) return toast('Punti insufficienti nella riserva.');
      ui.effort = 0; save(); render();
      toast(a.name + ' usata.');
    },
    pool: function (el) {
      const c = cur(), k = el.dataset.k, s = R.stats(c), max = k === 'L' ? s.luck : s.pool[k];
      c.spent[k] = Math.min(max, Math.max(0, (c.spent[k] || 0) + Number(el.dataset.d)));
      save(); render();
    },
    damage: function (el) { cur().damage = Number(el.dataset.i); save(); render(); },
    roll: function () { const n = 1 + Math.floor(Math.random() * 6), s = R.stats(cur()); toast('Recupero: ' + n + ' + ' + s.recovery + ' = ' + (n + s.recovery) + ' punti'); },
    rest: function () { const c = cur(); c.spent = { M: 0, S: 0, I: 0, L: 0 }; c.recoveries = [false, false, false, false, false]; c.damage = 0; save(); render(); toast('Riserve ripristinate.'); },
    form: function (el) { cur().activeForm = el.dataset.id; save(); render(); },
    'add-form': function () {
      const c = cur(), used = c.forms.map(function (f) { return f.recursion; });
      const f = R.newForm(TS.recursions.find(function (r) { return used.indexOf(r) < 0; }) || 'Altra ricorsione');
      c.forms.push(f); c.activeForm = f.id; randomFocus(c, f); save(); render();
      toast('Focus assegnato a caso: ' + R.focus(c).name + '. Puoi cambiarlo.');
    },
    'del-form': function () {
      const c = cur();
      if (!confirm('Rimuovere "' + R.form(c).recursion + '" con il suo focus ed equipaggiamento?')) return;
      c.forms = c.forms.filter(function (f) { return f.id !== c.activeForm; });
      c.activeForm = c.forms[0].id; save(); render();
    },
    'add-skill': function () {
      const name = $('#newskill').value.trim();
      if (!name) return;
      cur().skills.push({ name: name, level: 'Addestrato' }); save(); render();
    },
    'add-weapon': function () {
      const name = $('#wname').value.trim();
      if (!name) return toast('Scrivi il nome dell\'arma.');
      R.form(cur()).weapons.push({ name: name, damage: Number($('#wdmg').value) || 0, note: '' }); save(); render();
    },
    'cypher-list': cypherDialog,
    'random-cypher': function () { addCypher(TS.randomCypher()); },
    'take-cypher': function (el) { $('#dlg').close(); addCypher(TS.makeCypher(TS.cyphers[Number(el.dataset.i)])); },
    'add-cypher': function () { cur().cyphers.push({ name: '', level: '', effect: '' }); save(); render(); },
    del: function (el) {
      const c = cur(), path = el.dataset.list;
      const list = path.indexOf('form.') === 0 ? R.form(c)[path.slice(5)] : c[path];
      list.splice(Number(el.dataset.i), 1); save(); render();
    },
    'new-card': function () {
      const dlg = $('#dlg');
      dlg.innerHTML = '<h3>Nuova carta</h3><label>Nome<input id="cname"></label><label>Costo (es. 2 Intelletto = 2I, lascia vuoto se gratis)<input id="ccost"></label>' +
        '<label>Tipo<select id="ckind">' + opt('A', 'Azione', '') + opt('P', 'Passiva', '') + '</select></label><label>Descrizione<textarea id="ctext"></textarea></label>' +
        '<div class="row" style="margin-top:12px"><button class="grow" data-act="close">Annulla</button><button class="primary grow" data-act="save-card">Salva</button></div>';
      dlg.showModal();
    },
    'save-card': function () {
      const name = $('#cname').value.trim();
      if (!name) return toast('Serve un nome.');
      cur().custom.push({ id: R.uid(), name: name, en: '', cost: $('#ccost').value.toUpperCase().replace(/\s/g, ''), kind: $('#ckind').value, text: $('#ctext').value.trim() });
      $('#dlg').close(); save(); render();
    },
    'del-custom': function (el) {
      if (!confirm('Eliminare questa carta?')) return;
      const c = cur(); c.custom = c.custom.filter(function (a) { return a.id !== el.dataset.id; }); save(); render();
    },
    buy: function (el) { buyDialog(cur(), el.dataset.id); },
    'confirm-buy': function (el) { confirmBuy(cur(), el.dataset.id); },
    undo: function () {
      const c = cur(), b = c.bought.pop();
      if (!b) return;
      if (b.kind === 'pool') STATS.forEach(function (k) { c.adv.pool[k] -= b.pts[k]; });
      if (b.skill) {
        const i = c.skills.findIndex(function (s) { return s.name.toLowerCase() === b.skill.toLowerCase(); });
        if (i >= 0) { if (b.prev) c.skills[i].level = b.prev; else c.skills.splice(i, 1); }
      }
      c.xp += 4;
      // Le scelte oltre il limite (le ultime fatte) vengono tolte.
      c.picks = c.picks.slice(0, R.picksAllowed(c));
      save(); render();
    },
    close: function () { $('#dlg').close(); },
    dup: function () {
      $('#dlg').close();
      const copy = R.normalize(JSON.parse(JSON.stringify(cur())));
      copy.id = R.uid(); copy.created = Date.now(); copy.name = (copy.name || 'Senza nome') + ' (copia)';
      db.chars.push(copy); db.current = copy.id; save(); render(); toast('Copia creata.');
    },
    'delete': function () {
      $('#dlg').close();
      const c = cur();
      if (!confirm('Eliminare definitivamente "' + (c.name || 'Senza nome') + '"? Se vuoi conservarlo, salva prima il JSON.')) return;
      db.chars = db.chars.filter(function (x) { return x.id !== c.id; }); db.current = null; save(); go('home');
    }
  };

  document.addEventListener('click', function (e) {
    const el = e.target.closest('[data-act]');
    if (el && !el.disabled && ACT[el.dataset.act]) ACT[el.dataset.act](el);
  });

  // Digitando si salva senza ridisegnare, per non perdere il cursore.
  document.addEventListener('input', function (e) {
    const el = e.target, path = el.dataset && el.dataset.bind;
    if (el.id === 'rname') { ui.random.name = el.value; return; }
    if (el.id === 'cyfind') {
      const q = el.value.trim().toLowerCase();
      document.querySelectorAll('.cylist article').forEach(function (card) { card.hidden = card.textContent.toLowerCase().indexOf(q) < 0; });
      return;
    }
    if (el.dataset && el.dataset.choice) {
      target().choices[el.dataset.choice] = el.value;
      if (ui.screen === 'sheet') saveSoon();
      return;
    }
    if (!path) return;
    const c = target();
    let v = el.value;
    if (el.type === 'number') v = parseInt(v, 10) || 0;
    setPath(c, path, v);
    // Un focus scelto a mano resta; quello casuale segue la ricorsione se non è più ammesso.
    if (path === 'form.focusId') delete R.form(c).autoFocus;
    if (path === 'form.recursion' && R.form(c).autoFocus && (!R.focus(c) || !R.focusAllowed(c, R.form(c), R.focus(c)))) randomFocus(c, R.form(c));
    if (ui.screen === 'sheet') saveSoon();
  });

  document.addEventListener('change', function (e) {
    const el = e.target, c = ui.screen === 'home' ? null : target();
    if (el.id === 'rrec' || el.id === 'rtype') {
      // Il nome scelto resta: cambia solo il resto del personaggio.
      const name = $('#rname').value;
      ACT.reroll();
      $('#rname').value = ui.random.name = name;
    } else if (el.id === 'rnat') {
      ACT['rename-random']();
    } else if (el.id === 'namenat' || el.id === 'dnat') {
      ui.nation = el.value;
    } else if (el.id === 'file' && el.files[0]) {
      el.files[0].text().then(importJSON).catch(function () { toast('File non valido: serve un JSON salvato da questa app.'); });
    } else if (el.dataset.gmdrag !== undefined) {
      c.gmDrag = el.checked;
      const f = R.focus(c);
      if (ui.screen === 'wizard' && f && !R.focusAllowed(c, R.form(c), f)) R.form(c).focusId = '';
      if (ui.screen === 'sheet') save();
      render();
    } else if (el.dataset.choice) {
      c.choices[el.dataset.choice] = el.value.trim(); if (ui.screen === 'sheet') save(); render();
    } else if (el.dataset.rec !== undefined) {
      c.recoveries[Number(el.dataset.rec)] = el.checked; save();
    } else if (el.dataset.actChange === 'type') {
      if (confirm('Cambiando tipo i poteri scelti vengono azzerati. Continuare?')) { c.typeId = el.value; c.picks = []; save(); }
      render();
    } else if (el.id === 'addweapon' || el.id === 'addarmor') {
      if (el.value === '') return;
      const form = R.form(c), eq = TS.equipment[form.recursion] || TS.equipment.Terra;
      if (el.id === 'addweapon') form.weapons.push(Object.assign({}, eq.weapons[Number(el.value)]));
      else form.armor.push(Object.assign({}, eq.armor[Number(el.value)]));
      save(); render();
    } else if (el.id === 'portrait' && el.files[0]) {
      shrink(el.files[0], function (url) { c.portrait = url; save(); render(); });
    } else if (el.dataset.rerender !== undefined) {
      // In creazione, cambiando ricorsione si scarta un focus non più ammesso.
      const f = R.focus(c);
      if (el.dataset.bind === 'form.recursion' && ui.screen === 'wizard' && f && !R.focusAllowed(c, R.form(c), f)) R.form(c).focusId = '';
      render();
    }
  });

  function shrink(file, done) {
    const url = URL.createObjectURL(file);
    toJpeg(url, { max: 420, quality: 0.82 }, function (jpg) { URL.revokeObjectURL(url); done(jpg); },
      function () { URL.revokeObjectURL(url); toast('Immagine non leggibile.'); });
  }

  $('#foot').innerHTML = 'v' + esc(self.APP_VERSION) + ' · <a href="https://www.giovannidaddabbo.com" target="_blank" rel="noopener">Giovanni D\'Addabbo</a>' +
    ' <button class="sm primary" id="update" hidden>Aggiorna ora</button>';
  $('#update').addEventListener('click', function () { location.reload(); });
  render();

  // Chiede al browser di non cancellare i personaggi quando lo spazio scarseggia.
  if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(function () {});

  // Splash: resta finché si cercano (ed eventualmente si installano) gli aggiornamenti.
  const splash = $('#splash'), started = Date.now();
  let splashTimer, splashDone = false;
  $('#splash-version').textContent = 'Versione ' + self.APP_VERSION;
  const splashSay = function (msg) { $('#splash-status').textContent = msg; };
  const closeSplash = function (msg) {
    if (splashDone) return;
    splashDone = true;
    clearTimeout(splashTimer);
    splashSay(msg);
    // Resta visibile almeno il tempo di leggere nome e versione.
    setTimeout(function () {
      splash.classList.add('off');
      setTimeout(function () { splash.remove(); }, 500);
    }, Math.max(350, 1500 - (Date.now() - started)));
  };
  // Con rete lenta non si blocca l'app: lo splash si chiude e il controllo continua.
  const splashLimit = function (ms) { clearTimeout(splashTimer); splashTimer = setTimeout(function () { closeSplash('Avvio…'); }, ms); };

  // Aggiornamenti: si cercano all'avvio e quando si torna sull'app.
  if ('serviceWorker' in navigator) {
    const hadWorker = !!navigator.serviceWorker.controller;
    let reloading = false;
    navigator.serviceWorker.addEventListener('controllerchange', function () {
      if (!hadWorker || reloading) return;   // alla prima installazione non serve ricaricare
      // Creazione o finestra aperta: non si interrompe, decide l'utente.
      if (ui.wizard || $('#dlg').open) { $('#update').hidden = false; toast('Aggiornamento pronto.'); return; }
      reloading = true;
      if (!splashDone) { clearTimeout(splashTimer); splashSay('Aggiornamento installato, riavvio…'); }
      location.reload();
    });
    splashSay('Cerco aggiornamenti…');
    splashLimit(6000);
    navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).then(function (reg) {
      document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'visible') reg.update().catch(function () {}); });
      // Alla prima installazione non c'è niente da aggiornare: non si aspetta.
      if (!hadWorker) return closeSplash('Pronto.');
      return reg.update().then(function () {
        const next = reg.installing || reg.waiting;
        if (!next) { if (!reloading) closeSplash('L\'app è aggiornata.'); return; }
        splashSay('Scarico l\'aggiornamento…');
        splashLimit(20000);
        next.addEventListener('statechange', function () {
          if (next.state === 'installed' || next.state === 'activating') splashSay('Installo l\'aggiornamento…');
          if (next.state === 'redundant') closeSplash('Aggiornamento non riuscito, riproverò.');
        });
      });
    }).catch(function () { closeSplash('Sei offline: uso la versione installata.'); });
  } else closeSplash('Pronto.');
})();
