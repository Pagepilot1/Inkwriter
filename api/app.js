// InkWriters Author Hub API: accounts, community, chats, reviews and notifications.
// One serverless function. Data lives in Postgres (Neon, through the Vercel integration).
"use strict";
const crypto = require("crypto");

const TEAMKEY = "team@inkwriters.co"; // the shared public identity of the InkWriters team
const FLAIRS = ["Discussion", "Question", "Tip", "Win", "Book rec"];
const STRIP = ["notes", "msgs", "unread", "teamUnread", "liked"]; // kept in their own tables
const MAXBODY = 3 * 1024 * 1024;

let _q = null;
function db() {
  if (_q) return _q;
  const url = process.env.DATABASE_URL || process.env.POSTGRES_URL;
  if (!url) throw httpErr(503, "The database isn't connected yet.");
  const { neon } = require("@neondatabase/serverless");
  const sql = neon(url);
  _q = (text, params = []) => sql.query(text, params);
  return _q;
}
function useDb(q) { _q = q; ready = false; } // for tests

let ready = false;
async function migrate() {
  if (ready) return;
  const q = db();
  await q(`create table if not exists users (key text primary key, email text unique not null, name text not null, pen text default '', role text not null, bio text default '', genre text default '', photo text default '', pass text not null, salt text not null, data jsonb default '{}'::jsonb, prefs jsonb default '{}'::jsonb, created timestamptz default now(), seen timestamptz default now())`);
  await q(`create table if not exists sessions (token text primary key, ukey text not null, created timestamptz default now())`);
  await q(`create table if not exists docs (coll text not null, id text not null, parent text default '', owner text default '', data jsonb default '{}'::jsonb, at timestamptz default now(), primary key (coll, id))`);
  await q(`create table if not exists notes (id text primary key, ukey text not null, t text not null, go text default '', ref jsonb default '{}'::jsonb, kind text default '', at timestamptz default now(), r boolean default false)`);
  await q(`create table if not exists attempts (email text not null, at timestamptz default now())`);
  await q(`create table if not exists rev (id int primary key, n bigint not null)`);
  const r = await q(`select n from rev where id=1`);
  if (!r.length) { await q(`insert into rev (id,n) values (1,1)`); await seed(); }
  ready = true;
}

/* ---------- helpers ---------- */
function httpErr(code, msg) { const e = new Error(msg); e.code = code; return e; }
const now = () => new Date().toISOString();
const rid = (n = 9) => crypto.randomBytes(n).toString("base64url").replace(/[-_]/g, "").slice(0, n).toLowerCase() || "x" + Date.now();
const okKey = s => typeof s === "string" && /^u[a-z0-9]{1,24}$/i.test(s);
const okId = s => typeof s === "string" && /^[a-z0-9]{1,24}$/i.test(s);
const str = (v, max) => String(v == null ? "" : v).slice(0, max);
const hash = (pw, salt) => crypto.scryptSync(pw, salt, 64).toString("hex");
async function bump() { await db()(`update rev set n=n+1 where id=1`); }
async function getDocs(coll) { return (await db()(`select id,parent,owner,data,at from docs where coll=$1`, [coll])).map(r => ({ ...r, data: typeof r.data === "string" ? JSON.parse(r.data) : r.data })); }
async function getDoc(coll, id) { const r = await db()(`select id,parent,owner,data,at from docs where coll=$1 and id=$2`, [coll, id]); if (!r.length) return null; const x = r[0]; return { ...x, data: typeof x.data === "string" ? JSON.parse(x.data) : x.data }; }
async function putDoc(coll, id, data, parent = "", owner = "") {
  await db()(`insert into docs (coll,id,parent,owner,data,at) values ($1,$2,$3,$4,$5::jsonb,now()) on conflict (coll,id) do update set data=excluded.data, parent=excluded.parent, owner=excluded.owner, at=now()`, [coll, id, parent, owner, JSON.stringify(data)]);
}
async function delDoc(coll, id) { await db()(`delete from docs where coll=$1 and id=$2`, [coll, id]); }
const parseJ = v => (typeof v === "string" ? JSON.parse(v) : v) || {};

// Large pictures are stored once and served by URL, so state stays small.
async function extractImages(v) {
  if (typeof v === "string") {
    if (v.startsWith("data:image/") && v.length > 1500) {
      if (v.length > 2_500_000) throw httpErr(413, "That image is too large. Try a smaller one.");
      const id = crypto.createHash("sha1").update(v).digest("hex").slice(0, 20);
      if (!(await getDoc("img", id))) await putDoc("img", id, { d: v });
      return "/api/app?img=" + id;
    }
    return v;
  }
  if (Array.isArray(v)) { const o = []; for (const x of v) o.push(await extractImages(x)); return o; }
  if (v && typeof v === "object") { const o = {}; for (const k of Object.keys(v)) o[k] = await extractImages(v[k]); return o; }
  return v;
}

/* ---------- phone and computer alerts (Web Push) ---------- */
// The server makes its own VAPID key pair on first use and keeps it in the database, so there is nothing to set up.
let _vapid = null, _wp = null;
async function vapid() {
  if (_vapid) return _vapid;
  let d = await getDoc("secret", "vapid");
  if (!d) { const k = require("web-push").generateVAPIDKeys(); await createOnce("secret", "vapid", { pub: k.publicKey, priv: k.privateKey }, "", ""); d = await getDoc("secret", "vapid"); }
  _vapid = d.data; return _vapid;
}
async function webpush() {
  if (_wp) return _wp;
  const w = require("web-push"), k = await vapid();
  w.setVapidDetails("mailto:info@inkwriters.co", k.pub, k.priv); _wp = w; return w;
}
let pushSender = null; // tests replace this
async function sendPush(ukey, t, go, ref) {
  const subs = await db()(`select id,data from docs where coll='push' and owner=$1`, [ukey]);
  if (!subs.length) return;
  const unread = (await db()(`select count(*)::int as n from notes where ukey=$1 and r=false`, [ukey]))[0]?.n || 0;
  const payload = JSON.stringify({ title: "InkWriters", body: str(t, 200), go: go || "feed", ref: ref || {}, badge: unread });
  const send = pushSender || (async (sub, body) => (await webpush()).sendNotification(sub, body, { TTL: 86400, urgency: "high" }));
  await Promise.all(subs.map(async s => {
    try { await send(parseJ(s.data).sub, payload); }
    catch (e) { if (e && (e.statusCode === 404 || e.statusCode === 410)) await delDoc("push", s.id); else console.error("push", e && (e.statusCode || e.message)); }
  }));
}

/* ---------- notifications: only the people involved ---------- */
async function teamKeys() { return (await db()(`select key from users where role='team'`)).map(r => r.key); }
async function notify(recipients, me, t, go, ref = {}, kind = "", pref = "") {
  const sent = new Set(), pushes = [];
  for (let k of recipients) {
    const list = k === TEAMKEY ? await teamKeys() : [k];
    for (const u of list) {
      if (!u || sent.has(u) || u === me.ukey || (k === TEAMKEY && me.key === TEAMKEY)) continue;
      const r = await db()(`select prefs from users where key=$1`, [u]); if (!r.length) continue;
      if (me.key && (await db()(`select 1 from docs where coll='block' and id=$1`, [u + "|" + me.key])).length) continue;
      const p = parseJ(r[0].prefs); if (pref && p[pref] === 0) continue;
      await db()(`insert into notes (id,ukey,t,go,ref,kind,at,r) values ($1,$2,$3,$4,$5::jsonb,$6,now(),false)`, [rid(12), u, str(t, 300), go, JSON.stringify(ref), kind]);
      sent.add(u);
      if (p.push !== 0) pushes.push(sendPush(u, t, go, ref).catch(e => console.error("push", e.message)));
    }
  }
  await Promise.race([Promise.all(pushes), new Promise(r => setTimeout(r, 8000))]);
  return sent.size;
}
async function notifyEveryone(me, t, go, ref, kind, pref) {
  const all = (await db()(`select key from users`)).map(r => r.key);
  return notify(all, me, t, go, ref, kind, pref);
}
async function displayName(key) {
  if (key === TEAMKEY) return "InkWriters team";
  const r = await db()(`select name,pen from users where key=$1`, [key]);
  return r.length ? (r[0].pen || r[0].name) : "A member";
}

