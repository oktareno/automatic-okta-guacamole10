/* Koneksi ke Supabase (Auth + REST). Key "publishable" memang aman dipakai di frontend,
   asalkan tabel di database dilindungi Row Level Security (lihat supabase-setup.sql). */
const SUPABASE_URL = "https://hbewxxwuljlvpfvtekth.supabase.co";
const SUPABASE_KEY = "sb_publishable_AA6g-fCG4DRAr-m9di2vng_fM5wCu7M";
const SESSION_KEY = "kilau-session";

let session = null;
try { session = JSON.parse(localStorage.getItem(SESSION_KEY)); } catch (e) { session = null; }

function saveSession(s) {
  if (s && !s.expires_at) s.expires_at = Math.floor(Date.now() / 1000) + (s.expires_in || 3600);
  session = s || null;
  try { s ? localStorage.setItem(SESSION_KEY, JSON.stringify(s)) : localStorage.removeItem(SESSION_KEY); } catch (e) {}
}

async function sb(path, { method = "GET", body, token, headers = {} } = {}) {
  const h = { apikey: SUPABASE_KEY, "Content-Type": "application/json", ...headers };
  if (token) h.Authorization = "Bearer " + token;
  const r = await fetch(SUPABASE_URL + path, { method, headers: h, body: body ? JSON.stringify(body) : undefined });
  const t = await r.text();
  let d = {};
  try { d = t ? JSON.parse(t) : {}; } catch (e) {}
  if (!r.ok) throw new Error(d.msg || d.error_description || d.message || "Terjadi kesalahan (" + r.status + ")");
  return d;
}

async function signUp(email, password) {
  const d = await sb("/auth/v1/signup", { method: "POST", body: { email, password } });
  if (d.access_token) { saveSession(d); return d; }
  return null; // perlu konfirmasi email dulu
}

async function signIn(email, password) {
  const d = await sb("/auth/v1/token?grant_type=password", { method: "POST", body: { email, password } });
  saveSession(d);
  return d;
}

async function signOut() {
  const t = session && session.access_token;
  saveSession(null);
  if (t) { try { await sb("/auth/v1/logout", { method: "POST", token: t }); } catch (e) {} }
}

async function getToken() {
  if (!session) throw new Error("Silakan masuk dulu.");
  if (session.expires_at - 60 < Date.now() / 1000) {
    try {
      saveSession(await sb("/auth/v1/token?grant_type=refresh_token", { method: "POST", body: { refresh_token: session.refresh_token } }));
    } catch (e) {
      saveSession(null); renderAuth();
      throw new Error("Sesi berakhir, silakan masuk lagi.");
    }
  }
  return session.access_token;
}

async function saveOrder(order) {
  const token = await getToken();
  await sb("/rest/v1/orders", { method: "POST", token, body: order, headers: { Prefer: "return=minimal" } });
}
