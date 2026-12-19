import { clean, json } from "../_lib.js";

// POST /api/submit  body: JSON with "form-name" = "sell" | "buy" plus that form's fields.
export async function onRequestPost({ request, env }) {
  let body;
  try { body = await request.json(); } catch { return json({ error: "Bad request" }, 400); }
  const form = body["form-name"];
  if (form !== "sell" && form !== "buy") return json({ error: "Unknown form" }, 400);
  if (body["bot-field"]) return json({ ok: true }); // honeypot: quietly drop bots
  const { out, missing } = clean(form, body);
  if (missing.length) return json({ error: "Missing: " + missing.join(", ") }, 400);
  await env.DB.prepare("INSERT INTO submissions (form, data) VALUES (?, ?)").bind(form, JSON.stringify(out)).run();
  return json({ ok: true });
}