/* ---------- seed ---------- */
async function seed() {
  const groups = [["g1","Memoir and life writing","For anyone turning real life into a book."],["g2","Amazon KDP help desk","Questions about KDP, categories, keywords and A+ Content."],["g3","Launch club","Plan launches together and cheer each other on."],["g4","Readers' corner","Readers and authors talking about books they love."],["g5","Children's book authors","Picture books, early readers and middle grade."],["g6","Fiction workshop","Craft, covers and blurbs for novelists."],["g7","Fantasy and sci-fi writers","Worldbuilding, magic systems, series and covers for speculative fiction."],["g8","Romance writers","Tropes, heat levels, series and what romance readers expect."],["g9","Thriller, mystery and crime","Twists, pacing and finding readers for page-turners."],["g10","Nonfiction and business authors","Books that build authority, speaking and consulting work."],["g11","Faith and Christian writers","Devotionals, testimony and faith-based fiction."],["g12","Self-help and wellness","Health, mindset and personal growth books."],["g13","Poetry corner","Craft, collections and how poets find readers."],["g14","Audiobooks and narration","Producing, narrating and selling audiobooks."],["g15","Cover and design clinic","Honest feedback on covers, A+ Content and ad images."],["g16","Book marketing and ads","Amazon Ads, newsletters, social and launch promotion."],["g17","Beta readers and critique","Find beta readers and trade honest critiques of drafts."],["g18","First-time authors","From first draft to first launch: ask anything."],["g19","Fantasy readers","Readers talking about the fantasy books they love."],["g20","BookTok and bookstagram","Short videos, reels and book photos that reach readers."]];
  const C = ["#081b33","#168568","#b3562f","#35506e","#8a6526","#5b4b8a","#1f5a48","#7a2e3a","#2b4d7a","#6a4220"];
  for (let i = 0; i < groups.length; i++) { const [id, name, desc] = groups[i]; await putDoc("group", id, { name, desc, c: C[i % C.length] }); }
  await putDoc("thread", "th1", { g: "g2", by: TEAMKEY, title: "Welcome to the KDP help desk", body: "Ask anything about KDP here: categories, keywords, A+ Content, pricing or why a book isn't showing in search. Experts from the InkWriters team answer here every week.\n\nPlease keep it kind, and never share passwords or account details.", flair: "Tip", at: now(), pin: 1 }, "g2", TEAMKEY);
  try { const S = require("./seed.json"); for (const p of S.posts || []) await putDoc("post", p.id, p, "", TEAMKEY); (S.showcase || []).forEach((s, i) => s.ord = i); for (const s of S.showcase || []) { const d = Object.assign({}, s); delete d.id; await putDoc("show", s.id, d); } for (const x of S.experts || []) { const d = Object.assign({}, x); delete d.id; await putDoc("expert", x.id, d, "", d.email); } } catch (e) { console.error("seed", e.message); }
  await putDoc("config", "rules", { v: ["Be kind and constructive.", "No spam, self-promotion only where a community allows it.", "No paid, swapped or fake reviews, here or on Amazon.", "Never share passwords, account numbers or payment details.", "Report anything that breaks these rules. The InkWriters team reviews every report."] });
}

/* ---------- auth ---------- */
function cookie(res, token, maxAge) {
  res.setHeader("Set-Cookie", `iw_s=${token}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${maxAge}`);
}
async function sessionUser(req) {
  const m = /(?:^|;\s*)iw_s=([A-Za-z0-9_-]{20,})/.exec(req.headers.cookie || "");
  if (!m) return null;
  const r = await db()(`select u.key,u.email,u.name,u.pen,u.role,u.bio,u.genre,u.photo,u.data,u.prefs from sessions s join users u on u.key=s.ukey where s.token=$1`, [m[1]]);
  if (!r.length) return null;
  const u = r[0];
  return { ukey: u.key, key: u.role === "team" ? TEAMKEY : u.key, role: u.role, email: u.email, name: u.name, pen: u.pen, bio: u.bio, genre: u.genre, photo: u.photo, data: parseJ(u.data), prefs: parseJ(u.prefs), token: m[1] };
}
async function newSession(res, ukey) {
  const token = crypto.randomBytes(32).toString("base64url");
  await db()(`insert into sessions (token,ukey) values ($1,$2)`, [token, ukey]);
  cookie(res, token, 60 * 60 * 24 * 60);
}
const emailOk = e => typeof e === "string" && /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(e) && e.length < 200;

/* ---------- team alert email on new sign-ups (optional: needs RESEND_API_KEY) ---------- */
const esc = v => String(v == null ? "" : v).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
async function emailTeam(subject, rows) {
  const keyApi = process.env.RESEND_API_KEY; if (!keyApi) return false;
  const to = (process.env.INKWRITERS_ALERT_EMAIL || "info@inkwriters.co").split(",").map(x => x.trim()).filter(Boolean);
  const from = process.env.INKWRITERS_ALERT_FROM || "InkWriters App <onboarding@resend.dev>";
  const text = rows.map(([k, v]) => k + ": " + v).join("\n") + "\n\nSee them in the app: https://www.inkwriters.co/app/#authors";
  const html = '<div style="font-family:-apple-system,Segoe UI,Arial,sans-serif;font-size:15px;color:#1c1b22"><p style="font-size:17px;font-weight:600">' + esc(subject) + '</p><table cellpadding="6" style="border-collapse:collapse">' + rows.map(([k, v]) => '<tr><td style="color:#6b6878">' + esc(k) + '</td><td>' + esc(v) + '</td></tr>').join("") + '</table><p><a href="https://www.inkwriters.co/app/#authors" style="color:#5b3fd6">Open the team view</a></p></div>';
  const ac = new AbortController(); const tm = setTimeout(() => ac.abort(), 5000);
  try {
    const r = await fetch("https://api.resend.com/emails", { method: "POST", signal: ac.signal, headers: { Authorization: "Bearer " + keyApi, "Content-Type": "application/json" }, body: JSON.stringify({ from, to, subject, text, html }) });
    if (!r.ok) console.error("alert email failed", r.status, (await r.text()).slice(0, 300));
    return r.ok;
  } catch (e) { console.error("alert email error", e.message); return false; } finally { clearTimeout(tm); }
}

/* ---------- member emails: weekly recap and a comeback note (needs RESEND_API_KEY and a verified sender) ---------- */
// Resend only delivers to members from a verified domain, so member emails stay off until INKWRITERS_MEMBER_FROM
// (or INKWRITERS_ALERT_FROM) names a sender on that domain, such as "InkWriters <info@inkwriters.co>".
let mailSender = null; // tests replace this
async function unsubSig(ukey) { const k = await vapid(); return crypto.createHmac("sha256", k.priv).update("unsub:" + ukey).digest("base64url").slice(0, 32); }
async function unsubUrl(ukey) { return "https://www.inkwriters.co/api/app?unsub=" + encodeURIComponent(ukey) + "&t=" + (await unsubSig(ukey)); }
async function emailMember(to, subject, lines, cta, ukey) {
  const keyApi = process.env.RESEND_API_KEY, from = process.env.INKWRITERS_MEMBER_FROM || process.env.INKWRITERS_ALERT_FROM;
  if (!mailSender && (!keyApi || !from || /resend\.dev/i.test(from))) return false;
  const off = await unsubUrl(ukey);
  const text = lines.join("\n\n") + "\n\n" + cta[0] + ": " + cta[1] + "\n\nYou get this because you have an InkWriters account. Stop these emails: " + off + " (or turn off Weekly email in Profile).";
  const html = '<div style="font-family:-apple-system,Segoe UI,Arial,sans-serif;font-size:16px;line-height:1.5;color:#1c1b22;max-width:560px">' + lines.map(l => "<p>" + esc(l) + "</p>").join("") + '<p><a href="' + esc(cta[1]) + '" style="display:inline-block;background:#081b33;color:#fff;padding:12px 18px;border-radius:10px;text-decoration:none">' + esc(cta[0]) + '</a></p><p style="font-size:13px;color:#6b6878">You get this because you have an InkWriters account. <a href="' + esc(off) + '" style="color:#6b6878">Stop these emails</a>, or turn off Weekly email in Profile.</p></div>';
  const msg = { from: from || "test", to: [to], subject, text, html, headers: { "List-Unsubscribe": "<" + off + ">", "List-Unsubscribe-Post": "List-Unsubscribe=One-Click" } };
  if (mailSender) return mailSender(msg);
  const ac = new AbortController(); const tm = setTimeout(() => ac.abort(), 5000);
  try {
    const r = await fetch("https://api.resend.com/emails", { method: "POST", signal: ac.signal, headers: { Authorization: "Bearer " + keyApi, "Content-Type": "application/json" }, body: JSON.stringify(msg) });
    if (!r.ok) console.error("member email failed", r.status, (await r.text()).slice(0, 300));
    return r.ok;
  } catch (e) { console.error("member email error", e.message); return false; } finally { clearTimeout(tm); }
}
async function unsubscribe(req, res, url) {
  const ukey = String(url.searchParams.get("unsub") || "").slice(0, 80), t = String(url.searchParams.get("t") || "");
  const ok = t.length === 32 && crypto.timingSafeEqual(Buffer.from(t), Buffer.from(await unsubSig(ukey)));
  const page = (h, p, form) => { res.statusCode = ok ? 200 : 400; res.setHeader("Content-Type", "text/html; charset=utf-8"); res.setHeader("Cache-Control", "no-store"); res.end('<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1"><title>InkWriters emails</title><div style="font-family:-apple-system,Segoe UI,Arial,sans-serif;max-width:480px;margin:60px auto;padding:0 20px;color:#1c1b22"><h1 style="font-size:22px">' + h + '</h1><p>' + p + '</p>' + (form || "") + '<p><a href="https://www.inkwriters.co/app/#profile">Open InkWriters</a></p></div>'); };
  if (!ok) return page("That link didn't work", "Turn off InkWriters emails in Profile instead.");
  // a GET only asks, because mail scanners open links on their own; the button (or a one-click client) confirms
  if (req.method !== "POST") return page("Stop InkWriters emails?", "You'll stop getting the weekly recap and reminder emails. Alerts in the app don't change.", '<form method="post"><button style="font-size:16px;padding:12px 18px;border-radius:10px;border:0;background:#081b33;color:#fff">Stop the emails</button></form>');
  await mergePrefs(ukey, { emails: 0 });
  return page("You won't get these emails anymore", "You can turn the weekly email back on any time in Profile.");
}

