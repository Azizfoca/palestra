// Esercizi pronti, schede di esempio e lettura di una scheda scritta a parole.
// Attrezzo: b bilanciere, d manubri, m macchina o cavo, c corpo libero, t a tempo
window.LIBRERIA = Object.fromEntries(Object.entries({
  Petto: 'Panca piana:b|Panca inclinata:b|Panca piana al multipower:b|Panca piana con manubri:d|Distensioni su panca a 45°:d|Croci su panca piana:d|Croci ai cavi:m|Chest press:m|Chest press a 45°:m|Pectoral machine:m|Piegamenti:c|Dip alle parallele:c',
  Schiena: 'Rematore al bilanciere:b|Stacco da terra:b|Rematore con manubrio:d|Rematore manubri su panca a 30°:d|Lat machine:m|Lat machine presa triangolo:m|Pulley basso:m|Pulley presa inversa:m|Pulldown con corda:m|Trazioni:c|Trazioni assistite:m|Iperestensioni:c',
  Gambe: 'Back squat:b|Front squat:b|Stacchi rumeni:b|Hip thrust:b|Affondi con manubri:d|Goblet squat:d|Bulgarian split squat:d|Leg press:m|Hack squat:m|Leg extension:m|Leg curl:m|Leg curl singolo:m|Adductor machine:m|Abductor machine:m|Calf in piedi:m|Calf da seduto:m|Squat a corpo libero:c|Ponte per glutei:c',
  Spalle: 'Military press:b|Lento avanti con manubri:d|Shoulder press:m|Alzate laterali:d|Alzate laterali al cavo:m|Alzate frontali:d|Alzate posteriori:d|Reverse fly:m|Face pull:m|Tirate al mento:b|Scrollate:d',
  Braccia: 'Curl con bilanciere:b|Curl con manubri:d|Curl manubri su panca a 45°:d|Curl a martello:d|Curl al cavo:m|Curl alla panca Scott:m|French press:d|Push down con corda:m|Push down alla sbarra:m|Estensioni sopra la testa:d|Dip su panca:c',
  Addome: 'Plank:t|Plank laterale:t|Crunch:c|Crunch al cavo:m|Leg raise:c|Russian twist:c|Mountain climber:t|Ab wheel:c'
}).map(([g, s]) => [g, s.split('|').map(v => { const [n, t] = v.split(':'); return { n, t: { b: 'bilanciere', d: 'manubri', m: 'macchina', c: 'corpo', t: 'tempo' }[t] }; })]));

