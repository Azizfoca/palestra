// Salvataggio: dentro Claude nel database della pagina, altrimenti nel browser del telefono.
// Cambiare i file dell'app non tocca i dati, finché l'indirizzo e la chiave «palestra» restano uguali.
window.Store = (() => {
  let key, cols, changed, db = null, busy = false, retry = null;
  let mem = {}, pending = {}, status = 'carico', ready = false;
  const seen = new Set();
  const read = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
  const keep = () => { try { localStorage.setItem(key + ':mem', JSON.stringify(mem)); localStorage.setItem(key + ':coda', JSON.stringify(pending)); } catch {} };
  const same = v => JSON.stringify(v, (_, x) => x && typeof x === 'object' && !Array.isArray(x) ? Object.fromEntries(Object.entries(x).sort(([a], [b]) => a < b ? -1 : 1)) : x);
  const setStatus = s => { if (s !== status) { status = s; changed('stato'); } };
  const put = (path, data) => {
    const i = path.lastIndexOf('/'), c = path.slice(0, i), id = path.slice(i + 1);
    mem[c] ??= {};
    if (data === null) delete mem[c][id]; else mem[c][id] = data;
  };
  async function flush() {
    if (!db || busy) return;
    busy = true;
    try {
      for (let path; (path = Object.keys(pending)[0]);) {
        const data = pending[path];
        if (data === null) await db.doc(path).delete(); else await db.doc(path).set(data);
        if (pending[path] === data) delete pending[path];
        keep();
      }
      setStatus('ok');
    } catch {
      setStatus('errore');
      clearTimeout(retry); retry = setTimeout(flush, 15000);
    }
    busy = false;
  }
  function begin() { if (!ready) { ready = true; changed('dati'); } }
  async function init(k, collections, onChange) {
    key = k; cols = collections; changed = onChange;
    mem = read(key + ':mem', {}); pending = read(key + ':coda', {});
    for (const c of cols) mem[c] ??= {};
    const timer = setTimeout(() => { if (!ready) { setStatus('locale'); begin(); } }, 10000);
    try { db = window.claude?.use ? await window.claude.use('db') : null; } catch { db = null; }
    if (!db) { clearTimeout(timer); setStatus('locale'); begin(); return; }
    for (const c of cols) db.collection(c).onSnapshot(snap => {
      const cached = snap.metadata?.fromCache === true;
      const next = {};
      snap.docs.forEach(d => { next[d.id] = JSON.parse(JSON.stringify(d.data())); });
      if (cached && !snap.docs.length) return;
      const before = same(mem[c]);
      mem[c] = next;
      for (const [p, d] of Object.entries(pending)) if (p.slice(0, p.lastIndexOf('/')) === c) put(p, d);
      keep();
      if (!cached) seen.add(c);
      if (seen.size === cols.length) { clearTimeout(timer); if (status !== 'errore') setStatus('ok'); begin(); flush(); }
      if (ready && same(mem[c]) !== before) changed('dati');
    }, () => { clearTimeout(timer); setStatus('locale'); begin(); });
  }
  return {
    init,
    all: c => mem[c] || {},
    get: path => { const i = path.lastIndexOf('/'); return mem[path.slice(0, i)]?.[path.slice(i + 1)]; },
    set(path, data) { const d = JSON.parse(JSON.stringify(data)); put(path, d); if (window.claude) pending[path] = d; keep(); flush(); },
    del(path) { put(path, null); if (window.claude) pending[path] = null; keep(); flush(); },
    get status() { return status; },
    get ready() { return ready; },
  };
})();