async function signup(b, res) {
  const email = str(b.email, 200).trim().toLowerCase(), pw = String(b.password || "");
  if (!str(b.name, 120).trim()) throw httpErr(400, "Enter your name.");
  if (!emailOk(email)) throw httpErr(400, "Enter a valid email address.");
  if (pw.length < 8 || pw.length > 200) throw httpErr(400, "Use at least 8 characters for your password.");
  if ((await db()(`select 1 from users where email=$1`, [email])).length) throw httpErr(409, "That email already has an account. Sign in instead.");
  let role = b.role === "reader" ? "reader" : "author", expertId = "";
  const invite = str(b.invite, 40).trim().toUpperCase();
  if (invite) {
    const xs = await getDocs("expert"); const x = xs.find(d => d.data.inviteEmail === email && d.data.invite === invite);
    const staff = (await getDoc("config", "staff"))?.data.v || [];
    const s = staff.find(p => (p.email || "").toLowerCase() === email && p.invite === invite);
    if (x) { role = "expert"; expertId = x.id; }
    else if (s) role = "team";
    else if (process.env.INKWRITERS_TEAM_CODE && invite === String(process.env.INKWRITERS_TEAM_CODE).trim().toUpperCase() && !(await teamKeys()).length) role = "team";
    else throw httpErr(400, "That invite code doesn't match this email. Check the code, or leave it empty to join as a member.");
  }
  const key = "u" + rid(10), salt = crypto.randomBytes(16).toString("hex");
  let data = b.data && typeof b.data === "object" ? b.data : {};
  for (const k of STRIP) delete data[k];
  data = await extractImages(data);
  if (role === "team" || role === "expert") data = { onboarded: 1 };
  await db()(`insert into users (key,email,name,pen,role,genre,pass,salt,data,prefs) values ($1,$2,$3,$4,$5,$6,$7,$8,$9::jsonb,$10::jsonb)`, [key, email, str(b.name, 120).trim(), str(b.pen, 120), role, str(b.genre, 60), hash(pw, salt), salt, JSON.stringify(data), JSON.stringify({ msgs: 1, community: 1, posts: 1, project: 1 })]);
  if (expertId) { const x = await getDoc("expert", expertId); x.data.email = key; delete x.data.invite; await putDoc("expert", expertId, x.data, "", key); }
  if (role === "team") { const st = (await getDoc("config", "staff"))?.data.v || []; const s = st.find(p => (p.email || "").toLowerCase() === email); if (s) { delete s.invite; s.joined = 1; await putDoc("config", "staff", { v: st }); } else { st.push({ name: str(b.name, 120), email, role: "Admin", joined: 1 }); await putDoc("config", "staff", { v: st }); } }
  if (b.lead && typeof b.lead === "object" && /^https:\/\/(www\.)?amazon\./i.test(String(b.lead.link || ""))) await putDoc("lead", rid(10), { name: str(b.name, 120), email, link: str(b.lead.link, 500), source: "Free assessment on sign-up", at: now() });
  if (role !== "team") await notify([key], { ukey: "", key: "" }, "Welcome to InkWriters. Start with a tour from Ink, your guide.", role === "expert" ? "xprofile" : "feed", {}, "update");
  const who = str(b.name, 120).trim(), label = { author: "author", reader: "reader", expert: "expert", team: "team member" }[role];
  await notify([TEAMKEY], { ukey: key, key }, "New " + label + " joined: " + who, role === "expert" ? "texperts" : role === "team" ? "team" : "authors", { member: key }, "update");
  const hasLead = b.lead && typeof b.lead === "object" && /^https:\/\/(www\.)?amazon\./i.test(String(b.lead.link || ""));
  await emailTeam("New " + label + " on InkWriters: " + who, [["Name", who], ["Pen name", str(b.pen, 120) || "None"], ["Email", email], ["Joined as", label], ["Genre", str(b.genre, 60) || "Not given"], ["Amazon link", hasLead ? str(b.lead.link, 500) : "None"], ["Time", new Date().toUTCString()]]);
  await bump();
  await newSession(res, key);
}
async function signin(b, res) {
  const email = str(b.email, 200).trim().toLowerCase(), pw = String(b.password || "");
  const a = await db()(`select count(*)::int as n from attempts where email=$1 and at > now() - interval '15 minutes'`, [email]);
  if ((a[0]?.n || 0) >= 8) throw httpErr(429, "Too many tries. Wait 15 minutes and try again.");
  const r = await db()(`select key,pass,salt from users where email=$1`, [email]);
  if (!r.length || !crypto.timingSafeEqual(Buffer.from(hash(pw, r[0].salt), "hex"), Buffer.from(r[0].pass, "hex"))) {
    await db()(`insert into attempts (email) values ($1)`, [email]);
    throw httpErr(401, "That email and password don't match.");
  }
  await newSession(res, r[0].key);
}

/* ---------- state ---------- */
async function state(me) {
  const role = me ? me.role : "guest", isTeam = role === "team";
  const users = await db()(`select key,name,pen,role,bio,genre,photo,data from users`);
  const acc = {};
  acc[TEAMKEY] = { name: "InkWriters team", email: TEAMKEY, role: "team", pen: "", genre: "", bio: "", data: {} };
  for (const u of users) {
    if (u.role === "team") continue;
    acc[u.key] = { name: u.name, email: u.key, role: u.role, pen: u.pen, genre: u.genre, bio: u.bio, photo: u.photo, data: isTeam ? parseJ(u.data) : {} };
  }
  // public books from members, so Discover and the feed can show them
  for (const u of users) if (u.role === "author" && !isTeam) { const d = parseJ(u.data); acc[u.key].data = { books: (d.books || []).filter(b => b.public && b.approved !== 0) }; }

  const [groups, members, threads, comments, votes, follows, reports, posts, pcom, likes, experts, xrev, brev, show, xchats, xmsgs, tmsgs, config] = await Promise.all(["group", "member", "thread", "comment", "vote", "follow", "report", "post", "pcomment", "like", "expert", "xreview", "breview", "show", "xchat", "xmsg", "tmsg", "config"].map(getDocs));
  const G = groups.map(g => ({ id: g.id, ...g.data, members: members.filter(m => m.parent === g.id).map(m => m.owner), muted: me ? members.filter(m => m.parent === g.id && m.owner === me.key && m.data.muted).map(m => m.owner) : [] }));
  const BL = me && !isTeam ? new Set((await db()(`select parent from docs where coll='block' and owner=$1`, [me.key])).map(r => r.parent)) : new Set();
  const T = threads.filter(t => (!t.data.hidden || isTeam || t.owner === me?.key) && !BL.has(t.owner)).map(t => {
    const tv = {}, fo = []; votes.filter(v => v.parent === t.id && !v.data.c).forEach(v => tv[v.owner] = v.data.v); follows.filter(f => f.parent === t.id).forEach(f => fo.push(f.owner));
    const cs = comments.filter(c => c.parent === t.id && !BL.has(c.owner)).sort((a, b) => String(a.data.at).localeCompare(String(b.data.at))).map(c => { const cv = {}; votes.filter(v => v.data.c === c.id).forEach(v => cv[v.owner] = v.data.v); return { id: c.id, by: c.owner, t: c.data.t, at: c.data.at, votes: cv, hidden: c.data.hidden ? 1 : 0, reports: isTeam ? reports.filter(r => r.data.c === c.id).map(r => r.data) : [] }; });
    return { id: t.id, ...t.data, by: t.owner, votes: tv, follow: fo, comments: cs, reports: isTeam ? reports.filter(r => r.parent === t.id && !r.data.c).map(r => r.data) : [] };
  });
  const P = posts.map(p => p.data).filter(p => isTeam || p.status === "published" || (p.status === "scheduled" && p.date <= now().slice(0, 10)));
  const PC = {}; pcom.filter(c => !BL.has(c.owner)).forEach(c => (PC[c.parent] = PC[c.parent] || []).push({ by: c.owner, t: c.data.t, at: c.data.at })); Object.values(PC).forEach(a => a.sort((x, y) => String(x.at).localeCompare(String(y.at))));
  const LK = {}; likes.forEach(l => LK[l.parent] = (LK[l.parent] || 0) + 1);
  const myLikes = me ? likes.filter(l => l.owner === me.key).map(l => l.parent) : [];
  const X = experts.map(x => { const d = { id: x.id, ...x.data }; if (!isTeam) { delete d.invite; delete d.inviteEmail; } return d; }).filter(x => isTeam || x.visible || x.email === me?.key);
  const XR = xrev.map(r => ({ x: r.parent, by: r.owner, ...r.data }));
  const BR = brev.map(r => ({ book: r.parent, by: r.owner, ...r.data }));
  const SH = show.map(s => ({ id: s.id, ...s.data })).sort((a, b) => (a.ord || 0) - (b.ord || 0));
  // chats I'm part of
  const XC = {};
  for (const c of xchats) {
    const x = experts.find(e => e.id === c.data.x); const xkey = x?.data.email;
    const mine = me && (c.data.a === me.key || xkey === me.key);
    if (!mine) continue;
    XC[c.id] = { a: c.data.a, x: c.data.x, ua: c.data.ua || 0, ux: c.data.ux || 0, msgs: xmsgs.filter(m => m.parent === c.id).sort((p, q) => String(p.data.at).localeCompare(String(q.data.at))).map(m => m.data) };
  }
  const tm = key => tmsgs.filter(m => m.parent === key).sort((p, q) => String(p.data.at).localeCompare(String(q.data.at))).map(m => m.data);
  if (isTeam) for (const k of Object.keys(acc)) if (k !== TEAMKEY) { const rd = (await getDoc("tread", k))?.data || {}; const L = tm(k); Object.assign(acc[k].data, { msgs: L, unread: L.filter(m => m.f === "them" && m.at > (rd.m || "")).length, teamUnread: L.filter(m => m.f === "me" && m.at > (rd.t || "")).length }); }
  const cfg = {}; config.forEach(c => cfg[c.id] = c.data.v);
  const out = { v: 7, rev: (await db()(`select n from rev where id=1`))[0].n, sess: me ? me.key : "", acc, groups: G, threads: T, posts: P, pcomments: PC, likes: LK, experts: X, xreviews: XR, breviews: BR, showcase: SH, xchats: XC, rules: cfg.rules || [], spotlight: cfg.spotlight && (acc[cfg.spotlight.em]?.data.books || []).some(x => x.id === cfg.spotlight.bid && x.public && x.approved !== 0) ? cfg.spotlight : null };
  if (isTeam) { out.staff = (cfg.staff || []).map(s => ({ ...s })); out.perm = cfg.perm || {}; out.prod = cfg.prod || {}; out.leads = (await getDocs("lead")).map(l => ({ id: l.id, ...l.data })); out.resets = (await getDocs("reset")).map(r => ({ email: r.data.email, at: r.data.at })); }
  if (me) {
    const notes = (await db()(`select id,t,go,ref,kind,at,r from notes where ukey=$1 order by at desc limit 80`, [me.ukey])).map(n => ({ id: n.id, t: n.t, go: n.go, ...parseJ(n.ref), kind: n.kind, at: n.at instanceof Date ? n.at.toISOString() : n.at, d: "", r: n.r ? 1 : 0 }));
    const mine = acc[me.key] = acc[me.key] || { name: me.name, email: me.key, role: me.role, pen: me.pen, genre: me.genre, bio: me.bio, data: {} };
    if (me.key === TEAMKEY) { mine.name = me.name; }
    const d = Object.assign({}, me.data); d.prefs = Object.assign({}, d.prefs, me.prefs); d.notes = notes; d.liked = myLikes;
    if (me.role !== "team") { const rd = (await getDoc("tread", me.key))?.data || {}; const L = tm(me.key); d.msgs = L; d.unread = L.filter(m => m.f === "them" && m.at > (rd.m || "")).length; d.teamUnread = L.filter(m => m.f === "me" && m.at > (rd.t || "")).length; }
    mine.data = d; out.me = { email: me.email, role: me.role };
    out.blocked = [...BL].map(k => ({ key: k, name: acc[k] ? (acc[k].pen || acc[k].name) : "A member" }));
  }
  return out;
}

