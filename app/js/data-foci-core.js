// Focus del manuale base. rec: ricorsione d'origine; drag: focus "trascinabile".
TS.focus = function (name, en, rec, page, drag, equip, tiers) {
  const f = { id: en.toLowerCase().replace(/[^a-z]+/g, '-'), name: name, en: en, rec: rec, page: page, drag: !!drag, equip: equip, tiers: {} };
  for (let t = 1; t <= 6; t++) f.tiers[t] = (tiers[t - 1] || []).map(function (l) { return TS.parse(l, page); });
  TS.foci.push(f);
};

/* ---------- ARDEYN ---------- */
TS.focus('Dimora nella Pietra', 'Abides in Stone', 'Ardeyn', 'p. 53', false, 'Borsa, scalpello e martello, un\'arma a scelta, 200 corone', [
  ['Corpo di golem|Golem Body||P|+1 Armatura, +5 Vigore, +1 vantaggio Vigore. Non mangi né respiri. Pugni di pietra come arma media; mai addestrato in difesa di Velocità.|arm:1,M:5,eM:1',
   'Guarigione del golem|Golem Healing||P|Non hai il primo recupero da un\'azione: il primo richiede 10 minuti, poi 1 ora, poi 10 ore.'],
  ['Presa del golem|Golem Grip|3M|P|Attacco con i pugni facilitato; afferri il bersaglio e infliggi 4 danni a round stringendo.'],
  ['Picchiatore addestrato|Trained Basher||P|Addestrato con i pugni di pietra.', 'Pestone del golem|Golem Stomp|4M|A|Onda d\'urto: 3 danni a tutti nell\'area immediata, spinti o atterrati.'],
  ['Riserve profonde|Deep Reserves||A|Una volta al giorno trasferisci fino a 5 punti tra le riserve.'],
  ['Picchiatore specializzato|Specialized Basher||P|Specializzato con i pugni di pietra.', 'Immobile come una statua|Still as a Statue|5M|A|Ti congeli per un giorno: +10 Armatura, ma non percepisci nulla.'],
  ['Potenziamento estremo|Ultra Enhancement||P|+1 Armatura e +5 a ogni riserva.|arm:1,M:5,S:5,I:5']
]);
TS.focus('Porta la Faretra', 'Carries a Quiver', 'Ardeyn', 'p. 57', false, 'Abiti di Ardeyn, armatura leggera, buon arco, 24 frecce, un\'altra arma, zaino da esploratore, attrezzi da frecciaio, 400 corone', [
  ['Arciere|Archer||P|Puoi usare Velocità o Intelletto per l\'Impegno sul danno con l\'arco.', 'Frecciaio|Fletcher||P|Addestrato a fabbricare frecce.'],
  ['Fuoco di copertura|Covering Fire|2S|P|Con una freccia extra gli attacchi del bersaglio sono ostacolati.'],
  ['Arciere addestrato|Trained Archer||P|Addestrato con l\'arco.', 'Mastro frecciaio|Master Fletcher||P|Specializzato nel fabbricare frecce.'],
  ['Tiro rapido|Quick Shot||P|Con 17+ naturale puoi tirare un\'altra freccia invece degli effetti.', 'Mastro arcaio|Master Bowyer||P|Specializzato nel costruire archi.'],
  ['Arciere fenomenale|Phenomenal Archer||P|Specializzato con l\'arco.'],
  ['Tiro potente|Powerful Shot|2M|P|+3 danni con l\'arco.']
]);
TS.focus('Incanala il Fuoco del Peccato', 'Channels Sinfire', 'Ardeyn', 'p. 57', false, 'Abiti di Ardeyn, armatura leggera o media, un\'arma, zaino da esploratore, candela e fiammiferi, 300 corone', [
  ['Tocco di fuocopeccato|Sinfire Touch|1I|A|Al tocco: 3 danni da calore o 1 all\'Intelletto (ignora Armatura). Su un\'arma: +1 danno per 10 minuti.'],
  ['Scorgere i peccati|Discern the Sins|2I|A|Percepisci se un bersaglio ha peccato; poi puoi colpirlo col fuoco a lunga distanza.'],
  ['Esplosione di fuocopeccato|Sinfire Blast|3+I|A|Fino a 3 bersagli: 5 danni da fuoco o 3 all\'Intelletto. +1 bersaglio ogni 2 I.'],
  ['Resistere alla tentazione|Resist Temptation||P|Difese contro le costrizioni facilitate di due gradi.'],
  ['Punizione certa|Certain Punishment||P|Una volta al minuto ritiri un attacco col fuocopeccato e tieni il migliore.'],
  ['Nessun perdono|No Forgiveness||P|+2 danni da calore o +1 all\'Intelletto con il fuocopeccato.']
]);
TS.focus('Abbraccia la Stirpe Qephilim', 'Embraces Qephilim Ancestry', 'Ardeyn', 'p. 59', false, 'Abiti di Ardeyn, armatura a scelta, due armi (o arma e scudo), distintivo-reliquia, zaino da esploratore, 400 corone', [
  ['Stirpe|Kindred||P|Scegli l\'Incarnazione: Guerra (+1 danno), Morte (1 I, 2 danni ignora Armatura), Commercio (interazioni e affari), Sapere (amici facilitati), Silenzio (percezione, iniziativa, furtività), Legge (3 I, blocca un attacco) o Desiderio (+1 ai recuperi).',
   'Sapere qephilim|Qephilim Lore||P|Addestrato su tutto ciò che riguarda i qephilim.'],
  ['Lancia di mitoluce|Mythlight Lance|2I|A|Attacco a corta distanza: 4 danni.'],
  ['Sentinella|Sentinel|3I|A|Runa su un protetto: chi lo attacca deve scegliere un altro bersaglio (se riesci nel tiro).', 'Arbitro|Arbiter|3I|A|Runa su un bersaglio: attacchi contro di lui facilitati per un minuto.'],
  ['Gloria del divino|Glory of the Divine|3+I|A|3 danni all\'Intelletto a 3 bersagli (+1 ogni 2 I); con 1 I extra li accechi.'],
  ['Apporto|Apportation|4I|A|Richiami a te un oggetto di Ardeyn, anche casuale.'],
  ['Volo|Flight|4+I|A|Voli per un\'ora; l\'Impegno porta altre creature.']
]);
TS.focus('Vive nelle Terre Selvagge', 'Lives in the Wilderness', 'Ardeyn', 'p. 66', false, 'Abiti di Ardeyn, armatura leggera o media, due armi (o arma e scudo), zaino da esploratore, 300 corone', [
  ['Vita selvaggia|Wilderness Life||P|Addestrato in arrampicata e nuoto.', 'Sapere selvaggio|Wilderness Lore||P|Addestrato a orientarti e a riconoscere piante e animali.'],
  ['Vivere della terra|Living Off the Land||P|Trovi cibo e acqua; veleni naturali facilitati, immune alle malattie naturali.'],
  ['Sensi animali|Animal Senses||P|Addestrato in ascolto e vista; avvisato di imboscate e trappole sotto livello 3.', 'Esploratore selvaggio|Wilderness Explorer||P|Ignori le penalità di terreno e clima.'],
  ['Consapevolezza selvaggia|Wilderness Awareness|4I|A|Sensi estesi per un miglio: fai al GM una domanda semplice.'],
  ['La natura è con te|The Wild Is on Your Side|5I|A|Nella natura i nemici vicini sono ostacolati per 10 minuti.'],
  ['Uno con la natura|One With the Wild|6I|A|Piante e animali non fanno del male a te e a chi indichi per 10 minuti.', 'Signore delle terre selvagge|Master of the Wild||P|Nella natura +1 a tutti i vantaggi e recuperi raddoppiati.']
]);
TS.focus('Pratica la Stregoneria delle Anime', 'Practices Soul Sorcery', 'Ardeyn', 'p. 71', false, 'Abiti di Ardeyn, armatura leggera, un\'arma, zaino, filatterio, anelli con gemme, 100 corone', [
  ['Filatterio|Phylactery||P|+1 Armatura; addestrato nelle difese di Intelletto e Vigore.|arm:1'],
  ['Vestire uno spirito|Clothe Spirit|3I|A|Uno spirito anima un corpo morto o dormiente come servitore di livello 2 per un\'ora.'],
  ['Cavalcatore d\'anime|Soul Rider||A|Percepisci attraverso il filatterio anche a distanza.', 'Spirito migliorato|Improved Clothe Spirit||P|Lo spirito diventa di livello 3, due volte al giorno.'],
  ['Anima feroce|Vicious Soul|4I|A|Uno spirito vendicativo potenzia te o un alleato (+10 Vigore, +2 vantaggio Velocità e Intelletto, +4 Intelletto) ma attacca a caso.', 'Spirito migliorato|Improved Clothe Spirit||P|Lo spirito diventa di livello 4, tre volte al giorno.'],
  ['Fiume di anime|Soul River||A|Trasferisci fino a 5 punti tra le tue riserve o con quelle di un consenziente (diff. 4).'],
  ['Sfuggire alla Volta|Escape the Vault||P|Se muori in Ardeyn ti reincarni dal filatterio (una volta l\'anno), oppure riporti in vita un altro.', 'Spirito migliorato|Improved Clothe Spirit||P|Lo spirito diventa di livello 5, quattro volte al giorno.']
]);
TS.focus('Guida i Morti', 'Shepherds the Dead', 'Ardeyn', 'p. 76', false, 'Abiti di Ardeyn, armatura leggera, un\'arma, zaino, incenso e fiammiferi, 400 corone', [
  ['Interrogare gli spiriti|Question the Spirits|2I|A|Richiami lo spirito di un morto e lo convinci a rispondere a qualche domanda.'],
  ['Spirito complice|Spirit Accomplice||P|Uno spirito di livello 3 ti accompagna; 3 I per renderlo solido.'],
  ['Comandare i morti|Command the Dead|3I|A|Controlli per un minuto uno spirito o non morto fino a livello 5.'],
  ['Manto spettrale|Wraith Cloak||P|Lo spirito ti avvolge: 4 danni a chi ti tocca, furtività facilitata.'],
  ['Richiamare lo spirito|Call Dead Spirit|6I|A|I resti di un morto da meno di 7 giorni tornano come spirito manifesto per un giorno.'],
  ['Giudice d\'ombra|Umber Judge||P|Imprigioni l\'anima di chi uccidi e recuperi 1d6 punti.', 'Comando migliorato|Improved Command the Dead||P|Comandi non morti fino a livello 7.']
]);
TS.focus('Uccide i Draghi', 'Slays Dragons', 'Ardeyn', 'p. 79', false, 'Abiti di Ardeyn, armatura a scelta, talwar o lancia, altra arma o scudo, zaino, 600 corone', [
  ['Spada del drago|Dragon Sword||P|Pratico di spadoni e lance.', 'Flagello dei draghi|Dragon Bane||P|+1 danno con le armi; +3 contro creature oltre il doppio della tua taglia.', 'Sapere sui draghi|Dragon Lore||P|Addestrato sui draghi di Ardeyn; parli la loro lingua.'],
  ['Volontà leggendaria|Will of Legend||P|Immune a fascino e controllo mentale.'],
  ['Uccisore addestrato|Trained Slayer||P|Addestrato con spadoni e lance.', 'Flagello migliorato|Improved Dragon Bane||P|Altri +3 danni contro creature grandi.', 'Cavaliere|Rider||P|Addestrato a cavalcare.'],
  ['Continuare a lottare|Fight On||P|Ignori le penalità di Menomato; da Debilitato puoi ancora agire (ostacolato).'],
  ['Uccisore specializzato|Specialized Slayer||P|Specializzato con spadoni e lance.', 'Flagello eroico|Heroic Dragon Bane||P|Altri +3 danni contro creature grandi.'],
  ['Sterminatore|Slayer|2M|P|+3 danni con spadone o lancia contro chiunque.']
]);
TS.focus('Compie Miracoli', 'Works Miracles', 'Ardeyn', 'p. 83', false, 'Abiti di Ardeyn, armatura leggera, un\'arma, zaino, kit di guarigione, 200 corone', [
  ['Tocco guaritore|Healing Touch|1I|A|Ripristini 1d6 punti di una riserva (diff. 2, crescente sullo stesso soggetto).'],
  ['Alleviare|Alleviate|3I|A|Annulli o curi un male come malattia o veleno.'],
  ['Fonte di guarigione|Font of Healing||P|Chi ti tocca (col tuo permesso) recupera 1d6 Vigore o Velocità pagando 2 I, una volta al giorno.'],
  ['Ispirazione|Inspiration|4I|A|Una creatura vicina ottiene un\'azione immediata extra.'],
  ['Annullare|Undo|5I|A|Riavvolgi l\'ultima azione di una creatura, che può rifarla o cambiarla.'],
  ['Tocco guaritore superiore|Greater Healing Touch|4I|A|Riporti al massimo tutte le riserve, una volta al giorno per soggetto.']
]);
TS.focus('Brandisce Due Armi', 'Wields Two Weapons at Once', 'Ardeyn', 'p. 84', true, 'Abiti, armatura leggera, due armi leggere, zaino da esploratore, 200 corone', [
  ['Doppia arma leggera|Dual Light Wield||P|Due attacchi con armi leggere in un\'unica azione.'],
  ['Doppio colpo|Double Strike|3M|A|Un solo tiro: danni di entrambe le armi +2, l\'Armatura conta una volta.'],
  ['Doppia arma media|Dual Medium Wield||P|Come sopra con armi medie (o una leggera e una media).'],
  ['Doppia difesa|Dual Defense||P|Con due armi sei addestrato nella difesa di Velocità.'],
  ['Doppia distrazione|Dual Distraction|4S|P|Difesa e prossimo attacco facilitati di un grado.'],
  ['Derviscio|Whirling Dervish||P|Fino a sei attacchi su nemici diversi in un\'azione.']
]);

