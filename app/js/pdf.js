// Genera un PDF A4 con moduli (AcroForm) senza librerie esterne.
// I valori di gioco sono campi modificabili; le carte dei poteri sono testo.
(function () {
  const W = 595, H = 842, M = 36;

  // Larghezze di Helvetica (codici 32-126), in millesimi.
  const WIDTHS = [278, 278, 355, 556, 556, 889, 667, 191, 333, 333, 389, 584, 278, 333, 278, 278, 556, 556, 556, 556, 556, 556, 556, 556, 556, 556, 278, 278, 584, 584, 584, 556, 1015,
    667, 667, 722, 722, 667, 611, 778, 722, 278, 500, 667, 556, 833, 722, 778, 667, 778, 722, 667, 611, 722, 667, 944, 667, 667, 611, 278, 278, 278, 469, 556, 333,
    556, 556, 500, 556, 556, 278, 556, 556, 222, 222, 500, 222, 833, 556, 556, 556, 556, 333, 500, 278, 556, 500, 722, 500, 500, 500, 334, 260, 334, 584];
  const EXTRA = { '€': 128, '‘': 145, '’': 146, '“': 147, '”': 148, '•': 149, '–': 150, '—': 151, '…': 133 };
  const REPL = { '→': '>', '−': '-', '✓': 'x' };

  // Testo -> byte WinAnsi (come stringa di caratteri 0-255).
  function ansi(s) {
    let out = '';
    for (const ch of String(s == null ? '' : s)) {
      const code = ch.codePointAt(0);
      if (code === 10 || (code >= 32 && code < 127) || (code >= 160 && code < 256)) out += ch;
      else if (EXTRA[ch]) out += String.fromCharCode(EXTRA[ch]);
      else if (REPL[ch]) out += REPL[ch];
      else if (code !== 13) out += '?';
    }
    return out;
  }
  const lit = function (s) { return '(' + ansi(s).replace(/[\\()]/g, '\\$&').replace(/\n/g, '\\n') + ')'; };

  // Valori dei campi e metadati: ASCII così com'è, altrimenti UTF-16BE.
  function str(s) {
    s = String(s == null ? '' : s).replace(/\r/g, '');
    if (/^[\n\x20-\x7e]*$/.test(s)) return lit(s);
    let hex = 'FEFF';
    for (let i = 0; i < s.length; i++) hex += s.charCodeAt(i).toString(16).padStart(4, '0');
    return '<' + hex.toUpperCase() + '>';
  }

  function width(s, size, mono) {
    if (mono) return ansi(s).length * size * 0.6;
    let n = 0;
    for (const ch of ansi(s)) {
      const base = ch.normalize('NFD').charCodeAt(0);
      n += WIDTHS[base - 32] || 556;
    }
    return n * size / 1000;
  }

  function wrap(text, size, max, mono) {
    const lines = [];
    String(text == null ? '' : text).split('\n').forEach(function (par) {
      let line = '';
      par.split(' ').forEach(function (word) {
        while (width(word, size, mono) > max) {
          let cut = word.length - 1;
          while (cut > 1 && width(word.slice(0, cut), size, mono) > max) cut--;
          if (line) { lines.push(line); line = ''; }
          lines.push(word.slice(0, cut));
          word = word.slice(cut);
        }
        const test = line ? line + ' ' + word : word;
        if (width(test, size, mono) > max) { lines.push(line); line = word; } else line = test;
      });
      lines.push(line);
    });
    return lines;
  }

  // Misure di un JPEG incorporato come data URL; null se non è utilizzabile.
  function jpeg(url) {
    const m = /^data:image\/jpe?g;base64,(.+)$/.exec(url || '');
    if (!m) return null;
    let data;
    try { data = atob(m[1]); } catch (e) { return null; }
    let i = 2;
    while (i + 9 < data.length && data.charCodeAt(i) === 255) {
      const mark = data.charCodeAt(i + 1), len = data.charCodeAt(i + 2) * 256 + data.charCodeAt(i + 3);
      if (mark >= 192 && mark <= 195) {
        const parts = data.charCodeAt(i + 9);
        if (parts !== 1 && parts !== 3) return null;
        return { data: data, parts: parts, h: data.charCodeAt(i + 5) * 256 + data.charCodeAt(i + 6), w: data.charCodeAt(i + 7) * 256 + data.charCodeAt(i + 8) };
      }
      i += 2 + len;
    }
    return null;
  }

  const num = function (n) { return Math.round(n * 100) / 100; };

  function Doc(title) {
    const objs = [null];           // oggetti numerati da 1
    const reserve = function () { objs.push(''); return objs.length - 1; };
    const add = function (body) { const id = reserve(); objs[id] = body; return id; };
    const stream = function (dict, data) { return '<<' + dict + ' /Length ' + data.length + '>>\nstream\n' + data + '\nendstream'; };
    const catalog = reserve(), pagesId = reserve();
    const font = add('<</Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding>>');
    const bold = add('<</Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding>>');
    const mono = add('<</Type /Font /Subtype /Type1 /BaseFont /Courier /Encoding /WinAnsiEncoding>>');
    const monoBold = add('<</Type /Font /Subtype /Type1 /BaseFont /Courier-Bold /Encoding /WinAnsiEncoding>>');
    const fonts = '/Font <</F1 ' + font + ' 0 R /F2 ' + bold + ' 0 R /F3 ' + mono + ' 0 R /F4 ' + monoBold + ' 0 R>>';
    const res = '/Resources <<' + fonts + '>>';
    const images = {};
    const face = function (opt) { return opt.mono ? (opt.bold ? '/F4' : '/F3') : (opt.bold ? '/F2' : '/F1'); };
    const LILAC = '0.95 0.94 0.98';
    const pages = [], fields = [], names = {};
    let page = null;

    const api = {
      y: M,   // coordinate dall'alto della pagina
      newPage: function () {
        page = { id: reserve(), ops: [], annots: [], images: {} };
        pages.push(page);
        api.y = M;
      },
      text: function (x, y, s, size, opt) {
        opt = opt || {};
        const color = opt.color || '0.1 0.08 0.18';
        page.ops.push('BT ' + face(opt) + ' ' + size + ' Tf ' + color + ' rg ' + num(x) + ' ' + num(H - y) + ' Td ' + lit(s) + ' Tj ET');
      },
      rect: function (x, y, w, h, fill, stroke) {
        page.ops.push((fill ? fill + ' rg ' : '') + (stroke ? stroke + ' RG 0.8 w ' : '') + num(x) + ' ' + num(H - y - h) + ' ' + num(w) + ' ' + num(h) + ' re ' + (fill && stroke ? 'B' : fill ? 'f' : 'S'));
      },
      // Disegna l'immagine riempiendo il riquadro (ritaglia l'eccedenza).
      image: function (url, x, y, w, h) {
        const img = jpeg(url);
        if (!img) return false;
        if (!images[url]) images[url] = { name: 'Im' + (Object.keys(images).length + 1), id: add(stream('/Type /XObject /Subtype /Image /Width ' + img.w + ' /Height ' + img.h +
          ' /ColorSpace /' + (img.parts === 1 ? 'DeviceGray' : 'DeviceRGB') + ' /BitsPerComponent 8 /Filter /DCTDecode', img.data)) };
        const it = images[url], k = Math.max(w / img.w, h / img.h), iw = img.w * k, ih = img.h * k;
        page.images[it.name] = it.id;
        page.ops.push('q ' + [x, H - y - h, w, h].map(num).join(' ') + ' re W n ' + [iw, 0, 0, ih, x + (w - iw) / 2, H - y - h + (h - ih) / 2].map(num).join(' ') + ' cm /' + it.name + ' Do Q');
        return true;
      },
      // Ruota di deg gradi (antiorario) attorno a (x, y) ciò che disegna fn.
      rotated: function (x, y, deg, fn) {
        const a = deg * Math.PI / 180, cos = Math.cos(a), sin = Math.sin(a), px = x, py = H - y;
        page.ops.push('q ' + [cos, sin, -sin, cos, px - px * cos + py * sin, py - px * sin - py * cos].map(function (n) { return Math.round(n * 10000) / 10000; }).join(' ') + ' cm');
        fn();
        page.ops.push('Q');
      },
      field: function (name, x, y, w, h, value, opt) {
        opt = opt || {};
        names[name] = (names[name] || 0) + 1;
        if (names[name] > 1) name += '_' + names[name];
        const size = opt.size || 10, font = face(opt), bg = opt.bg === undefined ? LILAC : opt.bg, multi = !!opt.multi, align = opt.align || 0;
        const v = String(value == null ? '' : value);
        const lines = multi ? wrap(v, size, w - 6, opt.mono) : [v];
        let ap = (bg ? bg + ' rg 0 0 ' + num(w) + ' ' + num(h) + ' re f\n' : '') + '/Tx BMC q 1 1 ' + num(w - 2) + ' ' + num(h - 2) + ' re W n BT ' + font + ' ' + size + ' Tf 0 g\n';
        let ly = multi ? h - size - 2 : (h - size) / 2 + size * 0.22;
        let px = 0, py = 0;
        lines.forEach(function (line) {
          const lx = align === 1 ? Math.max(2, (w - width(line, size, opt.mono)) / 2) : 3;
          ap += num(lx - px) + ' ' + num(ly - py) + ' Td ' + lit(line) + ' Tj\n';
          px = lx; py = ly; ly -= size * 1.17;
        });
        ap += 'ET Q EMC';
        const apId = add(stream('/Type /XObject /Subtype /Form /BBox [0 0 ' + num(w) + ' ' + num(h) + '] ' + res, ap));
        const id = add('<</Type /Annot /Subtype /Widget /FT /Tx /T ' + lit(name) + ' /V ' + str(v) + ' /DV ' + str(v) +
          ' /Rect [' + [x, H - y - h, x + w, H - y].map(num).join(' ') + '] /F 4 /P ' + page.id + ' 0 R /Q ' + align + (multi ? ' /Ff 4096' : '') +
          ' /DA (' + font + ' ' + size + ' Tf 0 g)' + (bg ? ' /MK <</BG [' + bg + ']>>' : '') + ' /AP <</N ' + apId + ' 0 R>>>>');
        page.annots.push(id); fields.push(id);
      },
      check: function (name, x, y, size, on, bg) {
        if (bg === undefined) bg = LILAC;
        const s = num(size), box = (bg ? bg + ' rg 0 0 ' + s + ' ' + s + ' re f ' : '') + '0.35 0.3 0.5 RG 0.8 w 0.4 0.4 ' + num(s - 0.8) + ' ' + num(s - 0.8) + ' re S';
        const mark = ' 0 0 0 RG 1.6 w ' + num(s * 0.2) + ' ' + num(s * 0.52) + ' m ' + num(s * 0.42) + ' ' + num(s * 0.25) + ' l ' + num(s * 0.82) + ' ' + num(s * 0.78) + ' l S';
        const dict = '/Type /XObject /Subtype /Form /BBox [0 0 ' + s + ' ' + s + ']';
        const yes = add(stream(dict, box + mark)), off = add(stream(dict, box));
        const state = on ? '/Yes' : '/Off';
        const id = add('<</Type /Annot /Subtype /Widget /FT /Btn /T ' + lit(name) + ' /V ' + state + ' /AS ' + state +
          ' /Rect [' + [x, H - y - size, x + size, H - y].map(num).join(' ') + '] /F 4 /P ' + page.id + ' 0 R /AP <</N <</Yes ' + yes + ' 0 R /Off ' + off + ' 0 R>>>>>>');
        page.annots.push(id); fields.push(id);
      },
      build: function () {
        pages.forEach(function (p) {
          const content = add(stream('', p.ops.join('\n')));
          const xo = Object.keys(p.images).map(function (n) { return '/' + n + ' ' + p.images[n] + ' 0 R'; }).join(' ');
          objs[p.id] = '<</Type /Page /Parent ' + pagesId + ' 0 R /MediaBox [0 0 ' + W + ' ' + H + '] /Resources <<' + fonts + (xo ? ' /XObject <<' + xo + '>>' : '') + '>> /Contents ' + content + ' 0 R /Annots [' + p.annots.map(function (a) { return a + ' 0 R'; }).join(' ') + ']>>';
        });
        objs[pagesId] = '<</Type /Pages /Count ' + pages.length + ' /Kids [' + pages.map(function (p) { return p.id + ' 0 R'; }).join(' ') + ']>>';
        objs[catalog] = '<</Type /Catalog /Pages ' + pagesId + ' 0 R /AcroForm <</Fields [' + fields.map(function (f) { return f + ' 0 R'; }).join(' ') + '] /NeedAppearances true /DR <<' + fonts + '>> /DA (/F1 10 Tf 0 g)>>>>';
        const info = add('<</Title ' + str(title) + ' /Producer (The Strange Character Creator)>>');
        let out = '%PDF-1.6\n%\xE2\xE3\xCF\xD3\n';
        const offsets = [];
        for (let i = 1; i < objs.length; i++) { offsets[i] = out.length; out += i + ' 0 obj\n' + objs[i] + '\nendobj\n'; }
        const xref = out.length;
        out += 'xref\n0 ' + objs.length + '\n0000000000 65535 f \n';
        for (let i = 1; i < objs.length; i++) out += String(offsets[i]).padStart(10, '0') + ' 00000 n \n';
        out += 'trailer\n<</Size ' + objs.length + ' /Root ' + catalog + ' 0 R /Info ' + info + ' 0 R>>\nstartxref\n' + xref + '\n%%EOF';
        const bytes = new Uint8Array(out.length);
        for (let i = 0; i < out.length; i++) bytes[i] = out.charCodeAt(i) & 255;
        return bytes;
      }
    };
    return api;
  }

  // Le abilità di tutte le ricorsioni, senza doppioni, con la forma in cui si trovano.
  function allAbilities(c) {
    const seen = {}, out = [];
    c.forms.forEach(function (form) {
      const view = Object.assign({}, c, { activeForm: form.id });
      TS.rules.abilities(view).forEach(function (a) {
        const id = a.source + '|' + a.name + '|' + a.text;
        if (!seen[id]) { seen[id] = true; out.push({ ability: a, view: view }); }
      });
    });
    return out;
  }
  const history = function (c) { return c.bought.map(function (b, i) { return 'Rango ' + (Math.floor(i / 4) + 1) + ': ' + b.note; }); };
  // Nei campi si usa il trattino: il segno meno non esiste nei font standard del PDF.
  const plain = function (sign) { return sign.replace('−', '-'); };

  TS.pdfKit = { Doc: Doc, width: width, wrap: wrap, W: W, H: H, allAbilities: allAbilities, history: history, plain: plain };

  TS.buildPDF = function (c) {
    const R = TS.rules, s = R.stats(c), type = R.type(c), desc = R.descriptor(c);
    const doc = Doc('The Strange - ' + (c.name || 'Personaggio'));
    const inner = W - M * 2;
    const ACC = '0.33 0.22 0.65', LINE = '0.7 0.66 0.82';

    const title = function (label, x, y, w) {
      doc.rect(x, y, w, 15, ACC);
      doc.text(x + 5, y + 11, label.toUpperCase(), 9, { bold: true, color: '1 1 1' });
    };
    const labeled = function (label, name, x, y, w, value, opt) {
      doc.text(x, y + 7, label, 7, { color: '0.4 0.36 0.52' });
      doc.field(name, x, y + 9, w, (opt && opt.h) || 17, value, opt);
    };

    // Un foglio per ogni ricorsione: cambiano focus, poteri ed equipaggiamento.
    c.forms.forEach(function (form, fi) {
      const view = Object.assign({}, c, { activeForm: form.id });
      const st = R.stats(view), focus = R.focus(view), p = 'r' + (fi + 1) + '_';
      doc.newPage();
      doc.text(M, M + 12, 'THE STRANGE', 18, { bold: true, color: ACC });
      doc.text(W - M - width('Scheda del ricorsore - ' + form.recursion, 9), M + 11, 'Scheda del ricorsore - ' + form.recursion, 9);
      let y = M + 22;
      labeled('Nome', p + 'nome', M, y, 230, c.name, { size: 12 });
      labeled('Giocatore', p + 'giocatore', M + 238, y, 150, c.player);
      labeled('Rango', p + 'rango', M + 396, y, 55, R.tier(c), { align: 1, size: 12 });
      labeled('PE', p + 'pe', M + 459, y, inner - 459, c.xp, { align: 1, size: 12 });
      y += 31;
      labeled('Descrittore', p + 'descrittore', M, y, 150, desc.name, { bold: true });
      labeled('Tipo', p + 'tipo', M + 158, y, 120, type.name, { bold: true });
      labeled('Focus', p + 'focus', M + 286, y, inner - 286, focus ? focus.name : '', { bold: true });
      y += 34;

      const boxW = (inner - 16) / 3;
      ['M', 'S', 'I'].forEach(function (k, i) {
        const x = M + i * (boxW + 8);
        title(TS.stats[k], x, y, boxW);
        const cw = (boxW - 8) / 3;
        labeled('Attuale', p + k + '_attuale', x, y + 17, cw, Math.max(0, st.pool[k] - c.spent[k]), { align: 1, size: 14, h: 24 });
        labeled('Massimo', p + k + '_max', x + cw + 4, y + 17, cw, st.pool[k], { align: 1, size: 14, h: 24 });
        labeled('Vantaggio', p + k + '_vantaggio', x + (cw + 4) * 2, y + 17, cw, st.edge[k], { align: 1, size: 14, h: 24 });
      });
      y += 56;
      const small = [['Tenacia', 'tenacia', st.effort], ['Armatura', 'armatura', st.armor], ['Limite crypto', 'limite_cypher', st.cyphers], ['Recupero 1d6+', 'recupero', st.recovery], ['Denaro', 'denaro', form.money]];
      if (st.luck) small.push(['Fortuna', 'fortuna', Math.max(0, st.luck - c.spent.L) + '/' + st.luck]);
      const sw = (inner - (small.length - 1) * 8) / small.length;
      small.forEach(function (f, i) { labeled(f[0], p + f[1], M + i * (sw + 8), y, sw, f[2], { align: 1 }); });
      y += 34;

      title('Traccia dei danni', M, y, 250);
      title('Tiri di recupero', M + 260, y, inner - 260);
      ['Menomato', 'Debilitato', 'Morto'].forEach(function (d, i) {
        doc.check(p + 'danno_' + d, M + 4 + i * 82, y + 21, 11, c.damage > i);
        doc.text(M + 19 + i * 82, y + 30, d, 8);
      });
      const recs = (desc.extraRecovery ? ['Extra'] : []).concat(TS.recoveries);
      const rw = (inner - 260) / recs.length;
      recs.forEach(function (r, i) {
        doc.check(p + 'recupero_' + i, M + 264 + i * rw, y + 21, 11, !!c.recoveries[i]);
        doc.text(M + 278 + i * rw, y + 30, r, 8);
      });
      y += 42;

      const half = (inner - 10) / 2;
      const skills = R.skills(view).filter(function (k) { return k.sign; }).map(function (k) { return [k.name, plain(k.sign)]; });
      title('Abilità (+  ++  -)', M, y, half);
      title('Armi e attacchi', M + half + 10, y, half);
      const rows = Math.max(9, skills.length);
      const shownRows = Math.min(rows, 14);
      for (let i = 0; i < shownRows; i++) {
        const ry = y + 17 + i * 15;
        const sk = skills[i] || ['', ''];
        doc.field(p + 'abilita_' + i, M, ry, half - 26, 14, sk[0], { size: 8 });
        doc.field(p + 'abilita_liv_' + i, M + half - 24, ry, 24, 14, sk[1], { size: 8, align: 1 });
      }
      for (let i = 0; i < 6; i++) {
        const ry = y + 17 + i * 15, w = form.weapons[i];
        doc.field(p + 'arma_' + i, M + half + 10, ry, half - 34, 14, w ? w.name + (w.note ? ' (' + w.note + ')' : '') : '', { size: 8 });
        doc.field(p + 'danni_' + i, M + inner - 32, ry, 32, 14, w ? w.damage : '', { size: 8, align: 1 });
      }
      const ay = y + 17 + 6 * 15 + 4;
      doc.text(M + half + 10, ay + 7, 'Armature indossate', 7, { color: '0.4 0.36 0.52' });
      doc.field(p + 'armature', M + half + 10, ay + 9, half, Math.max(30, 17 + shownRows * 15 - (ay - y) - 10), form.armor.map(function (a) { return a.name + ' +' + a.armor; }).join(', '), { multi: true, size: 8 });
      y += 17 + shownRows * 15 + 8;

      title('Crypto', M, y, inner);
      const nCyph = Math.max(st.cyphers, c.cyphers.length, 3);
      let ry = y + 17;
      for (let i = 0; i < Math.min(nCyph, 6); i++) {
        const x = c.cyphers[i] || {};
        // Gli effetti lunghi vanno su più righe.
        const h = (x.effect || '').length > 80 ? 32 : 15;
        doc.field(p + 'cypher_' + i, M, ry, 150, h, x.name, { size: 8, multi: h > 15 });
        doc.field(p + 'cypher_liv_' + i, M + 153, ry, 30, h, x.level, { size: 8, align: 1 });
        doc.field(p + 'cypher_eff_' + i, M + 186, ry, inner - 186, h, x.effect, { size: h > 15 ? 7 : 8, multi: h > 15 });
        ry += h + 1;
      }
      y = ry + 8;

      title('Equipaggiamento', M, y, half);
      title('Note', M + half + 10, y, half);
      const restH = H - M - y - 17;
      const gear = form.gear || (focus ? focus.equip : '');
      doc.field(p + 'equipaggiamento', M, y + 17, half, restH, gear, { multi: true, size: 9 });
      doc.field(p + 'note', M + half + 10, y + 17, half, restH, c.notes, { multi: true, size: 9 });
    });

    // Storia
    doc.newPage();
    let y = M;
    const allSkills = R.skills(c).filter(function (k) { return k.sign; });
    const blocks = [['Come hai scoperto lo Strange', 'origine', c.origin, 30], ['Background', 'background', c.background, 170]];
    c.forms.forEach(function (f, i) {
      blocks.push(['Aspetto e legami - ' + f.recursion, 'aspetto_' + i, [f.look, f.connection].filter(Boolean).join('\n'), 70]);
    });
    blocks.push(['Artefatti', 'artefatti', c.artifacts, 70]);
    blocks.push(['Tratti del descrittore', 'tratti', desc.traits.join('\n'), 60]);
    blocks.push(['Avanzamenti', 'avanzamenti', history(c).join('\n'), 120]);
    if (allSkills.length > 14) blocks.push(['Altre abilità', 'altre_abilita', allSkills.slice(14).map(function (k) { return plain(k.sign) + ' ' + k.name; }).join('\n'), 90]);
    const photo = !!jpeg(c.portrait);
    blocks.forEach(function (b) {
      if (y + 17 + b[3] > H - M) { doc.newPage(); y = M; }
      // Con il ritratto il background si restringe per fargli posto.
      const beside = photo && b[1] === 'background', w = beside ? inner - 146 : inner;
      title(b[0], M, y, w);
      doc.field(b[1], M, y + 17, w, b[3], b[2], { multi: true, size: 9 });
      if (beside) {
        title('Ritratto', M + inner - 136, y, 136);
        doc.image(c.portrait, M + inner - 136, y + 17, 136, b[3]);
      }
      y += b[3] + 25;
    });

    // Carte dei poteri, due colonne
    const cards = allAbilities(c).map(function (x) {
      const a = x.ability;
      return Object.assign({ where: a.source === 'focus' ? R.focus(x.view).name : a.source === 'custom' ? 'Personale' : type.name }, a);
    });
    const cw = (inner - 10) / 2;
    let col = 0, cy = [0, 0];
    const startCards = function () {
      doc.newPage();
      doc.text(M, M + 12, 'Poteri e abilità speciali', 14, { bold: true, color: ACC });
      cy = [M + 22, M + 22];
    };
    if (cards.length) startCards();
    cards.forEach(function (a) {
      const names = wrap(a.name, 10, cw - 12), body = wrap(a.text, 8.5, cw - 12);
      const h = names.length * 12 + 22 + body.length * 10.5 + 6;
      col = cy[0] <= cy[1] ? 0 : 1;
      if (cy[col] + h > H - M) { startCards(); col = 0; }
      const x = M + col * (cw + 10);
      let ty = cy[col];
      doc.rect(x, ty, cw, h, null, LINE);
      doc.rect(x, ty, 3, h, ACC);
      names.forEach(function (n) { ty += 12; doc.text(x + 8, ty, n, 10, { bold: true }); });
      const cost = R.costLabel(a.cost);
      ty += 10;
      doc.text(x + 8, ty, [a.where + (a.tier ? ', rango ' + a.tier : ''), a.kind === 'A' ? 'Azione' : 'Passiva', cost].filter(Boolean).join('  |  '), 7, { color: ACC });
      ty += 9;
      if (a.en) doc.text(x + 8, ty, a.en + (a.page ? ' - ' + a.page : ''), 6.5, { color: '0.45 0.42 0.55' });
      body.forEach(function (line) { ty += 10.5; doc.text(x + 8, ty, line, 8.5); });
      cy[col] += h + 8;
    });

    return doc.build();
  };
})();