window.nuovoEs = (n, t, s, a, b, r) => ({ n, t, s: s || 3, a: a || (t === 'tempo' ? 30 : 8), b: b || (t === 'tempo' ? 45 : 12), r: r ?? (t === 'bilanciere' ? 120 : t === 'tempo' || t === 'corpo' ? 60 : 90) });
{
  const T = Object.fromEntries(Object.values(LIBRERIA).flat().map(e => [e.n, e.t]));
  // «Nome serie x min-max recupero»
  const g = (n, ...e) => ({ n, e: e.map(v => { const [, k, s, a, b, r] = v.match(/^(.+) (\d+)x(\d+)-(\d+) (\d+)$/); return nuovoEs(k, T[k], +s, +a, +b, +r); }) });
  window.ESEMPI = [
    { n: 'Tutto il corpo', per: '3 giorni, per chi comincia', giorni: [
      g('Giorno A', 'Leg press 3x10-12 120', 'Chest press 3x10-12 90', 'Lat machine 3x10-12 90', 'Alzate laterali 3x12-15 60', 'Plank 3x20-40 60'),
      g('Giorno B', 'Goblet squat 3x10-12 120', 'Panca piana con manubri 3x8-12 90', 'Pulley basso 3x10-12 90', 'Leg curl 3x10-12 90', 'Crunch 3x12-15 60'),
      g('Giorno C', 'Leg extension 3x10-12 90', 'Shoulder press 3x8-12 90', 'Rematore con manubrio 3x10-12 90', 'Curl con manubri 3x10-12 60', 'Push down con corda 3x10-12 60')] },
    { n: 'Push, pull, gambe', per: '3 giorni, per chi si allena già', giorni: [
      g('Push: petto, spalle, tricipiti', 'Panca piana 4x6-10 150', 'Distensioni su panca a 45° 3x8-12 120', 'Croci ai cavi 3x10-15 60', 'Alzate laterali 4x12-15 60', 'Push down con corda 3x10-15 60'),
      g('Pull: schiena, bicipiti', 'Rematore al bilanciere 4x6-10 150', 'Lat machine 3x8-12 90', 'Pulley basso 3x8-12 90', 'Face pull 3x12-15 60', 'Curl con manubri 3x8-12 60'),
      g('Gambe', 'Back squat 4x6-10 150', 'Stacchi rumeni 3x8-12 120', 'Leg press 3x10-12 120', 'Leg curl 3x10-12 90', 'Calf in piedi 4x12-15 60')] },
    { n: 'Sopra e sotto', per: '4 giorni', giorni: [
      g('Sopra 1', 'Panca piana 4x6-10 150', 'Rematore al bilanciere 4x6-10 150', 'Shoulder press 3x8-12 90', 'Lat machine 3x8-12 90', 'Curl con manubri 3x10-12 60', 'Push down con corda 3x10-12 60'),
      g('Sotto 1', 'Back squat 4x6-10 150', 'Leg curl 3x10-12 90', 'Leg extension 3x10-15 90', 'Calf in piedi 4x12-15 60', 'Plank 3x30-45 60'),
      g('Sopra 2', 'Distensioni su panca a 45° 4x8-12 120', 'Pulley basso 4x8-12 90', 'Alzate laterali 4x12-15 60', 'Croci ai cavi 3x10-15 60', 'Curl a martello 3x10-12 60', 'French press 3x10-12 60'),
      g('Sotto 2', 'Stacchi rumeni 4x8-10 150', 'Leg press 4x10-12 120', 'Affondi con manubri 3x10-12 90', 'Calf da seduto 4x12-15 60', 'Crunch 3x12-20 60')] },
    { n: 'Schiena e petto, gambe, richiami', per: '3 giorni', giorni: [
      g('Giorno 1: schiena, petto, braccia', 'Rematore al bilanciere 3x8-12 120', 'Lat machine presa triangolo 3x8-12 90', 'Pulley presa inversa 3x8-12 90', 'Distensioni su panca a 45° 3x8-12 120', 'Croci su panca piana 3x8-12 90', 'Croci ai cavi 3x10-15 60', 'Curl manubri su panca a 45° 3x8-12 60', 'Push down con corda 3x10-15 60'),
      g('Giorno 2: gambe e spalle', 'Stacchi rumeni 3x8-12 120', 'Leg curl 3x8-12 90', 'Back squat 3x8-12 150', 'Leg extension 3x8-12 90', 'Alzate laterali 3x10-15 60', 'Alzate laterali al cavo 3x10-15 60'),
      g('Giorno 3: richiami', 'Panca piana al multipower 3x8-12 120', 'Chest press a 45° 3x8-12 90', 'Rematore manubri su panca a 30° 3x8-12 90', 'Pulldown con corda 3x10-15 60', 'French press 3x8-12 60', 'Curl al cavo 3x10-15 60', 'Hack squat 3x8-12 120', 'Leg curl singolo 3x10-12 60')] },
    { n: 'A casa, senza attrezzi', per: '2 giorni', giorni: [
      g('Giorno A', 'Squat a corpo libero 4x12-20 60', 'Piegamenti 4x6-15 90', 'Ponte per glutei 3x12-20 60', 'Plank 3x20-45 60'),
      g('Giorno B', 'Piegamenti 4x6-15 90', 'Squat a corpo libero 4x12-20 60', 'Dip su panca 3x8-15 60', 'Mountain climber 3x20-40 60', 'Crunch 3x12-20 60')] }
  ];
}

window.PROMPT_FOTO = `Ti mando la foto della mia scheda di allenamento. Riscrivila come testo semplice, senza tabelle, commenti o grassetti, in questo formato:

Giorno 1: petto e tricipiti
Panca piana 4x8-10 rec 120
Croci ai cavi 3x12-15 rec 60

Una riga per esercizio: nome, serie x ripetizioni, poi "rec" e il recupero in secondi. Lascia una riga vuota tra un giorno e l'altro. Usa i nomi italiani, ma tieni quelli inglesi di uso comune come leg press. Se qualcosa non si legge scrivi "?" e non inventare.`;

