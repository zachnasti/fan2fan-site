import "../public/schema.js";
export const F2F = globalThis.F2F;

export const json = (body, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json", "cache-control": "no-store" } });

// Keep only the fields the schema defines for this form, trimmed and length-capped.
export function clean(form, input) {
  const fields = form === "sell" ? F2F.sellerFields : F2F.buyerFields;
  const out = {}, missing = [];
  for (const f of fields) {
    let v = input[f.name];
    v = v == null ? "" : String(v).trim().slice(0, 300);
    if (f.type === "checkbox") v = v ? "yes" : "";
    if (f.type === "number" && v !== "" && !(Number(v) > 0)) v = "";
    if (f.type === "select" && v && !f.options.includes(v)) v = "";
    if (f.type === "url" && v && !/^https?:\/\//i.test(v)) v = "https://" + v;
    if (f.required && !v) missing.push(f.label);
    out[f.name] = v;
  }
  if (form === "buy" && input.listing_ref) out.listing_ref = String(input.listing_ref).slice(0, 20);
  return { out, missing };
}

export function isAdmin(request, env) {
  const t = request.headers.get("authorization") || "";
  return env.ADMIN_TOKEN && t === "Bearer " + env.ADMIN_TOKEN;
}
