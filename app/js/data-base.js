// Dati di base. Le descrizioni sono sintesi originali: per il testo completo fa fede il manuale.
// Formato abilità: "Nome|Nome inglese|costo|A (azione) / P (passiva) / AP|sintesi|bonus"
//   costo: 1I, 2+I, 6I+2M  (M = Vigore, S = Velocità, I = Intelletto)
//   bonus: M:5,S:2,I:4 (riserve)  eM:1 (vantaggio)  arm:1 (armatura)  cyp:1 (cypher)
globalThis.TS = globalThis.TS || { types: [], descriptors: [], foci: [] };

TS.parse = function (line, page) {
  const [name, en, cost, kind, text, bonus] = line.split('|');
  const ab = { name, en, cost: cost || '', kind: kind || 'P', text, page };
  if (bonus) {
    ab.bonus = {};
    bonus.split(',').forEach(function (b) {
      const [k, v] = b.split(':');
      ab.bonus[k] = Number(v);
    });
  }
  return ab;
};

TS.stats = { M: 'Vigore', S: 'Velocità', I: 'Intelletto' };
TS.recursions = ['Terra', 'Ardeyn', 'Ruk', 'Altra ricorsione'];
TS.damageTrack = ['Sano', 'Menomato', 'Debilitato', 'Morto'];
TS.recoveries = ['1 azione', '10 minuti', '1 ora', '10 ore'];

TS.skillIdeas = ['Arrampicarsi', 'Astronomia', 'Biologia', 'Borseggiare', 'Botanica', 'Cavalcare', 'Conoscenza dello Strange', 'Crittografia', 'Equilibrio', 'Filosofia', 'Furtività', 'Geografia', 'Geologia', 'Guarire', 'Identificare', 'Informatica', 'Ingannare', 'Iniziativa', 'Intimidire', 'Meccanica', 'Nuotare', 'Percezione', 'Persuadere', 'Saltare', 'Scassinare', 'Scienza forense', 'Sfondare', 'Storia', 'Trasportare', 'Difesa di Vigore', 'Difesa di Velocità', 'Difesa di Intelletto', 'Attacchi leggeri da mischia', 'Attacchi medi da mischia', 'Attacchi pesanti da mischia', 'Attacchi a distanza leggeri', 'Attacchi a distanza medi', 'Attacchi a distanza pesanti'];

TS.origins = ['Beata ignoranza', 'Potenziamenti strani', 'Di fronte all\'impossibile', 'Esperimento scientifico', 'Incontro esoterico', 'Incidente strano', 'Vincitore al tavolo', 'Combattimento', 'Truffa (quasi) finita male', 'Altro'];