window.indovinaTipo = (n, sec) => {
  const k = n.toLowerCase(), l = Object.values(LIBRERIA).flat().find(e => e.n.toLowerCase() === k);
  if (sec) return 'tempo'; if (l) return l.t;
  if (/bilancier|multipower/.test(k)) return 'bilanciere'; if (/manubri|kettlebell|martello/.test(k)) return 'manubri';
  if (/cav[oi]\b|macchin|machine|press\b(?<!french press|military press)|lat |pulley|pulldown|push ?down|leg |hack|cable/.test(k)) return 'macchina';
  if (/plank|mountain|isometr/.test(k)) return 'tempo'; if (/trazion|piegament|push-?up|pull-?up|chin|crunch|sit-?up|dip|burpee|corpo libero|leg raise/.test(k)) return 'corpo';
  if (/panca|squat|stacc|military|rematore|hip thrust/.test(k)) return 'bilanciere'; if (/alzate|curl|croci|affondi|french|scrollate/.test(k)) return 'manubri';
  return 'macchina';
};
// Restituisce { giorni, dubbi }: i dubbi sono righe senza serie x ripetizioni.
window.leggiTesto = testo => {
  const giorni = [], dubbi = []; let g = null;
  const titolo = /^(giorno|day|allenamento|workout|scheda|seduta|luned|marted|mercoled|gioved|venerd|sabato|domenica|push|pull|legs?$|upper|lower|full ?body|sopra|sotto|petto|schiena|dorso|dorsali|spalle|braccia|bicipiti|tricipiti|gambe|glutei|addome|addominali|richiami|[a-e]$)/i;
  for (let riga of String(testo).slice(0, 12000).split(/\r?\n/)) {
    riga = riga.replace(/[*_#|]+/g, ' ').replace(/^\s*(?:[-•·–—]|\d{1,2}[.)])\s*/, '').replace(/\s+/g, ' ').trim(); if (!riga) continue;
    const m = riga.match(/^(.*?)[\s:,;(–—-]*\b(\d{1,2}) ?(?:[x×*]|serie (?:da|x|per)) ?(\d{1,3}|max|amrap)(?:(?! [-–] \d+ ?(?:s|'|"|min)) ?(?:[-–/]|a) ?(\d{1,3}))?(.*)$/i);
    if (m && m[1].trim()) {
      const max = /\D/.test(m[3]), coda = m[5], sec = /^ ?(?:"|''|s\b|sec)/i.test(coda), resto = coda.replace(/^ ?(?:"|''|s\b|sec\w*)/i, '');
      let r; const q = resto.match(/(?:rec\w*|recupero|rest|pausa|riposo)\.?:? ?(\d{1,3})(?: ?(?:'|:|min\w*|m\b) ?(\d{1,2})?| ?(?:"|s\w*)?)/i) || resto.match(/(\d{1,3})(?: ?(?:'(?!')|:|min\w*) ?(\d{1,2})?| ?(?:"|''|sec\w*|s\b))/i);
      if (q) r = /^\D*\d{1,3} ?(?:'(?!')|:|min|m\b)/i.test(q[0]) ? +q[1] * 60 + (+q[2] || 0) : +q[1];
      const n = m[1].replace(/[\s:,;.(–—-]+$/, '').slice(0, 60), t = indovinaTipo(n, sec), kg = riga.slice(m[1].length).match(/(\d{1,3}(?:[.,]\d+)?) ?kg/i);
      if (!g) giorni.push(g = { n: 'Giorno 1', e: [] });
      const e = nuovoEs(n, t, Math.min(12, +m[2] || 3), max ? 5 : +m[3], max ? 20 : +(m[4] || m[3]), r); e.b = Math.max(e.a, e.b); if (kg) e.k = +kg[1].replace(',', '.'); g.e.push(e);
    } else if (titolo.test(riga) || /:$/.test(riga)) giorni.push(g = { n: riga.replace(/ ?:$/, '').slice(0, 60), e: [] });
    else if (/[a-zà-ù]{3}/i.test(riga)) { if (!g) giorni.push(g = { n: 'Giorno 1', e: [] }); const n = riga.slice(0, 60); g.e.push(nuovoEs(n, indovinaTipo(n))); dubbi.push(n); }
  }
  return { giorni: giorni.filter(d => d.e.length), dubbi };
};