/* ---------- operations ---------- */
const need = (c, msg) => { if (!c) throw httpErr(403, msg || "You can't do that."); };
async function op(me, o, results) {
  const isTeam = me.role === "team", T = o.type;
  switch (T) {
    case "thread": {
      need(okId(o.id)); const ex = await getDoc("thread", o.id); const t = o.t || {};
      if (!ex) {
        const g = await getDoc("group", t.g); need(g, "That group doesn't exist.");
        const title = str(t.title, 200).trim(); need(title, "Give your post a title.");
        const d = { g: t.g, title, body: str(t.body, 10000), flair: FLAIRS.includes(t.flair) ? t.flair : "Discussion", img: await extractImages(str(t.img, 3_000_000)), at: now() };
        await putDoc("thread", o.id, d, t.g, me.key);
        await putDoc("follow", o.id + "|" + me.key, {}, o.id, me.key);
        if (!isTeam && !(await getDoc("member", t.g + "|" + me.key))) await putDoc("member", t.g + "|" + me.key, { muted: 0 }, t.g, me.key);
        const ms = (await getDocs("member")).filter(m => m.parent === t.g && !m.data.muted).map(m => m.owner);
        results.push({ notified: await notify(ms, me, (await displayName(me.key)) + " posted in " + g.data.name + ": " + title, "community", { thread: o.id }, "group", "community") });
      } else {
        need(ex.owner === me.key || isTeam);
        if (t.hidden != null) ex.data.hidden = t.hidden ? 1 : 0;
        if (isTeam && t.pin != null) ex.data.pin = t.pin ? 1 : 0;
        if (ex.owner === me.key) { if (t.title) ex.data.title = str(t.title, 200); if (t.body != null) ex.data.body = str(t.body, 10000); }
        await putDoc("thread", o.id, ex.data, ex.parent, ex.owner);
      }
      break;
    }
    case "comment": {
      const t = await getDoc("thread", o.tid); need(t && !t.data.hidden, "That post isn't available."); need(okId(o.id));
      const ex = await getDoc("comment", o.id);
      if (!ex) {
        const body = str(o.t, 5000).trim(); need(body, "Write a comment first.");
        await putDoc("comment", o.id, { t: body, at: now() }, o.tid, me.key);
        const fo = (await getDocs("follow")).filter(f => f.parent === o.tid).map(f => f.owner);
        await putDoc("follow", o.tid + "|" + me.key, {}, o.tid, me.key);
        const name = await displayName(me.key);
        let n = t.owner !== me.key ? await notify([t.owner], me, name + " replied to your post \u201c" + t.data.title + "\u201d", "community", { thread: o.tid }, "reply", "community") : 0;
        n += await notify(fo.filter(k => k !== t.owner), me, name + " also replied in \u201c" + t.data.title + "\u201d", "community", { thread: o.tid }, "reply", "community");
        results.push({ notified: n });
      } else { need(ex.owner === me.key || isTeam); ex.data.hidden = o.hidden ? 1 : 0; await putDoc("comment", o.id, ex.data, ex.parent, ex.owner); }
      break;
    }
    case "vote": { need(await getDoc("thread", o.tid)); const v = [1, -1].includes(o.v) ? o.v : 0; const id = o.tid + "|" + (o.cid || "") + "|" + me.key; if (v) await putDoc("vote", id, { v, c: o.cid || "" }, o.tid, me.key); else await delDoc("vote", id); break; }
    case "follow": { need(await getDoc("thread", o.tid)); const id = o.tid + "|" + me.key; o.on ? await putDoc("follow", id, {}, o.tid, me.key) : await delDoc("follow", id); break; }
    case "report": { need(await getDoc("thread", o.tid)); await putDoc("report", rid(12), { by: me.key, why: str(o.why, 80), c: o.cid || "", at: now() }, o.tid, me.key); const g = await getDoc("group", (await getDoc("thread", o.tid)).data.g); results.push({ notified: await notify([TEAMKEY], me, "New report in " + (g ? g.data.name : "Communities") + ": " + str(o.why, 80), "moderation", {}, "group") }); break; }
    case "member": { need(!isTeam); need(await getDoc("group", o.gid)); const id = o.gid + "|" + me.key; if (o.on) { const ex = await getDoc("member", id); await putDoc("member", id, { muted: o.muted ? 1 : ex?.data.muted ? 1 : 0 }, o.gid, me.key); } else await delDoc("member", id); break; }
    case "like": { const id = o.pid + "|" + me.key; o.on ? await putDoc("like", id, {}, o.pid, me.key) : await delDoc("like", id); break; }
    case "pcomment": {
      need(okId(o.pid)); const body = str(o.t, 3000).trim(); need(body);
      const prev = (await getDocs("pcomment")).filter(c => c.parent === o.pid).map(c => c.owner);
      await putDoc("pcomment", rid(12), { t: body, at: now() }, o.pid, me.key);
      const p = await getDoc("post", o.pid);
      results.push({ notified: await notify([TEAMKEY, ...prev], me, (await displayName(me.key)) + " commented on \u201c" + (p ? p.data.title : "a post") + "\u201d", "feed", { post: o.pid }, "comment", "community") });
      break;
    }
    case "xchat": { const x = await getDoc("expert", o.x); need(x && x.data.visible, "That expert isn't available."); need(x.data.email !== me.key, "This is your own profile."); const k = me.key + "|" + o.x; if (!(await getDoc("xchat", k))) { await putDoc("xchat", k, { a: me.key, x: o.x, ua: 1, ux: 0 }, "", me.key); const first = String(await displayName(me.key)).split(" ")[0]; await putDoc("xmsg", rid(14), { f: "x", t: `Hi ${first}, thanks for reaching out. Tell me about your book and what you'd like help with.`, at: now(), auto: 1 }, k, x.data.email); } break; }
    case "xmsg": {
      const c = await getDoc("xchat", o.k); need(c, "That chat isn't available."); const x = await getDoc("expert", c.data.x);
      const side = c.data.a === me.key ? "a" : x && x.data.email === me.key ? "x" : ""; need(side);
      const t = str(o.t, 5000).trim(); need(t || o.file);
      await putDoc("xmsg", rid(14), { f: side, t, file: str(o.file, 200), at: now() }, o.k, me.key);
      if (side === "a") { c.data.ux = (c.data.ux || 0) + 1; results.push({ notified: await notify([x.data.email], me, "New message from " + (await displayName(me.key)), x.data.email === TEAMKEY ? "inbox" : "chats", { chat: "x:" + o.k }, "chat", "msgs") }); }
      else { c.data.ua = (c.data.ua || 0) + 1; results.push({ notified: await notify([c.data.a], me, "New message from " + x.data.name, "chats", { chat: "x:" + o.k }, "chat", "msgs") }); }
      await putDoc("xchat", o.k, c.data, "", c.owner);
      break;
    }
    case "xread": { const c = await getDoc("xchat", o.k); need(c); const x = await getDoc("expert", c.data.x); if (c.data.a === me.key) c.data.ua = 0; else if (x && x.data.email === me.key) c.data.ux = 0; else need(false); await putDoc("xchat", o.k, c.data, "", c.owner); break; }
    case "tmsg": {
      const member = isTeam ? o.member : me.key; need(member && member !== TEAMKEY && (await db()(`select 1 from users where key=$1`, [member])).length);
      const t = str(o.t, 5000).trim(); need(t || o.file);
      await putDoc("tmsg", rid(14), { f: isTeam ? "them" : "me", t, file: str(o.file, 200), at: now(), d: str(o.d, 40) }, member, me.key);
      results.push({ notified: isTeam ? await notify([member], me, "New message from the InkWriters team", "chats", { chat: "team" }, "chat", "msgs") : await notify([TEAMKEY], me, "New message from " + (await displayName(me.key)), "inbox", { chat: "t:" + me.key }, "chat", "msgs") });
      break;
    }
    case "tread": { const member = isTeam ? o.member : me.key; const ex = (await getDoc("tread", member))?.data || {}; if (isTeam) ex.t = now(); else ex.m = now(); await putDoc("tread", member, ex, "", member); break; }
    case "xreview": {
      const x = await getDoc("expert", o.x); need(x, "That expert isn't available."); need(x.data.email !== me.key);
      const c = await getDoc("xchat", me.key + "|" + o.x); const replied = c && (await getDocs("xmsg")).some(m => m.parent === c.id && m.data.f === "x" && !m.data.auto);
      need(replied, "You can review an expert after they've replied to you in a chat.");
      const st = Math.max(1, Math.min(5, Math.round(+o.stars || 0))); const t = str(o.t, 3000).trim(); need(t.length >= 10, "Write a sentence or two about working together.");
      const id = o.x + "|" + me.key, ex = await getDoc("xreview", id);
      await putDoc("xreview", id, { stars: st, t, at: now(), reply: ex?.data.reply || "" }, o.x, me.key);
      if (!ex) results.push({ notified: await notify([x.data.email], me, (await displayName(me.key)) + " left you a review", "xprofile", { expert: o.x }, "review") });
      break;
    }
    case "xreply": { const x = await getDoc("expert", o.x); need(x && x.data.email === me.key); const r = await getDoc("xreview", o.x + "|" + o.by); need(r); r.data.reply = str(o.reply, 3000); await putDoc("xreview", r.id, r.data, r.parent, r.owner); await notify([o.by], me, x.data.name + " replied to your review", "experts", { expert: o.x }, "review"); break; }
    case "breview": {
      need(typeof o.book === "string" && o.book.length < 40); const st = Math.max(1, Math.min(5, Math.round(+o.stars || 0)));
      const id = o.book + "|" + me.key, ex = await getDoc("breview", id);
      await putDoc("breview", id, { stars: st, t: str(o.t, 3000), at: now() }, o.book, me.key);
      if (!ex) { const owner = (await db()(`select key,data from users where role='author'`)).find(u => (parseJ(u.data).books || []).some(b => b.id === o.book)); if (owner && owner.key !== me.key) { const b = parseJ(owner.data).books.find(b => b.id === o.book); results.push({ notified: await notify([owner.key], me, (await displayName(me.key)) + " reviewed " + b.title, "books", {}, "review", "community") }); } }
      break;
    }
    case "noteread": { const ids = (o.ids || []).filter(okId).slice(0, 200); for (const id of ids) await db()(`update notes set r=true where id=$1 and ukey=$2`, [id, me.ukey]); return; }
    case "data": {
      const patch = o.patch || {}; for (const k of STRIP) delete patch[k];
      const cur = me.data; Object.assign(cur, await extractImages(patch)); for (const k of o.del || []) delete cur[k];
      if (patch.prefs) for (const k of ["tz", "dq", "ww", "gs", "seen", "wr", "nudge"]) delete patch.prefs[k];
      // read prefs fresh, so a time zone or lesson start saved a moment ago by the server isn't lost
      const fresh = parseJ((await db()(`select prefs from users where key=$1`, [me.ukey]))[0]?.prefs);
      const prefs = patch.prefs ? Object.assign({}, fresh, patch.prefs) : fresh; delete cur.prefs;
      const s = JSON.stringify(cur); if (s.length > MAXBODY) throw httpErr(413, "Your saved data is too large. Try smaller images.");
      await db()(`update users set data=$1::jsonb, prefs=$2::jsonb where key=$3`, [s, JSON.stringify(prefs), me.ukey]); me.prefs = prefs;
      return;
    }
    case "datafor": {
      need(isTeam); const r = await db()(`select data from users where key=$1 and role<>'team'`, [o.key]); need(r.length);
      const cur = parseJ(r[0].data), patch = o.patch || {}; for (const k of STRIP) delete patch[k];
      const before = JSON.stringify({ stage: cur.stage, camp: cur.campaigns, rep: (cur.reports || []).length, cr: cur.creatives });
      Object.assign(cur, await extractImages(patch));
      await db()(`update users set data=$1::jsonb where key=$2`, [JSON.stringify(cur), o.key]);
      if (JSON.stringify({ stage: cur.stage, camp: cur.campaigns, rep: (cur.reports || []).length, cr: cur.creatives }) !== before) results.push({ notified: await notify([o.key], me, "The InkWriters team updated your project", "home", {}, "update", "project") });
      return;
    }
    case "push": {
      const sub = o.sub || {}, ep = String(sub.endpoint || "");
      need(/^https:\/\/[^\s]{10,900}$/.test(ep) && sub.keys && typeof sub.keys.p256dh === "string" && typeof sub.keys.auth === "string", "That alert subscription isn't valid.");
      const id = crypto.createHash("sha256").update(ep).digest("hex").slice(0, 24);
      if (o.on === 0) { const ex = await getDoc("push", id); if (ex && ex.owner === me.ukey) await delDoc("push", id); }
      else await putDoc("push", id, { sub: { endpoint: ep, keys: { p256dh: str(sub.keys.p256dh, 200), auth: str(sub.keys.auth, 100) } }, at: now(), ua: str(o.ua, 120) }, "", me.ukey);
      break;
    }
    case "spotlight": {
      need(isTeam, "Only the team can choose the Author Spotlight.");
      if (o.off) { await delDoc("config", "spotlight"); break; }
      const em = str(o.em, 80), bid = str(o.bid, 60);
      const u = (await db()(`select key,name,pen,role,data from users where key=$1`, [em]))[0];
      need(u && u.role === "author", "Choose a member's book.");
      const bk = (parseJ(u.data).books || []).find(x => x.id === bid && x.public && x.approved !== 0);
      need(bk, "Only books the author has made public can be featured.");
      const v = { em, bid, title: str(bk.title, 200), by: str(u.pen || u.name, 120), note: str(o.note || "", 280), week: isoWeek(new Date()), at: now() };
      await putDoc("config", "spotlight", { v });
      await notify([u.key], { key: TEAMKEY, ukey: "" }, "Your book " + v.title + " is this week's Author Spotlight on InkWriters", "today", {}, "update");
      break;
    }
    case "tz": {
      const tz = str(o.tz, 60); try { new Intl.DateTimeFormat("en", { timeZone: tz }); } catch (e) { need(false, "Unknown time zone."); }
      const r = await db()(`select prefs from users where key=$1`, [me.ukey]); const p = parseJ(r[0]?.prefs); const gs = p.gs ? null : localParts(tz).day; // the 30-day Author Growth series starts on their first day with us
      if (p.tz !== tz || gs) { p.tz = tz; if (gs) p.gs = gs; await db()(`update users set prefs=$1::jsonb where key=$2`, [JSON.stringify(p), me.ukey]); }
      break;
    }
    case "block": {
      need(!isTeam && okKey(o.key) && o.key !== me.key && o.key !== TEAMKEY, "You can't block that account.");
      need((await db()(`select 1 from users where key=$1`, [o.key])).length, "That member no longer exists.");
      if (o.on) await putDoc("block", me.key + "|" + o.key, { at: now() }, o.key, me.key); else await delDoc("block", me.key + "|" + o.key);
      break;
    }
    case "profile": {
      const p = o.p || {}; await db()(`update users set name=$1, pen=$2, bio=$3, genre=$4 where key=$5`, [str(p.name || me.name, 120), str(p.pen, 120), str(p.bio, 2000), str(p.genre, 60), me.ukey]); break;
    }
    case "password": {
      const pw = String(o.password || ""); need(pw.length >= 8, "Use at least 8 characters for your password.");
      const r = await db()(`select pass,salt from users where key=$1`, [me.ukey]); need(r.length && hash(String(o.current || ""), r[0].salt) === r[0].pass, "Your current password isn't right.");
      const salt = crypto.randomBytes(16).toString("hex"); await db()(`update users set pass=$1, salt=$2 where key=$3`, [hash(pw, salt), salt, me.ukey]); await db()(`delete from sessions where ukey=$1 and token<>$2`, [me.ukey, me.token]); break;
    }
    /* team-only */
    case "post": {
      need(isTeam); need(okId(o.id)); const ex = await getDoc("post", o.id);
      if (o.del) { await delDoc("post", o.id); break; }
      const p = await extractImages(Object.assign({}, o.p, { id: o.id }));
      await putDoc("post", o.id, p, "", TEAMKEY);
      const live = x => x && (x.status === "published" || (x.status === "scheduled" && x.date <= now().slice(0, 10)));
      if (live(p) && !live(ex?.data)) results.push({ notified: await notifyEveryone(me, "New " + String(p.type || "post").toLowerCase() + ": " + str(p.title, 200), "learn", { post: o.id }, "update", "posts") });
      break;
    }
    case "expert": {
      const ex = await getDoc("expert", o.id);
      if (!isTeam) { need(ex && ex.data.email === me.key); const f = o.x || {}; for (const k of ["bio", "title", "spec", "services", "photo"]) if (f[k] != null) ex.data[k] = await extractImages(f[k]); await putDoc("expert", o.id, ex.data, "", ex.owner); break; }
      need(okId(o.id));
      if (o.del) { await delDoc("expert", o.id); break; }
      const x = await extractImages(Object.assign({}, ex?.data || {}, o.x || {})); delete x.id;
      if (!ex) { const em = str(o.x?.email, 200).trim().toLowerCase(); if (emailOk(em) && em !== TEAMKEY) { const u = await db()(`select key from users where email=$1`, [em]); if (u.length) { x.email = u[0].key; await db()(`update users set role='expert' where key=$1 and role<>'team'`, [u[0].key]); } else { x.inviteEmail = em; x.invite = (rid(4) + "-" + rid(4)).toUpperCase(); x.email = "pending:" + o.id; } } x.joined = x.joined || now(); if (x.visible == null) x.visible = 1; results.push({ invite: x.invite || "", email: x.inviteEmail || em }); }
      await putDoc("expert", o.id, x, "", x.email || "");
      if (!ex && x.visible) await notifyEveryone(me, str(x.name, 120) + " joined the InkWriters expert team", "experts", { expert: o.id }, "update", "");
      break;
    }
    case "show": { need(isTeam); need(okId(o.id)); if (o.del) await delDoc("show", o.id); else await putDoc("show", o.id, await extractImages(Object.assign({}, o.s, { id: undefined }))); break; }
    case "config": {
      need(isTeam); need(["rules", "staff", "perm", "prod"].includes(o.k));
      let v = o.v;
      if (o.k === "staff") { const old = (await getDoc("config", "staff"))?.data.v || []; v = (Array.isArray(v) ? v : []).slice(0, 50).map(s => { const em = str(s.email, 200).toLowerCase(); const prev = old.find(p => (p.email || "").toLowerCase() === em); const r = { name: str(s.name, 120), email: em, role: str(s.role, 30) }; if (prev) { if (prev.invite) r.invite = prev.invite; if (prev.joined) r.joined = 1; } else if (emailOk(em)) { r.invite = (rid(4) + "-" + rid(4)).toUpperCase(); results.push({ invite: r.invite, email: em }); } return r; }); }
      await putDoc("config", o.k, { v }); break;
    }
    case "lead": { need(isTeam); const l = await getDoc("lead", o.id); if (l) { Object.assign(l.data, { seen: o.seen ? 1 : 0 }); await putDoc("lead", o.id, l.data); } break; }
    case "mod": { need(isTeam); if (o.cid) { const c = await getDoc("comment", o.cid); need(c); c.data.hidden = o.hidden ? 1 : 0; await putDoc("comment", c.id, c.data, c.parent, c.owner); } else { const t = await getDoc("thread", o.tid); need(t); t.data.hidden = o.hidden ? 1 : 0; await putDoc("thread", t.id, t.data, t.parent, t.owner); } if (o.clear) for (const r of (await getDocs("report")).filter(r => r.parent === o.tid && (r.data.c || "") === (o.cid || ""))) await delDoc("report", r.id); break; }
    case "resetcode": { need(isTeam); const em = str(o.email, 200).toLowerCase(); const u = await db()(`select key from users where email=$1`, [em]); need(u.length, "No account uses that email."); const code = (rid(4) + "-" + rid(4)).toUpperCase(); await putDoc("reset", em, { email: em, code: hash(code, em), at: now() }); results.push({ reset: code, email: em }); break; }
    default: throw httpErr(400, "Unknown action.");
  }
}

