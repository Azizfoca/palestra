{
const $ = s => document.querySelector(s), esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const nf = (v, d = 1) => (+v || 0).toLocaleString('it-IT', { maximumFractionDigits: d }), numero = v => { const n = Number(String(v).trim().replace(',', '.')); return Number.isFinite(n) && n >= 0 ? n : 0; };
const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`, oggi = () => iso(new Date());
const data = (s, o = { weekday: 'short', day: 'numeric', month: 'short' }) => new Date(s + 'T12:00').toLocaleDateString('it-IT', o), corta = s => data(s, { day: 'numeric', month: 'numeric' });
const okData = s => /^\d{4}-\d\d-\d\d$/.test(s) && !isNaN(new Date(s + 'T12:00')), copia = x => JSON.parse(JSON.stringify(x));
const TIPI = { bilanciere: 'Bilanciere', manubri: 'Manubri', macchina: 'Macchina o cavo', corpo: 'Corpo libero', tempo: 'A tempo' };
// Ogni persona ha le sue schede: una è attiva, le altre restano da parte.
const cfg = () => Store.get('app/cfg') || {}, schede = () => Object.entries(Store.all('schede')).map(([id, s]) => ({ id, ...s })).sort((a, b) => (b.t || 0) - (a.t || 0));
const attiva = () => { const S = schede(); return S.find(s => s.id === cfg().attiva) || S[0]; };
const scheda = () => { const s = attiva(); return { barra: cfg().barra || 20, nome: cfg().nome || '', id: s?.id, titolo: s?.nome || '', giorni: s?.giorni || [] }; };
const salvaCfg = o => Store.set('app/cfg', { ...cfg(), ...o });
const creaScheda = (nome, giorni) => { const id = 's' + Date.now(); Store.set('schede/' + id, { nome: String(nome || 'La mia scheda').slice(0, 60), giorni, t: Date.now() }); salvaCfg({ attiva: id }); return id; };
const rimetti = p => { if (p.id) Store.set('schede/' + p.id, { nome: p.titolo, giorni: p.giorni, t: Store.get('schede/' + p.id)?.t || Date.now() }); };
const cur = () => Store.get('app/corrente');
const allen = () => Object.entries(Store.all('allenamenti')).map(([id, a]) => ({ id, ...a })).sort((a, b) => a.d === b.d ? (b.id > a.id ? 1 : -1) : b.d > a.d ? 1 : -1);
const lst = c => Object.entries(Store.all(c)).map(([id, a]) => ({ id, ...a })).sort((a, b) => a.d === b.d ? (a.id > b.id ? 1 : -1) : a.d > b.d ? 1 : -1);
const e1 = s => s.r > 0 ? s.kg * (1 + (s.r === 1 ? 0 : s.r / 30)) : 0, fatte = e => (e.sets || []).filter(s => s.ok && s.r > 0);
let tab = 'oggi', aperto = 0, scelto = '', sicuro = '', via0 = '', letta = null, bozza = '', titoloB = '', cercaE = '', dove = null, fine = 0, tick = null, audio = null;

const ultima = (n, tranne) => { for (const a of allen()) if (a.id !== tranne) { const e = a.e.find(e => e.n === n); if (e && fatte(e).length) return { d: a.d, s: fatte(e) }; } };
function storia(n) { return allen().reverse().flatMap(a => { const s = a.e.filter(e => e.n === n).flatMap(fatte); return s.length ? [{ d: a.d, kg: Math.max(...s.map(v => v.kg)), e: Math.max(...s.map(v => v.kg && v.r <= 12 ? e1(v) : 0)), r: Math.max(...s.map(v => v.r)), vol: s.reduce((t, v) => t + v.kg * v.r, 0) }] : []; }); }
const record = n => { const s = storia(n); return s.length ? { kg: Math.max(...s.map(v => v.kg)), e: Math.max(...s.map(v => v.e)), r: Math.max(...s.map(v => v.r)) } : null; };
function consiglio(e, u) { if (!u) return ''; const m = Math.max(...u.s.map(s => s.kg)); return e.t !== 'corpo' && e.t !== 'tempo' && u.s.length >= e.s && u.s.every(s => s.r >= e.b && s.kg === m) ? `L’altra volta hai chiuso tutte le serie a ${e.b}: prova ad aumentare un po’ il peso.` : ''; }

// Disegno dell'attrezzo
const DISCHI = [[25, '#d0201b', 134], [20, '#2f6bff', 134], [15, '#ffd02e', 118], [10, '#1f9d55', 100], [5, '#ffffff', 78], [2.5, '#e5554f', 62], [1.25, '#b9c2dd', 50]];
function rig() {
  const v = $('#rig'), W = v.clientWidth || 700, c = cur(), e = c?.e[aperto], cy = 80; if (!W) return;
  const s = e && (e.sets.find(s => !s.ok) || e.sets.at(-1)), t = e?.t || 'bilanciere', barra = scheda().barra || 20, kg = s ? s.kg : 100; let h = '', d = '';
  const base = `<rect x="0" y="158" width="${W}" height="3" rx="1" fill="#fff" opacity=".35"/>`;
  if (t === 'bilanciere') {
    let r = Math.max(0, (kg - barra) / 2), p = []; for (const [k, col, a] of DISCHI) while (r >= k - .001 && p.length < 9) { p.push([k, col, a]); r -= k; }
    const m = Math.min(W * .21, 150), lo = W / 2 - m, hi = W / 2 + m, w = Math.min(22, (W / 2 - m - 30) / Math.max(p.length, 1) - 3);
    h = `<rect x="8" y="${cy - 5}" width="${W - 16}" height="10" rx="4" fill="#c8d0e6"/><rect x="8" y="${cy + 1}" width="${W - 16}" height="4" rx="2" fill="#8c97ba"/><rect x="${lo - 9}" y="${cy - 14}" width="9" height="28" rx="2" fill="#eef1fa"/><rect x="${hi}" y="${cy - 14}" width="9" height="28" rx="2" fill="#eef1fa"/>`;
    p.forEach(([k, col, a], i) => { for (const X of [hi + 12 + i * (w + 3), lo - 12 - i * (w + 3) - w]) h += `<rect x="${X}" y="${cy - a / 2}" width="${w}" height="${a}" rx="4" fill="${col}" stroke="#fff" stroke-opacity=".55"/><rect x="${X + w * .66}" y="${cy - a / 2}" width="${w * .34}" height="${a}" rx="3" fill="#0d1533" opacity=".22"/>`; });
    d = kg < barra ? `Meno della barra (${nf(barra)} kg)` : p.length ? `Per lato: ${p.map(q => nf(q[0], 2)).join(' + ')}${r > .01 ? `, mancano ${nf(r, 2)} kg` : ''}` : 'Solo la barra';
    if (e) h += `<text x="${W / 2}" y="${cy - 20}" text-anchor="middle" fill="#fff" style="font:700 40px 'Saira Condensed',sans-serif">${nf(kg, 2)} kg</text><text x="${W / 2}" y="${cy + 34}" text-anchor="middle" fill="#fff" style="font:500 14px Saira,sans-serif">${W < 520 ? '' : d}</text>`;
    if (W < 520 && e) h += `<text x="${W / 2}" y="152" text-anchor="middle" fill="#fff" style="font:500 14px Saira,sans-serif" stroke="#1746d1" stroke-width="5" paint-order="stroke">${d}</text>`;
  } else if (t === 'manubri') {
    const X = W / 2; h = `<rect x="${X - 60}" y="${cy - 9}" width="120" height="18" rx="6" fill="#c8d0e6"/>`; for (const q of [-1, 1]) h += `<rect x="${X + q * 90 - 32}" y="${cy - 48}" width="64" height="96" rx="16" fill="#0d1533"/><rect x="${X + q * 90 - 24}" y="${cy - 40}" width="48" height="30" rx="8" fill="#31407f"/><text x="${X + q * 90}" y="${cy + 24}" text-anchor="middle" fill="#fff" style="font:700 26px 'Saira Condensed',sans-serif">${nf(kg, 2)}</text>`; h += base; d = 'Kg per manubrio';
  } else if (t === 'macchina') {
    const n = 14, on = Math.min(n, Math.max(1, Math.round(kg / 7))), X = W / 2 - 130; for (let i = 0; i < n; i++) h += `<rect x="${X}" y="${10 + i * 10.4}" width="110" height="8.6" rx="2" fill="${i < on && kg ? '#ffd02e' : '#0d1533'}"/>`;
    h += `<rect x="${X + 98}" y="${10 + (on - 1) * 10.4 + 1.5}" width="34" height="5.6" rx="2.8" fill="#ff5a52"/><text x="${X + 150}" y="${cy + 14}" fill="#fff" style="font:700 46px 'Saira Condensed',sans-serif">${nf(kg, 2)} kg</text>${base}`;
  } else h = `<text x="${W / 2}" y="${cy + 24}" text-anchor="middle" fill="#fff" style="font:700 74px 'Saira Condensed',sans-serif">${nf(s?.r)} ${t === 'tempo' ? 'secondi' : 'rip.'}</text>${base}`;
  v.innerHTML = h; v.setAttribute('aria-hidden', e ? 'false' : 'true'); v.setAttribute('aria-label', t === 'corpo' || t === 'tempo' ? `${nf(s?.r)} ${t === 'tempo' ? 'secondi' : 'ripetizioni'}` : `${nf(kg, 2)} kg. ${d}`);
}
function linea(id, pts, u) {
  const v = $('#' + id); if (!v) return; const W = v.clientWidth, H = 230, ys = pts.map(p => p.y), lo = Math.min(...ys), hi = Math.max(...ys), g = (hi - lo) || Math.max(1, hi * .1);
  const T = pts.map(p => +new Date(p.d + 'T12:00')), X = i => T.at(-1) === T[0] ? W / 2 : 28 + (T[i] - T[0]) / (T.at(-1) - T[0]) * (W - 56), Y = y => H - 42 - (y - lo + g * .1) / (g * 1.2) * (H - 84), m = ys.indexOf(hi), L = pts.length - 1;
  const lab = i => `<text x="${Math.min(W - 34, Math.max(34, X(i)))}" y="${Y(ys[i]) - 14}" text-anchor="middle" style="font-weight:600">${nf(ys[i])} ${u}</text>`;
  const s = [L]; for (const i of [m, 0]) if (s.every(j => Math.abs(X(i) - X(j)) > 74)) s.push(i);
  v.innerHTML = `<line x1="0" x2="${W}" y1="${H - 26}" y2="${H - 26}" stroke="var(--line)"/><polyline fill="none" stroke="var(--accent)" stroke-width="3" stroke-linejoin="round" points="${pts.map((p, i) => X(i) + ',' + Y(p.y)).join(' ')}"/>${pts.map((p, i) => `<circle cx="${X(i)}" cy="${Y(p.y)}" r="${i === L ? 6 : 4}" fill="${i === L ? 'var(--red)' : 'var(--accent)'}"><title>${corta(p.d)}: ${nf(p.y)} ${u}</title></circle>`).join('')}${s.map(lab).join('')}<text x="0" y="${H - 6}">${corta(pts[0].d)}</text>${L ? `<text x="${W}" y="${H - 6}" text-anchor="end">${corta(pts[L].d)}</text>` : ''}`;
}
// Timer
function parti(s) { fine = Date.now() + s * 1000; clearInterval(tick); tick = setInterval(batti, 250); batti(); }
function batti() { const r = Math.ceil((fine - Date.now()) / 1000); $('#timer').hidden = r <= 0; $('#tt').textContent = `${Math.floor(Math.max(0, r) / 60)}:${String(Math.max(0, r) % 60).padStart(2, '0')}`; if (r <= 0) { clearInterval(tick); if (fine) { fine = 0; suona(); dire('Recupero finito. Prossima serie!'); } } }
function suona() { try { navigator.vibrate?.([200, 100, 200]); if (audio) [0, .25, .5].forEach(t => { const o = audio.createOscillator(), g = audio.createGain(); o.frequency.value = 880; g.gain.value = .15; o.connect(g).connect(audio.destination); o.start(audio.currentTime + t); o.stop(audio.currentTime + t + .14); }); } catch {} }
const dire = (t, fn) => { const m = $('#msg'); m.textContent = t + ' '; if (fn) { const b = document.createElement('button'); b.textContent = 'Annulla'; b.onclick = () => { fn(); m.textContent = ''; disegna(); }; m.append(b); } clearTimeout(dire.t); dire.t = setTimeout(() => m.textContent = '', 7000); };
const elimina = (id, a, attr = '', nome = 'Elimina') => `<button data-a="${a}" data-id="${esc(id)}" ${attr}>${sicuro === a + id ? 'Tocca ancora' : nome}</button>`;
const conferma = k => { if (sicuro === k) { sicuro = ''; return true; } sicuro = k; disegna(); return false; };
const passo = c => { const s = Math.round(c.min * 60 / c.km); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')} al km`; };

