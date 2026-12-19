/* Fan2Fan Ticket Exchange: one shared field list.
   The seller form, buyer form, website listings and Facebook post text all
   use these exact field names, so a submission becomes a listing and a post
   with no retyping. Change a field here and in the form markup together. */
{
  const F2F = {
    siteUrl: "https://fan2fan.example", // placeholder: set to the real domain once hosting is chosen

    // Seller form fields (form name "sell")
    sellerFields: [
      { name: "seller_name", label: "Your name", type: "text", required: true, private: true },
      { name: "fb_profile", label: "Facebook profile link", type: "url", required: true, private: true },
      { name: "event", label: "Artist or event", type: "text", required: true },
      { name: "show_date", label: "Show date", type: "date", required: true },
      { name: "city", label: "City", type: "text", required: true },
      { name: "section", label: "Section", type: "text", required: true },
      { name: "row", label: "Row", type: "text", required: true },
      { name: "seats", label: "Seats", type: "text", required: true },
      { name: "ticket_count", label: "Number of tickets", type: "number", required: true },
      { name: "price_per_ticket", label: "Price per ticket (USD)", type: "number", required: true },
      { name: "transfer_method", label: "Transfer method", type: "select", required: true,
        options: ["Ticketmaster", "AXS", "SeatGeek", "Other"] },
      { name: "paypal_gs", label: "I agree to be paid only through PayPal Goods & Services", type: "checkbox", required: true, private: true }
    ],

    // Buyer form fields (form name "buy")
    buyerFields: [
      { name: "buyer_name", label: "Your name", type: "text", required: true },
      { name: "fb_profile", label: "Facebook profile link", type: "url", required: true },
      { name: "event", label: "Artist or event", type: "text", required: true },
      { name: "show_date", label: "Show date", type: "date", required: true },
      { name: "city", label: "City", type: "text", required: true },
      { name: "ticket_count", label: "Number of tickets", type: "number", required: true },
      { name: "max_budget", label: "Max budget per ticket (USD)", type: "number", required: true }
    ],

    // A published listing = the seller's public fields + an id and status.
    // Seller name, profile and agreement stay private to admins.
    listingFields: ["id", "event", "show_date", "city", "section", "row", "seats",
      "ticket_count", "price_per_ticket", "transfer_method", "status"],

    fmtDate(d) {
      if (!d) return "";
      const [y, m, day] = d.split("-").map(Number); // parse as a local date, not UTC
      return new Date(y, m - 1, day).toLocaleDateString("en-US",
        { weekday: "short", month: "short", day: "numeric", year: "numeric" });
    },
    fmtPrice(p) { return "$" + Number(p).toLocaleString("en-US", { maximumFractionDigits: 2 }); },
    ticketWord(n) { return Number(n) === 1 ? "1 ticket" : n + " tickets"; },

    // The same listing, worded for a Facebook group post.
    fbPost(l) {
      return [
        `FOR SALE · ${l.id}`,
        `${l.event} · ${l.city} · ${F2F.fmtDate(l.show_date)}`,
        `Section ${l.section} · Row ${l.row} · Seats ${l.seats} (${F2F.ticketWord(l.ticket_count)})`,
        `${F2F.fmtPrice(l.price_per_ticket)} per ticket · ${l.transfer_method} transfer`,
        ``,
        `Screened by Fan2Fan admins. Payment through PayPal Goods & Services only.`,
        `To buy, fill out the buyer form: ${F2F.siteUrl}/?listing=${l.id}#buy`
      ].join("\n");
    },

    // Turn a seller submission into a listing record.
    toListing(sub, id) {
      const l = { id, status: "available" };
      for (const k of F2F.listingFields) if (k in sub) l[k] = sub[k];
      l.ticket_count = Number(l.ticket_count);
      l.price_per_ticket = Number(l.price_per_ticket);
      return l;
    },

    esc(s) {
      return String(s ?? "").replace(/[&<>"']/g, c =>
        ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
    }
  };
  (typeof window !== "undefined" ? window : globalThis).F2F = F2F;
}