/* ---------- daily community prompt and weekly wins thread ---------- */
// One prompt a day, rotating through the groups. Created by the first request of the day (UTC),
// so no scheduler is needed. Only that group's members get an alert.
const PROMPTS = [
  ["g18", "What's one thing you wish you'd known before your first book?", "Share one lesson, big or small, for authors who are just starting."],
  ["g6", "Share the first line of your book", "Post your opening line. Others can say what it makes them want to know."],
  ["g4", "What are you reading this week?", "Tell us the book, and one thing you like about it so far."],
  ["g2", "What's your biggest Amazon KDP question right now?", "Categories, keywords, A+ Content, pricing: ask it here and the team and other authors will help."],
  ["g3", "What's your next launch date, and what's left to do?", "Say when your book comes out and the one task you're working on this week."],
  ["g15", "Post your cover and ask one question about it", "Share your cover and the one thing you want feedback on."],
  ["g7", "Describe your world in one sentence", "One sentence that tells a reader what makes your setting different."],
  ["g8", "What's your favourite trope to write, and why?", "Tell us the trope and the book you're using it in."],
  ["g9", "How do you plant a twist without giving it away?", "Share a technique that works for you, or ask for help with one."],
  ["g10", "Who is your book for, in one sentence?", "Name the reader and the problem your book solves for them."],
  ["g16", "What's one marketing step you'll take this week?", "A newsletter, a post, an ad test: say it here, then check back to say how it went."],
  ["g1", "What made you decide to tell your story?", "Share the moment you knew you had to write it."],
  ["g12", "What change do you want readers to make after your book?", "Describe the one change, and the first step your book gives them."],
  ["g11", "Which verse or idea started your book?", "Share the idea at the heart of your book and why it matters to you."],
  ["g5", "What age is your reader, and what do they love right now?", "Tell us your reader's age and something they can't stop talking about."],
  ["g13", "Share a short poem or a few lines you're proud of", "Keep it short, and say what you'd like feedback on."],
  ["g17", "Looking for beta readers? Describe your book in two lines", "Genre, length and what you'd like feedback on. Readers can reply to offer."],
  ["g20", "What's one book video idea you could film today?", "Describe a reel or TikTok idea for your book in one or two lines."],
  ["g14", "Have you made an audiobook? What did you learn?", "Narrator, AI voice or your own voice: share what worked."],
  ["g19", "Which fantasy book would you recommend to a new reader?", "Name it and say who would love it."],
  ["g18", "Where are you stuck right now?", "Writing, publishing or marketing: say where you're stuck and ask for one idea."],
  ["g6", "What's the hardest scene you've written?", "Tell us what made it hard and how you got through it."],
  ["g2", "Which keyword or category change made a difference for you?", "Share what you changed and what happened after."],
  ["g16", "What's one promotion that didn't work, and what you learned?", "Honest lessons help everyone save time and money."],
  ["g4", "Which book did you finish in one sitting?", "Name it and say what kept you turning pages."],
  ["g3", "Share a win from this week, however small", "A new review, a finished chapter, a sale: tell us."],
  ["g10", "What's the one idea from your book people quote back to you?", "Share it, and how you use it in talks or client work."],
  ["g15", "Back-cover text check: post your first two lines", "If the first two lines don't pull a reader in, others can suggest a fix."],
];
const dayNum = d => Math.floor(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()) / 864e5);
function isoWeek(d) {
  const t = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()));
  const day = t.getUTCDay() || 7; t.setUTCDate(t.getUTCDate() + 4 - day);
  const y = t.getUTCFullYear(), w = Math.ceil(((t - Date.UTC(y, 0, 1)) / 864e5 + 1) / 7);
  return y + "w" + String(w).padStart(2, "0");
}
async function createOnce(coll, id, data, parent, owner) {
  if ((await db()(`select 1 from docs where coll=$1 and id=$2`, [coll, id])).length) return false;
  const r = await db()(`insert into docs (coll,id,parent,owner,data,at) values ($1,$2,$3,$4,$5::jsonb,now()) on conflict (coll,id) do nothing returning id`, [coll, id, parent, owner, JSON.stringify(data)]);
  return r.length > 0;
}
const okDay = k => typeof k === "string" && /^\d{4}-\d{2}-\d{2}$/.test(k) && !isNaN(Date.parse(k + "T00:00:00Z"));
const dayFrom = k => new Date(k + "T00:00:00Z");
// 30-day Author Growth series: one short lesson and one small action a day, from each author's first day
let LESSONS = []; try { LESSONS = require("./lessons.json"); } catch (e) { LESSONS = []; }
const growthDay = (gs, day) => (okDay(gs) && okDay(day) ? Math.round((dayFrom(day) - dayFrom(gs)) / 864e5) + 1 : 1);
// Each member sees the question for their own local date, so the thread for a date is made by the
// first member whose day it is. Dates within a day either side of UTC are accepted.
const madeDays = new Set();
async function ensureDaily(key = new Date().toISOString().slice(0, 10), ref = new Date()) {
  if (!okDay(key)) return;
  const diff = Math.round((dayFrom(key) - dayFrom(ref.toISOString().slice(0, 10))) / 864e5);
  if (diff < -1 || diff > 1 || madeDays.has(key)) return;
  const when = dayFrom(key), [g, title, body] = PROMPTS[dayNum(when) % PROMPTS.length];
  const id = "dp" + key.replace(/-/g, ""), at = new Date().toISOString();
  let changed = false;
  if (await getDoc("group", g) && await createOnce("thread", id, { g, by: TEAMKEY, title, body, flair: "Discussion", at, daily: 1, day: key }, g, TEAMKEY)) changed = true;
  const wid = "ww" + isoWeek(when);
  if (await createOnce("thread", wid, { g: "g3", by: TEAMKEY, title: "Wins of the week", body: "Share a win from this week, however small: a finished chapter, a new review, a sale, a brave post. Cheer each other on in the replies.", flair: "Win", at, pin: 1, weekly: 1 }, "g3", TEAMKEY)) {
    for (const t of await db()(`select id,data from docs where coll='thread' and id like 'ww%' and id<>$1`, [wid])) { const d = parseJ(t.data); if (d.pin && t.id < wid) { d.pin = 0; await db()(`update docs set data=$1::jsonb where coll='thread' and id=$2`, [JSON.stringify(d), t.id]); } }
    changed = true;
  }
  if (changed) await bump();
  madeDays.add(key);
}
// Blog posts from inkwriters.co/blog: api/blog.json is rebuilt with every new blog post, so each
// deploy brings its posts into Learn. A post is added once, by id, and members get one alert for it.
let blogDone = false;
async function ensureBlog(list) {
  if (blogDone && !list) return 0;
  // Preview deployments share the live database, so only production adds blog posts.
  if (!list && process.env.VERCEL_ENV && process.env.VERCEL_ENV !== "production") return 0;
  let L = list;
  if (!L) { try { L = require("./blog.json"); } catch (e) { L = []; } }
  let added = 0;
  for (const b of (Array.isArray(L) ? L : [])) {
    if (!b || !okId(String(b.id || "")) || !/^blog[a-f0-9]{12}$/.test(b.id) || !b.title) continue;
    const data = { id: b.id, type: "Article", title: str(b.title, 200), cat: str(b.cat || "Blog", 60), sum: str(b.sum || "", 400), body: str(b.body || "", 20000), by: str(b.by || "InkWriters", 120), date: okDay(b.date) ? b.date : now().slice(0, 10), status: "published", pin: 0, cover: /^\/blog\/img\/[a-z0-9-]+\.(jpg|webp)$/.test(b.cover || "") ? b.cover : "", video: "", link: /^https:\/\/www\.inkwriters\.co\/blog\/[a-z0-9-]+\.html$/.test(b.link || "") ? b.link : "", blog: 1 };
    if (await createOnce("post", b.id, data, "", TEAMKEY)) {
      added++;
      try { await notifyEveryone({ key: TEAMKEY, ukey: "" }, "New on the blog: " + data.title, "learn", { post: b.id }, "update", "posts"); } catch (e) { console.error("blog alert", e.message); }
    }
  }
  if (added) await bump();
  blogDone = true;
  return added;
}
function localParts(tz, d = new Date()) {
  let f; try { f = new Intl.DateTimeFormat("en-CA", { timeZone: tz || "UTC", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", hourCycle: "h23", weekday: "short" }); } catch (e) { f = new Intl.DateTimeFormat("en-CA", { timeZone: "UTC", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", hourCycle: "h23", weekday: "short" }); }
  const o = {}; for (const p of f.formatToParts(d)) o[p.type] = p.value;
  return { day: o.year + "-" + o.month + "-" + o.day, hour: +o.hour % 24, wd: o.weekday };
}
// Morning alerts at 8 AM in each member's own time zone: today's question for authors and readers
// (unless they turned the morning reminder off), and on Mondays the wins thread for Launch club members.
let lastDue = 0;
async function memberEmails(u, p, L, wk) {
  const d = parseJ(u.data), gd = growthDay(p.gs, L.day), lesson = gd <= LESSONS.length ? LESSONS[gd - 1] : null;
  const first = String(u.name || "").split(" ")[0] || "there", done = (d.growth && d.growth.done) || [], app = "https://www.inkwriters.co/app/#today";
  const today = lesson ? "Today's lesson, Day " + gd + " of " + LESSONS.length + ": " + lesson.t + ". " + lesson.a : "";
  const quiet = okDay(p.seen) ? Math.round((dayFrom(L.day) - dayFrom(p.seen)) / 864e5) : 0;
  let n = 0;
  // a gentle note after three quiet days, once per quiet spell (seen stays the same until they come back)
  if (quiet >= 3 && p.nudge !== p.seen) {
    await mergePrefs(u.key, { nudge: p.seen }); p.nudge = p.seen;
    if (await emailMember(u.email, lesson ? "Your Day " + gd + " lesson is waiting" : "Your book's next step is waiting", ["Hi " + first + ",", today || "Your Today card has a fresh tip from the InkWriters blog.", "It takes a few minutes, and every lesson you finish raises your Book Health score."], ["Pick up where you left off", app], u.key)) n++;
    return n;
  }
  if (L.wd === "Mon" && p.wr !== wk) {
    await mergePrefs(u.key, { wr: wk }); p.wr = wk;
    const week = done.filter(x => x > gd - 8 && x < gd).length, h = d.health && okDay(d.health.d) ? d.health.v : null, st = d.streak || {};
    const lines = ["Hi " + first + ",", "Here's your week on InkWriters.", "Lessons finished this week: " + week + ". All together: " + done.length + " of " + LESSONS.length + "."];
    if (h != null) lines.push("Book Health score: " + h + " out of 100.");
    if (st.best) lines.push("Best streak so far: " + st.best + " day" + (st.best === 1 ? "" : "s") + ".");
    if (today) lines.push(today);
    if (await emailMember(u.email, week ? "Your InkWriters week: " + week + " lesson" + (week === 1 ? "" : "s") + " done" : "Your InkWriters week and today's lesson", lines, ["Open InkWriters", app], u.key)) n++;
  }
  return n;
}
// read the latest prefs just before writing, so a change the member made a moment ago isn't lost
async function mergePrefs(key, add) {
  const r = await db()(`select prefs from users where key=$1`, [key]); if (!r.length) return;
  await db()(`update users set prefs=$1::jsonb where key=$2`, [JSON.stringify(Object.assign(parseJ(r[0].prefs), add)), key]);
}
async function dueAlerts(force = false, now = new Date()) {
  if (!force && Date.now() - lastDue < 5 * 60 * 1000) return 0;
  lastDue = Date.now();
  const team = { ukey: "", key: TEAMKEY }; let n = 0;
  const users = await db()(`select key,role,prefs,email,name,data from users where role in ('author','reader','team')`); // the team gets the morning question too, to see what members see
  const launchClub = new Set((await getDocs("member")).filter(m => m.parent === "g3").map(m => m.owner));
  for (const u of users) {
    const p = parseJ(u.prefs); if (!p.tz) continue; // wait until the app has told us their time zone
    const L = localParts(p.tz, now);
    if (L.hour < 8) continue;
    if (p.dq !== L.day) {
      p.dq = L.day; await mergePrefs(u.key, { dq: L.day });
      if (!p.gs) { p.gs = L.day; await mergePrefs(u.key, { gs: L.day }); }
      if (p.daily !== 0) {
        await ensureDaily(L.day, now);
        const gd = growthDay(p.gs, L.day), lesson = u.role === "author" && gd >= 1 && gd <= LESSONS.length ? LESSONS[gd - 1] : null;
        let blog = null;
        if (u.role === "author" && !lesson && gd > LESSONS.length) {
          const posts = (await getDocs("post")).filter(d => d.data.blog && d.data.status === "published").sort((a, b) => String(b.data.date).localeCompare(String(a.data.date)));
          if (posts.length) blog = posts[(gd - LESSONS.length - 1) % posts.length];
        }
        if (lesson) { await notify([u.key], team, "Day " + gd + " of " + LESSONS.length + ": " + lesson.t + ". " + lesson.a, "feed", { lesson: gd }, "update"); n++; }
        else if (blog) { await notify([u.key], team, "Today's tip from the blog: " + blog.data.title, "learn", { post: blog.id }, "update"); n++; }
        else {
          const t = await getDoc("thread", "dp" + L.day.replace(/-/g, ""));
          if (t) { const g = await getDoc("group", t.data.g); await notify([u.key], team, "Today's question" + (g ? " in " + g.data.name : "") + ": " + t.data.title, "feed", { thread: t.id }, "update"); n++; }
        }
      }
    }
    const wk = isoWeek(dayFrom(L.day));
    if (u.role === "author" && p.emails !== 0 && p.gs) n += await memberEmails(u, p, L, wk);
    if (L.wd === "Mon" && p.ww !== wk && launchClub.has(u.key)) {
      p.ww = wk; await mergePrefs(u.key, { ww: wk });
      await ensureDaily(L.day, now);
      await notify([u.key], team, "This week's wins thread is open in Launch club", "community", { thread: "ww" + wk }, "group", "community"); n++;
    }
  }
  return n;
}

