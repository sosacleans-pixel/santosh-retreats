// Supabase Edge Function: santosh-site-contact
// Receives the santoshretreats.com "Request info" form and emails a notification via Resend
// from the already-verified sender domain coachsalimheyaime.com to the Santosh Retreats inbox.
// Same pattern as coach-site-contact (coachsalimheyaime.com), but email-only: nothing is stored in a table.
// Secrets used: RESEND_API_KEY.
// Deploy with verify_jwt = false (public form endpoint).

const TO = "hello.santoshretreats@gmail.com"; // public business address already shown on the site
const FROM = "Santosh Retreats website <no-reply@coachsalimheyaime.com>";
const ALLOWED = [
  "https://santoshretreats.com",
  "https://www.santoshretreats.com",
];
const allowed = (o: string | null) => !o || ALLOWED.includes(o);

const env = (k: string) => Deno.env.get(k) ?? "";
const esc = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]!));

function cors(origin: string | null) {
  const o = origin && allowed(origin) ? origin : ALLOWED[0];
  return {
    "Access-Control-Allow-Origin": o,
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "content-type",
    "Vary": "Origin",
  };
}

const FAIL = "Sorry, your request did not go through. Please try again, or email hello.santoshretreats@gmail.com.";
const RATE = "Please wait a few minutes before sending another request, or email hello.santoshretreats@gmail.com.";
const WINDOW_MS = 10 * 60 * 1000;
const MAX_PER_IP = 5;
const MAX_PER_EMAIL = 3;
const hits = new Map<string, number[]>();

function clientIp(req: Request) {
  const forwarded = (req.headers.get("x-forwarded-for") || "").split(",")[0].trim();
  return forwarded || req.headers.get("cf-connecting-ip") || req.headers.get("x-real-ip") || "unknown";
}

function tooMany(key: string, max: number) {
  const now = Date.now();
  const recent = (hits.get(key) || []).filter((t) => now - t < WINDOW_MS);
  if (recent.length >= max) {
    hits.set(key, recent);
    return true;
  }
  recent.push(now);
  hits.set(key, recent);
  return false;
}

Deno.serve(async (req) => {
  const origin = req.headers.get("origin");
  const h = { ...cors(origin), "Content-Type": "application/json" };
  const reply = (status: number, body: unknown) => new Response(JSON.stringify(body), { status, headers: h });

  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: cors(origin) });
  if (req.method !== "POST") return reply(405, { ok: false, error: "Method not allowed" });
  if (!allowed(origin)) return reply(403, { ok: false, error: "Origin not allowed" });
  // Contact and notify traffic share this public handler. Limit bursts without storing form contents.
  if (tooMany(`ip:${clientIp(req)}`, MAX_PER_IP)) return reply(429, { ok: false, error: RATE });

  let b: Record<string, unknown>;
  try { b = await req.json(); } catch { return reply(400, { ok: false, error: "Invalid request" }); }

  const s = (k: string, max: number) => String(b[k] ?? "").trim().slice(0, max);
  // Honeypot: real visitors never fill "_honey". Pretend success so bots learn nothing.
  if (s("_honey", 200) || s("company", 200)) return reply(200, { ok: true });
  // Submitted implausibly fast after page load -> treat as bot.
  const elapsed = Number(b["elapsed_ms"] ?? 0);
  if (Number.isFinite(elapsed) && elapsed > 0 && elapsed < 2500) return reply(200, { ok: true });

  const name = s("name", 120), email = s("email", 200), retreat = s("retreat", 120), message = s("message", 5000);
  if (name.length < 2) return reply(400, { ok: false, error: "Please add your name." });
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return reply(400, { ok: false, error: "Please enter a valid email address." });

  if (tooMany(`email:${email.toLowerCase()}`, MAX_PER_EMAIL)) {
    return reply(429, { ok: false, error: RATE });
  }

  const heading = "New request from the santoshretreats.com Request info form";
  const html = `<h2 style="font-family:Georgia,serif">${heading}</h2>
<p><strong>Name:</strong> ${esc(name)}<br><strong>Email:</strong> ${esc(email)}${retreat ? `<br><strong>Retreat:</strong> ${esc(retreat)}` : ""}</p>
<p style="white-space:pre-wrap">${esc(message) || "(no message)"}</p>`;
  const text = `${heading}\n\nName: ${name}\nEmail: ${email}${retreat ? `\nRetreat: ${retreat}` : ""}\n\n${message || "(no message)"}`;
  const subject = `Santosh Retreats (Request form): ${name}`.replace(/[\r\n]+/g, " ").slice(0, 150);

  if (!env("RESEND_API_KEY")) {
    console.error("RESEND_API_KEY not set");
    return reply(500, { ok: false, error: FAIL });
  }
  const r = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${env("RESEND_API_KEY")}`, "Content-Type": "application/json" },
    body: JSON.stringify({ from: FROM, to: [TO], reply_to: email, subject, html, text }),
  });
  if (!r.ok) {
    // Email-only: if Resend fails, tell the visitor so they can email us directly. Nothing is lost silently.
    console.error("resend failed", r.status, await r.text());
    return reply(502, { ok: false, error: FAIL });
  }
  return reply(200, { ok: true });
});
