import { json } from "../_lib.js";

// GET /api/listings  public listings (available and sold), no seller details.
export async function onRequestGet({ env }) {
  const { results } = await env.DB.prepare(
    "SELECT data, status FROM listings WHERE status != 'removed' ORDER BY id").all();
  const rows = results.map(r => ({ ...JSON.parse(r.data), status: r.status }));
  return new Response(JSON.stringify(rows), { headers: { "content-type": "application/json", "cache-control": "public, max-age=60" } });
}