/* ---------- account deletion (required by the App Store and Google Play) ---------- */
async function deleteAccount(me, b, res) {
  if (!me) throw httpErr(401, "Sign in first.");
  const r = await db()(`select pass,salt,role,email from users where key=$1`, [me.ukey]);
  if (!r.length) throw httpErr(404, "That account no longer exists.");
  if (hash(String(b.password || ""), r[0].salt) !== r[0].pass) throw httpErr(403, "That password isn't right.");
  const q = db(), k = me.ukey;
  if (r[0].role === "team") {
    if ((await teamKeys()).length <= 1) throw httpErr(409, "You're the only team admin. Invite another team member before you delete this account.");
    const st = (await getDoc("config", "staff"))?.data.v || []; await putDoc("config", "staff", { v: st.filter(p => (p.email || "").toLowerCase() !== r[0].email) });
  } else {
    const mine = await q(`select coll,id from docs where owner=$1`, [k]);
    const threads = mine.filter(d => d.coll === "thread").map(d => d.id);
    const experts = mine.filter(d => d.coll === "expert").map(d => d.id);
    for (const t of threads) await q(`delete from docs where coll in ('comment','vote','follow','report') and parent=$1`, [t]);
    for (const x of experts) { await q(`delete from docs where coll='xreview' and parent=$1`, [x]); for (const c of await q(`select id from docs where coll='xchat' and id like $1`, ["%|" + x])) { await q(`delete from docs where coll='xmsg' and parent=$1`, [c.id]); await q(`delete from docs where coll='xchat' and id=$1`, [c.id]); } }
    for (const c of await q(`select id from docs where coll='xchat' and id like $1`, [k + "|%"])) await q(`delete from docs where coll='xmsg' and parent=$1`, [c.id]);
    await q(`delete from docs where coll in ('tmsg') and parent=$1`, [k]);
    await q(`delete from docs where coll='tread' and id=$1`, [k]);
    await q(`delete from docs where coll='lead' and data->>'email'=$1`, [r[0].email]);
    await q(`delete from docs where owner=$1`, [k]);
  }
  await q(`delete from docs where coll='block' and parent=$1`, [k]);
  await q(`delete from docs where coll='push' and owner=$1`, [k]);
  await q(`delete from notes where ukey=$1`, [k]);
  await q(`delete from sessions where ukey=$1`, [k]);
  await q(`delete from attempts where email=$1`, [r[0].email]);
  await q(`delete from users where key=$1`, [k]);
  await bump();
  cookie(res, "x", 0);
}

