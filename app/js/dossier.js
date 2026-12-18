// Scheda esportata come fascicolo riservato della Fondazione (agenzia del gioco).
(function () {
  const K = TS.pdfKit, W = K.W, H = K.H, M = 36, IN = W - M * 2;

  // Code 128, larghezze di barre e spazi per i valori 0-106.
  const CODE128 = ('212222 222122 222221 121223 121322 131222 122213 122312 132212 221213 221312 231212 112232 122132 122231 113222 123122 123221 223211 221132 221231 ' +
    '213212 223112 312131 311222 321122 321221 312212 322112 322211 212123 212321 232121 111323 131123 131321 112313 132113 132311 211313 231113 231311 112133 112331 ' +
    '132131 113123 113321 133121 313121 211331 231131 213113 213311 213131 311123 311321 331121 312113 312311 332111 314111 221411 431111 111224 111422 121124 121421 ' +
    '141122 141221 112214 112412 122114 122411 142112 142211 241211 221114 413111 241112 134111 111242 121142 121241 114212 124112 124211 411212 421112 421211 212141 ' +
    '214121 412121 111143 111341 131141 114113 114311 411113 411311 113141 114131 311141 411131 211412 211214 211232 2331112').split(' ');

  // AAAAMMGGhhmmss
  const stamp = function (ms) {
    const d = new Date(ms), two = function (n) { return String(n).padStart(2, '0'); };
    return d.getFullYear() + two(d.getMonth() + 1) + two(d.getDate()) + two(d.getHours()) + two(d.getMinutes()) + two(d.getSeconds());
  };

  // Codice a barre (insieme C: due cifre per simbolo). Le cifre devono essere in numero pari.
  function barcode(doc, digits, x, y, w, h, ink) {
    const values = [105];
    for (let i = 0; i < digits.length; i += 2) values.push(Number(digits.substr(i, 2)));
    values.push(values.reduce(function (sum, v, i) { return sum + v * (i || 1); }, 0) % 103, 106);
    const bars = values.map(function (v) { return CODE128[v]; }).join('');
    const unit = w / bars.split('').reduce(function (n, d) { return n + Number(d); }, 0);
    let px = x;
    bars.split('').forEach(function (d, i) {
      if (i % 2 === 0) doc.rect(px, y, d * unit, h, ink);
      px += d * unit;
    });
  }

  // opts: { bw: bianco e nero senza sfondi; portrait: ritratto da usare al posto di quello della scheda }
  TS.buildDossier = function (c, opts) {
    opts = opts || {};
    const R = TS.rules, bw = !!opts.bw, portrait = opts.portrait || c.portrait;
    const INK = bw ? '0 0 0' : '0.11 0.11 0.09', MUT = bw ? '0.3 0.3 0.3' : '0.35 0.32 0.27', RED = bw ? '0.2 0.2 0.2' : '0.64 0.13 0.11';
    const PAPER = bw ? null : '0.91 0.87 0.77', FILL = bw ? null : '0.95 0.92 0.83', CARD = bw ? null : '0.96 0.95 0.89', LINE = bw ? '0.45 0.45 0.45' : '0.43 0.39 0.33';
    const doc = K.Doc('The Strange - ' + (c.name || 'Personaggio') + ' - Fascicolo');
    const st = R.stats(c), type = R.type(c), desc = R.descriptor(c);
    const created = stamp(c.created || Date.now()), file = 'TS-' + created.slice(-4) + '/R';
    let sheet = 0, y = 0;

    const text = function (x, ty, s, size, o) {
      o = o || {};
      doc.text(x, ty, s, size, { mono: true, bold: o.bold, color: o.color || INK });
    };
    const centered = function (cx, ty, s, size, o) { text(cx - K.width(s, size, true) / 2, ty, s, size, o); };
    const field = function (name, x, fy, w, h, value, o) {
      o = Object.assign({ mono: true, bg: FILL, size: 9 }, o);
      // Testi lunghi: si riduce il carattere finché stanno nel riquadro.
      if (o.multi) while (o.size > 5.5 && K.wrap(value, o.size, w - 6, true).length * o.size * 1.17 > h - 4) o.size -= 0.5;
      else while (o.size > 5.5 && K.width(value, o.size, true) > w - 6) o.size -= 0.5;
      doc.field(name, x, fy, w, h, value, o);
    };
    const heading = function (label, x, hy, w) {
      text(x, hy + 8, label.toUpperCase(), 9, { bold: true });
      doc.rect(x, hy + 12, w, 1.5, INK);
    };
    const mark = function (label, cx, cy, size) {
      const w = K.width(label, size, false) * 1.12 + 26, h = size + 16;
      doc.rotated(cx, cy, 11, function () {
        doc.rect(cx - w / 2, cy - h / 2, w, h, null, RED);
        doc.rect(cx - w / 2 + 3, cy - h / 2 + 3, w - 6, h - 6, null, RED);
        doc.text(cx - K.width(label, size) * 1.08 / 2, cy + size * 0.36, label, size, { bold: true, color: RED });
      });
    };
    const newSheet = function () {
      doc.newPage();
      sheet++;
      if (PAPER) doc.rect(0, 0, W, H, PAPER);
      doc.rect(M, 30, IN, 2.2, INK);
      text(M, 43, 'FONDAZIONE', 8, { bold: true });
      const right = 'FASCICOLO ' + file + ' · FOGLIO ' + sheet;
      text(W - M - K.width(right, 8, true), 43, right, 8, { bold: true });
      doc.rect(M, 49, IN, 0.7, INK);
      doc.rect(M, H - 52, IN, 1.5, INK);
      centered(W / 2, H - 40, 'TOP SECRET // RICORSIONE // SOLO PERSONALE AUTORIZZATO', 7.5, { bold: true });
      centered(W / 2, H - 30, 'Materiale di gioco per The Strange', 7, { color: MUT });
      y = 62;
    };
    const room = function (h) { if (y + h > H - 62) newSheet(); };
    const photo = function (x, py, w, h, caption) {
      doc.rect(x, py, w + 12, h + 24, CARD || null, LINE);
      if (!doc.image(portrait, x + 6, py + 6, w, h)) {
        doc.rect(x + 6, py + 6, w, h, null, LINE);
        centered(x + 6 + w / 2, py + 6 + h / 2, 'FOTO NON DISPONIBILE', 7, { color: MUT });
      }
      centered(x + 6 + w / 2, py + h + 17, caption, 6.5, { color: MUT });
    };

    // Un foglio anagrafico per ogni ricorsione.
    c.forms.forEach(function (form, fi) {
      const view = Object.assign({}, c, { activeForm: form.id });
      const s = R.stats(view), focus = R.focus(view), p = 'f' + (fi + 1) + '_';
      newSheet();
      text(M, 82, 'DOSSIER PERSONALE', 20, { bold: true });
      mark('TOP SECRET', W - M - 84, 82, 17);

      photo(M, 112, 138, 172, 'FOTO SEGNALETICA · SOGGETTO ' + created.slice(-4));
      barcode(doc, created, M + 6, 316, 138, 32, INK);
      centered(M + 75, 358, created, 8);

      const lx = M + 168, vx = lx + 112;
      [['Nome', 'nome', c.name], ['Nome in codice', 'codice', null], ['Referente (giocatore)', 'giocatore', c.player], ['Profilo', 'profilo', type.name + ' ' + desc.name],
        ['Specialità', 'focus', focus ? focus.name : ''], ['Livello / PE', 'livello', R.tier(c) + '  (PE ' + c.xp + ')'], ['Ricorsione', 'ricorsione', form.recursion], ['Primo contatto', 'origine', c.origin]
      ].forEach(function (r, i) {
        const ry = 112 + i * 29;
        text(lx, ry + 16, r[0].toUpperCase(), 6.5, { bold: true, color: MUT });
        // Il nome in codice è "censurato".
        if (r[2] === null) doc.rect(vx + 3, ry + 7, 78, 12, INK);
        else field(p + r[1], vx, ry + 4, W - M - vx, 18, r[2], { size: 10, bold: true });
        doc.rect(lx, ry + 25, W - M - lx, 0.5, LINE);
      });

      y = 372;
      heading('1. Valutazione psicofisica', M, y, IN);
      y += 20;
      const bwid = (IN - 16) / 3;
      ['M', 'S', 'I'].forEach(function (k, i) {
        const x = M + i * (bwid + 8);
        doc.rect(x, y, bwid, 62, CARD, INK);
        centered(x + bwid / 2, y + 13, TS.stats[k].toUpperCase(), 7.5, { bold: true });
        field(p + k + '_attuale', x + 24, y + 18, (bwid - 60) / 2, 26, Math.max(0, s.pool[k] - c.spent[k]), { size: 16, bold: true, align: 1 });
        centered(x + bwid / 2, y + 37, '/', 16, { bold: true });
        field(p + k + '_max', x + bwid / 2 + 6, y + 18, (bwid - 60) / 2, 26, s.pool[k], { size: 16, bold: true, align: 1 });
        centered(x + bwid / 2, y + 56, 'Vantaggio ' + s.edge[k], 7);
      });
      y += 74;
      [['Impegno', 'impegno', s.effort], ['Armatura', 'armatura', s.armor], ['Recupero 1d6+', 'recupero', s.recovery], ['Limite cypher', 'limite', s.cyphers]].forEach(function (f, i) {
        const x = M + i * (IN / 4);
        text(x, y + 10, f[0], 8);
        field(p + f[1], x + 80, y, 30, 14, f[2], { bold: true, align: 1 });
      });
      y += 22;
      text(M, y + 9, 'Stato:', 8, { bold: true });
      ['Menomato', 'Debilitato', 'Deceduto'].forEach(function (d, i) {
        doc.check(p + 'stato_' + d, M + 40 + i * 70, y + 1, 9, c.damage > i, FILL);
        text(M + 52 + i * 70, y + 9, d, 7.5);
      });
      text(M + 262, y + 9, 'Recuperi:', 8, { bold: true });
      const recs = (desc.extraRecovery ? ['extra'] : []).concat(['1 az.', '10 min', '1 ora', '10 ore']);
      recs.forEach(function (r, i) {
        const x = M + 312 + i * ((IN - 312) / recs.length);
        doc.check(p + 'riposo_' + i, x, y + 1, 9, !!c.recoveries[i], FILL);
        text(x + 11, y + 9, r, 7);
      });
      y += 24;

      const half = (IN - 16) / 2, top = y;
      const skills = R.skills(view).filter(function (k) { return k.sign; });
      heading('2. Competenze accertate', M, y, half);
      const n = Math.max(7, Math.min(skills.length, 14));
      for (let i = 0; i < n; i++) {
        const k = skills[i], ry = top + 18 + i * 16;
        doc.rect(M, ry, half, 16, null, LINE);
        field(p + 'abilita_' + i, M + 2, ry + 1, half - 36, 14, k ? k.name : '', { size: 8 });
        field(p + 'abilita_liv_' + i, M + half - 30, ry + 1, 28, 14, k ? k.sign.replace('−', '-') : '', { size: 8, align: 1 });
      }
      const rx = M + half + 16;
      heading('3. Armamento', rx, y, half);
      for (let i = 0; i < 4; i++) {
        const w = form.weapons[i], ry = top + 18 + i * 16;
        doc.rect(rx, ry, half, 16, null, LINE);
        field(p + 'arma_' + i, rx + 2, ry + 1, half - 56, 14, w ? w.name : '', { size: 8 });
        field(p + 'danni_' + i, rx + half - 50, ry + 1, 48, 14, w ? w.damage + ' danni' : '', { size: 8, align: 1 });
      }
      heading('4. Dotazione', rx, top + 90, half);
      const gear = [form.gear || (focus ? focus.equip : ''), form.armor.map(function (a) { return a.name + ' +' + a.armor; }).join(', '), form.money ? 'Denaro: ' + form.money : ''].filter(Boolean).join('\n');
      field(p + 'dotazione', rx, top + 108, half, Math.max(92, n * 16 - 90), gear, { multi: true, size: 8 });
    });

    // Seconda parte: capacità, reperti, rapporto e note.
    newSheet();
    const seen = {}, powers = [];
    c.forms.forEach(function (form) {
      const view = Object.assign({}, c, { activeForm: form.id });
      R.abilities(view).forEach(function (a) {
        const id = a.name + '|' + a.text;
        if (!seen[id]) { seen[id] = true; powers.push(a); }
      });
    });
    heading('5. Capacità anomale osservate', M, y, IN);
    y += 18;
    powers.forEach(function (a) {
      const head = a.name + ' — ' + [a.kind === 'A' ? 'Azione' : 'Passiva', R.costLabel(a.cost)].filter(Boolean).join(', ');
      const titles = K.wrap(head, 8.5, IN - 12, true), lines = K.wrap(a.text, 8, IN - 12, true);
      const h = titles.length * 10 + lines.length * 9.5 + 8;
      room(h);
      doc.rect(M, y, IN, h, CARD, LINE);
      let ty = y + 2;
      titles.forEach(function (l) { ty += 10; text(M + 6, ty, l, 8.5, { bold: true }); });
      lines.forEach(function (l) { ty += 9.5; text(M + 6, ty, l, 8); });
      y += h;
    });

    y += 16;
    room(90);
    heading('6. Reperti sequestrabili (cypher)', M, y, IN);
    y += 18;
    const cols = [[M, 126], [M + 126, 32], [M + 158, IN - 158]];
    cols.forEach(function (col, i) { doc.rect(col[0], y, col[1], 14, CARD, LINE); text(col[0] + 4, y + 10, ['Reperto', 'Liv.', 'Effetto'][i], 8, { bold: true }); });
    y += 14;
    for (let i = 0; i < Math.max(c.cyphers.length, st.cyphers); i++) {
      const x = c.cyphers[i] || {};
      // Margine abbondante: i lettori PDF ridisegnano i campi con spaziature loro.
      const h = Math.max(20, K.wrap(x.effect || '', 8, cols[2][1] - 20, true).length * 11 + 10);
      room(h);
      cols.forEach(function (col) { doc.rect(col[0], y, col[1], h, null, LINE); });
      field('cypher_' + i, cols[0][0] + 1, y + 1, cols[0][1] - 2, h - 2, x.name || '', { size: 8, multi: h > 22 });
      field('cypher_liv_' + i, cols[1][0] + 1, y + 1, cols[1][1] - 2, h - 2, x.level || '', { size: 8, align: 1 });
      field('cypher_eff_' + i, cols[2][0] + 1, y + 1, cols[2][1] - 2, h - 2, x.effect || '', { size: 8, multi: true });
      y += h;
    }

    // Rapporto: il background con il ritratto allegato a fianco.
    y += 16;
    const reportW = IN - 134, lines = K.wrap(c.background, 9, reportW - 6, true).length;
    const reportH = Math.min(420, Math.max(160, lines * 10.6 + 10));
    room(reportH + 20);
    heading('7. Rapporto informativo (background)', M, y, IN);
    y += 20;
    field('background', M, y, reportW, reportH, c.background, { multi: true });
    photo(W - M - 122, y, 110, 136, 'ALLEGATO A');
    y += reportH + 16;

    const notes = c.forms.map(function (f) {
      const bits = [f.look, f.connection].filter(Boolean).join(' ');
      return bits ? f.recursion + ': ' + bits : '';
    }).concat([c.notes, c.artifacts ? 'Artefatti: ' + c.artifacts : '', desc.traits.join(' '),
      c.bought.map(function (b, i) { return 'Livello ' + (Math.floor(i / 4) + 1) + ': ' + b.note; }).join('; ')]).filter(Boolean).join('\n');
    room(150);
    heading("8. Note dell'agente", M, y, IN);
    y += 18;
    // Il riquadro occupa lo spazio rimasto; il timbro resta nell'angolo in basso.
    const notesH = Math.min(230, H - 62 - y);
    field('note', M, y, IN, notesH, notes, { multi: true });
    y += notesH;
    if (y < H - 110) mark('RISERVATO', W - M - 90, H - 82, 16);

    return doc.build();
  };
})();