const viste = {
  oggi() {
    const c = cur(), S = scheda();
    if (!c) { const A = allen(), ult = A[0], pros = ult ? (S.giorni.findIndex(g => g.n === ult.n) + 1) % S.giorni.length : 0;
      if (!S.id || via0) return viste.inizio();
      return `<h2>Cosa alleni oggi?</h2><p class="soft">${esc(S.titolo)}</p><div class="giorni">${S.giorni.map((g, i) => `<button data-a="inizia" data-i="${i}" ${i === pros ? 'class="go"' : ''}><h3>${esc(g.n)}</h3><span>${g.e.length} ${g.e.length === 1 ? 'esercizio' : 'esercizi'}${i === pros && ult ? ', tocca a questo' : ''}</span></button>`).join('')}</div>
<section><h2 style="margin-bottom:10px">Ultimi allenamenti</h2>${A.length ? A.slice(0, 20).map(a => `<div class="li"><div class="grow"><b>${esc(a.n)}</b><br><span class="small soft">${data(a.d)}, ${a.e.reduce((t, e) => t + fatte(e).length, 0)} serie, ${nf(a.e.reduce((t, e) => t + fatte(e).reduce((q, s) => q + s.kg * s.r, 0), 0), 0)} kg spostati</span></div><button data-a="riapri" data-id="${esc(a.id)}">Modifica</button>${elimina(a.id, 'viaall')}</div>`).join('') : '<p>Qui troverai gli allenamenti finiti. Scegli un giorno e comincia dal primo.</p>'}</section>`; }
    return `<div class="row" style="margin-bottom:16px"><h2 class="grow">${esc(c.n)}</h2><label>Data<input type="date" id="cd" value="${esc(c.d)}" max="${oggi()}"></label></div>
${c.e.map((e, i) => { const u = ultima(e.n, c.id), f = fatte(e).length, co = consiglio(e, u);
  return `<div class="ex"><button data-a="apri" data-i="${i}" aria-expanded="${i === aperto}"><h3>${esc(e.n)}</h3><span class="${f >= e.sets.length ? 'fatto' : 'soft'}">${f} di ${e.sets.length}</span></button>${i === aperto ? `<p class="small soft" style="margin-top:4px">${e.a === e.b ? e.a : `${e.a}–${e.b}`} ${e.t === 'tempo' ? 'secondi' : 'ripetizioni'}, recupero ${e.r} s. ${u ? `L’altra volta (${corta(u.d)}): ${u.s.map(s => s.kg || !['corpo', 'tempo'].includes(e.t) ? `${nf(s.kg, 2)}×${s.r}` : s.r).join(', ')}.` : 'Prima volta: parti leggero.'}</p>${co ? `<p class="small" style="color:var(--ok);font-weight:600">${co}</p>` : ''}
<div class="set small soft" aria-hidden="true"><span></span><span style="text-align:center">${e.t === 'manubri' ? 'Kg l’uno' : e.t === 'corpo' || e.t === 'tempo' ? 'Kg in più' : 'Kg'}</span><span style="text-align:center">${e.t === 'tempo' ? 'Secondi' : 'Ripetizioni'}</span><span></span></div>
${e.sets.map((s, j) => `<div class="set${s.ok ? ' ok' : ''}"><b>${j + 1}</b><input id="kg-${i}-${j}" data-f="kg" data-i="${i}" data-j="${j}" inputmode="decimal" aria-label="Kg, serie ${j + 1}" value="${String(s.kg).replace('.', ',')}"><input id="r-${i}-${j}" data-f="r" data-i="${i}" data-j="${j}" inputmode="numeric" aria-label="Ripetizioni, serie ${j + 1}" value="${s.r}"><button class="${s.ok ? 'ok' : 'go'}" data-a="serie" data-i="${i}" data-j="${j}">${s.ok ? 'Fatta' : 'Segna'}</button></div>`).join('')}
<div class="row" style="margin-top:10px"><button data-a="piuserie" data-i="${i}">Aggiungi serie</button>${e.sets.length > 1 ? `<button data-a="menoserie" data-i="${i}">Togli l’ultima</button>` : ''}</div>` : ''}</div>`; }).join('')}
<div class="ex"><button data-a="scegli" data-g="cur" style="width:auto;background:var(--panel);padding:8px 16px;display:inline-block">Aggiungi un esercizio solo per oggi</button></div>
<div class="ex"><label>Nota<textarea id="nota" rows="2" placeholder="Come è andata?">${esc(c.nota || '')}</textarea></label><div class="row" style="margin-top:12px"><button class="go grow" data-a="finisci">Finisci e salva</button>${elimina('c', 'annulla', '', 'Butta via')}</div></div>`;
  },
  scheda() {
    const S = scheda();
    if (!S.id || via0) return viste.inizio();
    const T = schede();
    return `<section><label>Nome della scheda<input id="titolo" value="${esc(S.titolo)}" maxlength="60"></label><div class="row" style="margin-top:12px"><button class="go" data-a="manda">Mandala a un amico</button><button data-a="via" data-v="menu">Nuova scheda</button></div><div id="cods"></div>
${T.length > 1 ? `<h3 style="margin-top:24px">Le tue schede</h3>${T.map(t => `<div class="li"><div class="grow"><b>${esc(t.nome)}</b><br><span class="small soft">${t.giorni.length} ${t.giorni.length === 1 ? 'giorno' : 'giorni'}${t.id === S.id ? ', in uso' : ''}</span></div>${t.id === S.id ? '' : `<button data-a="usa" data-id="${esc(t.id)}">Usa</button>`}${elimina(t.id, 'viascheda')}</div>`).join('')}` : ''}</section>
<p style="margin-bottom:18px">Tocca i campi per cambiarli. Le modifiche valgono dal prossimo allenamento.</p>
${S.giorni.map((g, i) => `<section><div class="row"><label class="grow">Nome del giorno<input id="g-${i}" data-g="${i}" value="${esc(g.n)}"></label>${S.giorni.length > 1 ? elimina(i, 'viagiorno', '', 'Elimina giorno') : ''}</div><div style="height:14px"></div>
${g.e.map((e, j) => { const f = (k, l, v) => `<label class="small">${l}<input id="e-${i}-${j}-${k}" data-g="${i}" data-e="${j}" data-k="${k}" inputmode="numeric" value="${v}"></label>`; return `<div class="edit"><div class="row" style="flex-wrap:nowrap"><input id="e-${i}-${j}-n" data-g="${i}" data-e="${j}" data-k="n" aria-label="Esercizio" value="${esc(e.n)}"><button data-a="su" data-g="${i}" data-e="${j}" aria-label="Sposta su" ${j ? '' : 'disabled'}>↑</button></div><div class="f">${f('s', 'Serie', e.s)}${f('ab', e.t === 'tempo' ? 'Secondi' : 'Ripetizioni', e.a === e.b ? e.a : `${e.a}-${e.b}`)}${f('r', 'Recupero, s', e.r)}<label class="small">Attrezzo<select id="e-${i}-${j}-t" data-g="${i}" data-e="${j}" data-k="t">${Object.entries(TIPI).map(([k, n]) => `<option value="${k}"${e.t === k ? ' selected' : ''}>${n}</option>`).join('')}</select></label></div>${elimina(i + '-' + j, 'viaes')}</div>`; }).join('')}<button data-a="scegli" data-g="${i}">Aggiungi esercizio</button></section>`).join('')}<button data-a="nuovogiorno">Aggiungi un giorno</button><label style="max-width:220px;margin-top:30px">Peso della barra, kg<input id="barra" inputmode="decimal" value="${nf(S.barra)}"></label>`;
  },
  progressi() {
    const N = [...new Set(allen().flatMap(a => a.e.filter(e => fatte(e).length).map(e => e.n)))].sort((a, b) => a.localeCompare(b, 'it'));
    if (!N.length) return '<h2>Progressi</h2><p style="margin-top:10px">Dopo il primo allenamento salvato trovi qui il grafico dei pesi e i tuoi record.</p>';
    if (!N.includes(scelto)) scelto = N[0]; const r = record(scelto), h = storia(scelto);
    return `<section><h2 style="margin-bottom:12px">Progressi</h2><label>Esercizio<select id="scelto">${N.map(n => `<option${n === scelto ? ' selected' : ''}>${esc(n)}</option>`).join('')}</select></label>
<div class="big"><div><span class="num">${r.kg ? nf(r.kg, 2) + ' kg' : nf(r.r)}</span><span class="small soft">${r.kg ? 'Peso più alto' : 'Migliore serie'}</span></div><div><span class="num">${r.e ? nf(r.e) + ' kg' : '–'}</span><span class="small soft">Massimale stimato</span></div><div><span class="num">${h.length}</span><span class="small soft">Volte</span></div></div><h3>${h.some(p => p.kg) ? 'Peso più alto' : 'Migliore serie'}, volta per volta</h3><svg class="chart" id="g1" role="img" aria-label="Grafico del peso"></svg><p class="small soft">Il massimale è un calcolo dalle serie fino a 12 ripetizioni, non una prova da fare.</p></section>
<section><h2 style="margin-bottom:10px">Tutti i record</h2>${N.map(n => { const q = record(n); return `<div class="li"><b>${esc(n)}</b><span class="num" style="font-size:22px;flex:none">${q.kg ? nf(q.kg, 2) + ' kg' : nf(q.r)}</span></div>`; }).join('')}</section>`;
  },
  corpo() {
    const C = lst('corse'), P = lst('pesate'), sett = C.filter(c => new Date(oggi() + 'T12:00') - new Date(c.d + 'T12:00') < 7 * 864e5).reduce((a, c) => a + c.km, 0);
    return `<section><h2>Corsa</h2><form id="fcorsa" class="form"><label>Data<input type="date" id="xd" value="${oggi()}" max="${oggi()}" required></label><label>Km<input id="xk" inputmode="decimal" required></label><label>Minuti<input id="xm" inputmode="decimal" required></label><button class="go">Salva la corsa</button></form>
${C.length ? `<p style="margin-bottom:8px">Negli ultimi 7 giorni: <b>${nf(sett)} km</b>.</p>${C.slice().reverse().slice(0, 15).map(c => `<div class="li"><div class="grow"><b>${nf(c.km, 2)} km</b> in ${nf(c.min)} min<br><span class="small soft">${data(c.d)}, ${passo(c)}</span></div>${elimina(c.id, 'viacorsa')}</div>`).join('')}` : '<p>Segna la prima corsa: il passo al km lo calcolo io.</p>'}</section>
<section><h2>Peso corporeo</h2><form id="fpeso" class="form"><label>Data<input type="date" id="yd" value="${oggi()}" max="${oggi()}" required></label><label>Kg<input id="yk" inputmode="decimal" required></label><button class="go">Salva il peso</button></form>
${P.length ? `<svg class="chart" id="g2" role="img" aria-label="Grafico del peso corporeo"></svg>${P.slice().reverse().slice(0, 10).map(p => `<div class="li"><div class="grow"><b>${nf(p.kg)} kg</b> <span class="small soft">${data(p.d)}</span></div>${elimina(p.id, 'viapeso')}</div>`).join('')}` : '<p>Il grafico parte dalla prima pesata.</p>'}</section>`;
  },
  amico() {
    const A = lst('amici'), S = scheda();
    return `<section><h2>Manda i tuoi risultati</h2><p style="margin:8px 0 12px">Il codice contiene nome, record, ultimi 5 allenamenti e scheda. Peso corporeo, corse e note restano fuori.</p><label style="max-width:320px">Il tuo nome<input id="nome" value="${esc(S.nome || '')}" maxlength="30"></label><div class="row" style="margin-top:12px"><button class="go" data-a="codice">Copia il mio codice</button></div><div id="cod"></div></section>
<section><h2>Aggiungi un amico</h2><form id="famico" style="display:grid;gap:12px;margin-top:10px"><label>Incolla il suo codice<textarea id="ac" rows="3" required></textarea></label><div><button class="go">Leggi il codice</button></div></form></section>
${A.map(a => { const v = Object.entries(a.rec).map(([n, r]) => ({ n, r, m: record(n) })).filter(q => q.m && (q.m.kg || q.r.kg)); return `<section><div class="row"><h2 class="grow">Tu e ${esc(a.nome)}</h2>${elimina(a.id, 'viaamico', '', 'Togli')}</div><p class="soft" style="margin-bottom:12px">Suoi dati del ${data(a.d)}</p>${v.length ? v.map(q => { const M = Math.max(q.m.kg, q.r.kg); return `<h3 style="margin-top:16px">${esc(q.n)}</h3><div class="vs"><span>Tu</span><i style="width:${q.m.kg / M * 100}%"></i><b>${nf(q.m.kg, 2)} kg</b><span style="overflow:hidden;text-overflow:ellipsis">${esc(a.nome)}</span><i class="b" style="width:${q.r.kg / M * 100}%"></i><b>${nf(q.r.kg, 2)} kg</b></div>`; }).join('') : '<p>Non avete ancora esercizi con lo stesso nome. Usate gli stessi nomi per gli esercizi e il confronto compare da solo.</p>'}
<h3 style="margin:20px 0 6px">I suoi ultimi allenamenti</h3>${a.ult.map(w => `<div class="li"><b>${esc(w.n)}</b><span class="small soft">${data(w.d)}, ${w.s} serie</span></div>`).join('') || '<p>Ancora nessuno.</p>'}${a.giorni?.length ? `<div style="margin-top:12px">${elimina(a.id, 'usascheda', '', 'Copia la sua scheda')}</div>` : ''}</section>`; }).join('')}
<section><h2>I tuoi dati</h2>${window.claude ? '<p style="margin-top:8px">Sono salvati nel tuo account Claude.</p>' : `<p style="margin-block:8px 12px">Restano solo su questo telefono, anche quando l’app si aggiorna. Fai una copia ogni tanto: ti serve se cambi telefono o cancelli i dati del browser.</p><p style="margin-bottom:12px"><b>${cfg().copia ? `Ultima copia: ${data(cfg().copia)}` : 'Nessuna copia fatta finora'}</b></p><div class="row"><button data-a="esporta">Scarica la copia</button><button data-a="importa">Rimetti una copia</button></div>`}</section>`;
  },
  inizio() {
    const primo = !schede().length, indietro = `<button data-a="via" data-v="${primo ? '' : 'menu'}">Indietro</button>`;
    if (via0 === 'testo') return `<section><h2>Incolla la tua scheda</h2><p style="margin:8px 0 12px">Una riga per esercizio, con serie x ripetizioni. Il titolo del giorno va su una riga da solo.</p>
<label>Nome della scheda<input id="tb" value="${esc(titoloB)}" maxlength="60" placeholder="La mia scheda"></label><label style="margin-top:12px">Scheda<textarea id="bozza" rows="9" placeholder="Giorno 1: petto e tricipiti&#10;Panca piana 4x8-10 rec 120&#10;Croci ai cavi 3x12-15 rec 60">${esc(bozza)}</textarea></label>
<details><summary>Ce l’hai in foto o su carta?</summary><p>Manda la foto a Gemini o a un’altra AI con questo prompt, poi incolla qui la risposta.</p><p class="quote">${esc(PROMPT_FOTO)}</p><div class="row" style="padding-bottom:12px"><button class="go" data-a="copiaprompt">Copia prompt</button><a href="https://gemini.google.com/app" target="_blank" rel="noopener" style="color:var(--accent);padding:10px">Apri Gemini</a></div></details>
<div class="row"><button class="go" data-a="leggi">Leggi la scheda</button>${indietro}</div></section>${letta ? `<section id="letta"><h2>${letta.giorni.length ? 'Ho capito così' : 'Non trovo esercizi'}</h2>${letta.giorni.length ? `${letta.dubbi.length ? `<p style="margin:8px 0">Senza serie e ripetizioni, ho messo valori di partenza: <b>${letta.dubbi.map(esc).join(', ')}</b>. Correggili dopo.</p>` : ''}${letta.giorni.map(g => `<div class="prova"><h3>${esc(g.n)}</h3><ul>${g.e.map(e => `<li>${esc(e.n)}: ${e.s}×${e.a === e.b ? e.a : `${e.a}–${e.b}`}${e.t === 'tempo' ? ' secondi' : ''}, recupero ${e.r} s${e.k ? `, ${nf(e.k, 2)} kg` : ''}</li>`).join('')}</ul></div>`).join('')}<button class="go" data-a="tieni">Usa questa scheda</button>` : '<p style="margin-top:8px">Controlla che ogni riga abbia serie x ripetizioni, per esempio “Panca piana 4x8”.</p>'}</section>` : ''}`;
    if (via0 === 'esempi') return `<section><h2>Parti da un esempio</h2><p style="margin:8px 0 14px">Sono schede generiche: dopo cambi tutto quello che vuoi. Se hai dolori o problemi di salute, senti prima il medico o un istruttore.</p>${ESEMPI.map((s, i) => `<div class="prova"><div class="row"><div class="grow"><h3>${esc(s.n)}</h3><p class="soft">${esc(s.per)}</p></div><button class="go" data-a="esempio" data-i="${i}">Usa</button></div><p class="small" style="margin-top:6px">${s.giorni.map(g => esc(g.n)).join('. ')}.</p></div>`).join('')}<div style="margin-top:12px">${indietro}</div></section>`;
    if (via0 === 'codice') return `<section><h2>Scheda di un amico</h2><p style="margin:8px 0 12px">Il tuo amico apre “Scheda”, tocca “Mandala a un amico” e ti gira il messaggio. Incollalo qui.</p><label>Codice<textarea id="cs" rows="4"></textarea></label><div class="row" style="margin-top:12px"><button class="go" data-a="leggicodice">Prendi la scheda</button>${indietro}</div></section>`;
    return `<section><h2>${primo ? 'Metti il tuo allenamento' : 'Nuova scheda'}</h2><p style="margin-top:8px">${primo ? 'Serve la tua scheda: gli esercizi che fai, giorno per giorno. Scegli come metterla.' : 'Quella di adesso resta salvata: puoi tornarci quando vuoi.'}</p>${primo ? `<label style="max-width:320px;margin-top:14px">Come ti chiami?<input id="nome" value="${esc(cfg().nome || '')}" maxlength="30" placeholder="facoltativo"></label>` : ''}
<div class="vie"><button class="go" data-a="zero"><h3>La scrivo io</h3><span>Scegli gli esercizi da una lista o scrivi i tuoi</span></button><button data-a="via" data-v="testo"><h3>Incollo il testo</h3><span>Dalle note, dal PT o da una foto della scheda</span></button><button data-a="via" data-v="esempi"><h3>Parto da un esempio</h3><span>${ESEMPI.length} schede pronte da modificare</span></button><button data-a="via" data-v="codice"><h3>Me l’ha mandata un amico</h3><span>Incolla il suo codice</span></button></div>${primo ? '' : '<button data-a="via" data-v="">Annulla</button>'}</section>`;
  }
};
function disegna() {
  const c = cur(), st = { ok: '', carico: ' Carico i dati salvati…', locale: '', errore: ' Non riesco a salvare: riprovo tra poco.' }[Store.status];
  if (c) aperto = Math.min(aperto, c.e.length - 1);
  $('#title').textContent = c ? c.e[aperto]?.n || c.n : cfg().nome ? `Palestra di ${cfg().nome}` : 'Diario palestra';
  const n7 = allen().filter(a => new Date(oggi() + 'T12:00') - new Date(a.d + 'T12:00') < 7 * 864e5).length;
  $('#sub').textContent = (c ? `Allenamento in corso, ${c.e.filter(e => fatte(e).length >= e.sets.length).length} esercizi finiti su ${c.e.length}.` : n7 ? `${n7} ${n7 === 1 ? 'allenamento' : 'allenamenti'} negli ultimi 7 giorni.` : schede().length ? 'Tocca un giorno per iniziare.' : 'La tua scheda, i tuoi pesi, i tuoi record.') + st;
  $('#nav').innerHTML = [['oggi', 'Oggi'], ['scheda', 'Scheda'], ['progressi', 'Progressi'], ['corpo', 'Corsa, peso'], ['amico', 'Amici, dati']].map(([k, n]) => `<button data-a="tab" data-k="${k}" ${tab === k ? 'aria-current="page"' : ''}>${n}</button>`).join('');
  $('#main').innerHTML = viste[tab](); grafici();
}
function grafici() { rig(); if (tab === 'progressi' && scelto) { const h = storia(scelto); if (h.length) { const k = h.some(p => p.kg); linea('g1', h.map(p => ({ d: p.d, y: k ? p.kg : p.r })), k ? 'kg' : ''); }; } if (tab === 'corpo') { const P = lst('pesate'); if (P.length) linea('g2', P.map(p => ({ d: p.d, y: p.kg })), 'kg'); } }
const salvaC = f => { const c = copia(cur()); f(c); Store.set('app/corrente', c); }, salvaS = f => { const s = copia(scheda()); const r = f(s); salvaCfg({ barra: s.barra, nome: s.nome }); rimetti(s); return r; };
const codifica = o => { let s = ''; new TextEncoder().encode(JSON.stringify(o)).forEach(q => s += String.fromCharCode(q)); return btoa(s); };
const leggiCodice = t => { try { const s = String(t).match(/(?:SCHEDA|PALESTRA):([A-Za-z0-9+/=\s]+)/)[1].replace(/\s/g, ''); return JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(s), c => c.charCodeAt(0)))); } catch { return null; } };
const copiaT = async (t, ok) => { try { await navigator.clipboard.writeText(t); dire(ok); return true; } catch { dire('Tieni premuto sul testo e copialo.'); return false; } };
async function mandaT(t, dv) {
  if (matchMedia('(pointer:coarse)').matches && navigator.share) try { await navigator.share({ text: t }); return; } catch (e) { if (e.name === 'AbortError') return; }
  $(dv).innerHTML = `<textarea readonly rows="4" style="margin-top:12px" aria-label="Messaggio da mandare">${esc(t)}</textarea>`; if (!await copiaT(t, 'Copiato: incollalo nella chat col tuo amico.')) $(dv + ' textarea').select();
}
function libreria() {
  const q = cercaE.trim().toLowerCase(), voce = e => `<button class="pick" data-a="metti" data-n="${esc(e.n)}" data-t="${e.t}"><span>${esc(e.n)}</span><span class="small soft">${TIPI[e.t]}</span></button>`;
  const G = Object.entries(LIBRERIA).map(([g, l]) => [g, l.filter(e => !q || (e.n + ' ' + g).toLowerCase().includes(q))]).filter(([, l]) => l.length), uguale = G.some(([, l]) => l.some(e => e.n.toLowerCase() === q));
  $('#lib').innerHTML = (q && !uguale ? voce({ n: cercaE.trim().slice(0, 60), t: indovinaTipo(q) }).replace('<span>', '<span>Aggiungi il tuo: ') : '') + G.map(([g, l]) => `<h3 style="margin-top:18px">${g}</h3>${l.map(voce).join('')}`).join('');
}
// Copia di sicurezza: si accettano solo campi noti e valori sensati.
function rimettiCopia(o) {
  if (o?.app !== 'palestra') throw 0; const ok = id => /^[\w-]{1,60}$/.test(id), T = (v, n = 60) => String(v ?? '').slice(0, n); let n = 0;
  for (const [id, s] of Object.entries(o.schede || {})) if (ok(id)) Store.set('schede/' + id, { nome: T(s.nome), t: +s.t || 0, giorni: pulisci(s.giorni, true) });
  for (const [id, a] of Object.entries(o.allenamenti || {})) if (ok(id) && okData(a?.d)) { const e = (a.e || []).map(q => ({ ...pulisci([{ n: 'x', e: [q] }])[0].e[0], sets: (q.sets || []).slice(0, 30).map(s => ({ kg: Math.min(999, numero(s.kg)), r: lim(s.r, 0, 900, 0), ok: !!s.ok })) })); if (e.length) { Store.set('allenamenti/' + id, { n: T(a.n), d: a.d, nota: T(a.nota, 500), e }); n++; } }
  for (const [id, c] of Object.entries(o.corse || {})) if (ok(id) && okData(c?.d) && numero(c.km)) Store.set('corse/' + id, { d: c.d, km: numero(c.km), min: numero(c.min) });
  for (const [id, p] of Object.entries(o.pesate || {})) if (ok(id) && okData(p?.d) && numero(p.kg)) Store.set('pesate/' + id, { d: p.d, kg: numero(p.kg) });
  for (const [id, a] of Object.entries(o.amici || {})) if (ok(id)) Store.set('amici/' + id, amicoDa(a));
  const c = o.cfg || {}; salvaCfg({ nome: T(c.nome, 30), barra: Math.min(60, numero(c.barra)) || 20, ...(ok(T(c.attiva)) ? { attiva: c.attiva } : {}) }); return n;
}
const amicoDa = j => { const rec = {}; for (const [n, r] of Object.entries(j.rec || {}).slice(0, 100)) rec[String(n).slice(0, 60)] = { kg: Math.min(999, numero(r?.kg)), r: Math.min(900, numero(r?.r)) }; return { nome: String(j.nome || 'Amico').slice(0, 30), d: okData(j.d) ? j.d : oggi(), rec, ult: (Array.isArray(j.ult) ? j.ult : []).slice(0, 5).filter(w => okData(w?.d)).map(w => ({ n: String(w.n).slice(0, 60), d: w.d, s: lim(w.s, 0, 200, 0) })), giorni: pulisci(j.giorni) }; };
const mioCodice = () => { const rec = {}; for (const n of new Set(allen().flatMap(a => a.e.map(e => e.n)))) { const r = record(n); if (r) rec[n] = { kg: r.kg, r: r.r }; } return 'PALESTRA:' + codifica({ v: 1, nome: scheda().nome || 'Amico', d: oggi(), rec, ult: allen().slice(0, 5).map(a => ({ n: a.n, d: a.d, s: a.e.reduce((t, e) => t + fatte(e).length, 0) })), giorni: scheda().giorni }); };
const lim = (v, a, b, d) => { const n = Math.round(+v); return Number.isFinite(n) ? Math.min(b, Math.max(a, n)) : d; };
const pulisci = (g, vuoti) => (Array.isArray(g) ? g : []).slice(0, 10).map(d => ({ n: String(d?.n || 'Giorno').slice(0, 60), e: (Array.isArray(d?.e) ? d.e : []).slice(0, 30).map(e => { const a = lim(e?.a, 1, 100, 8); const k = Number(e?.k); return { ...(k > 0 && k < 999 ? { k } : {}), n: String(e?.n || 'Esercizio').slice(0, 60), t: Object.hasOwn(TIPI, e?.t) ? e.t : 'macchina', s: lim(e?.s, 1, 12, 3), a, b: Math.max(a, lim(e?.b, 1, 100, 12)), r: lim(e?.r, 0, 900, 90) }; }) })).filter(d => vuoti || d.e.length);
const togli = (c, id, t) => { const v = Store.get(`${c}/${id}`); Store.del(`${c}/${id}`); disegna(); dire(t, () => Store.set(`${c}/${id}`, v)); };
const azioni = {
  tab: b => { tab = b.k; sicuro = ''; via0 = ''; letta = null; disegna(); scrollTo(0, 0); },
  inizia(b) { const g = scheda().giorni[b.i]; if (!g.e.length) return dire('Questo giorno non ha esercizi: aggiungili nella scheda.'); Store.set('app/corrente', { id: 'a' + Date.now(), n: g.n, d: oggi(), nota: '', e: g.e.map(e => { const u = ultima(e.n)?.s; return { ...e, sets: Array.from({ length: e.s }, (_, j) => ({ kg: (u?.[j] || u?.at(-1))?.kg ?? e.k ?? (e.t === 'bilanciere' ? scheda().barra || 20 : 0), r: (u?.[j] || u?.at(-1))?.r ?? e.a, ok: false })) }; }) }); aperto = 0; disegna(); scrollTo(0, 0); },
  apri(b) { aperto = +b.i; disegna(); $('#main').querySelectorAll('.ex')[aperto]?.scrollIntoView({ block: 'nearest' }); },
  serie(b) {
    try { audio ??= new (window.AudioContext || window.webkitAudioContext)(); audio.resume(); } catch {}
    const i = +b.i, j = +b.j, kg = Math.min(999, numero($(`#kg-${i}-${j}`).value)), r = Math.min(900, Math.round(numero($(`#r-${i}-${j}`).value))), era = cur().e[i].sets[j].ok;
    if (!era && !r) return dire(cur().e[i].t === 'tempo' ? 'Scrivi quanti secondi hai tenuto.' : 'Scrivi quante ripetizioni hai fatto.');
    const e = cur().e[i], rec = record(e.n), gia = Math.max(0, ...fatte(e).map(s => s.kg));
    salvaC(c => { const S = c.e[i].sets; S[j] = { kg, r, ok: !era }; });
    if (!era) { if (e.r) parti(e.r); if (rec && kg > rec.kg && kg > gia) dire(`Nuovo record: ${nf(kg, 2)} kg!`); const E = cur().e; if (E[i].sets.every(s => s.ok)) { const n = E.findIndex((q, k) => k > i && q.sets.some(s => !s.ok)); if (n > 0) aperto = n; } }
    disegna();
  },
  piuserie(b) { salvaC(c => { const S = c.e[b.i].sets; S.push({ ...S.at(-1), ok: false }); }); disegna(); }, menoserie(b) { salvaC(c => c.e[b.i].sets.pop()); disegna(); },
  finisci() { const c = copia(cur()), v = c.e.filter(e => fatte(e).length); if (!v.length) return dire('Segna almeno una serie prima di salvare.'); const { id, ...a } = c; a.e = v.map(e => ({ ...e, sets: fatte(e) })); const prima = Store.get('allenamenti/' + id); Store.set('allenamenti/' + id, a); Store.del('app/corrente'); fine = 0; batti(); aperto = 0; disegna(); scrollTo(0, 0); dire('Allenamento salvato.', () => { prima ? Store.set('allenamenti/' + id, prima) : Store.del('allenamenti/' + id); Store.set('app/corrente', c); }); },
  annulla() { if (!conferma('annullac')) return; Store.del('app/corrente'); fine = 0; batti(); disegna(); },
  riapri(b) { Store.set('app/corrente', { id: b.id, ...Store.get('allenamenti/' + b.id) }); aperto = 0; disegna(); scrollTo(0, 0); },
  viaall: b => conferma('viaall' + b.id) && togli('allenamenti', b.id, 'Allenamento eliminato.'), viacorsa: b => conferma('viacorsa' + b.id) && togli('corse', b.id, 'Corsa eliminata.'), viapeso: b => conferma('viapeso' + b.id) && togli('pesate', b.id, 'Pesata eliminata.'), viaamico: b => conferma('viaamico' + b.id) && togli('amici', b.id, 'Amico tolto.'),
  su(b) { salvaS(s => { const e = s.giorni[b.g].e; e.splice(b.e - 1, 0, e.splice(b.e, 1)[0]); }); disegna(); },
  viaes(b) { if (!conferma('viaes' + b.id)) return; const p = scheda(), [g, e] = b.id.split('-'); salvaS(s => { s.giorni[g].e.splice(e, 1); }); disegna(); dire('Esercizio tolto dalla scheda.', () => rimetti(p)); },
  viagiorno(b) { if (!conferma('viagiorno' + b.id)) return; const p = scheda(); salvaS(s => { s.giorni.splice(b.id, 1); }); disegna(); dire('Giorno eliminato.', () => rimetti(p)); },
  // Modi per mettere la scheda
  via(b) { via0 = b.v; letta = null; if (b.v && tab !== 'oggi') tab = 'scheda'; disegna(); scrollTo(0, 0); },
  zero() { creaScheda('La mia scheda', [{ n: 'Giorno 1', e: [] }]); via0 = ''; tab = 'scheda'; disegna(); scrollTo(0, 0); azioni.scegli({ g: 0 }); },
  esempio(b) { const s = ESEMPI[b.i]; creaScheda(s.n, copia(s.giorni)); via0 = ''; tab = 'scheda'; disegna(); scrollTo(0, 0); dire('Scheda pronta. Cambia quello che vuoi, poi vai in “Oggi”.'); },
  leggi() { bozza = $('#bozza').value; titoloB = $('#tb').value.trim(); letta = leggiTesto(bozza); letta.giorni = pulisci(letta.giorni); disegna(); $('#letta').scrollIntoView({ block: 'start' }); },
  tieni() { creaScheda(titoloB, letta.giorni); letta = null; bozza = titoloB = via0 = ''; tab = 'scheda'; disegna(); scrollTo(0, 0); dire('Scheda salvata. Dai un’occhiata, poi vai in “Oggi”.'); },
  leggicodice() { const j = leggiCodice($('#cs').value), g = pulisci(j?.giorni); if (!g.length) return dire('Questo codice non è completo. Fattelo rimandare e incollalo intero.'); creaScheda(j.titolo || `Scheda di ${String(j.nome || 'un amico').slice(0, 30)}`, g); via0 = ''; tab = 'scheda'; disegna(); scrollTo(0, 0); dire('Scheda aggiunta. La sua resta com’è: questa è la tua copia.'); },
  copiaprompt: () => copiaT(PROMPT_FOTO, 'Prompt copiato.'),
  manda() { const S = scheda(); mandaT(`Ecco la mia scheda “${S.titolo}”. Nell’app: Nuova scheda, poi “Me l’ha mandata un amico”, e incolla questo messaggio.\n\nSCHEDA:${codifica({ v: 1, nome: S.nome, titolo: S.titolo, giorni: S.giorni })}`, '#cods'); },
  usa(b) { const p = cfg().attiva; salvaCfg({ attiva: b.id }); disegna(); scrollTo(0, 0); dire('Ora usi questa scheda.', () => salvaCfg({ attiva: p })); },
  viascheda(b) { if (!conferma('viascheda' + b.id)) return; const s = Store.get('schede/' + b.id), p = attiva().id; Store.del('schede/' + b.id); if (p === b.id) salvaCfg({ attiva: schede()[0]?.id || '' }); disegna(); dire('Scheda eliminata. Gli allenamenti fatti restano.', () => { Store.set('schede/' + b.id, s); salvaCfg({ attiva: p }); }); },
  // Lista degli esercizi: resta aperta, così ne aggiungi più di uno
  scegli(b) { dove = b.g; cercaE = ''; $('#d').innerHTML = `<div class="row" style="flex-wrap:nowrap"><h2 class="grow">Aggiungi esercizi</h2><button data-a="chiudi" class="go">Fatto</button></div><p id="agg" class="small soft" role="status" style="margin-block:6px 10px">Tocca quelli che ti servono.</p><input id="cercaes" type="search" placeholder="Cerca o scrivi il tuo" aria-label="Cerca un esercizio" autocomplete="off"><div id="lib" style="margin-top:14px"></div>`; libreria(); if (!$('#d').open) $('#d').showModal(); },
  metti(b) { const e = nuovoEs(b.n, b.t); if (dove === 'cur') { const u = ultima(e.n)?.s; salvaC(c => { c.e.push({ ...e, sets: Array.from({ length: e.s }, (_, j) => ({ kg: (u?.[j] || u?.at(-1))?.kg ?? (e.t === 'bilanciere' ? scheda().barra : 0), r: (u?.[j] || u?.at(-1))?.r ?? e.a, ok: false })) }); }); } else salvaS(s => { s.giorni[dove].e.push(e); }); const L = dove === 'cur' ? cur().e : scheda().giorni[dove].e; $('#agg').textContent = `Aggiunto ${e.n}. Ora sono ${L.length}.`; disegna(); },
  chiudi() { $('#d').close(); },
  guida() { $('#d').innerHTML = `<div class="row" style="flex-wrap:nowrap"><h2 class="grow">Come si usa</h2><button data-a="chiudi" class="go">Chiudi</button></div><ol><li><b>Metti la tua scheda.</b> In “Scheda” la scrivi, la incolli, parti da un esempio o prendi quella di un amico. Puoi averne più di una.</li><li><b>In palestra apri “Oggi”</b> e tocca il giorno. Trovi già i pesi dell’altra volta.</li><li><b>A ogni serie</b> correggi kg e ripetizioni e tocca “Segna”: il recupero parte da solo. Col bilanciere vedi quali dischi mettere per lato.</li><li><b>Alla fine</b> tocca “Finisci e salva”. In “Progressi” trovi record e grafici.</li><li><b>Con gli amici:</b> ognuno ha i suoi dati. In “Amici, dati” vi scambiate un codice per confrontare i pesi.</li></ol>${window.claude ? '' : '<p>I dati stanno solo su questo telefono: ogni tanto scarica la copia da “Amici, dati”.</p>'}<div class="row" style="margin-top:14px">${window.Benvenuto?.tasti('') || ''}</div>`; $('#d').showModal(); },
  esporta() { salvaCfg({ copia: oggi() }); const o = { app: 'palestra', v: 1, cfg: cfg() }; for (const c of COL) if (c !== 'app') o[c] = Store.all(c); const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(o)], { type: 'application/json' })); a.download = `palestra-${oggi()}.json`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); disegna(); dire('Copia scaricata: mettila su Drive o sul PC.'); },
  importa: () => $('#fcopia').click(),
  nuovogiorno() { const i = salvaS(s => s.giorni.push({ n: `Giorno ${s.giorni.length + 1}`, e: [] })) - 1; disegna(); $('#g-' + i).select(); },
  async codice() { return mandaT(`I miei record in palestra. Incolla questo messaggio in “Amici, dati”.\n\n${mioCodice()}`, '#cod'); },
  usascheda(b) { if (!conferma('usascheda' + b.id)) return; const p = scheda(); const m = Store.get('amici/' + b.id), id = creaScheda(`Scheda di ${m.nome}`, copia(m.giorni)); tab = 'scheda'; disegna(); scrollTo(0, 0); dire('Copiata. La tua di prima è tra le tue schede.', () => { Store.del('schede/' + id); salvaCfg({ attiva: p.id || '' }); }); },
  tmp(b) { fine = Math.max(Date.now() + 1000, fine + b.s * 1000); batti(); }, stop() { fine = 0; batti(); }
};
addEventListener('input', e => { if (e.target.id === 'cercaes') { cercaE = e.target.value; libreria(); } else if (e.target.id === 'bozza') bozza = e.target.value; else if (e.target.id === 'tb') titoloB = e.target.value; });
addEventListener('click', e => { const b = e.target.closest('button[data-a]'); if (b) azioni[b.dataset.a]?.(b.dataset); });
addEventListener('change', e => {
  const t = e.target, d = t.dataset;
  if (d.f) { const v = d.f === 'kg' ? Math.min(999, numero(t.value)) : Math.min(900, Math.round(numero(t.value))); salvaC(c => { const S = c.e[d.i].sets, old = S[d.j][d.f]; S[d.j][d.f] = v; if (d.f === 'kg') for (let k = +d.j + 1; k < S.length; k++) if (!S[k].ok && S[k].kg === old) { S[k].kg = v; const q = $(`#kg-${d.i}-${k}`); if (q) q.value = String(v).replace('.', ','); } }); t.value = String(v).replace('.', ','); rig(); }
  else if (t.id === 'cd') okData(t.value) && salvaC(c => { c.d = t.value; }); else if (t.id === 'nota') cur() && salvaC(c => { c.nota = t.value.slice(0, 500); });
  else if (t.id === 'barra') { salvaS(s => { s.barra = Math.min(60, numero(t.value)) || 20; }); rig(); } else if (t.id === 'nome') salvaCfg({ nome: t.value.trim().slice(0, 30) }); else if (t.id === 'titolo') salvaS(s => { s.titolo = t.value.trim().slice(0, 60) || s.titolo; });
  else if (t.id === 'fcopia') { const f = t.files[0]; t.value = ''; f?.text().then(x => { const n = rimettiCopia(JSON.parse(x)); disegna(); dire(`Copia rimessa: ${n} ${n === 1 ? 'allenamento' : 'allenamenti'}.`); }).catch(() => dire('Questo file non è una copia della palestra.')); }
  else if (t.id === 'scelto') { scelto = t.value; disegna(); }
  else if (d.e !== undefined) salvaS(s => { const q = s.giorni[d.g].e[d.e]; if (d.k === 'n') q.n = t.value.trim().slice(0, 60) || q.n; else if (d.k === 't') { q.t = t.value; const l = $(`#e-${d.g}-${d.e}-ab`)?.closest('label')?.firstChild; if (l) l.data = q.t === 'tempo' ? 'Secondi' : 'Ripetizioni'; } else if (d.k === 'ab') { const m = t.value.match(/\d+/g); if (m) { q.a = lim(m[0], 1, 100, 8); q.b = Math.max(q.a, lim(m[1] ?? m[0], 1, 100, 12)); } t.value = q.a === q.b ? q.a : `${q.a}-${q.b}`; } else { q[d.k] = d.k === 's' ? lim(numero(t.value), 1, 12, 3) : lim(numero(t.value), 0, 900, 90); t.value = q[d.k]; } });
  else if (d.g !== undefined) salvaS(s => { s.giorni[d.g].n = t.value.trim().slice(0, 60) || s.giorni[d.g].n; });
});
addEventListener('submit', e => {
  e.preventDefault(); const id = e.target.id;
  if (id === 'fcorsa') { const km = numero($('#xk').value), min = numero($('#xm').value), d = $('#xd').value; if (!km || !min || !okData(d)) return dire('Controlla km e minuti.'); Store.set('corse/c' + Date.now(), { d, km, min }); disegna(); dire('Corsa salvata.'); }
  if (id === 'fpeso') { const kg = numero($('#yk').value), d = $('#yd').value; if (kg < 25 || kg > 350 || !okData(d)) return dire('Controlla il peso: deve essere in kg.'); Store.set('pesate/' + d, { d, kg }); disegna(); dire('Peso salvato.'); }
  if (id === 'famico') { const j = leggiCodice($('#ac').value); if (!j) return dire('Questo codice non è completo. Fattelo rimandare e incollalo intero.'); if (!j.rec) return dire('Questa è una scheda: incollala da “Scheda”, “Nuova scheda”.'); const a = amicoDa(j); Store.set('amici/' + (a.nome.toLowerCase().normalize('NFD').replace(/[^a-z0-9]/g, '') || 'amico'), a); disegna(); dire(`Aggiunto ${a.nome}.`); }
});
let rimanda = false; const scrive = () => /INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName);
const aggiorna = () => { if (scrive()) rimanda = true; else disegna(); };
addEventListener('focusout', () => setTimeout(() => { if (rimanda && !scrive()) { rimanda = false; disegna(); } }, 0));
let w0 = 0; const ro = new ResizeObserver(() => { const w = $('#rig').clientWidth; if (w !== w0) { w0 = w; grafici(); } }); ro.observe($('#rig'));
const COL = ['app', 'schede', 'allenamenti', 'corse', 'pesate', 'amici'];
// Dati della prima versione: la scheda unica diventa una delle schede. Un allenamento solo aperto, senza serie, si chiude.
function adatta() {
  const v = Store.get('app/scheda'), c = cur();
  if (v?.giorni) { if (!schede().length) { creaScheda('La mia scheda', pulisci(v.giorni)); salvaCfg({ nome: v.nome || '', barra: v.barra || 20 }); } Store.del('app/scheda'); }
  if (c && !schede().length && !c.e.some(e => fatte(e).length)) Store.del('app/corrente');
}
const hot = window.claude?.hot; hot?.snapshot?.(() => ({ tab, aperto, scelto, fine, via0, bozza, titoloB }));
const via = d => { if (viste[d?.tab]) { tab = d.tab; aperto = +d.aperto || 0; scelto = d.scelto || ''; via0 = d.via0 || ''; bozza = d.bozza || ''; titoloB = d.titoloB || ''; if (d.fine > Date.now()) parti((d.fine - Date.now()) / 1000); } disegna(); Store.init('palestra', COL, q => { if (q === 'dati' && Store.ready) adatta(); aggiorna(); }); };
hot?.ready ? hot.ready(via) : via(hot?.data);
if (!window.claude) { navigator.storage?.persist?.()?.catch?.(() => {}); if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {}); }
}