/* ---------- handler ---------- */
async function readBody(req) {
  if (req.body && typeof req.body === "object") return req.body;
  let s = typeof req.body === "string" ? req.body : "";
  if (!s) { for await (const ch of req) { s += ch; if (s.length > MAXBODY) throw httpErr(413, "That's too much to send at once."); } }
  return s ? JSON.parse(s) : {};
}
function send(res, code, obj, extra = {}) { res.statusCode = code; res.setHeader("Content-Type", "application/json"); res.setHeader("Cache-Control", "no-store"); for (const [k, v] of Object.entries(extra)) res.setHeader(k, v); res.end(JSON.stringify(obj)); }

async function handler(req, res) {
  try {
    const url = new URL(req.url, "https://x");
    await migrate();
    try { await ensureBlog(); } catch (e) { console.error("blog posts", e.message); }
    try { await ensureDaily(); const ld = url.searchParams.get("ld"); if (ld) await ensureDaily(String(ld).slice(0, 10)); } catch (e) { console.error("daily prompt", e.message); }
    if (req.method === "GET" && url.searchParams.get("tick")) { const n = await dueAlerts(Date.now() - lastDue > 60 * 1000); return send(res, 200, { ok: 1, sent: n }); }
    if (url.searchParams.get("unsub")) return unsubscribe(req, res, url);
    if (req.method === "GET" && url.searchParams.get("vapid")) return send(res, 200, { key: (await vapid()).pub });
    if (req.method === "GET" && url.searchParams.get("img")) {
      const d = await getDoc("img", String(url.searchParams.get("img")).slice(0, 40));
      if (!d) { res.statusCode = 404; return res.end(); }
      const m = /^data:(image\/[a-z+.-]+);base64,(.*)$/i.exec(d.data.d || ""); if (!m) { res.statusCode = 404; return res.end(); }
      res.statusCode = 200; res.setHeader("Content-Type", m[1]); res.setHeader("Cache-Control", "public, max-age=31536000, immutable"); return res.end(Buffer.from(m[2], "base64"));
    }
    const me = await sessionUser(req);
    if (req.method === "GET") {
      if (url.searchParams.get("rev")) { const n = (await db()(`select n from rev where id=1`))[0].n; const un = me ? (await db()(`select count(*)::int as n from notes where ukey=$1 and r=false`, [me.ukey]))[0].n : 0; return send(res, 200, { rev: n, unread: un }); }
      // wait briefly so the work isn't frozen when the response goes out; most requests skip it (5-minute throttle)
      await Promise.race([dueAlerts().catch(e => console.error("alerts", e.message)), new Promise(r => setTimeout(r, 2500))]);
      if (me && me.role !== "team") { const day = localParts(me.prefs?.tz).day; if (me.prefs?.seen !== day) await mergePrefs(me.ukey, { seen: day }).catch(() => {}); }
      return send(res, 200, await state(me));
    }
    if (req.method !== "POST") return send(res, 405, { error: "Method not allowed" });
    const origin = req.headers.origin, host = req.headers["x-forwarded-host"] || req.headers.host;
    if (origin && host && new URL(origin).host !== host) return send(res, 403, { error: "Cross-site requests aren't allowed." });
    const b = await readBody(req);
    if (b.a === "signup") { await signup(b, res); return send(res, 200, { ok: 1 }); }
    if (b.a === "signin") { await signin(b, res); return send(res, 200, { ok: 1 }); }
    if (b.a === "reset") {
      const em = str(b.email, 200).trim().toLowerCase(), code = str(b.code, 40).trim().toUpperCase(), pw = String(b.password || "");
      const r = await getDoc("reset", em); if (!r || r.data.code !== hash(code, em) || Date.now() - new Date(r.data.at) > 3 * 864e5) return send(res, 400, { error: "That reset code isn't right or has expired. Ask the InkWriters team for a new one." });
      if (pw.length < 8) return send(res, 400, { error: "Use at least 8 characters for your password." });
      const salt = crypto.randomBytes(16).toString("hex"); const u = await db()(`update users set pass=$1, salt=$2 where email=$3 returning key`, [hash(pw, salt), salt, em]);
      await delDoc("reset", em); await db()(`delete from sessions where ukey=$1`, [u[0].key]); await newSession(res, u[0].key); return send(res, 200, { ok: 1 });
    }
    if (b.a === "deleteaccount") { await deleteAccount(me, b, res); return send(res, 200, { ok: 1 }); }
    if (b.a === "signout") { if (me) await db()(`delete from sessions where token=$1`, [me.token]); cookie(res, "x", 0); return send(res, 200, { ok: 1 }); }
    if (b.a === "sync") {
      if (!me) return send(res, 401, { error: "Please sign in again." });
      const results = [], errors = [];
      for (const o of (b.ops || []).slice(0, 200)) { try { await op(me, o, results); } catch (e) { errors.push(e.message); } }
      if ((b.ops || []).length) await bump();
      await db()(`update users set seen=now() where key=$1`, [me.ukey]);
      return send(res, 200, { ok: 1, results, errors, state: await state(await sessionUser(req)) });
    }
    return send(res, 400, { error: "Unknown request." });
  } catch (e) {
    const code = e.code && Number.isInteger(e.code) ? e.code : 500;
    if (code === 500) console.error(e);
    return send(res, code, { error: code === 500 ? "Something went wrong on our side. Please try again." : e.message });
  }
}
module.exports = handler;
module.exports.useDb = useDb;
module.exports.TEAMKEY = TEAMKEY;
module.exports.ensureDaily = ensureDaily;
module.exports.ensureBlog = ensureBlog;
module.exports._resetBlog = () => { blogDone = false; };
module.exports._resetDaily = () => { madeDays.clear(); lastDue = 0; };
module.exports.dueAlerts = dueAlerts;
module.exports._setPushSender = f => { pushSender = f; };
module.exports._setMailSender = f => { mailSender = f; };
module.exports.unsubUrl = unsubUrl;