/* ---------- TERRA ---------- */
TS.focus('Conduce Scienza Bizzarra', 'Conducts Weird Science', 'Terra', 'p. 59', false, 'Abiti, kit scientifico da campo, attrezzi leggeri, coltellino, smartphone, 2.000 €', [
  ['Analisi di laboratorio|Lab Analysis|3I|A|Dai campioni ricavi fino a tre informazioni su una scena o un fenomeno (2d20 minuti).', 'Scienziato|Scientist||P|Addestrato in una scienza.'],
  ['Modificare dispositivo|Modify Device|4I|A|Potenzi un apparecchio: compiti facilitati finché non si rompe (esaurimento 1-5 su d20).'],
  ['Vivere meglio con la chimica|Better Living Through Chemistry|4I|A|Iniezione: +2 a un vantaggio per un minuto, poi un\'ora di costi aumentati di 1.'],
  ['Formazione approfondita|Extensive Training||P|Specializzato in un campo del sapere.', 'Un pizzico matto|Just a Bit Mad||P|Addestrato nelle difese di Intelletto.'],
  ['Scoperta di scienza bizzarra|Weird Science Breakthrough|5I|A|Crei un cypher casuale fino a livello 2 (diff. 4, costa 1d6×100 €).'],
  ['Impresa scientifica incredibile|Incredible Feat of Science|12I|A|Un\'impresa al limite dell\'impossibile (rianimare, trasmutare, curare...). Un giorno e 1d6×10.000 €.', 'Scoperta migliorata|Improved Weird Science Breakthrough||P|I cypher creati arrivano al livello 6.']
]);
TS.focus('Intrattiene', 'Entertains', 'Terra', 'p. 63', true, 'Abiti, smartphone, un oggetto d\'intrattenimento, 300 €', [
  ['Leggerezza|Levity||P|Addestrato nelle interazioni sociali non coercitive; gli amici hanno +1 ai recuperi.'],
  ['Ispirazione|Inspiration||P|Dopo un giorno insieme, ogni amico può facilitare un compito al giorno.'],
  ['Conoscenza|Knowledge||P|Addestrato in due campi del sapere.'],
  ['Calmare|Calm|3I|A|Un nemico vivente non attacca per un round.'],
  ['Assistenza abile|Able Assistance||P|Quando aiuti, il compito è sempre facilitato di un grado.'],
  ['Maestro dell\'intrattenimento|Master Entertainer||P|L\'Ispirazione facilita di due gradi.']
]);
TS.focus('Porta Armi con Licenza', 'Is Licensed to Carry', 'Terra', 'p. 66', false, 'Abiti, armatura leggera o media, due armi (una da fuoco con tre caricatori), cellulare, 800 €', [
  ['Pistolero|Gunner||P|+1 danno con le armi da fuoco.', 'Pratico di armi da fuoco|Practiced With Guns||P|Nessuna penalità con le armi da fuoco.'],
  ['Colpo preciso|Careful Shot||P|Impegno sul danno con Velocità o Intelletto; mirando un turno ogni livello dà +5.'],
  ['Pistolero addestrato|Trained Gunner||P|A scelta: addestrato con le armi da fuoco, oppure Raffica (2 S).'],
  ['Colpo istantaneo|Snapshot||P|Due attacchi in un\'azione; il secondo ostacolato di due gradi.'],
  ['Pistolero leggendario|Legendary Gunner||P|A scelta: addestrato/specializzato, oppure Raffica ad arco (3 S).'],
  ['Colpo speciale|Special Shot||P|-1 danno per colpire un punto preciso (disarmare, azzoppare, sganciare).']
]);
TS.focus('Comanda', 'Leads', 'Terra', 'p. 67', true, 'Ottimi vestiti, giacca di pelle, computer, smartphone, auto, 1.500 €', [
  ['Carisma naturale|Natural Charisma||P|Addestrato in tutte le interazioni sociali.', 'Buon consiglio|Good Advice|1I|A|Chi consigli è addestrato nell\'azione per un round.'],
  ['Seguace|Follower||P|Un seguace PNG di livello 2 devoto.'],
  ['Comando|Command|3I|A|Ordine semplice a una creatura che lo esegue come prossima azione.', 'Seguace capace|Capable Follower||P|Il seguace sale a livello 3.'],
  ['Avvincere o ispirare|Captivate or Inspire||A|Tieni l\'attenzione dei PNG, o li fai agire un livello sopra per un\'ora.', 'Seguace capace|Capable Follower||P|Il seguace sale a livello 4.'],
  ['Banda di seguaci|Band of Followers||P|Sei seguaci di livello 2 in più.'],
  ['Mente da capo|Mind of a Leader|6I|A|Domanda al GM sull\'esito di un piano.', 'Seguaci capaci|Capable Followers||P|Primo seguace a livello 5, gli altri a 3.']
]);
TS.focus('Cerca Guai', 'Looks for Trouble', 'Terra', 'p. 69', true, 'Abiti, armatura leggera, due armi (una da mischia), pronto soccorso, coltello multiuso, cellulare, 400 €', [
  ['Attaccabrighe|Brawler||P|+1 danno in mischia.', 'Soccorritore|Wound Tender||P|Addestrato nel guarire.'],
  ['Protettore|Protector||P|Il tuo protetto vicino ha una risorsa alla difesa di Velocità.', 'Diretto|Straightforward||P|Addestrato in sfondare, arrampicarsi, saltare o correre.'],
  ['Lottatore letale|Lethal Battler||P|Addestrato in un tipo di attacco da mischia.'],
  ['Mettere K.O.|Knock Out|5M|A|Colpo senza danni che stordisce per un minuto un nemico di livello 3 o meno.'],
  ['Combattente epico|Epic Fighter||P|Specializzato in un tipo di attacco da mischia.'],
  ['Inarrestabile|Juggernaut||P|+5 Vigore e +1 danno in mischia.|M:5', 'Vero guaritore|True Healer||P|Specializzato nel guarire.']
]);
TS.focus('Opera sotto Copertura', 'Operates Undercover', 'Terra', 'p. 72', true, 'Abiti, kit travestimento, attrezzi leggeri, nastro adesivo, un\'arma, coltellino, smartphone, 700 €', [
  ['Indagare|Investigate||P|Addestrato in percezione, crittografia, inganno e intrusione informatica.'],
  ['Travestimento|Disguise||P|Addestrato nel travestirti.'],
  ['Agente provocatore|Agent Provocateur||P|Addestrato in un\'arma, oppure demolizioni, oppure furtività e scasso.'],
  ['Fregare tutti|Pull a Fast One|3I|P|Truffe, borseggi e raggiri come se fossero di un livello inferiore.'],
  ['Usare ciò che c\'è|Using What\'s Available|4I|A|Con materiali di fortuna crei una risorsa temporanea.'],
  ['Affidarsi alla sorte|Trust to Luck|3I|P|Tiri 1d6: pari = facilitato di due gradi; 1 = ostacolato di uno.', 'Assassino|Assassin|5M|A|Uccidi sul colpo un nemico di livello 3 o meno.']
]);
TS.focus('Risolve Misteri', 'Solves Mysteries', 'Terra', 'p. 80', true, 'Abiti, armatura leggera o media, due armi, portatile, torcia, coltello multiuso, cellulare, 300 €', [
  ['Investigatore|Investigator||P|Per l\'Impegno nei compiti di Intelletto puoi spendere da qualsiasi riserva.', 'Segugio|Sleuth||P|Addestrato in percezione.'],
  ['Fuori pericolo|Out of Harm\'s Way||P|Addestrato nella difesa di Velocità.'],
  ['Hai studiato|You Studied||P|Addestrato in due saperi o specializzato in uno.'],
  ['Trarre conclusioni|Draw Conclusion|3I|A|Dopo qualche minuto d\'indagine apprendi un fatto pertinente (diff. 3, crescente).'],
  ['Disinnescare|Diffuse Situation||A|Un nemico vivente non attacca per un round.'],
  ['Cogliere l\'iniziativa|Seize the Initiative|5I|P|Entro un minuto da Trarre conclusioni ottieni un\'azione immediata.']
]);
TS.focus('Aggira il Sistema', 'Works the System', 'Terra', 'p. 85', false, 'Abiti, un\'arma, portatile, smartphone, 500 €', [
  ['Hackerare l\'impossibile|Hack the Impossible|3I|A|Convinci macchine e computer: password, telecamere, automi.', 'Programmazione|Computer Programming||P|Addestrato con software e reti.'],
  ['Agganci|Connected||P|Conosci gente utile che ti deve un favore.'],
  ['Artista della truffa|Confidence Artist||P|Hackeraggi, truffe e borseggi come se fossero di un livello inferiore.'],
  ['Confondere il nemico|Confuse Enemy|4I|P|Devii un attacco in mischia su un\'altra creatura (diff. 2).'],
  ['Sfruttare l\'amicizia|Work the Friendship|4I|A|Un alleato vicino ottiene un\'azione immediata.'],
  ['Riscuotere un favore|Call in Favor|4I|A|Qualcuno al soldo del nemico ti aiuta di nascosto (diff. 3, crescente).']
]);

