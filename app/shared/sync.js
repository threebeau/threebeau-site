/* Heaps shared family vault.
   The family code never leaves the phone. From it the app derives:
   a vault id, a join key (proves you belong) and a lock key (encrypts every record).
   The server only ever stores scrambled data. */
(function () {
  const URL_ = 'https://uzqcjoblmkstgtkicatk.supabase.co';
  const KEY_ = 'sb_publishable_UWgMDorSEWKQxNP8QiKMAA_34SJjZB1';
  const LS = 'heaps.v1.';
  // Demo mode (?demo=1): used by the live demo on threebeau.com/heaps. Loads a made-up household,
  // never reads or writes a visitor's real heaps data, never syncs, never calls paid smart features.
  const DEMO = /[?&]demo=1/.test(location.search);
  if (DEMO) {
    window.HSMART_MOCK = true;
    document.documentElement.dataset.demo = '1';
    const css = document.createElement('style'); css.textContent = '.exbar{display:none!important}'; document.head.appendChild(css);
    const SP = Storage.prototype, g = SP.getItem, st = SP.setItem, rm = SP.removeItem, mine = k => /^(heaps|tab\.)/.test(String(k));
    SP.getItem = function (k) { return mine(k) ? null : g.call(this, k); };
    SP.setItem = function (k, v) { if (!mine(k)) return st.call(this, k, v); };
    SP.removeItem = function (k) { if (!mine(k)) return rm.call(this, k); };
    const f = window.fetch.bind(window);
    window.fetch = function (u, o) {
      const s = typeof u === 'string' ? u : (u && u.url) || '';
      if (/supabase\.co/.test(s)) return Promise.reject(new Error('demo'));
      if (/^(\.\/)?seed\.json/.test(s)) return f('seed-demo.json', o);
      return f(u, o);
    };
    const toastDemo = () => { let t = document.getElementById('demoToast'); if (!t) { t = document.createElement('div'); t.id = 'demoToast'; t.style.cssText = 'position:fixed;left:50%;bottom:96px;transform:translateX(-50%);z-index:9999;background:#3A2140;color:#FFF6E5;font:600 15px/1.3 Fredoka,sans-serif;padding:12px 18px;border-radius:16px;box-shadow:0 10px 30px rgba(0,0,0,.25);text-align:center;max-width:86%;transition:opacity .3s'; document.body.appendChild(t); } t.innerHTML = 'Demo only &#10024;<br><span style="font-weight:500;opacity:.85">Get the app to use every tab.</span>'; t.style.opacity = '1'; clearTimeout(t._h); t._h = setTimeout(() => { t.style.opacity = '0'; }, 2200); };
    document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('.tabs button, nav.hb-bot button'); if (!b) return; if (window.HDEMO_OPEN) return; const all = [...b.parentNode.querySelectorAll('button')]; if (all.indexOf(b) > 0) { e.preventDefault(); e.stopImmediatePropagation(); toastDemo(); } }, true);
    document.addEventListener('click', e => { const a = e.target.closest && e.target.closest('a[href]'); if (!a) return; const h = a.getAttribute('href') || ''; if (/^\.\.\/(kitchen|budget|trips|camp|baby|homeschool|music)\//.test(h) && !/demo=1/.test(h)) a.setAttribute('href', h + (h.indexOf('?') > -1 ? '&' : '?') + 'demo=1&nowelcome=1'); }, true);
  }
  const enc = new TextEncoder(), dec = new TextDecoder();
  const hex = b => [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('');
  const b64 = b => { const u = new Uint8Array(b); let s = ''; for (let i = 0; i < u.length; i += 0x8000) s += String.fromCharCode.apply(null, u.subarray(i, i + 0x8000)); return btoa(s); }; // in pieces: spreading a big array overflows the stack
  const unb64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
  const now = () => Date.now();
  const rid = () => now().toString(36) + Math.random().toString(36).slice(2, 7);

  function normCode(c) { return String(c || '').toUpperCase().replace(/[^A-Z0-9]/g, ''); }
  function newCode() {
    const A = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789', r = crypto.getRandomValues(new Uint8Array(12));
    let s = ''; r.forEach((x, i) => { s += A[x % A.length]; if (i % 4 === 3 && i < 11) s += '-'; }); return s;
  }

  const H = {
    ready: false, online: false, code: null, vid: null, jk: null, aes: null, tok: null,
    data: {}, dirty: new Set(), listeners: [], status: 'local',
    on(fn) { this.listeners.push(fn); },
    emit(why) { this.listeners.forEach(f => { try { f(why); } catch (e) { console.error(e); } }); },
    setStatus(s) { this.status = s; document.documentElement.dataset.sync = s; this.emit('status'); },

    async derive(code) {
      const base = await crypto.subtle.importKey('raw', enc.encode(normCode(code)), 'PBKDF2', false, ['deriveBits']);
      const bits = new Uint8Array(await crypto.subtle.deriveBits({ name: 'PBKDF2', salt: enc.encode('heaps-family-v1'), iterations: 150000, hash: 'SHA-256' }, base, 640));
      this.vid = hex(bits.slice(0, 16));
      this.jk = hex(bits.slice(16, 48));
      this.aes = await crypto.subtle.importKey('raw', bits.slice(48, 80), 'AES-GCM', false, ['encrypt', 'decrypt']);
    },
    async seal(obj) {
      const iv = crypto.getRandomValues(new Uint8Array(12));
      const ct = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, this.aes, enc.encode(JSON.stringify(obj)));
      const out = new Uint8Array(12 + ct.byteLength); out.set(iv); out.set(new Uint8Array(ct), 12); return b64(out);
    },
    async open(s) {
      const b = unb64(s);
      const pt = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: b.slice(0, 12) }, this.aes, b.slice(12));
      return JSON.parse(dec.decode(pt));
    },
    hdr() { return { apikey: KEY_, Authorization: 'Bearer ' + this.tok, 'Content-Type': 'application/json' }; },
    async session() {
      let s; try { s = JSON.parse(localStorage.getItem(LS + 'sess')); } catch (e) { }
      if (s && s.exp > now() / 1000 + 120) { this.tok = s.at; return; }
      if (s && s.rt) {
        const r = await fetch(URL_ + '/auth/v1/token?grant_type=refresh_token', { method: 'POST', headers: { apikey: KEY_, 'Content-Type': 'application/json' }, body: JSON.stringify({ refresh_token: s.rt }) });
        if (r.ok) { const j = await r.json(); this.keep(j); return; }
      }
      const r = await fetch(URL_ + '/auth/v1/signup', { method: 'POST', headers: { apikey: KEY_, 'Content-Type': 'application/json' }, body: '{}' });
      if (!r.ok) throw new Error('signin'); this.keep(await r.json());
    },
    keep(j) { this.tok = j.access_token; localStorage.setItem(LS + 'sess', JSON.stringify({ at: j.access_token, rt: j.refresh_token, exp: j.expires_at || (now() / 1000 + 3000) })); },

    // ---------- local data ----------
    // Names of lists with changes that haven't reached the server yet. Saved, so closing the app offline never strands them.
    saveDirty() { if (DEMO || !this.vid) return; try { localStorage.setItem(LS + 'dirty.' + this.vid, JSON.stringify([...this.dirty, ...this.sending])); } catch (e) { } },
    loadDirty() { if (DEMO || !this.vid) return; try { (JSON.parse(localStorage.getItem(LS + 'dirty.' + this.vid)) || []).forEach(n => this.dirty.add(n)); } catch (e) { } },
    sending: new Set(),
    loadLocal() { this.lastSig = null; if (DEMO) { this.data = {}; return; } try { this.data = JSON.parse(localStorage.getItem(LS + 'data.' + (this.vid || 'local'))) || {}; } catch (e) { this.data = {}; } },
    // Full phone? Keep the live copy in the bigger on-phone database instead, and say so. Nothing is dropped quietly.
    full: false,
    saveLocal() {
      if (DEMO) return; const k = LS + 'data.' + (this.vid || 'local'), j = JSON.stringify(this.data);
      try { localStorage.setItem(k, j); if (this.full) { this.full = false; localStorage.removeItem(k + '.big'); this.snapOp('readwrite', st => st.delete('live|' + k)).catch(() => { }); } this.saveDirty(); return; } catch (e) { }
      const first = !this.full; this.full = true;
      this.snapOp('readwrite', st => st.put({ t: now(), j }, 'live|' + k)).then(() => {
        try { localStorage.removeItem(k); localStorage.setItem(k + '.big', '1'); } catch (e) { } this.saveDirty(); if (first) this.emit('big');
      }, () => { this.setStatus('full'); this.emit('full'); });
    },
    async loadBig() {
      if (DEMO) return; const k = LS + 'data.' + (this.vid || 'local');
      try { const r = await this.snapOp('readonly', st => st.get('live|' + k)); if (!r || !r.j) return; const d = JSON.parse(r.j); this.full = true;
        for (const n in d) this.merge(n, d[n]); } catch (e) { }
    },
    col(name) { return this.data[name] || (this.data[name] = {}); },
    list(name) { return Object.values(this.col(name)).filter(r => r && typeof r === 'object' && r.id && !r._del).sort((a, b) => (a.sort ?? a._c ?? 0) - (b.sort ?? b._c ?? 0)); },
    get(name, id) { const r = this.col(name)[id]; return r && !r._del ? r : null; },
    put(name, rec) {
      if (!rec || typeof rec !== 'object' || Array.isArray(rec)) { console.warn('heaps: skipped a bad save to', name, rec); return null; }
      const c = this.col(name); rec.id = rec.id || rid();
      const old = c[rec.id] || {}; c[rec.id] = Object.assign({}, old, rec, { _t: now(), _c: old._c || now() });
      this.touch(name); return c[rec.id];
    },
    del(name, id) { const c = this.col(name); if (c[id]) { const o = c[id]; c[id] = o._del ? o : Object.assign({}, o, { _del: 1, _t: now(), _dt: now() }); this.touch(name); } },
    // Recently deleted: deleted records keep their data for 30 days, then only a stub stays (so the delete still syncs).
    trash() { const out = [], cut = now() - 30 * 864e5; for (const name in this.data) { if (/\.settings$|^ex\.|^start\.|^fam\.info$/.test(name)) continue; for (const id in this.data[name]) { const r = this.data[name][id]; if (r && r._del && r._dt && r._dt > cut && id !== 'main') out.push({ name, rec: r }); } } return out.sort((a, b) => b.rec._dt - a.rec._dt); },
    undel(name, id) { const r = this.col(name)[id]; if (!r || !r._del) return; const c = Object.assign({}, r); delete c._del; delete c._dt; this.col(name)[id] = Object.assign(c, { _t: now() }); this.touch(name); },
    prune() { const cut = now() - 30 * 864e5; let ch = false; for (const name in this.data) for (const id in this.data[name]) { const r = this.data[name][id]; if (r && r._del && (r._dt || 0) < cut && Object.keys(r).length > 3) { this.data[name][id] = { id, _del: 1, _t: r._t }; ch = true; } } if (ch) this.saveLocal(); },
    // Daily snapshots of everything, kept on this phone for 14 days.
    snapDB() { return new Promise((res, rej) => { const q = indexedDB.open('heaps-snaps', 1); q.onupgradeneeded = () => q.result.createObjectStore('s'); q.onsuccess = () => res(q.result); q.onerror = () => rej(q.error); }); },
    async snapOp(mode, fn) { const db = await this.snapDB(); return new Promise((res, rej) => { const tx = db.transaction('s', mode), st = tx.objectStore('s'); const r = fn(st); tx.oncomplete = () => res(r && r.result); tx.onerror = () => rej(tx.error); }); },
    async snapDaily() {
      if (DEMO) return;
      try { const day = new Date().toISOString().slice(0, 10), key = (this.vid || 'local') + '|' + day;
        const keys = (await this.snapOp('readonly', st => st.getAllKeys())) || [], mine = keys.filter(k => k.startsWith((this.vid || 'local') + '|')).sort();
        if (!mine.includes(key) && Object.keys(this.data).length) await this.snapOp('readwrite', st => st.put(JSON.stringify(this.data), key));
        const old = mine.concat(mine.includes(key) ? [] : [key]).sort().slice(0, -14); if (old.length) await this.snapOp('readwrite', st => old.forEach(k => st.delete(k)));
      } catch (e) { }
    },
    async snaps() { try { const keys = (await this.snapOp('readonly', st => st.getAllKeys())) || []; return keys.filter(k => k.startsWith((this.vid || 'local') + '|')).map(k => k.split('|')[1]).sort().reverse(); } catch (e) { return []; } },
    async snapGet(day) { const j = await this.snapOp('readonly', st => st.get((this.vid || 'local') + '|' + day)); return j ? JSON.parse(j) : null; },
    // Make the data match a snapshot or backup file. Anything newer goes to Recently deleted, so nothing is truly lost.
    restoreAll(snap) {
      const t = now(); let n = 0;
      for (const name in snap) { const c = this.col(name); for (const id in snap[name]) { const r = snap[name][id]; if (!r) continue; const cur = c[id]; if (JSON.stringify(Object.assign({}, cur, { _t: 0 })) === JSON.stringify(Object.assign({}, r, { _t: 0 }))) continue; c[id] = Object.assign({}, r, { _t: t }); n++; } this.dirty.add(name); }
      for (const name in this.data) { if (/^fam\./.test(name)) continue; const c = this.data[name]; for (const id in c) { if (!(snap[name] || {})[id] && !c[id]._del) { c[id] = Object.assign({}, c[id], { _del: 1, _t: t, _dt: t }); n++; this.dirty.add(name); } } }
      this.saveLocal(); this.emit('remote'); this.schedule(); return n;
    },
    setting(name, patch) { return patch ? this.put(name, Object.assign({ id: 'main' }, patch)) : (this.get(name, 'main') || {}); },
    touch(name) { if (this.code) this.dirty.add(name); this.saveLocal(); this.emit('local'); this.schedule(); },

    // ---------- sync ----------
    merge(name, remote) {
      const c = this.col(name); let changed = false;
      for (const id in remote) { const r = remote[id], l = c[id]; if (!l || (r._t || 0) > (l._t || 0)) { c[id] = r; changed = true; } }
      return changed;
    },
    timer: null,
    schedule() { if (!this.code) return; clearTimeout(this.timer); this.timer = setTimeout(() => this.push(), 700); },
    // A list of what's saved and when, from the last full download. Checking it first is a few KB;
    // the full download is megabytes, so it only runs when something on the server actually changed.
    lastSig: null,
    async pull() {
      if (!this.code) return false;
      if (this.lastSig !== null) {
        try {
          const c = await fetch(URL_ + '/rest/v1/hb_docs?select=k,updated_at&vault_id=eq.' + this.vid + '&k=not.like.ph.*&order=k', { headers: this.hdr() });
          if (c.ok) {
            const sig = (await c.json()).map(x => x.k + '@' + x.updated_at).join('|');
            if (sig === this.lastSig) { if (this.dirty.size && !this.pushing) this.schedule(); return false; }
          }
        } catch (e) { }
      }
      const r = await fetch(URL_ + '/rest/v1/hb_docs?select=k,data,updated_at&vault_id=eq.' + this.vid + '&k=not.like.ph.*&order=k', { headers: this.hdr() });
      if (r.status === 401) { localStorage.removeItem(LS + 'sess'); await this.session(); await this.join(); return this.pull(); }
      if (!r.ok) throw new Error('pull ' + r.status);
      let changed = false; const seen = {}, rows = await r.json();
      // An empty answer for a family that used to have data means someone chose Delete all. Never send the old copy back up.
      let wiped = false; try { if (rows.length) localStorage.setItem(LS + 'had.' + this.vid, '1'); else wiped = !!localStorage.getItem(LS + 'had.' + this.vid); } catch (e) { }
      for (const row of rows) {
        // Big collections are stored in pieces: "k.recipes", "k.recipes~1", "k.recipes~2"...
        const m = /^(.*)~(\d+)$/.exec(row.k), base = m ? m[1] : row.k;
        if (m) this.chunkMax[base] = Math.max(this.chunkMax[base] || 0, +m[2]);
        try { const o = await this.open(row.data); Object.assign(seen[base] = seen[base] || {}, o); if (this.merge(base, o)) changed = true; } catch (e) { console.warn('skip', row.k); }
      }
      // Anything this phone has that the server doesn't (or has an older copy of) goes back in the queue.
      if (!wiped) for (const name in this.data) { const srv = seen[name] || {}, c = this.data[name]; for (const id in c) { if (c[id] && (c[id]._t || 0) > ((srv[id] || {})._t || 0)) { this.dirty.add(name); break; } } }
      if (changed) { this.saveLocal(); this.emit('remote'); }
      this.lastSig = rows.map(x => x.k + '@' + x.updated_at).join('|');
      if (this.dirty.size && !this.pushing) this.schedule();
      return changed;
    },
    async push() {
      if (!this.code || this.pushing || !this.dirty.size) return;
      let names = []; this.pushing = true;
      try {
        this.setStatus('saving');
        await this.pull();
        names = [...this.dirty]; this.dirty.clear(); names.forEach(n => this.sending.add(n));
        // Each collection is saved on its own, so one that fails can't stop the rest from syncing.
        const failed = [];
        for (const k of names) {
          try {
            const parts = this.splitCol(k), prev = this.chunkMax[k] || 0, rows = [];
            for (let i = 0; i < Math.max(parts.length, prev + 1); i++) rows.push({ vault_id: this.vid, k: i ? k + '~' + i : k, data: await this.seal(parts[i] || {}) });
            for (const row of rows) { // one piece per request keeps each request small
              const r = await fetch(URL_ + '/rest/v1/hb_docs', { method: 'POST', headers: Object.assign(this.hdr(), { Prefer: 'resolution=merge-duplicates,return=minimal' }), body: JSON.stringify([row]) });
              if (!r.ok) throw new Error('push ' + r.status);
            }
            this.chunkMax[k] = Math.max(parts.length - 1, prev);
          } catch (e) { failed.push(k); }
        }
        names = failed; if (failed.length) throw new Error('push');
        this.sending.clear(); this.pushing = false; this.saveDirty();
        this.setStatus('synced'); if (this.dirty.size) this.schedule();
      } catch (e) { names.forEach(n => this.dirty.add(n)); this.sending.clear(); this.pushing = false; this.saveDirty(); this.setStatus('offline'); clearTimeout(this.retry); this.retry = setTimeout(() => this.push(), 8000); }
    },
    // Split a collection into pieces that each stay well under the 2 MB-per-row server limit (after encryption).
    chunkMax: {},
    splitCol(name) {
      const c = this.col(name), out = [{}]; let size = 0; const LIM = 900000;
      for (const id in c) { const n = enc.encode(JSON.stringify(c[id])).length + id.length + 8; if (size + n > LIM && Object.keys(out[out.length - 1]).length) { out.push({}); size = 0; } out[out.length - 1][id] = c[id]; size += n; }
      return out;
    },
    async join() {
      const r = await fetch(URL_ + '/rest/v1/rpc/hb_open', { method: 'POST', headers: this.hdr(), body: JSON.stringify({ v: this.vid, key: this.jk }) });
      if (!r.ok) throw new Error('join ' + r.status);
      if ((await r.text()).trim() !== 'true') throw new Error('wrongcode');
    },

    // ---------- start ----------
    async start(opts) {
      opts = opts || {};
      if (DEMO) { this.demo = true; this.data = {}; this.ready = true; this.setStatus('local'); this.emit('ready'); return false; }
      // The family code rides along in the link (?code=, or #code= from older invite emails) and stays there,
      // so "Add to Home Screen" saves it too. A Home Screen app keeps its own storage, separate from Safari.
      const qs = new URLSearchParams(location.search), hs = new URLSearchParams(location.hash.slice(1));
      const fromLink = normCode(hs.get('code') || qs.get('code') || '');
      if (fromLink.length >= 12) localStorage.setItem(LS + 'code', fromLink);
      const code = localStorage.getItem(LS + 'code');
      if (code) this.linkCode(code);
      if (!code) { this.fresh = !localStorage.getItem(LS + 'data.local') || !!localStorage.getItem(LS + 'askcode'); if (this.fresh) localStorage.setItem(LS + 'askcode', '1'); this.loadLocal(); await this.loadBig(); this.ready = true; this.setStatus('local'); this.emit('ready'); setTimeout(() => this.snapDaily(), 4000); return false; }
      this.code = code; await this.derive(code); this.loadLocal(); await this.loadBig(); this.loadDirty(); this.loadPhq();
      if (localStorage.getItem(LS + 'carry')) { // a brand-new family code: bring along what this phone already had
        localStorage.removeItem(LS + 'carry');
        if (!Object.keys(this.data).length) { let L = {}; try { L = JSON.parse(localStorage.getItem(LS + 'data.local')) || {}; } catch (e) { } this.data = L; Object.keys(L).forEach(k => this.dirty.add(k)); this.saveLocal(); }
      }
      this.ready = true; this.emit('ready');
      try {
        this.setStatus('saving'); await this.session(); await this.join(); await this.pull(); if (this.dirty.size) await this.push(); this.phFlush();
        if (opts.seed) await opts.seed(this);
        if (this.dirty.size) await this.push(); if (this.status !== 'offline') this.setStatus('synced'); this.online = true;
      } catch (e) { this.setStatus(e.message === 'wrongcode' ? 'wrongcode' : 'offline'); if (e.message !== 'wrongcode') this.rejoin(); }
      this.emit('remote'); this.prune(); setTimeout(() => this.snapDaily(), 4000);
      setInterval(() => { if (document.visibilityState === 'visible') this.pull().catch(() => { }); }, 20000);
      document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') this.pull().catch(() => { }); else this.push(); });
      window.addEventListener('online', () => { this.pull().then(() => this.push()).then(() => this.phFlush()).catch(() => { }); });
      setInterval(() => { if (this.phq.length) this.phFlush(); }, 30000);
      return true;
    },
    // Opened with no signal: keep trying to sign in quietly, then send whatever changed meanwhile.
    rejoin() { clearTimeout(this.rj); this.rj = setTimeout(async () => { try { await this.session(); await this.join(); await this.pull(); if (this.dirty.size) await this.push(); else this.setStatus('synced'); this.online = true; this.phFlush(); } catch (e) { if (e.message === 'wrongcode') this.setStatus('wrongcode'); else this.rejoin(); } }, 10000); },
    // Put the code in the address (and take it out) without reloading.
    linkCode(code) { try { const qs = new URLSearchParams(location.search), hs = new URLSearchParams(location.hash.slice(1)); hs.delete('code'); if (code) qs.set('code', this.pretty(code)); else qs.delete('code'); const q = qs.toString(), h = hs.toString(); history.replaceState(null, '', location.pathname + (q ? '?' + q : '') + (h ? '#' + h : '')); } catch (e) { } },
    async useCode(code) { if (DEMO) return; localStorage.setItem(LS + 'code', normCode(code)); localStorage.removeItem(LS + 'skipcode'); localStorage.removeItem(LS + 'askcode'); this.linkCode(normCode(code)); location.reload(); },
    newFamily() { if (DEMO) return; localStorage.setItem(LS + 'carry', '1'); this.useCode(newCode()); },
    skipCode() { localStorage.setItem(LS + 'skipcode', '1'); localStorage.removeItem(LS + 'askcode'); location.reload(); },
    skipped() { return !!localStorage.getItem(LS + 'skipcode'); },
    pretty(c) { c = normCode(c || this.code); return c.replace(/(.{4})(?=.)/g, '$1-'); },
    leave() { if (DEMO) return; localStorage.removeItem(LS + 'code'); this.linkCode(''); location.reload(); },
    async forget() {
      if (DEMO) return;
      await fetch(URL_ + '/rest/v1/rpc/hb_forget', { method: 'POST', headers: this.hdr(), body: JSON.stringify({ v: this.vid }) });
      localStorage.removeItem(LS + 'data.' + this.vid); this.leave();
    },

    // ---------- photos ----------
    // Each photo is its own encrypted row ("ph.<id>"), fetched only when it's shown, and kept on this phone after that.
    phDB() { return new Promise((res, rej) => { const q = indexedDB.open('heaps-photos', 1); q.onupgradeneeded = () => q.result.createObjectStore('p'); q.onsuccess = () => res(q.result); q.onerror = () => rej(q.error); }); },
    async phLocal(mode, fn) { const db = await this.phDB(); return new Promise((res, rej) => { const tx = db.transaction('p', mode), r = fn(tx.objectStore('p')); tx.oncomplete = () => res(r && r.result); tx.onerror = () => rej(tx.error); }); },
    async putPhoto(dataUrl, id) {
      id = id || rid(); let kept = false;
      try { await this.phLocal('readwrite', st => st.put(dataUrl, (this.vid || 'local') + '|' + id)); kept = true; } catch (e) { }
      this._ph[id] = dataUrl;
      if (this.code && !DEMO) {
        try { await this.phSend(id, dataUrl); }
        catch (e) { if (!kept) throw e; if (!this.phq.includes(id)) this.phq.push(id); this.savePhq(); } // safe on this phone; goes up when there's signal
      }
      return id;
    },
    // Photos waiting for signal. The list is saved, so they still go up after the app is closed and reopened.
    phq: [],
    loadPhq() { try { this.phq = JSON.parse(localStorage.getItem(LS + 'phq.' + this.vid)) || []; } catch (e) { this.phq = []; } },
    savePhq() { try { localStorage.setItem(LS + 'phq.' + this.vid, JSON.stringify(this.phq)); } catch (e) { } },
    async phSend(id, u) {
      const row = { vault_id: this.vid, k: 'ph.' + id, data: await this.seal({ u }) };
      const r = await fetch(URL_ + '/rest/v1/hb_docs', { method: 'POST', headers: Object.assign(this.hdr(), { Prefer: 'resolution=merge-duplicates,return=minimal' }), body: JSON.stringify([row]) });
      if (!r.ok) throw new Error('photo ' + r.status);
    },
    async phFlush() {
      if (this.phBusy || !this.code || DEMO || !this.tok) return; this.phBusy = true;
      try { for (const id of [...this.phq]) { const u = await this.phLocal('readonly', st => st.get(this.vid + '|' + id)); if (u) await this.phSend(id, u); this.phq = this.phq.filter(x => x !== id); this.savePhq(); } } catch (e) { }
      this.phBusy = false;
    },
    _ph: {},
    async getPhoto(id) {
      if (this._ph[id]) return this._ph[id];
      const key = (this.vid || 'local') + '|' + id;
      let u = null; try { u = await this.phLocal('readonly', st => st.get(key)); } catch (e) { }
      if (!u && this.code && !DEMO) {
        try { const r = await fetch(URL_ + '/rest/v1/hb_docs?select=data&vault_id=eq.' + this.vid + '&k=eq.ph.' + encodeURIComponent(id), { headers: this.hdr() });
          if (r.ok) { const j = await r.json(); if (j[0]) { u = (await this.open(j[0].data)).u; try { await this.phLocal('readwrite', st => st.put(u, key)); } catch (e) { } } } } catch (e) { }
      }
      if (u) this._ph[id] = u; return u;
    },
    async delPhoto(id) {
      try { await this.phLocal('readwrite', st => st.delete((this.vid || 'local') + '|' + id)); } catch (e) { }
      delete this._ph[id]; if (this.phq.includes(id)) { this.phq = this.phq.filter(x => x !== id); this.savePhq(); }
      if (this.code && !DEMO) { try { await fetch(URL_ + '/rest/v1/hb_docs', { method: 'POST', headers: Object.assign(this.hdr(), { Prefer: 'resolution=merge-duplicates,return=minimal' }), body: JSON.stringify([{ vault_id: this.vid, k: 'ph.' + id, data: await this.seal({ gone: 1 }) }]) }); } catch (e) { } }
    },
    newCode, normCode, rid,
    exportAll() { return JSON.stringify(this.data, null, 2); }
  };
  window.Heaps = H;
})();
