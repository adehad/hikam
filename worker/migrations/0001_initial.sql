-- Single master user. The hash is written at deploy from a GitHub Actions secret.
CREATE TABLE admin_credential (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  algorithm TEXT NOT NULL,
  iterations INTEGER NOT NULL,
  salt TEXT NOT NULL,
  hash TEXT NOT NULL,
  updated_at INTEGER NOT NULL
);

-- Only a SHA-256 of each session token is stored, so a database leak yields no usable cookie.
CREATE TABLE sessions (
  token_hash TEXT PRIMARY KEY,
  created_at INTEGER NOT NULL,
  expires_at INTEGER NOT NULL
);
CREATE INDEX sessions_expires_at ON sessions (expires_at);

CREATE TABLE login_attempts (
  client TEXT NOT NULL,
  attempted_at INTEGER NOT NULL
);
CREATE INDEX login_attempts_client ON login_attempts (client, attempted_at);

-- anchors: JSON matching schemas/anchors.schema.json.
-- body: editor document JSON; body_text: its plain text for listing and search.
CREATE TABLE commentaries (
  id TEXT PRIMARY KEY,
  hikmah_id TEXT NOT NULL,
  anchors TEXT NOT NULL CHECK (json_valid(anchors)),
  body TEXT NOT NULL CHECK (json_valid(body)),
  body_text TEXT NOT NULL,
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL
);
CREATE INDEX commentaries_hikmah_id ON commentaries (hikmah_id);

-- Glossary terms take the shape of data/glossary.ts. Deploys seed them from
-- the repository; site_edited marks a term changed on the site, which a seed
-- leaves alone until the export has carried it back into the repository.
CREATE TABLE glossary_terms (
  slug TEXT PRIMARY KEY,
  arabic TEXT NOT NULL,
  transliteration TEXT NOT NULL,
  rendering TEXT NOT NULL,
  note TEXT,
  site_edited INTEGER NOT NULL DEFAULT 0,
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL
);

-- Verse numbers are data. The text never contains U+06DD: the Qur'an font draws
-- the verse-end ornament from the digits alone.
CREATE TABLE quran_references (
  id TEXT PRIMARY KEY,
  surah INTEGER NOT NULL CHECK (surah BETWEEN 1 AND 114),
  ayah_start INTEGER NOT NULL CHECK (ayah_start >= 1),
  ayah_end INTEGER NOT NULL,
  arabic TEXT NOT NULL CHECK (instr(arabic, char(1757)) = 0),
  translation TEXT,
  CHECK (ayah_end >= ayah_start)
);

-- Which terms and verses each commentary uses; drives the glossary backlinks.
CREATE TABLE commentary_terms (
  commentary_id TEXT NOT NULL REFERENCES commentaries (id) ON DELETE CASCADE,
  term_slug TEXT NOT NULL REFERENCES glossary_terms (slug) ON DELETE CASCADE,
  PRIMARY KEY (commentary_id, term_slug)
);

CREATE TABLE commentary_quran_references (
  commentary_id TEXT NOT NULL REFERENCES commentaries (id) ON DELETE CASCADE,
  quran_reference_id TEXT NOT NULL REFERENCES quran_references (id) ON DELETE CASCADE,
  PRIMARY KEY (commentary_id, quran_reference_id)
);

-- Edits to the base text made on the site. The newest row per aphorism and
-- language replaces the repository text; older rows are its history.
CREATE TABLE base_text_revisions (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  hikmah_id TEXT NOT NULL,
  lang TEXT NOT NULL CHECK (lang IN ('ar', 'en')),
  text TEXT NOT NULL CHECK (length(text) > 0),
  translator TEXT,
  note TEXT,
  created_at INTEGER NOT NULL
);
CREATE INDEX base_text_revisions_latest ON base_text_revisions (hikmah_id, lang, id);

-- Per-aphorism questions for the translator, seeded from data/review-questions.ts.
CREATE TABLE review_questions (
  id TEXT PRIMARY KEY,
  hikmah_id TEXT NOT NULL,
  position INTEGER NOT NULL,
  topic TEXT NOT NULL,
  question TEXT NOT NULL,
  options TEXT NOT NULL CHECK (json_valid(options)),
  resolved_at INTEGER,
  resolution TEXT,
  updated_at INTEGER NOT NULL
);
CREATE INDEX review_questions_hikmah_id ON review_questions (hikmah_id, position);

-- Translator's notes edited on the site. The newest row per aphorism replaces
-- the repository note; a null note removes it.
CREATE TABLE translator_note_revisions (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  hikmah_id TEXT NOT NULL,
  note TEXT CHECK (note IS NULL OR length(note) > 0),
  created_at INTEGER NOT NULL
);
CREATE INDEX translator_note_revisions_latest ON translator_note_revisions (hikmah_id, id);