/* ---------- RUK ---------- */
TS.focus('Si Adatta a Ogni Ambiente', 'Adapts to Any Environment', 'Ruk', 'p. 55', true, 'Abiti di Ruk, armatura leggera, un\'arma, attrezzi leggeri, respiratore, ombelicale, 50 bit', [
  ['Difendersi|Defend||P|+1 Armatura contro tutti gli attacchi, anche quelli che la ignorano.|arm:1', 'Guarire|Heal||P|+1 ai tiri di recupero.'],
  ['Respirare|Breathe|2M|P|Respiri in qualsiasi ambiente per un\'ora.'],
  ['Muoversi|Move|3S|P|Per un\'ora attraversi senza intralci ogni terreno.'],
  ['Ristoro|Restore||P|I recuperi da 10 minuti e 1 ora richiedono un\'azione, quello da 10 ore un\'ora.'],
  ['Resistere|Resist||P|+10 Armatura contro i danni ambientali.'],
  ['Sopravvivere|Survive||P|+1 Armatura e +3 a ogni riserva.|arm:1,M:3,S:3,I:3', 'Sussistere|Subsist||P|Puoi fare a meno di cibo, acqua e aria (con penalità oltre i limiti normali).']
]);
TS.focus('Si Infiltra', 'Infiltrates', 'Ruk', 'p. 64', false, 'Abiti di Ruk, armatura leggera, un\'arma, attrezzi leggeri, ombelicale, 50 bit', [
  ['Furtività|Stealth||P|Risorsa nei compiti furtivi.'],
  ['Impersonare|Impersonation||P|Risorsa nel travestirti mutando lineamenti e voce.', 'Fuga, non lotta|Flight Not Fight||P|Se ti muovi soltanto, difese di Velocità facilitate.'],
  ['Consapevolezza|Awareness|3I|A|Per 10 minuti percepisci tutti gli esseri viventi a lunga distanza (serve l\'ombelicale).'],
  ['Invisibilità|Invisibility|4I|A|Invisibile per 10 minuti finché non ti riveli.'],
  ['Elusione|Evasion||P|Addestrato in tutte le difese.'],
  ['Controllo|Control||A|Controlli per un minuto una creatura toccata di livello 3 o meno.']
]);
TS.focus('Integra le Armi', 'Integrates Weaponry', 'Ruk', 'p. 65', false, 'Abiti di Ruk, armatura leggera o media, un\'arma, ombelicale, 50 bit', [
  ['Parte di me|Part of Me||A|Integri un\'arma nel braccio: +1 danno, ma perdi l\'uso della mano.', 'Pratico di armi integrate|Practiced With Integrated Weapons||P|Nessuna penalità con le armi integrate.'],
  ['Difesa armata|Weapon Defense||P|Con arma integrata sei addestrato in difesa di Velocità.'],
  ['Integrazione addestrata|Trained Integration||P|Addestrato con le armi integrate.'],
  ['Attacco rapido|Rapid Attack|4S|A|Attacco extra durante un\'altra azione, ostacolato di un grado.'],
  ['Integrazione fenomenale|Phenomenal Integration||P|Specializzato con le armi integrate.'],
  ['Frenesia d\'armi|Weapon Frenzy|6S|A|Attacchi tutto ciò che è a portata, senza distinzioni.']
]);
TS.focus('Si Metamorfizza', 'Metamorphosizes', 'Ruk', 'p. 69', false, 'Abiti di Ruk, armatura leggera, un\'arma, ombelicale, 70 bit', [
  ['Crisalide da battaglia|Battle Chrysalid|2I|A|Per un\'ora: +4 Vigore, +2 Velocità, +1 vantaggio a entrambi, artigli (arma media). Attacchi il vivente più vicino.', 'Pratico degli attacchi di crisalide|Practiced With Chrysalid Attacks||P|Nessuna penalità con quegli attacchi.'],
  ['Crisalide divoratrice|Devourer Battle Chrysalid|3I|A|Per un\'ora: +8 Vigore, +4 Velocità, +1 ai vantaggi, +1 Armatura, peduncoli dentati.'],
  ['Crisalide addestrata|Trained Chrysalid||P|Addestrato negli attacchi in forma di crisalide.'],
  ['Crisalide volante|Flyer Battle Chrysalid|5I|A|Per un\'ora voli a corta distanza: +4 Vigore, +2 Velocità, lame alari.'],
  ['Crisalide specializzata|Specialized Chrysalid||P|Specializzato negli attacchi di crisalide.'],
  ['Crisalide mostruosa|Monstrous Battle Chrysalid|7I|A|Per un\'ora: +10 Vigore, +6 Velocità, +2 ai vantaggi, +2 Armatura, braccia a maglio e aculei.']
]);
TS.focus('Elabora Informazioni', 'Processes Information', 'Ruk', 'p. 76', false, 'Abiti di Ruk, armatura leggera, un\'arma, kit di guarigione, ombelicale, 50 bit', [
  ['Deposito di conoscenza|Knowledge Storehouse||P|Addestrato in tre campi del sapere.', 'Capacità di memoria|Storage Capacity||P|+4 Intelletto.|I:4'],
  ['Scivolare nel Canto Totale|Gliding Through the All Song||P|Accedi al Canto Totale senza ombelicale; addestrato a navigarlo.', 'Potenza di calcolo|Processing Power||P|+1 vantaggio Intelletto.|eI:1'],
  ['Dissotterrare sapere|Unearth Knowledge|4I|A|Domanda sì/no al GM (diff. 3 tipica).'],
  ['Trovare il punto debole|Find the Undoing|4I|A|Scopri livello e debolezze di una creatura; azioni su di lei facilitate di due gradi.'],
  ['Autoconservazione|Self-Preservation||P|Addestrato in difesa di Velocità e Intelletto.'],
  ['Velocità del pensiero|The Speed of Thought||P|Puoi usare l\'Intelletto al posto della Velocità.']
]);
TS.focus('Rigenera i Tessuti', 'Regenerates Tissue', 'Ruk', 'p. 76', false, 'Abiti di Ruk, armatura leggera, un\'arma, ombelicale, 70 bit', [
  ['Rigenerazione|Regeneration|1I|A|Recuperi 1d6+1 Velocità o Vigore (diff. 2, crescente fino al riposo di 10 ore).'],
  ['Immunità alle tossine|Immune to Toxins||P|Immune a malattie e veleni fino al tuo livello; gli altri facilitati di due gradi.'],
  ['Indurre rigenerazione|Induce Regeneration|2I+3M|A|Trapianti carne: un alleato recupera 1d6 (diff. 3).'],
  ['Generare un carapace|Generate Carapace|4M|A|+2 Armatura per circa 10 minuti.'],
  ['Rigenerazione superiore|Greater Regeneration|6I|A|Vigore e Velocità al massimo (diff. 2, crescente).'],
  ['Seme rizoma|Rhizome Seed||P|La coscienza passa in un rizoma staccabile che può rigenerare il corpo; difese mentali facilitate.']
]);
TS.focus('Si Clona', 'Spawns', 'Ruk', 'p. 81', false, 'Abiti di Ruk, armatura leggera, un\'arma, ombelicale, 30 bit e un clone', [
  ['Un amico in te stesso|Friend in Yourself||P|Un clone di livello 2 ti accompagna e ti fa da risorsa.'],
  ['Legame psichico|Psychic Bond||P|Telepatia con il clone; puoi percepire ciò che percepisce.'],
  ['Clone d\'aiuto|Helpful Clone||P|Se il clone ti aiuta, il compito è facilitato di un grado.'],
  ['Clone di copertura|Covering Clone||P|Difese di Velocità facilitate; il clone assorbe i colpi.', 'Clone migliorato|Improved Clone||P|Il clone sale a livello 4.'],
  ['Generazione forzata|Force Spawning|5M|A|Crei subito un clone di livello 3 per un minuto; scendi di un gradino sulla traccia dei danni.'],
  ['Trasferimento psichico|Psychic Transfer|5I|A|Scambi la mente con il clone.', 'Clone migliorato|Improved Clone||P|Il clone sale a livello 5.']
]);

/* ---------- SPECIALE ---------- */
TS.focus('Trasla', 'Translates', 'Speciale', 'p. 82', true, 'Abiti adatti alla ricorsione e quanto porta Viaggiatore di ricorsioni', [
  ['Viaggiatore di ricorsioni|Recursion Treader||P|Traslando porti con te un oggetto comune, adattato al contesto.', 'Sapere di ricorsione|Recursion Lore||P|Addestrato su Ruk, Ardeyn o un\'altra ricorsione.'],
  ['Oltre il limite migliorato|Improved Reach Beyond|1I|P|Ottieni Oltre il limite e lo attivi con 1 solo punto.'],
  ['Esperto di traslazione|Translation Savant||P|Puoi imitare il vantaggio di traslazione di qualsiasi tipo.'],
  ['Inseguire tra le finzioni|Follow Through Fiction||P|Specializzato nel seguire tracce tra ricorsioni.'],
  ['Maestro della forma|Master of Form|5I|A|Per un\'ora usi un\'abilità (livelli 1-4) di un focus che hai avuto.'],
  ['Il viaggiatore|The Traveler||P|Per un giorno dopo l\'arrivo: +1 ai vantaggi e recuperi raddoppiati.']
]);
