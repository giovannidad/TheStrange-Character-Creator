// Descrittori: bonus numerici, abilità, debolezze e tratti speciali.
(function () {
  function d(name, en, page, o) {
    return Object.assign({ id: en.toLowerCase().replace(/[^a-z]+/g, '-'), name: name, en: en, page: page,
      pools: {}, skills: [], inab: [], traits: [], armor: 0 }, o);
  }
  const C = 'p. ', O = 'Opzioni p. ';
  TS.descriptors = [
    d('Affascinante', 'Appealing', C + 45, { pools: { I: 2 }, skills: ['Interazioni sociali piacevoli', 'Resistere a persuasione e seduzione'] }),
    d('Sfacciato', 'Brash', C + 46, { pools: { S: 2 }, skills: ['Iniziativa', 'Superare paura e intimidazione'] }),
    d('Astuto', 'Clever', C + 46, { pools: { I: 2 }, skills: ['Menzogne e raggiri', 'Difesa dagli effetti mentali', 'Valutare pericoli, bugie, qualità e poteri'], inab: ['Studio, nozioni e sapere'], traits: ['200 € extra (o equivalente) alla prima comparsa in una ricorsione.'] }),
    d('Scattante', 'Fast', C + 46, { pools: { S: 2 }, skills: ['Correre'], inab: ['Difesa di Vigore'], traits: ['Ti muovi a corta distanza e agisci nello stesso round, oppure percorri una distanza lunga senza tirare.'] }),
    d('Aggraziato', 'Graceful', C + 46, { pools: { S: 2 }, skills: ['Equilibrio', 'Arti performative fisiche', 'Difesa di Velocità'] }),
    d('Intelligente', 'Intelligent', C + 47, { pools: { I: 2 }, skills: ['Ricordare ciò che hai vissuto'] }),
    d('Fortunato', 'Lucky', C + 48, { traits: ['Riserva Fortuna da 3 punti: spendibile al posto di qualsiasi altra riserva, si ricarica con i recuperi.', 'Spendendo 1 PE per ritirare un d20 che riguarda solo te, aggiungi +3.'], luck: 3 }),
    d('Occhio acuto', 'Sharp-Eyed', C + 48, { skills: ['Iniziativa', 'Percezione'], traits: ['Trova il difetto: il GM ti rivela le debolezze evidenti di un avversario.'] }),
    d('Scettico', 'Skeptical', C + 48, { pools: { I: 2 }, skills: ['Identificare', 'Smascherare trucchi, illusioni e bugie'] }),
    d('Furtivo', 'Stealthy', C + 49, { pools: { S: 2 }, skills: ['Furtività', 'Menzogne e raggiri', 'Poteri di illusione e inganno'], inab: ['Compiti di movimento'] }),
    d('Strano', 'Strange', C + 49, { pools: { I: 2, S: 1 }, inab: ['Fascino, persuasione, etichetta e inganno'], traits: ['Percepisci, studiando un minuto, la presenza di creature, crypto e fenomeni estranei.'] }),
    d('Forte', 'Strong', C + 50, { pools: { M: 4 }, skills: ['Spaccare oggetti', 'Saltare'], traits: ['Un\'arma da mischia media o pesante in più.'] }),
    d('Coriaceo', 'Tough', C + 50, { armor: 1, skills: ['Difesa di Vigore'], traits: ['+1 ai punti recuperati a ogni tiro di recupero.', 'Un\'arma leggera in più a ogni nuova ricorsione.'], recovery: 1 }),

    d('Dipendente', 'Addicted', O + 17, { pools: { S: 2 }, skills: ['Iniziativa', 'Procurarti la sostanza'], traits: ['Assumendo la droga guadagni 4 punti e il compito successivo è facilitato; poi sei ostacolato finché non li spendi. Vantaggi di nuovo dopo un recupero da 10 ore.'] }),
    d('Folle', 'Crazy', O + 18, { pools: { I: 2, S: 2 }, skills: ['Difesa di Vigore'], inab: ['Difesa dagli attacchi mentali'], traits: ['Comportamento erratico: in certe situazioni il GM può guidare la tua azione senza assegnare PE (puoi pagare 1 PE per rifiutare).'] }),
    d('Creativo', 'Creative', O + 18, { pools: { I: 2 }, skills: ['Creare storie', 'Rompicapi', 'Imparare cose nuove'], inab: ['Interazioni sociali piacevoli'] }),
    d('Estroverso', 'Extroverted', O + 19, { pools: { S: 4 }, skills: ['Interazioni sociali piacevoli'], inab: ['Rompicapi, memoria e sapere quando sei solo'] }),
    d('Introverso', 'Introverted', O + 19, { pools: { I: 4 }, skills: ['Difesa di Intelletto', 'Rompicapi, memoria e sapere quando sei solo'], inab: ['Interazioni sociali dopo un\'ora in grandi gruppi'] }),
    d('Gioviale', 'Jovial', O + 20, { pools: { I: 2 }, skills: ['Interazioni sociali piacevoli', 'Enigmi e indovinelli'] }),
    d('Gentile', 'Kind', O + 20, { pools: { I: 2 }, skills: ['Interazioni sociali piacevoli', 'Capire lo stato d\'animo altrui'], inab: ['Riconoscere le menzogne'], traits: ['Karma: pagando 1 PE uno sconosciuto ti dà una mano.'] }),
    d('Saputello', 'Know-It-All', O + 21, { pools: { I: 2 }, skills: ['Memoria e curiosità'], inab: ['Ricerca e apprendimento'], traits: ['Prima io: nelle difese con Tenacia puoi usare punti di un alleato adiacente consenziente.'] }),
    d('Materialista', 'Materialistic', O + 21, { pools: { I: 2 }, skills: ['Contrattare', 'Contabilità e dettagli numerici'], inab: ['Interazioni sociali piacevoli'], traits: ['Tornando in una ricorsione hai il 10% di denaro in più.'] }),
    d('Meticoloso', 'Meticulous', O + 22, { pools: { I: 2 }, skills: ['Notare piccoli dettagli', 'Manipolazione fine e macchinari', 'Difesa di Intelletto'], inab: ['Interazioni sociali positive'] }),
    d('Paranoico', 'Paranoid', O + 22, { pools: { S: 2 }, skills: ['Individuare pericoli', 'Difesa di Intelletto contro effetti mentali'], traits: ['Sono loro!: sotto stress il GM può guidare la tua azione senza assegnare PE (rifiutabile con 1 PE).'] }),
    d('Paziente', 'Patient', O + 23, { pools: { I: 3 }, skills: ['Persuasione', 'Difesa di Intelletto'], inab: ['Iniziativa'] }),
    d('Impassibile', 'Poker-Faced', O + 23, { pools: { I: 2 }, skills: ['Nascondere emozioni e pensieri, ingannare', 'Difesa dagli effetti mentali'] }),
    d('Resiliente', 'Resilient', O + 24, { pools: { M: 2, I: 2 }, skills: ['Difesa di Vigore', 'Difesa di Intelletto'], inab: ['Spostare, piegare e rompere', 'Sapere, problemi ed enigmi'], traits: ['Un tiro di recupero extra al giorno (da 1 azione).'], extraRecovery: true }),
    d('Risoluto', 'Resolute', O + 24, { pools: { M: 2 }, skills: ['Smascherare menzogne e travestimenti', 'Dettagli, concentrazione e movimenti precisi'] }),
    d('Scansafatiche', 'Slacker', O + 25, { pools: { I: 2 }, inab: ['Sapere, studio e risoluzione di problemi'], traits: ['Pura fortuna: con un 1 naturale ritiri senza spendere PE.'] }),
    d('Spirituale', 'Spiritual', O + 25, { pools: { I: 2 }, skills: ['Interazioni sociali piacevoli', 'Difesa di Intelletto e resistere alle tentazioni'], inab: ['Iniziativa'], traits: ['Chi aiuti aggiunge +1 al tiro.'] }),
    d('Implacabile', 'Unforgiving', O + 25, { pools: { M: 4 }, skills: ['Seguire tracce', 'Difesa di Intelletto'], inab: ['Interazioni sociali piacevoli'] }),
    d('Virtuoso', 'Virtuous', O + 26, { pools: { M: 2 }, skills: ['Capire intenzioni e menzogne', 'Difesa di Intelletto'] })
  ].sort(function (a, b) { return a.name.localeCompare(b.name, 'it'); });
})();
