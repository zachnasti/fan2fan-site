-- Fan2Fan D1 database. Run once: npx wrangler d1 execute fan2fan --remote --file=schema.sql
CREATE TABLE IF NOT EXISTS submissions (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  form TEXT NOT NULL CHECK (form IN ('sell','buy')),
  data TEXT NOT NULL,              -- JSON of the form fields, named as in schema.js
  status TEXT NOT NULL DEFAULT 'new', -- new | approved | rejected | done
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS submissions_form_status ON submissions(form, status);

CREATE TABLE IF NOT EXISTS listings (
  id TEXT PRIMARY KEY,             -- F2F-0001
  submission_id INTEGER,
  data TEXT NOT NULL,              -- JSON listing, fields as schema.js listingFields
  status TEXT NOT NULL DEFAULT 'available', -- available | sold | removed
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
