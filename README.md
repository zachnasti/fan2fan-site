# Fan2Fan Ticket Exchange website

Hosted on Cloudflare Pages (free) with a D1 database for form submissions and listings.

- `public/schema.js` the one shared field list. Seller form, buyer form, site listings, admin view and the Facebook post text all use it.
- `public/index.html` public landing: listings, how it works, seller form, buyer form, rules.
- `public/admin.html` admin console (`/admin`): review seller submissions, Approve and list (creates the listing and the FB post text to copy), buyer requests, mark sold.
- `public/listings.json` sample listings, shown only when the site has no database (the preview).
- `functions/` the server side: `/api/submit`, `/api/listings`, `/api/admin/*` (needs the ADMIN_TOKEN secret).
- `schema.sql` database tables.

## One-time setup
1. Cloudflare dashboard > Storage & Databases > D1 > Create database named `fan2fan`. In its Console tab, paste and run `schema.sql`.
2. Workers & Pages > Create > Pages > Connect to Git > pick this repo. Build command: none. Output directory: `public`.
3. In the Pages project > Settings: add a D1 binding named `DB` pointing at `fan2fan`, and a secret variable `ADMIN_TOKEN` (a long random password you keep). Redeploy.
4. Set `siteUrl` in `public/schema.js` to the live address, and `FB_GROUP_URL` in `public/index.html` once the group exists.
