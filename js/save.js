// Border Paper — sauvegarde locale (localStorage) + synchronisation cloud (Supabase)
window.Save = (() => {
  const KEY = "borderpaper.v1";
  const cfg = window.BP_CONFIG || {};
  const empty = () => ({ campaign: null, endless: null, best: 0, updated: 0 });
  let client = null, user = null;

  function readLocal() {
    try { return Object.assign(empty(), JSON.parse(localStorage.getItem(KEY)) || {}); }
    catch (_) { return empty(); }
  }
  function writeLocal(d) { try { localStorage.setItem(KEY, JSON.stringify(d)); } catch (_) {} }

  let data = readLocal();
  const enabled = !!(cfg.supabaseUrl && cfg.supabaseAnonKey && window.supabase && window.supabase.createClient);

  async function init(onChange) {
    if (!enabled) return;
    try {
      client = window.supabase.createClient(cfg.supabaseUrl, cfg.supabaseAnonKey);
      const { data: { session } } = await client.auth.getSession();
      user = session ? session.user : null;
      client.auth.onAuthStateChange((_ev, s) => { user = s ? s.user : null; if (onChange) onChange(); });
      if (user) await sync();
    } catch (e) { console.warn("Supabase indisponible", e); }
  }

  // Garde la sauvegarde la plus récente entre le navigateur et le cloud
  async function sync() {
    if (!client || !user) return;
    const { data: row, error } = await client.from("saves").select("data").eq("user_id", user.id).maybeSingle();
    if (error) throw error;
    const cloud = row && row.data;
    if (cloud && (cloud.updated || 0) > (data.updated || 0)) { data = Object.assign(empty(), cloud); writeLocal(data); }
    else await pushCloud();
  }

  async function pushCloud() {
    if (!client || !user) return;
    const { error } = await client.from("saves").upsert({ user_id: user.id, data, updated_at: new Date().toISOString() });
    if (error) throw error;
  }

  function get() { return data; }

  async function set(patch) {
    Object.assign(data, patch, { updated: Date.now() });
    writeLocal(data);
    if (!user) return "local";
    try { await pushCloud(); return "cloud"; } catch (e) { console.warn(e); return "error"; }
  }

  async function signUp(email, password, pseudo) {
    const r = await client.auth.signUp({ email, password, options: { data: { pseudo } } });
    if (r.error) throw r.error;
    if (r.data.session) { user = r.data.user; await sync(); return "in"; }
    return "confirm";
  }
  async function signIn(email, password) {
    const r = await client.auth.signInWithPassword({ email, password });
    if (r.error) throw r.error;
    user = r.data.user; await sync();
  }
  async function signOut() { if (client) await client.auth.signOut(); user = null; }

  // Efface toute la progression (navigateur + compte en ligne)
  async function reset() {
    data = Object.assign(empty(), { updated: Date.now() });
    writeLocal(data);
    if (!user) return "local";
    try { await pushCloud(); return "cloud"; } catch (e) { console.warn(e); return "error"; }
  }

  return { enabled, init, get, set, reset, sync, signUp, signIn, signOut, user: () => user };
})();
