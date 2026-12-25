// Storage. Local mode uses the browser's IndexedDB; cloud mode uses Supabase.
// Both expose: all, put, del, putFile, getFile, delFile.
const Store = (() => {
  const C = window.CONFIG || {};
  const cloud = !!(C.SUPABASE_URL && C.SUPABASE_KEY);
  let opening, sb, uid;

  const open = () => opening || (opening = new Promise((res, rej) => {
    const rq = indexedDB.open('silai', 1);
    rq.onupgradeneeded = () => {
      rq.result.createObjectStore('records', { keyPath: 'id' });
      rq.result.createObjectStore('files');
      rq.result.createObjectStore('kv');
    };
    rq.onsuccess = () => res(rq.result);
    rq.onerror = () => rej(rq.error);
  }));
  async function tx(name, mode, fn) {
    const db = await open();
    return new Promise((res, rej) => {
      const t = db.transaction(name, mode);
      const rq = fn(t.objectStore(name));
      t.oncomplete = () => res(rq && rq.result);
      t.onerror = t.onabort = () => rej(t.error);
    });
  }
  const kv = {
    get: k => tx('kv', 'readonly', s => s.get(k)),
    set: (k, v) => tx('kv', 'readwrite', s => s.put(v, k)),
    del: k => tx('kv', 'readwrite', s => s.delete(k))
  };
  const local = {
    all: () => tx('records', 'readonly', s => s.getAll()),
    put: r => tx('records', 'readwrite', s => s.put(r)),
    del: id => tx('records', 'readwrite', s => s.delete(id)),
    putFile: (id, blob) => tx('files', 'readwrite', s => s.put(blob, id)),
    getFile: id => tx('files', 'readonly', s => s.get(id)),
    delFile: id => tx('files', 'readwrite', s => s.delete(id))
  };

  const check = r => { if (r.error) throw r.error; return r.data; };
  const path = id => uid + '/' + id;
  const remote = {
    async all() {
      const out = [];
      for (let from = 0; ; from += 1000) {
        const rows = check(await sb.from('records').select('data').order('id').range(from, from + 999));
        out.push(...rows.map(r => r.data));
        if (rows.length < 1000) return out;
      }
    },
    put: async r => check(await sb.from('records').upsert({ id: r.id, data: r })),
    del: async id => check(await sb.from('records').delete().eq('id', id)),
    putFile: async (id, blob) => check(await sb.storage.from('files').upload(path(id), blob, { upsert: true, contentType: blob.type })),
    getFile: async id => (await sb.storage.from('files').download(path(id))).data,
    delFile: async id => check(await sb.storage.from('files').remove([path(id)]))
  };

  // Returns true when the app can be used, false when login is needed.
  async function init() {
    if (!cloud) {
      try { navigator.storage && navigator.storage.persist && navigator.storage.persist(); } catch (e) {}
      return true;
    }
    await new Promise((res, rej) => {
      const s = document.createElement('script');
      s.src = 'vendor/supabase.js';
      s.onload = res; s.onerror = rej;
      document.head.append(s);
    });
    sb = window.supabase.createClient(C.SUPABASE_URL, C.SUPABASE_KEY);
    const { data } = await sb.auth.getSession();
    uid = data.session && data.session.user.id;
    // Opened without internet: show the last saved copy instead of the login screen.
    if (!uid && !navigator.onLine && (await kv.get('cache'))) api.startedOffline = true;
    return !!uid || api.startedOffline;
  }
  async function login(email, password) {
    uid = check(await sb.auth.signInWithPassword({ email, password })).user.id;
  }
  async function logout() {
    await sb.auth.signOut();
    await kv.del('cache');
  }

  const api = Object.assign({ cloud, init, login, logout, kv, startedOffline: false }, cloud ? remote : local);
  return api;
})();
