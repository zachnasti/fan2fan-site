import { F2F, clean, json, isAdmin } from "../../_lib.js";

// Admin API. Every call needs header  Authorization: Bearer <ADMIN_TOKEN>.
// GET  /api/admin/submissions?form=sell|buy&status=new
// POST /api/admin/approve      {submission_id}            -> creates listing, returns listing + FB post
// POST /api/admin/submission   {submission_id, status}    -> reject / done
// POST /api/admin/listing      {id, status}               -> available | sold | removed
// GET  /api/admin/listings
export async function onRequest({ request, env, params }) {
  if (!isAdmin(request, env)) return json({ error: "Not signed in" }, 401);
  const path = (params.path || []).join("/"), m = request.method, db = env.DB;
  const body = m === "POST" ? await request.json().catch(() => ({})) : {};

  if (m === "GET" && path === "submissions") {
    const u = new URL(request.url);
    const { results } = await db.prepare(
      "SELECT id, form, data, status, created_at FROM submissions WHERE form = ? AND status = ? ORDER BY id DESC LIMIT 200")
      .bind(u.searchParams.get("form") || "sell", u.searchParams.get("status") || "new").all();
    return json(results.map(r => ({ ...r, data: JSON.parse(r.data) })));
  }
  if (m === "GET" && path === "listings") {
    const { results } = await db.prepare("SELECT id, data, status, submission_id, created_at FROM listings ORDER BY id DESC").all();
    return json(results.map(r => {
      const l = { ...JSON.parse(r.data), status: r.status };
      return { ...l, submission_id: r.submission_id, created_at: r.created_at, post: F2F.fbPost(l) };
    }));
  }
  if (m === "POST" && path === "approve") {
    const s = await db.prepare("SELECT id, data FROM submissions WHERE id = ? AND form = 'sell'").bind(body.submission_id).first();
    if (!s) return json({ error: "Submission not found" }, 404);
    const sub = JSON.parse(s.data);
    // Admin may correct public fields before approving.
    if (body.edits) Object.assign(sub, clean("sell", { ...sub, ...body.edits }).out);
    const last = await db.prepare("SELECT id FROM listings ORDER BY id DESC LIMIT 1").first();
    const n = last ? parseInt(last.id.split("-")[1]) + 1 : 1;
    const l = F2F.toListing(sub, "F2F-" + String(n).padStart(4, "0"));
    await db.batch([
      db.prepare("INSERT INTO listings (id, submission_id, data, status) VALUES (?, ?, ?, 'available')").bind(l.id, s.id, JSON.stringify(l)),
      db.prepare("UPDATE submissions SET status = 'approved' WHERE id = ?").bind(s.id)
    ]);
    return json({ listing: l, post: F2F.fbPost(l) });
  }
  if (m === "POST" && path === "submission") {
    if (!["new", "rejected", "done"].includes(body.status)) return json({ error: "Bad status" }, 400);
    await db.prepare("UPDATE submissions SET status = ? WHERE id = ?").bind(body.status, body.submission_id).run();
    return json({ ok: true });
  }
  if (m === "POST" && path === "listing") {
    if (!["available", "sold", "removed"].includes(body.status)) return json({ error: "Bad status" }, 400);
    await db.prepare("UPDATE listings SET status = ? WHERE id = ?").bind(body.status, body.id).run();
    return json({ ok: true });
  }
  return json({ error: "Not found" }, 404);
}
