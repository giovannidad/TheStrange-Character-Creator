// Crypto del manuale base (tabella d100). Sintesi: per le regole fa fede il manuale.
// Riga: d100 da|a|nome|name|bonus al livello (1d6 + bonus)|effetto
(function () {
  const RAGGIO = 'Raggio fino a 60 m: ';
  TS.cyphers = [
    '1|1|Trappola di sospensione|Abeyance Trap|1|Attacco a distanza (portata breve) contro una creatura di livello pari o inferiore al crypto: smette di esistere per un’ora, poi torna senza ricordo del tempo perso. Non agisce su chi è privo della scintilla.',
    '2|2|Ladro di anni|Age Taker|4|In sette giorni ringiovanisci di un numero di anni pari al triplo del livello, senza scendere sotto i 23.',
    '3|4|Analettico|Analeptic|2|Recuperi nella riserva di Velocità punti pari al livello.',
    '5|5|Antidoto|Antidote|2|Termina un veleno, una paralisi o una malattia in corso.',
    '6|6|Rinforzo per armatura|Armor Reinforcer|1|La tua Armatura è potenziata per un giorno (tira 1d6).',
    '7|7|Attrattore|Attractor|4|Un oggetto libero, della tua taglia o più piccolo, entro portata lunga arriva al dispositivo in un round, senza slancio.',
    '8|8|Oscuramento|Blackout|2|Un’area a portata immediata diventa impermeabile dall’esterno a vista, udito, scrutamento e sorveglianza.',
    '9|9|Rimuovi condizione|Condition Remover|3|Cura un singolo caso di un disturbo (tira 1d20); non impedisce ricadute.',
    '10|10|Contestualizzatore|Contextualizer|2|Esplode a raggio immediato: chi è arrivato da un varco inapposito viene tradotto nella ricorsione attuale; oggetti e creature senza scintilla tornano nella loro ricorsione.',
    '11|11|Attivatore condizionale|Contingent Activator|2|Collegato a un altro crypto, lo attiva quando si verifica la condizione che hai stabilito. Fino ad allora conta nel limite.',
    '12|14|Curativo|Curative|2|Recuperi nella riserva di Vigore punti pari al livello.',
    '15|15|Portamalocchio|Curse Bringer|1|Dato a chi ne ignora la natura: il suo prossimo compito importante è ostacolato di tre gradi.',
    '16|16|Scurovisione|Darksight|0|Vedi al buio per otto ore.',
    '17|17|Modulo letale|Death Module|0|Su un’arma per un minuto: quando colpisce un PNG di livello pari o inferiore al crypto puoi tirare un secondo attacco; se riesce lo uccidi. Un PG scende di un passaggio sulla traccia dei danni.',
    '18|18|Modulo di travestimento|Disguise Module|2|Per un’ora assumi le fattezze di una persona con cui hai interagito: travestirti da lei è facilitato di due gradi.',
    '19|19|Condensatore drenante|Draining Capacitor|2|Drena l’energia di un oggetto collegato. La carica si usa come granata (danni pari al livello), per ricaricare o potenziare un crypto o un artefatto, o per darti 1d10 punti di Intelletto.',
    '20|21|Resistenza agli effetti|Effect Resistance|1|Per un giorno, contro attacchi di livello pari o inferiore (non contundenti, da taglio o punta) hai un tiro di difesa aggiuntivo.',
    '22|22|Potenziatore di Tenacia|Effort Enhancer|0|Un livello di Tenacia gratuito su un compito non di combattimento, oltre il tuo massimo.',
    '23|23|Potenziatore di Tenacia (combattimento)|Effort Enhancer (Combat)|1|Dopo qualche round di preparazione, per un’ora puoi avere un livello di Tenacia gratuito su un compito, anche di combattimento.',
    '24|24|Scudo duraturo|Enduring Shield|4|Vantaggio di situazione alle difese di Velocità per un giorno.',
    '25|25|Deposito di equipaggiamento|Equipment Cache|1|Ne estrai un oggetto disponibile nella ricorsione, di livello non superiore al crypto e non un artefatto. Dura 24 ore.',
    '26|26|Lampo accecante|Flashburst|2|Lanciato a portata breve, esplode a raggio immediato e acceca per un minuto.',
    '27|27|Aggancio del focus|Focus Hook|2|Usato traducendo (o nel recupero successivo), conservi il focus precedente anche se non trascinabile, finché resti lì.',
    '28|28|Proiettore di armatura di forza|Force Armor Projector|3|Per un’ora +3 Armatura (+4 se il crypto è di livello 5 o più).',
    '29|29|Proiettore di schermo di forza|Force Screen Projector|3|Crea per un’ora una parete di forza immobile fino a 6 × 6 m.',
    '30|30|Munizione a gas|Gas Ammunition|2|Proiettile (portata lunga) che esplode in una nube a raggio immediato per 1d6 round (tira il tipo di gas).',
    '31|31|Colla|Glue|4|Unisce per sempre due oggetti con un legame di forza pari al livello.',
    '32|32|Granata|Grenade|2|Esplode a raggio immediato con danni pari al livello (tira il tipo di danno).',
    '33|33|Granata (creatura)|Grenade (Creature)|1|Apre un varco momentaneo: compare una creatura a caso di livello pari o inferiore, che attacca il bersaglio più vicino.',
    '34|34|Granata (inversione di gravità)|Grenade (Gravity Inversion)|1|La gravità si inverte per un’ora entro portata lunga dall’esplosione.',
    '35|35|Granata (ricorsione)|Grenade (Recursion)|4|Chi è a portata immediata viene risucchiato in una ricorsione a caso, la stessa per tutti.',
    '36|36|Granata (collasso di ricorsione)|Grenade (Recursion Collapsing)|2|Fa collassare una dimensione tascabile o una giovane ricorsione di livello non oltre metà del crypto: danni pari al livello e tutto finisce nello Strange.',
    '37|37|Lenti informative|Information Lenses|2|Per un giorno, un numero di volte pari al livello, scopri di una creatura entro portata lunga livello, ricorsione d’origine, specie, nome e altri dati.',
    '38|38|Intuizione|Insight|4|Fai una domanda al GM e ottieni una risposta generale; più il sapere è oscuro, più è difficile.',
    '39|39|Booster d’Intelletto|Intellect Booster|2|+1 Vantaggio d’Intelletto per un’ora.',
    '40|40|Potenziatore di intelligenza|Intelligence Enhancement|0|Per un’ora i compiti di deduzione sono facilitati di due gradi; nell’ora seguente sono ostacolati di due.',
    '41|41|Potenziatore di conoscenza|Knowledge Enhancement|0|Per un giorno sei addestrato in un’abilità prestabilita (tira quale).',
    '42|42|Levitazione|Lift|1|Per un’ora sali o scendi in aria di 6 m a round; il vento può spostarti.',
    '43|43|Signore magnetico|Magnetic Master|2|Per dieci round muovi a distanza (portata breve) un oggetto metallico che si tiene con una mano.',
    '44|44|Raggio manipolatore|Manipulation Beam|2|Un numero di volte al giorno pari al livello, manipoli un oggetto visibile entro portata lunga.',
    '45|45|Mappatore|Mapper|2|Per un’ora mostra in tempo reale la mappa in scala della ricorsione.',
    '46|46|Raggio di trasferimento della materia|Matter Transference Ray|3|Un oggetto non vivente entro portata lunga, non più grande di te e di livello non superiore al crypto, finisce in una ricorsione a caso.',
    '47|48|Aiuto alla meditazione|Meditation Aid|2|Recuperi nella riserva di Intelletto punti pari al livello.',
    '49|49|Sciogli tutto|Melt All|3|Una melma dissolve circa 30 litri di materiale a round, per un numero di round pari al livello.',
    '50|50|Interruttore della memoria|Memory Switch|2|Le menti a raggio immediato di un punto entro portata lunga restano intontite un round e dimenticano l’ultima ora.',
    '51|51|Disturbatore mentale|Mental Scrambler|2|Dopo due round crea per un minuto un campo a portata breve che confonde le menti; dura 1d6 round dopo l’uscita. Difesa di Intelletto ogni round (tira l’effetto).',
    '52|52|Fusione mentale|Mind Meld|1|Per un’ora parli telepaticamente con chi vedi entro portata breve, oltre le barriere linguistiche.',
    '53|53|Muro di costrizione mentale|Mind-Restricting Wall|2|Parete di energia fino a 6 × 6 m per un’ora: le creature intelligenti che la attraversano svengono.',
    '54|54|Stabilizzatore mentale|Mind Stabilizer|0|+5 Armatura contro i danni all’Intelletto, alienazione compresa.',
    '55|55|Monolama|Monoblade|2|Lama di 15 cm, leggera, di livello pari al crypto: taglia i materiali e ignora le armature di livello inferiore. Dura dieci minuti.',
    '56|56|Monocorno|Monohorn|3|Ti cresce un corno (arma media) con cui sei specializzato, per un numero di ore pari al livello.',
    '57|57|Modulo multifasico|Multiphasic Module|0|Per un giorno l’arma colpisce anche creature fuori fase o incorporee e infligge +1 danno.',
    '58|58|Campo nullo|Null Field|3|Tu e chi è a portata immediata avete +5 Armatura per un’ora contro un tipo di danno (tira quale).',
    '59|59|Raggio annullante|Nullification Ray|3|Termina un effetto entro portata lunga prodotto da un artefatto, un crypto o un potere del tipo.',
    '60|60|Nutrimento e idratazione|Nutrition and Hydration|1|Niente cibo né acqua per un numero di giorni pari al livello.',
    '61|61|Sfasatore|Phase Changer|1|Fuori fase per un minuto: attraversi i solidi, non puoi attaccare né essere attaccato fisicamente.',
    '62|62|Muro di fase|Phase Wall|2|Una parete entro portata lunga (fino a 6 × 6 m, spessa 2 m) si può attraversare per un’ora.',
    '63|63|Punta radioattiva|Radiation Spike|4|Al tocco, una scarica di radiazioni infligge danni pari al livello.',
    '64|64|Emettitore di raggi|Ray Emitter|2|' + RAGGIO + 'danni pari al livello + 2 (tira il tipo di energia).',
    '65|65|Emettitore di raggi (comando)|Ray Emitter (Command)|2|' + RAGGIO + 'il bersaglio obbedisce al prossimo ordine che comprende.',
    '66|66|Emettitore di raggi (uccidi amico)|Ray Emitter (Friend Slaying)|2|' + RAGGIO + 'il bersaglio attacca l’alleato più vicino per un round.',
    '67|67|Emettitore di raggi (paura)|Ray Emitter (Fear)|2|' + RAGGIO + 'il bersaglio fugge terrorizzato per un minuto.',
    '68|68|Emettitore di raggi (distruggi mente)|Ray Emitter (Mind-Disrupting)|2|' + RAGGIO + 'danni all’Intelletto pari al livello; la vittima non agisce per altrettanti round.',
    '69|69|Ancora di ricorsione|Recursion Anchor|4|Fino a cinque creature od oggetti a portata immediata non possono tradursi né attraversare varchi per un giorno.',
    '70|70|Codice di ricorsione|Recursion Code|4|Chiave per un luogo preciso di una ricorsione: con una traduzione riuscita arrivate tutti lì.',
    '71|71|Potenziatore di riflessi|Reflex Enhancer|0|Per un’ora i compiti di destrezza manuale sono facilitati di due gradi.',
    '72|72|Memorizzatore|Remembering|0|Registri per sempre in memoria ciò che vedi per trenta secondi.',
    '73|73|Modulo a ripetizione|Repeating Module|1|Per un minuto l’arma a distanza spara un colpo in più, sullo stesso bersaglio o su uno adiacente.',
    '74|74|Ricorsione rifugio|Sheltering Recursion|3|Crea una ricorsione tascabile permanente, con un varco inapposito e le stesse leggi di quella attuale.',
    '75|75|Crea-schiavi|Slave Maker|2|Attacco in mischia contro una creatura di livello non superiore: obbedisce per un numero di ore pari al livello del crypto meno il suo (con 0 un minuto, se negativo un round).',
    '76|76|Induttore di sonno|Sleep Inducer|0|Al tocco addormenta per dieci minuti, o fino a un risveglio brusco.',
    '77|77|Modulo cecchino|Sniper Module|0|Per un’ora la portata dell’arma arriva a 3 km.',
    '78|78|Accelerazione|Speed Boost|2|+1 Vantaggio di Velocità per un’ora.',
    '79|79|Granata spia|Spying Grenade|2|Drone che esplora l’area (150 m per livello) e riferisce; se trova il bersaglio indicato esplode (danni pari al livello, portata breve).',
    '80|80|Custode in stasi|Stasis Keeper|0|Tiene un soggetto in stasi per un numero di giorni pari al livello, o finché non viene disturbato con violenza.',
    '81|81|Stimolante|Stim|0|La tua prossima azione è facilitata di tre gradi.',
    '82|82|Munizioni Strange|Strange Ammunition|2|Modifica gli attacchi di un’arma per un’ora (tira l’effetto).',
    '83|83|Apoteosi Strange|Strange Apotheosis|4|Per un’ora usi abilità e poteri di un massimo di tre focus che hai già avuto traducendoti.',
    '84|84|Spinta di forza|Strength Boost|2|+1 Vantaggio di Vigore per un’ora.',
    '85|85|Potenziatore di forza|Strength Enhancer|0|Per un’ora i compiti di forza non di combattimento sono facilitati di due gradi.',
    '86|86|Kit di sorveglianza|Surveillance Set|2|Due pezzi: con uno vedi e senti (usando un’azione) ciò che accade dov’è l’altro. Dura un giorno.',
    '87|87|Legame telepatico|Telepathic Bond|2|Per un’ora comunichi mentalmente con chi ha l’unità gemella, anche in un’altra ricorsione.',
    '88|88|Scudo temporaneo|Temporary Shield|0|Vantaggio di situazione alle difese di Velocità per un’ora.',
    '89|89|Rigenerazione dei tessuti|Tissue Regeneration|4|Per un’ora recuperi 1 punto a round, fino al doppio del livello, nella riserva che scegli.',
    '90|90|Localizzatore|Tracker|0|Piazzi un segnalatore (portata breve): per un giorno ne conosci distanza e direzione, o il varco verso la sua ricorsione.',
    '91|91|Rimedio per la traduzione|Translation Remedy|2|Facilita una traduzione: il recupero dura un solo round, o, se già così, i compiti successivi sono facilitati di un grado per un minuto.',
    '92|92|Transvoluzione|Transvolution|4|Dopo due round apre per un minuto una porta inapposita verso un luogo preciso, anche in un’altra ricorsione.',
    '93|93|Inculca trucchi|Trick Embedder|0|Un animale non intelligente impara all’istante un esercizio che può eseguire.',
    '94|94|Alimentatore continuo|Uninterruptible Power Source|4|Alimenta un dispositivo per un giorno, se il livello basta al suo fabbisogno (lampada 1, motore 5, astronave 10).',
    '95|96|Svanitore|Vanisher|2|Invisibile per dieci minuti e specializzato in furtività e difese di Velocità. Se ti riveli, un’azione lo ripristina.',
    '97|97|Dispositivo di dislocazione visiva|Visual Displacement Device|0|Immagini olografiche: vantaggio di situazione alle difese di Velocità per dieci minuti.',
    '98|98|Traduttore vocale|Vocal Translator|0|Per un giorno chi ti ascolta capisce ciò che dici nella propria lingua.',
    '99|99|Adattatore acquatico|Water Adapter|0|Per otto ore respiri sott’acqua e reggi qualsiasi profondità.',
    '100|100|Ali|Wings|2|Voli alla tua velocità di corsa per un’ora.'
  ].map(function (line) {
    const p = line.split('|');
    return { from: Number(p[0]), to: Number(p[1]), name: p[2], en: p[3], bonus: Number(p[4]), text: p[5] };
  });

  // Sottotabelle: dado e voci "ultimo valore=risultato".
  const table = function (name, die, rows) {
    TS.cyphers.find(function (x) { return x.en === name; }).table = { die: die, rows: rows.split('; ').map(function (r) { const i = r.indexOf('='); return [Number(r.slice(0, i)), r.slice(i + 1)]; }) };
  };
  table('Armor Reinforcer', 6, '1=+1 Armatura; 2=+2 Armatura; 3=+3 Armatura; 4=+2 Armatura, +5 contro il fuoco; 5=+2 Armatura, +5 contro il freddo; 6=+2 Armatura, +5 contro l’acido');
  table('Condition Remover', 20, '1=dipendenza da una sostanza; 2=malattia autoimmune; 3=infezione batterica; 4=alito cattivo; 5=vesciche; 6=gonfiore; 7=cancro; 8=labbra screpolate; 9=flatulenza; 10=bruciore di stomaco; 11=singhiozzo; 12=peli incarniti; 13=insonnia; 14=problema articolare; 15=crampo; 16=brufoli; 17=psicosi (compreso 1 fattore di alienazione); 18=torcicollo; 19=infezione virale; 20=postumi da sbornia');
  table('Gas Ammunition', 100, '10=fumo denso che blocca la vista; 20=gas soffocante: niente azioni per round pari al livello; 50=veleno: danni pari al livello; 60=corrosivo: danni a tutto pari al livello; 65=allucinogeno: niente azioni per round pari al livello; 70=nervino: danni alla Velocità pari al livello; 80=ottundente: danni all’Intelletto pari al livello; 83=paura: fuga o paralisi per round pari al livello; 86=amnesia: si perde l’ultimo minuto; 96=sonno per round pari al livello; 100=rabbia: attaccano il più vicino per round pari al livello');
  table('Grenade', 100, '10=distruzione cellulare (solo carne); 30=corrosivo; 40=elettricità; 50=freddo; 75=fuoco; 100=schegge');
  table('Knowledge Enhancement', 100, '10=attacchi in mischia; 20=attacchi a distanza; 40=navigazione nella Caosfera; 50=surf frattale; 60=un potere del tipo; 70=un potere del focus; 75=sapere di una ricorsione; 80=difesa di Velocità; 85=difesa di Intelletto; 90=scienza forense; 95=programmazione e hacking; 100=travestimento');
  table('Mental Scrambler', 100, '30=non possono agire; 40=non possono parlare; 50=si muovono lenti e goffi; 60=non vedono o non sentono; 70=perdono senso di direzione e proporzioni; 80=non riconoscono nessuno; 88=amnesia parziale; 94=amnesia totale; 98=perdono ogni inibizione; 100=etica invertita');
  table('Null Field', 100, '12=fuoco; 27=freddo; 39=acido; 52=psichico; 65=sonico; 72=elettricità; 84=veleno; 95=contundente; 100=taglio e punta');
  table('Ray Emitter', 100, '50=calore o luce concentrata; 60=radiazione distruggi-cellule; 80=forza; 87=onda magnetica; 93=disgregazione molecolare; 100=freddo concentrato');
  table('Strange Ammunition', 100, '10=attacco facilitato di un grado; 20=danni extra da elettricità pari al livello; 30=danni extra da freddo pari al livello; 40=danni extra da veleno pari al livello; 50=danni extra da acido pari al livello; 60=danni extra da fuoco pari al livello; 70=danni extra sonici pari al livello; 80=danni extra psichici pari al livello; 90=con 18–20 spinge indietro di 9 m; 95=con 18–20 il bersaglio perde il turno; 97=attacco facilitato di due gradi; 98=con 18–20 manda in una ricorsione a caso; 99=esplode: danni pari al livello a raggio immediato; 100=con 18–20 il bersaglio muore');

  // Crea il crypto da mettere in scheda: tira il livello e l'eventuale sottotabella.
  TS.makeCypher = function (entry, rnd) {
    rnd = rnd || Math.random;
    const d = function (n) { return 1 + Math.floor(rnd() * n); };
    let effect = entry.text;
    if (entry.table) {
      const roll = d(entry.table.die);
      effect += ' → ' + entry.table.rows.find(function (r) { return roll <= r[0]; })[1];
    }
    return { name: entry.name, level: String(d(6) + entry.bonus), effect: effect };
  };
  // Alla creazione il PG riceve crypto fino al suo limite, tutti diversi.
  TS.startingCyphers = function (c, rnd) {
    const max = TS.rules.stats(c).cyphers;
    for (let tries = 0; c.cyphers.length < max && tries < 200; tries++) {
      const next = TS.randomCypher(rnd);
      if (!c.cyphers.some(function (x) { return x.name === next.name; })) c.cyphers.push(next);
    }
    return c;
  };
  TS.randomCypher = function (rnd) {
    rnd = rnd || Math.random;
    const roll = 1 + Math.floor(rnd() * 100);
    return TS.makeCypher(TS.cyphers.find(function (x) { return roll >= x.from && roll <= x.to; }), rnd);
  };
})();
