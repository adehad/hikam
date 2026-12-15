-- Each commentary becomes a segment of a commentary work: the site's own
-- ḥawāshī ('hawashi', the margin notes, which the existing rows are) or a work
-- in data/commentary-works.ts. A segment is prose, with no anchors, or a note
-- anchored to words; position orders a work's segments on an aphorism.
--
-- SQLite cannot relax NOT NULL on anchors, so the table is rebuilt. Dropping it
-- deletes the link rows through their ON DELETE CASCADE even with foreign keys
-- deferred, so they are copied out first and restored after.
PRAGMA defer_foreign_keys = on;

CREATE TABLE commentaries_new (
  id TEXT PRIMARY KEY,
  hikmah_id TEXT NOT NULL,
  work_id TEXT NOT NULL,
  position INTEGER NOT NULL CHECK (position >= 0),
  kind TEXT NOT NULL CHECK (kind IN ('prose', 'note')),
  anchors TEXT CHECK (anchors IS NULL OR json_valid(anchors)),
  body TEXT NOT NULL CHECK (json_valid(body)),
  body_text TEXT NOT NULL,
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL,
  CHECK ((kind = 'note') = (anchors IS NOT NULL))
);

INSERT INTO commentaries_new
  (id, hikmah_id, work_id, position, kind, anchors, body, body_text, created_at, updated_at)
SELECT id, hikmah_id, 'hawashi',
  ROW_NUMBER() OVER (PARTITION BY hikmah_id ORDER BY created_at, id) - 1,
  'note', anchors, body, body_text, created_at, updated_at
FROM commentaries;

CREATE TABLE commentary_terms_kept AS SELECT * FROM commentary_terms;
CREATE TABLE commentary_quran_references_kept AS SELECT * FROM commentary_quran_references;

DROP TABLE commentaries;
ALTER TABLE commentaries_new RENAME TO commentaries;
CREATE INDEX commentaries_hikmah_work ON commentaries (hikmah_id, work_id, position);

INSERT INTO commentary_terms SELECT * FROM commentary_terms_kept;
INSERT INTO commentary_quran_references SELECT * FROM commentary_quran_references_kept;
DROP TABLE commentary_terms_kept;
DROP TABLE commentary_quran_references_kept;
