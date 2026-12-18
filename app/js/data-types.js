// Tipi: abilità automatiche ("auto") e abilità a scelta ("pick"), per rango.
(function () {
  const reach = 'Oltre il limite|Reach Beyond|3I|P|Usi una volta l\'addestramento dato dal focus di un\'altra ricorsione (se l\'hai già usato là).';
  const trans = 'Traslazione|Translation||A|Partecipi al viaggio tra ricorsioni: puoi avviarlo, accelerarlo o facilitarlo. ';
  const pierce = 'Colpo perforante|Pierce|1S|A|Attacco a distanza mirato: +1 danno.';
  const spray = 'Raffica|Spray|2S|A|Arma a fuoco rapido: consumi 1d6+1 colpi, l\'attacco è facilitato di un grado ma infligge 1 danno in meno.';
  const arcSpray = 'Raffica ad arco|Arc Spray|3S|A|Arma a fuoco rapido: attacchi fino a 3 bersagli adiacenti, ogni tiro ostacolato di un grado.';
  const feint = 'Finta|Feint|2S|A|Dopo un\'azione di diversivo, al round dopo l\'attacco in mischia è facilitato di un grado e fa +4 danni.';
  const skillAtk = 'Abilità con gli attacchi|Skill With Attacks||P|Diventi addestrato in un tipo di attacco (leggero, medio o pesante; contundente, da taglio o a distanza).';
  const skillAtk2 = 'Abilità con gli attacchi|Skill With Attacks||P|Addestrato in un tipo di attacco; se lo eri già, diventi specializzato.';
  const skillFree = 'Abilità|Skills||P|Addestrato in un compito a scelta (non attacco né difesa); se lo eri già, specializzato.';
  const trueSenses = 'Sensi veri|True Senses||P|Vedi al buio fino a 15 m e riconosci ologrammi, travestimenti, illusioni e altri inganni sensoriali.';
  const mindRead = 'Lettura del pensiero|Mind Reading|4I|A|Leggi i pensieri superficiali di una creatura visibile a corta distanza, fino a un minuto.';
  const energyProt = 'Protezione dall\'energia|Energy Protection|';
  const energyText = '|A|Contro un tipo di energia che conosci: +10 Armatura per 10 minuti, oppure +1 per un giorno. La Tenacia può estenderla ad altri bersagli toccati.';

  const T = [
    {
      id: 'vettore', name: 'Vector', en: 'Vector', page: 25,
      blurb: 'Persona d\'azione: atleti, soldati, esploratori. Usa le Mosse.',
      pools: { M: 10, S: 10, I: 8 }, edge: { M: 1, S: 1, I: 0 },
      cyphers: [2, 2, 3, 3, 4, 4], powers: 'Mosse', power: 'Mossa',
      auto: {
        1: ['Difensivo|Defensive||P|Addestrato nelle difese di Velocità quando non indossi armatura.',
          'Pratico di tutte le armi|Practiced With All Weapons||P|Puoi usare qualsiasi arma senza penalità.',
          'Abilità fisiche|Physical Skills||P|Addestrato in due a scelta tra equilibrio, arrampicata, salto, corsa e nuoto.',
          trans + 'Il Vector dà il meglio nel facilitarla.'],
        2: ['Abilità fisica|Physical Skill||P|Addestrato in un\'altra abilità fisica.',
          'Abilità di difesa|Skill With Defense||P|Addestrato in un tipo di difesa (Vigore, Velocità o Intelletto). Ripetibile.', reach],
        3: ['Uso esperto dei crypto|Expert Cypher Use||P|Puoi portare tre crypto.', skillAtk],
        4: ['Abilità fisica|Physical Skill||P|Specializzato in un\'abilità fisica in cui eri addestrato.'],
        5: ['Uso adepto dei crypto|Adept Cypher Use||P|Puoi portare quattro crypto.',
          'Abilità fisica|Physical Skill||P|Specializzato in un\'altra abilità fisica.'],
        6: ['Abilità fisica|Physical Skill||P|Specializzato in un\'altra abilità fisica.']
      },
      pick: {
        1: ['Colpo stordente|Bash|1M|A|Attacco in mischia: -1 danno, ma il bersaglio è intontito per un round (compiti ostacolati di un grado).',
          'Resistenza|Endurance||P|Le durate legate al fisico raddoppiano o si dimezzano, a tuo favore.',
          'Piè veloce|Fleet of Foot||P|Con un tiro Velocità (diff. 2) ti muovi a corta distanza e agisci nello stesso round.',
          'Senza bisogno di armi|No Need for Weapons||P|I tuoi attacchi disarmati valgono come arma media o leggera, a scelta.',
          pierce,
          'Pratico di armature|Practiced in Armor||P|Puoi indossare ogni armatura; costo in Vigore e riduzione di Velocità diminuiti di 2.'],
        2: ['Aiutare gli altri|Enable Others||P|Puoi aiutare un compagno in un compito fisico senza spendere azioni.',
          'Recupero rapido|Quick Recovery||P|Anche il secondo tiro di recupero richiede una sola azione.',
          'Gittata estesa|Range Increase||P|Le tue gittate aumentano di un gradino.', skillAtk, spray,
          'Demolire|Wreck||A|Colpo a due mani: -1 al tiro per colpire, +3 danni. Contro oggetti e barriere sei addestrato.'],
        3: ['Esperto di armature|Experienced With Armor||P|La riduzione dei costi dell\'armatura sale a 3.',
          'Ignorare il dolore|Ignore the Pain||P|Non subisci gli effetti di Menomato; da Debilitato subisci solo quelli di Menomato.',
          'Affondo|Lunge|2M|A|Attacco ostacolato di un grado: +4 danni.',
          'Resilienza|Resilience||P|1 punto di Armatura contro ogni danno fisico, anche quello che ignora l\'Armatura.|arm:1',
          'Taglio rapido|Slice|2S|A|Con arma da taglio o punta: attacco facilitato di un grado, -1 danno.',
          'Attacco in successione|Successive Attack||P|Se abbatti un nemico, attacchi subito un altro a portata.'],
        4: [arcSpray, 'Guerriero capace|Capable Warrior||P|I tuoi attacchi infliggono +1 danno.', feint,
          'Effetti migliorati|Increased Effects||P|Un 19 naturale vale come 20 per le azioni di Vigore o Velocità (a scelta).',
          'Corridore|Runner||P|Il tuo movimento standard diventa lungo.', skillAtk],
        5: ['Attacco in salto|Jump Attack|5M|A|Se superi un tiro Vigore (diff. 4) l\'attacco fa +3 danni e atterra il nemico.',
          'Maestria nella difesa|Mastery With Defense||P|Specializzato in un tipo di difesa in cui eri addestrato. Ripetibile.',
          'Parata|Parry|5S|P|Per dieci round le difese di Velocità sono facilitate di un grado.',
          'Adepto fisico|Physical Adept||P|Quando spendi Vigore o Velocità e il dado dà 1, ritiri.', skillAtk2],
        6: ['Ancora e ancora|Again and Again|8S|P|Compi un\'azione aggiuntiva in un round in cui hai già agito.',
          'Maestria con l\'armatura|Mastery With Armor||P|Azzeri i costi e le penalità di qualsiasi armatura.',
          'Attacco rotante|Spin Attack|5S|A|Da fermo attacchi in mischia fino a 5 nemici a portata.',
          'Tiro a segno|Shooting Gallery|5S|A|Da fermo attacchi a distanza fino a 5 nemici.', skillAtk2]
      },
      extra: {
        1: ['Controllo del campo|Control the Field|1M|A|Attacco in mischia con -1 danno: anche se manchi sposti il nemico dove vuoi entro la distanza immediata.',
          'Veloce come il vento|Move Like the Wind|3S|A|Puoi percorrere una distanza lunga ogni round.',
          'Opportunista|Opportunist||P|Risorsa sugli attacchi contro un nemico vicino già attaccato da altri nel round.'],
        2: ['Trance di morte|Drop Out|2M|A|Trance fino a un giorno: sembri morto, non mangi né bevi, Armatura contro ambiente (+5) e attacchi (+2).',
          'Colpo poderoso|Mighty Blow|2M|A|Con un solo colpo attacchi due nemici.'],
        3: ['Dalle ombre|From the Shadows||P|+3 danni contro chi non sapeva della tua presenza.',
          'Reazione|Reaction||P|Se un nemico che hai attaccato in mischia si allontana, ottieni un attacco d\'opportunità.',
          'Cogliere l\'attimo|Seize the Moment|4+S|P|Dopo una difesa di Velocità riuscita ottieni subito un\'azione (poi salti il round dopo, salvo Tenacia).'],
        4: ['Slancio|Momentum||P|Dopo un\'azione di movimento il prossimo attacco in mischia fa +2 danni.',
          'Gambetto d\'apertura|Opening Gambit|4M|A|Annulla le difese energetiche del bersaglio; se non ne ha, riduce la sua Armatura di 2 o facilita gli attacchi contro di lui.',
          'Duro come il ferro|Tough As Nails||P|Da Menomato o Debilitato i tiri di Vigore sono facilitati di un grado.'],
        5: ['Assassinare|Assassinate|5I|P|+9 danni contro chi non sapeva della tua presenza.',
          'Successo migliorato|Improved Success||P|Con 17+ a un attacco che fa danno aggiungi 1 danno extra.',
          'Prendere il comando|Take Command|3I|A|Dai un ordine a un alleato: compito facilitato di un grado e +3 danni.'],
        6: ['Momento magnifico|Magnificent Moment||P|L\'azione ottenuta con Cogliere l\'attimo è facilitata di un grado.',
          'Vitalità selvaggia|Wild Vitality|4I|A|Ti sintonizzi con una creatura naturale: per un minuto risorsa sul Vigore, +2 ai vantaggi di Vigore e Velocità, +2 danni in mischia.',
          'Schivare l\'esplosione|Sidestep Detonation||P|+2 Armatura contro le esplosioni, anche se fallisci la difesa.']
      }
    },
    {
      id: 'paradosso', name: 'Paradox', en: 'Paradox', page: 31,
      blurb: 'Scienziato folle, stregone, infrange le regole della realtà. Usa le Revisioni.',
      pools: { M: 8, S: 8, I: 12 }, edge: { M: 0, S: 0, I: 1 },
      cyphers: [3, 3, 4, 4, 5, 5], powers: 'Revisioni', power: 'Revisione',
      auto: {
        1: ['Erudito|Knowledgeable||P|Addestrato in un campo del sapere o tecnico a scelta.',
          'Addestramento sullo Strange|Strange Training||P|Addestrato a comprendere lo Strange e a identificare i crypto.',
          'Pratico di armi leggere|Practiced With Light Weapons||P|Armi medie ostacolate di un grado, pesanti di due.',
          trans + 'Il Paradox dà il meglio nell\'avviarla.'],
        2: [reach],
        3: ['Uso adepto dei crypto|Adept Cypher Use||P|Puoi portare quattro crypto.'],
        4: [],
        5: ['Uso magistrale dei crypto|Master Cypher Use||P|Puoi portare cinque crypto.'],
        6: []
      },
      pick: {
        1: ['Mente chiusa|Closed Mind||P|Addestrato nelle difese di Intelletto; +2 Armatura contro i danni all\'Intelletto.',
          'Eccezione|Exception|1I|A|4 danni a una creatura a lunga distanza. I non nativi della ricorsione perdono anche il turno successivo.',
          'Levitare creatura|Levitate Creature|2+I|A|Fai fluttuare creatura o oggetto (non più grande di te, livello fino al tuo rango +2) a lunga distanza. 1 I e tiro diff. 2 per mantenerlo.',
          'Premonizione|Premonition|2I|A|Scopri un fatto casuale su persona o luogo, oppure il livello di una creatura.',
          'Frantumare|Shatter|2I|A|Fai esplodere un piccolo oggetto omogeneo: 1 danno in area immediata.'],
        2: ['Scudo di forza|Force Shield|2+I|A|+1 Armatura per 10 minuti; ogni livello di Tenacia aggiunge 1.',
          'Chiave del varco|Gate Key|4I|A|Toccando, blocchi o sblocchi porte, contenitori e varchi tra ricorsioni.', mindRead,
          'Arco di plasma|Plasma Arc|2I|A|Un arco colpisce due bersagli vicini tra loro: 4 danni a ciascuno colpito.',
          'Rivedere la carne|Revise Flesh|3I|A|Al tocco: risali di un gradino la traccia dei danni, o +2 a un tiro di recupero.'],
        3: [energyProt + '3+I' + energyText,
          'Occhio per lo Strange|Eye for the Strange||P|Vedi un bagliore su ciò che non è nativo della ricorsione e sui nativi con la scintilla.',
          'Forza a distanza|Force at Distance|4+I|A|Presa telecinetica a corta distanza; muovi il bersaglio. 2 I per round per mantenerla.',
          'Precisione psichica|Psychic Precision||P|Addestrato in revisioni, poteri e crypto mentali.',
          'Osservare la ricorsione|Recursion Viewing|5I|A|Crei un sensore invisibile in un luogo già visitato; ci vedi, senti e annusi per circa un\'ora.'],
        4: ['Uscita del varco|Gate Exit|9I|A|Crei un capo di un varco di traslazione; due capi in ricorsioni diverse si collegano. Un\'ora per avviare.',
          'Invisibilità|Invisibility|4I|A|Invisibile per 10 minuti (specializzato in furtività e difesa di Velocità) finché non ti riveli.',
          'Controllo mentale|Mind Control|6+I|A|Controlli per 10 minuti una creatura toccata di livello 2 o meno (la Tenacia alza il livello).',
          'Elaborazione rapida|Rapid Processing|6I|A|Tu o un toccato: per un minuto compiti di Velocità facilitati e un\'azione extra.',
          'Distorcere il mondo|Warp World|5I|A|Confusione attorno a un bersaglio per un minuto: attacchi contro di lui facilitati, i suoi ostacolati.'],
        5: ['Attingere dalla finzione|Draw From Fiction|7I|A|Evochi per un minuto una creatura di livello 5 già incontrata, che ti obbedisce.',
          'Esilio|Exile|7I|A|Rimandi una creatura (livello 5 o meno) nella sua ricorsione; non torna per sette giorni.',
          'Forzare il focus|Force Focus|6I+2M|A|Per un\'ora usi il focus che avevi in un\'altra ricorsione, oltre a quello attuale.',
          'Conoscere l\'ignoto|Knowing the Unknown|6I|A|Fai al GM una domanda e ottieni una risposta generale (mai sul futuro).',
          trueSenses],
        6: ['Trascinare all\'inferno|Drag Through Hell|9I|A|Trascini un bersaglio vicino (fino a liv. 7) in una ricorsione infernale: 6 danni per round finché lo trattieni.',
          'Unificazione delle forze|Force Unification|13I|A|Riscrivi per breve tempo e localmente una regola della ricorsione.',
          'Indicizzare la ricorsione|Index Recursion|7I|A|Individui il varco sconosciuto più vicino e impari abbastanza della ricorsione da raggiungerla.',
          'Maestro di traslazione|Master Translation|5+I|A|Avviando una traslazione puoi anche accelerarla e/o facilitarla.',
          'Usurpare un crypto|Usurp Cypher||A|Distruggi un tuo crypto non istantaneo e ne ottieni il potere in permanenza (una sola volta).']
      },
      extra: {
        1: ['Impulso anomalo|Anomalous Pulse|1I|A|1 danno che ignora l\'Armatura a lunga distanza; il bersaglio è ostacolato al turno successivo.',
          'Disperdere energia strana|Disperse Strange Energy|2I|A|Termina un effetto continuo di un crypto a corta distanza.',
          'Forza avviluppante|Entangling Force|1+I|A|Lacci di forza (livello 2) immobilizzano un bersaglio per un minuto.'],
        2: ['Esplosione concussiva|Concussive Blast|2I|A|5 danni a corta distanza e bersaglio spinto indietro.',
          'Legame mentale|Mental Link|1+I|A|Con un tocco apri uno scambio di pensieri che dura un\'ora, a qualsiasi distanza nella ricorsione.',
          'Richiamare dalla ricorsione|Summon From Recursion|3I|P|Un piccolo oggetto preparato ti appare in mano (diff. 2). Fino a tre oggetti.'],
        3: ['Nella tana del coniglio|Down the Rabbit Hole|5I|A|Crei un varco verso una piccola dimensione sicura dove riposare fino a 12 ore.',
          'Scagliare|Fling|4I|A|Lanci creatura o oggetto: 4 danni, anche a un secondo bersaglio se lo colpisci.',
          'Feticcio di comunicazione|Imbue Communication Fetish|6I|A|Un oggetto diventa legame mentale permanente con una creatura, anche tra ricorsioni.'],
        4: ['Nube di materia|Matter Cloud|5I|A|Nube di detriti per 10 minuti: risorsa alle difese di Velocità; puoi usarla per 2 danni in area.'],
        5: ['Armatura dell\'atrocità|Armor of Atrocity|6+I|A|Brina infernale per un minuto: +5 Armatura; puoi scaricarne parte per 5 danni a chi ti colpisce.',
          'Dividere la mente|Divide Your Mind|7I|A|Per un minuto due azioni per turno (una sola può essere un attacco).',
          'Polvere alla polvere|Dust to Dust|7I|A|Disintegri al tocco un oggetto non vivente più piccolo di te, di livello non superiore al tuo rango.'],
        6: ['Fermare il tempo|Freeze Time|9I|A|Il tempo si ferma per un minuto nell\'area immediata, tranne per te.',
          'Passeggiata tra ricorsioni|Recursion Walk|9I|A|Trasli in una ricorsione sconosciuta di cui descrivi le caratteristiche.',
          'Setacciare i mondi|Sift the Worlds|5+I|A|Attiri da una ricorsione un oggetto ordinario secondo la tua descrizione.',
          'Sigillo di traslazione|Translation Ward|4+I|A|Rendi un\'area più difficile da raggiungere con la traslazione.']
      }
    },
    {
      id: 'spinner', name: 'Spinner', en: 'Spinner', page: 38,
      blurb: 'Affabulatore, leader, manipolatore. Usa gli Stratagemmi (twist).',
      pools: { M: 9, S: 9, I: 10 }, edge: { M: 0, S: 1, I: 1 },
      cyphers: [2, 2, 3, 3, 4, 4], powers: 'Stratagemmi', power: 'Stratagemma',
      auto: {
        1: ['Pratico di armi leggere e medie|Practiced With Light and Medium Weapons||P|Le armi pesanti sono ostacolate di un grado.',
          'Manipolatore|Manipulator||P|Addestrato in ingannare, persuadere o intimidire (uno a scelta).',
          trans + 'Lo Spinner dà il meglio nell\'accelerarla.'],
        2: [skillFree, reach],
        3: ['Uso esperto dei crypto|Expert Cypher Use||P|Puoi portare tre crypto.', skillFree],
        4: [skillFree],
        5: ['Uso adepto dei crypto|Adept Cypher Use||P|Puoi portare quattro crypto.', skillFree],
        6: [skillFree]
      },
      pick: {
        1: ['Ammaliare|Enthrall|1I|A|Finché parli e basta, tieni l\'attenzione di una creatura, che si limita a difendersi.',
          'Parlantina|Fast Talk|1I|A|Convinci un essere non ostile a compiere un\'azione ragionevole al round dopo.',
          'Destrezza di mano|Sleight of Hand|1S|A|Piccoli trucchi apparentemente impossibili: far sparire o scambiare oggetti.',
          'Incoraggiamento|Spin Encouragement|1I|A|Finché arringhi, gli alleati a corta distanza hanno difese, attacchi o una tua abilità facilitati di un grado.',
          'Falsa identità|Spin Identity|2+I|A|Convinci chi ti ascolta che sei un tipo di persona diverso, fino a un\'ora. +1 I per ogni bersaglio extra.',
          'Comprensione|Understanding|2I|A|Studi un soggetto: il prossimo compito che lo riguarda è facilitato di un grado.'],
        2: ['Babele|Babel||P|Dopo pochi minuti di ascolto parli una lingua.',
          'Efficienza|Efficiency|2I|A|Per un minuto un oggetto sale di 2 livelli, o è una risorsa da due gradi.',
          'Evasione|Escape|2S|A|Ti liberi da legacci, sbarre, prese o sabbie mobili.',
          'Mano e occhio|Hand to Eye|2S|A|Risorsa per un minuto sui compiti di destrezza manuale.', pierce,
          'Instillare un ideale|Spin Ideal|3I|A|Dopo un minuto di dialogo imprimi temporaneamente un valore in una creatura.'],
        3: ['Mimetizzarsi|Blend In|4I|A|Nessuno ti dà peso per un minuto: specializzato in furtività e difesa di Velocità.',
          'Grande inganno|Grand Deception|3I|A|Convinci una creatura non ostile di qualcosa di palesemente falso.', mindRead,
          'Oratoria|Oratory|4I|A|Convinci un gruppo non ostile a compiere un\'azione ragionevole.', spray,
          'Eloquenza|Telling|2I|A|Risorsa per un minuto su ingannare, persuadere o intimidire.'],
        4: ['Anticipare l\'attacco|Anticipate Attack|4I|A|Difese di Velocità facilitate di un grado per un minuto.', feint,
          'Prontezza di spirito|Quick Wits||P|Puoi pagare con la Velocità ciò che costerebbe Intelletto.',
          'Leggere i segni|Read the Signs|4I|A|Fino a quattro domande sul passato di un\'area (un tiro ciascuna).',
          'Suggestione|Suggestion|4I|A|Una creatura vicina di livello 2 o meno segue il tuo suggerimento (la Tenacia alza il livello).'],
        5: [arcSpray, energyProt + '4+I' + energyText,
          'Arrangiare|Jury-Rig|5I|A|Costruisci un oggetto con materiali improbabili, monouso (fino a livello 5).', skillAtk],
        6: ['Gestione della battaglia|Battle Management|4I|A|Finché dai ordini, attacchi e difese degli alleati vicini sono facilitati di un grado.',
          skillAtk2, trueSenses,
          'Parola di comando|Word of Command|6I|A|Sacrifichi un crypto di livello 6+: un bersaglio a lunga distanza obbedisce per ore.']
      },
      extra: {
        1: ['Aggressività|Aggression|2I|A|Risvegli l\'istinto: risorsa agli attacchi di Vigore per un minuto.',
          'Cancellare ricordi|Erase Memories|3I|A|Cancelli fino agli ultimi cinque minuti di memoria.',
          'Presenza terrificante|Terrifying Presence|2+I|A|Diventi l\'incubo del bersaglio: paralizzato o in fuga finché parli.'],
        2: ['Filarsela|Get Away|2S|P|Dopo la tua azione ti sposti a corta distanza o ti metti al riparo.',
          'Recupero accelerato|Speed Recovery|3I|A|Un alleato impiega metà tempo per il tiro di recupero.',
          'Tradimento inatteso|Unexpected Betrayal||P|Dopo Ammaliare, Parlantina o simili, il primo attacco su quel bersaglio è facilitato di due gradi.'],
        3: ['Accelerare|Accelerate|4+I|A|Risorsa a iniziativa e difese di Velocità per 10 minuti.',
          'Mente accorta|Discerning Mind||P|+3 Armatura contro danni mentali; difese contro persuasione, paura e confusione facilitate.',
          'Strappare al caso|Wrest From Chance||P|Ritiri un 1 naturale, una volta tra due recuperi da 10 ore.'],
        4: ['Memoria del corpo|Body Memory|4+I|A|Riporti in vita per un minuto il cadavere di una creatura di livello 1-2.',
          'Esperto|Expert||P|Successo automatico, senza tirare, in un compito in cui sei addestrato (diff. 4 o meno, non attacchi o difese).',
          'Psicosi|Spin Psychosis|4I|A|6 danni all\'Intelletto per round finché il bersaglio non si calma.'],
        5: ['Fonte d\'ispirazione|Font of Inspiration||P|Gli alleati vicini possono spendere 2 I per facilitare di un grado un\'azione.',
          'Aura ripugnante|Foul Aura|5+I|A|Un oggetto emana per un giorno un\'aura di paura verso un tipo di creature.',
          'Stimolare|Stimulate|6I|A|La prossima azione di chi tocchi è facilitata di tre gradi.'],
        6: ['Frantumare la mente|Shatter Mind|7+I|A|Riduci in stato vegetativo un bersaglio di livello 1 (la Tenacia alza il livello).',
          'Fortuna dello Spinner|Spinner\'s Luck||P|Se fallisci, trasformi il dado in un 20 naturale; una volta tra due recuperi da 10 ore.']
      }
    }
  ];

  T.forEach(function (t) {
    ['auto', 'pick', 'extra'].forEach(function (group) {
      for (let tier = 1; tier <= 6; tier++) {
        t[group][tier] = (t[group][tier] || []).map(function (line) {
          const page = group === 'extra' ? 'Opzioni p. ' + ({ vettore: 7, paradosso: 9, spinner: 12 }[t.id]) : 'p. ' + t.page;
          return TS.parse(line, page);
        });
      }
    });
  });
  TS.types = T;
})();
