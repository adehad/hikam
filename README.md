# Hikam

_Al-Ḥikam al-ʿAṭāʾiyya_ (الحِكَم العَطائِيّة), The Book of Wisdom: the aphorisms of Ibn ʿAṭāʾ Allāh al-Iskandarī (d. 709/1309), with Arabic and English side by side and a commentary layer. The title and author are `SITE` in `src/lib/site.ts`.

| Part             | Where                      | What                                                                                                                        |
| ---------------- | -------------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| Base text        | `data/hikam.ts`            | One entry per aphorism: Arabic, English and the glossary terms its translation uses                                         |
| Glossary         | `data/glossary.ts`         | Terms with Arabic, transliteration, rendering and note                                                                      |
| Review questions | `data/review-questions.ts` | Open questions for the translator, keyed by aphorism number                                                                 |
| Commentary works | `data/commentary-works.ts` | Each commentary on the Ḥikam and its commentator                                                                            |
| Commentary text  | `data/commentaries/`       | Each work's segments, one JSON file per work, seeded into D1 and exported back from it                                      |
| Sources          | `data/sources.ts`          | Works cited on the Author, Works and Commentators pages, each listed once                                                   |
| Qur'an text      | `data/quran/`              | KFGQPC Hafs data, split per surah into `public/quran/` at build                                                             |
| Site             | `src/`                     | Static Astro site: index, `/hikam/[n]`, `/glossary`, `/about`, `/export`, `/edit`, and `/author`, `/works`, `/commentators` |
| API              | `worker/`                  | Cloudflare Worker (Hono) over D1: commentaries, base-text revisions, glossary, sign-in                                      |

One Worker serves both: static files from `dist/`, and everything under `/api/*`. The site installs as an app and keeps the aphorisms a reader has opened available offline.

## Screenshots

| Light                                                                      | Dark                                                                                   |
| -------------------------------------------------------------------------- | -------------------------------------------------------------------------------------- |
| ![Aphorism with a margin note](public/screenshots/aphorism-wide-light.png) | ![Aphorism with a margin note, night theme](public/screenshots/aphorism-wide-dark.png) |
| ![Home](public/screenshots/home-wide-light.png)                            | ![Home, night theme](public/screenshots/home-wide-dark.png)                            |
| ![Search results](public/screenshots/search-wide-light.png)                | ![Search results, night theme](public/screenshots/search-wide-dark.png)                |
| ![Glossary](public/screenshots/glossary-wide-light.png)                    | ![Glossary, night theme](public/screenshots/glossary-wide-dark.png)                    |

| Note in the bottom sheet                                                                                               | Drawer                                                                                                           |
| ---------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------- |
| <img src="public/screenshots/aphorism-narrow-light.png" width="260" alt="Margin note in the bottom sheet on a phone">  | <img src="public/screenshots/drawer-narrow-light.png" width="260" alt="Aphorism list in the drawer on a phone">  |
| <img src="public/screenshots/aphorism-narrow-dark.png" width="260" alt="Margin note in the bottom sheet, night theme"> | <img src="public/screenshots/drawer-narrow-dark.png" width="260" alt="Aphorism list in the drawer, night theme"> |

The same images serve the web manifest. `bun run screenshots` regenerates them into `public/screenshots/`:

- It builds the site and serves it on its own port, never reusing a running server.
- It answers the API from the fixture commentaries in `tests/screenshots/fixtures.ts`.
- It captures each view at a fixed viewport, with reduced motion and the fonts loaded.

Rerun it after a visible change and commit the images. CI does not compare them, since font rendering differs between machines; `tests/manifest.test.ts` only checks that every image the manifest names exists at its declared size.

## Development

Requires:

- [Bun](https://bun.sh) for everything except the Cloudflare CLI.
- [Node.js](https://nodejs.org) in the range that `engines.node` in `package.json` names, for the Cloudflare CLI ([`cf`](https://developers.cloudflare.com/cf/)). cf cannot load its configuration on Bun, so the scripts that use it run the `node` on `PATH`. `.node-version` pins the major version for fnm, nvm and CI.
- [uv](https://docs.astral.sh/uv/) for the extraction scripts and the PDF text test.
- Chromium through Playwright for the PDF test and export: install it once with `bunx playwright install chromium`.

```sh
bun install            # also installs the pre-commit hooks with prek
bun run dev            # Astro dev server (the API is not served here)
bun run build          # data JSON, search index, Qur'an files, then static site into dist/
bun run dev:worker     # cf dev: the built site and the API on http://localhost:8787, with a local D1
```

The Worker is its own package in `worker/`, configured by `worker/cloudflare.config.ts`. cf builds it with the Cloudflare Vite plugin (`worker/vite.config.ts`), which takes the Astro build in `dist/` as the static assets, so run `bun run build` first. The database IDs are in `worker/d1.ts`.

Prepare the local D1 before using the API locally: apply the migrations, store a password, and seed the glossary, review questions and commentaries.

```sh
bun run migrate --local
MASTER_PASSWORD=... bun run password --local
bun run seed --local
```

Each D1 script takes `--local` (the database `cf dev` uses, kept in `worker/.cloudflare/state/`) or `--remote`, and `--preview` for the preview database. They run `cf d1 migrations apply` and `cf d1 raw` through `worker/scripts/cf.ts`. Without `--local` or `--remote`, `password` and `seed` print their SQL instead.

### Gates

The pre-commit hook and CI run the same checks:

| Command                | Checks                                                                    |
| ---------------------- | ------------------------------------------------------------------------- |
| `bun run format:check` | oxfmt, through prek                                                       |
| `bun run lint`         | oxlint through prek, warnings fail                                        |
| `bun run check`        | `astro check` for the site, `tsc` for the Worker and service worker       |
| `bun test`             | unit tests, and Worker tests against an in-memory local D1                |
| `bun run deploy:check` | CI only: `cf deploy --dry-run` builds the Worker and validates its config |

The hooks are in `.pre-commit-config.yaml`, run by [prek](https://prek.j178.dev). oxfmt and oxlint come from the oxc pre-commit mirrors at the versions pinned there, not from `package.json`, so pre-commit.ci runs them too; it skips the type check and tests, which need Bun. `bun run format` rewrites every file.

The Worker tests get their D1 from [Miniflare](https://www.npmjs.com/package/miniflare), the local runtime that cf itself runs, because cf has no API for using a local database from a test.

## Data

The data are TypeScript modules under `data/`, each exporting a constant checked with `satisfies` against the input type of its zod schema in `src/schema/`, so a misspelt field or value fails `tsc`. The site parses them with the same schemas at build time, which adds the checks a type cannot express, such as NFC Arabic and unknown glossary slugs.

Each module is one array or object literal in a fixed key order, formatted by oxfmt, so a script can rewrite it whole. `bun run data` writes the validated data as JSON into `generated/` (not committed), with `$schema` pointing at the JSON Schemas in `schemas/` (`bun run schemas` regenerates those from the zod schemas).

### Arabic

The Arabic in the source PDF (_Al-Hikam of Ibn Ata Illah Iskandari (English & Arabic)_) has no text layer: every aphorism is a raster image. The text was therefore transcribed from the images, keeping exactly the vowelling printed, which is partial. The one deliberate departure is the name of God, written plain (الله) everywhere, Qurʾān quotations included; the schema rejects it with marks on the lām, such as اللّٰه.

Each entry's `pages` lists the PDF pages that print its Arabic. To proofread, render those pages next to the text:

| Script                    | Role                                                                           |
| ------------------------- | ------------------------------------------------------------------------------ |
| `scripts/extract_pdf.py`  | Writes each Arabic image as `aNNN.png` in reading order                        |
| `scripts/render_pages.py` | Renders PDF pages and prints the Arabic printed on each (needs `bun run data`) |

```sh
uv run scripts/extract_pdf.py "<pdf>" out/images
uv run scripts/render_pages.py "<pdf>" out/pages 1 30 51
```

### English

Each entry's `english` records its translator, an optional translator's note, and the glossary terms it renders. The English is set in clause lines under a drop cap: the translator's own line breaks where the text has any, otherwise a break after each clause (`clauseLines` in `src/lib/text/clauses.ts`). The translator's note is shown in the margin of the aphorism page, and in the bottom sheet on a phone. A revision on the site replaces the text; whatever is there stands.

### Translation review

The translator reviews the English in the Cloudflare D1 database through the editor. An export script then writes his changes back into `data/hikam.ts` and `data/glossary.ts`. The repository stays the source of truth for the published site. See [Editing on the site](#editing-on-the-site).

`data/review-questions.ts` holds his open questions, each with options whose first is the current English. Questions on one aphorism are seeded into D1 and shown on that aphorism's page. Questions about the whole translation (`general`) are not on the site; they go in the pull request description. `bun run review-doc` writes all of them as `docs/translation-review.md`.

### Commentary works

`data/commentary-works.ts` lists the commentaries on the Ḥikam: each work's title, language, translator, source and availability, and its commentator's dates and biography (`*words*` in its prose are italic). A work's `sourceNote` is shown under it on `/commentators`; a note on the text of one aphorism goes in `aphorismNotes`, keyed by its number, and the panel shows it at the foot of the work on that aphorism. A work still being prepared has `available: false`, and one the site has on only some aphorisms so far gives them as its `coverage`; on the others the panel says it is not yet prepared. A work's `muqaddima`, its commentator's introduction, is offered on the first aphorism. The commentary text is stored in D1 as segments of a work, keyed by the work's `id`, and kept in the repository as `data/commentaries/<id>.json` (`schemas/commentary.schema.json`): each aphorism's segments in order, with the ids that `#segment-` links use. `/commentators` shows the biographies, `/works` the author's own works, and `/author` his life; the sidebar links all three. `data/sources.ts` lists the works these pages cite, once each: a biography cites them by id with an optional locator such as a volume and page, as a short linked citation, and each page ends with a list of the sources it cites.

### Glossary

`data/glossary.ts` lists each term once, keyed by a slug folded from its transliteration. Each translation's `terms` names the glossary slugs it uses and how it renders each one there, so `/glossary` derives every term's renderings and aphorisms from the translation.

### Commentary anchors

A commentary attaches to an Arabic span, an English span, or one of each (a synced pair). Anchors follow the W3C Web Annotation text-quote model: the quoted text with some context either side, plus character offsets as a hint (`schemas/anchors.schema.json`). `resolveAnchor` in `src/lib/anchors/anchor.ts` re-attaches an anchor after the base text changes, falling back to a diacritic-insensitive match when only the vowelling changed.

## Editing on the site

The master signs in at `/edit`. No page links to it, and it is served with `noindex` both as a meta tag and as an `X-Robots-Tag` header (`public/_headers`). It is deliberately absent from `robots.txt`, which would advertise it. Once signed in, a quiet pencil appears in the top bar beside the preview notice and switches edit mode on and off, the right-hand menu gains an editor section with the sign-out button, and the aphorism pages load the editing tools, which readers never load. With edit mode off the page reads as it does for anyone.

Edit mode has two tools, used one at a time, so a press on the text means one thing. On an aphorism page a switch beside the pencil picks between them, and the browser remembers the last choice. Edit mode starts with Annotate.

| Tool      | A click or tap on the text                                                     | A selection                       |
| --------- | ------------------------------------------------------------------------------ | --------------------------------- |
| Annotate  | Opens the ḥāshiya under it, or does nothing                                    | Starts or changes a draft ḥāshiya |
| Edit text | Opens the text as a field in place, with the caret where you clicked or tapped | Nothing                           |

| To                         | Do                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| -------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Edit the Arabic, English   | With Edit text, click or tap the text. The pencil beside it, or the plus on a missing translation, does the same from the keyboard. Its sliders hold a change note, earlier versions and, for the English, the translator.                                                                                                                                                                                                                                                                                              |
| Edit the translator's note | With Edit text, click the note in the margin. Where an aphorism has none, "Add a translator's note" starts one; the bin removes it.                                                                                                                                                                                                                                                                                                                                                                                     |
| Annotate                   | With Annotate, select words in the Arabic or the English (a double-click or a long press selects one word). The selection becomes a draft: it snaps to whole words, stays drawn once the selection clears, and a bar docked at the foot of the screen shows it.                                                                                                                                                                                                                                                         |
| Shape the draft            | A later selection asks whether to Replace or Add; on a touch screen, with the bar open, a tap on a word offers that word the same way. Replace swaps the span in that language, or starts the draft again when that language has none. Add pairs a selection in the other language (a synced pair), or widens the span to cover both in the same one. The plus and minus beside each span add or drop a word at that end; an Arabic word moves with its ḥarakāt. A pair's span that is down to one word can be removed. |
| Write the ḥāshiya          | Write opens the commentary editor on the draft's spans; cancelling it returns to the draft. Discard drops the draft. Escape or the cross closes the bar and keeps the draft; a pill at the foot of the screen, or a click on the draft, brings the bar back.                                                                                                                                                                                                                                                            |
| Edit a ḥāshiya             | Open it and click its text, or its pencil. The commentary editor is Tiptap: bold, italic, links, Arabic and English runs, glossary terms (pick one or create it inline), quotations and Qur'an verses. Each paragraph, quotation or list item runs in the direction of its own first words, and one in the other language than its work's is marked with its language.                                                                                                                                                  |
| Notes of a commentary work | Open the commentary panel on a work in the "notes on the words" layout: Annotate then writes that work's notes, which open and edit as ḥawāshī do.                                                                                                                                                                                                                                                                                                                                                                      |
| A work's prose             | In the commentary panel, the plus under a work's segments adds prose after its last, and the pencil on a prose segment edits or deletes it, in the same editor. In the full prose layout the arrows on each segment move it up or down; the move shows at once, and if it cannot be saved the order goes back with the reason beside the segment.                                                                                                                                                                       |
| Answer review questions    | The flag above the text lists the open questions on the aphorism; each can be resolved with a note, or reopened.                                                                                                                                                                                                                                                                                                                                                                                                        |

Every editor saves with the check button or Ctrl+Enter (⌘↵ on a Mac), and the translator's note also with Enter. Escape or the cross cancels; with unsaved changes it asks for a second press. Editor controls are icons, each named for screen readers and with a tooltip.

The layout renders the editor controls hidden on every page: `edit-mode.ts` binds `[data-editor-toggle]` and `[data-editor-logout]`, and unhides them and `[data-menu-section="editor"]` for the master.

### How it is stored

- Every commentary row is a segment of one work (`work_id`): a work in `data/commentary-works.ts`, or `hawashi`, the site's own ḥawāshī shown in the margin (`HAWASHI` in `src/lib/commentary/works.ts`). A segment is a `note` anchored to words of the aphorism or, outside the ḥawāshī, `prose` with no anchors, and its `position` orders the work's segments on the aphorism. `GET /api/hikam/:id/commentaries` returns them grouped by work, each work's in position order; a segment posted without a position goes after the work's last. `PUT /api/hikam/:id/commentaries/:workId/order` takes every one of a work's segment ids on the aphorism, in their new order, and renumbers them in one batch.
- Commentaries keep the editor document as JSON. The server derives the plain text, the glossary links and the Qur'an references from it, and rejects any node or mark the editor does not offer. The reader renders the document to HTML through a whitelist that escapes every text and attribute (`src/lib/commentary/render.ts`).
- The newest base-text revision for an aphorism and language replaces the repository text on the page. Anchors re-attach by quote, so notes survive rewording; a note whose quote is gone is listed as "text changed".
- Translator's notes are revisions too (`translator_note_revisions`): the newest per aphorism replaces the repository note, and a blank one removes it. `GET /api/hikam/:id/text` returns it as `translatorNote`; `PUT /api/hikam/:id/translator-note` saves one.
- Each deploy seeds the glossary, review questions and commentaries from `data/`. A seed updates the wording but keeps resolutions, and keeps glossary terms edited on the site. It adds a work's segments on an aphorism only where D1 has none of that work's, so the site's edits stand.
- A Qur'an quotation inside a sentence carries a `quran` mark with its surah and verses, and links to them on quran.com; a verse node, by contrast, holds the verses' own text.

### Export

`bun run export:d1 --remote` (or `--local`, and `--preview` for the preview database) reads D1 through `cf d1 raw` and rewrites the data modules:

| Module                        | Receives                                                                          |
| ----------------------------- | --------------------------------------------------------------------------------- |
| `data/hikam.ts`               | The newest revision of each text and translator's note                            |
| `data/glossary.ts`            | Terms created or edited on the site, by slug                                      |
| `data/commentaries/<id>.json` | Every segment of each work D1 holds, by aphorism and position, replacing the file |
| `data/review-resolutions.ts`  | Resolved review questions, by id                                                  |

Every module is validated with its zod schema before anything is written, then formatted with oxfmt. The output depends only on the data, so running the export twice changes nothing. Review the diff and commit it like any other change.

### Qur'an verses

A verse node stores the surah, the verse range and the text of each verse without its number. In the Qur'an font (`public/fonts/UthmanicHafs_v22.woff2`) the Arabic-Indic digits draw the verse-end ornament themselves, so the number is rendered from the data as digits alone, never with U+06DD. The last word, the number and the closing bracket share a no-wrap span. Each passage links to quran.com.

The text is `data/quran/hafsData_v2-0.json`, the Uthmanic Hafs data v2.0 of the King Fahd Glorious Qur'an Printing Complex (KFGQPC), Madinah, kept byte for byte as published (SHA-256 `d2960b3217962e7e4252abdcece67bea3d6b48271e4cd3af45bbbb2dd5c872ca`). KFGQPC allows copying, distribution and use free of charge provided the work is not attributed to anyone else, and forbids modifying it. `scripts/build-quran.ts` only splits it per surah and drops the end-of-verse mark that the site renders from the verse number.

Credit: Qur'an text and font by the King Fahd Glorious Qur'an Printing Complex, Madinah ([qurancomplex.gov.sa](https://qurancomplex.gov.sa)).

### Headpiece

Each aphorism opens under a sarlawh, an illuminated headpiece (`src/components/Headpiece.astro`):

- a lapis panel grounded with an islīmī scroll, a running stem with split palmettes (`src/lib/hikam/islimi.ts`);
- a lobed cartouche reading «الحِكْمَةُ» and the number in Arabic-Indic digits, set in Aref Ruqaa (SIL Open Font License, `public/fonts/aref-ruqaa-arabic-400.woff2`);
- the number in Western digits in a roundel on the left;
- a shamsa, a sun medallion, in a matching roundel on the right (`src/components/Shamsa.astro`, shared with the home page's ʿunwān).

Its colours are the `--s-*` tokens in `src/styles/tokens.css`, so it follows the theme.

## Print and PDF

`/export` picks the aphorisms (`12`, `1-12`, `3, 6, 21, 46` or `all`; a list keeps its order), the format, the theme and whether to include the ḥawāshī and the translator's notes. The commentary works are not printed on the sheets. On an aphorism page the export icon in the top bar opens it with that aphorism chosen. The form opens `/export/print`, which lays out one sheet per aphorism for the browser's print dialog, where Save as PDF gives the file.

| Format     | Sheet                  |
| ---------- | ---------------------- |
| Slide 4:3  | 10 × 7.5 in            |
| Slide 16:9 | 13.333 × 7.5 in        |
| A4 page    | 210 × 297 mm, portrait |

- The print view takes the newest site revision of each text, as the aphorism pages do, and the ḥawāshī from the API.
- Type is scaled down until a sheet fits. Notes that do not fit beside the aphorism flow onto continuation sheets, and a long note splits between paragraphs.
- `src/scripts/print/sheets.ts` does the layout and `src/styles/print.css` the look. The headpiece is the site's `src/components/Headpiece.astro`, rendered once per aphorism into a `<template>` on the print page.

The same export from the command line, after `bun run build`:

```sh
bun run export:pdf -- --set 1-12 --size 4:3 --theme dark [--annotations] [--notes] [--api <origin>] [--out <file>]
```

It serves `dist/` locally, prints the view with headless Chromium at the CSS page size, and writes to `exports/`. Site revisions and commentaries come from `--api`: the deployed site, or `http://localhost:8787` from `bun run dev:worker`. Without it the repository text is used and `--annotations` is refused. It fails if any sheet still clips its text.

Printing a page of the site from the browser gives the page alone, on light paper in either theme: the top bar, sidebar, settings, book icon and panel controls stay on screen, as do the open margin note and its leader line. An open commentary panel prints its work in full prose under the work's name, notes included, and the list of notes on the text is headed with the work they belong to. The rules are the `@media print` blocks beside each component's screen styles.

### Arabic in the PDF

Chromium writes each shaped cluster (a letter with its harakat) with its Unicode in logical order as `/ActualText`, inside `/ReversedChars` runs in visual order. General extractors (MuPDF, Poppler, Xpdf) reorder the glyphs by position and misplace the marks, so `scripts/pdf_text.py` reads the content stream as the PDF specification defines those markers. `src/scripts/print/sheets.pdf.test.ts` prints sheets and checks that their Arabic reads back unchanged after NFC.

```sh
uv run scripts/pdf_text.py exports/hikam-1_12-4x3-dark.pdf
```

## Reading settings

The eight-pointed-star cog beside the theme button opens the reading settings: the aphorisms in Arabic, English or both. It also hides or shows the commentaries. The choices are kept in `localStorage` (keys in `src/lib/ui-state.ts`) and applied by the layout's inline script before first paint, as the theme is; `src/scripts/settings.ts` runs the popover.

## Commentaries

The book icon at the foot of an aphorism opens its commentary panel (`src/components/CommentaryPanel.astro`, run by `src/scripts/commentary.ts`) under the folio:

- **Choosing a work.** The button in the panel's bar names the chosen work and opens a menu of the available works of `data/commentary-works.ts`; works still in preparation are only on `/works` and `/commentators`. The search box at the top of the menu matches commentator names and work titles in either script, with the search fold, and the arrow keys, Enter and Escape work the menu from it. The filter menu limits the menu by language.
- **Searching the text.** The search lists the works it matches, tagging any the language filter hides; choosing one lifts the filter. When no work matches, or after "Search the commentaries for …", it lists the passages of this aphorism's commentaries that hold every word of the search, in the works the reading view shows, and goes back to works when no passage matches. Choosing a passage opens it in the current layout and keeps the search: a chip beside the work's button gives the words and their count, every match in the shown work's commentary is marked, on the page and in the margin, whichever work is chosen, the chip reopens the menu with the search, and its × clears it. The marks come from `src/lib/search/hits.ts`, which maps the folded text back to the original characters, one text node at a time, so a word split by inline markup is not found.
- **Notes on the words.** The work's notes take the place of the ḥawāshī on the text and in the margin, and open as ḥawāshī do; its prose is listed in the panel.
- **Full prose.** Every segment in order, each note led by the words it comments on.

The panel's state (open, work and layout) carries from one aphorism to the next. A link to `#segment-<id>` opens the panel at that segment; the glossary links commentaries of the works that way.

## Search

`scripts/build-search-index.ts` builds a FlexSearch index over both languages into `public/search-index.json`. The same fold (`src/lib/search/fold.ts`) runs on indexed text and queries:

- Arabic ignores harakat and tatweel, and merges hamza seats, alif maqsura with ya, and ta marbuta with ha.
- Transliteration ignores diacritics and ʿayn and hamza signs, so `marifa`, `ma'rifa` and `maʿrifa` match.

## Offline and install

`public/manifest.webmanifest` makes the site installable. Its icons are generated from the mark `public/favicon.svg` by `bun run pwa-assets` (`pwa-assets.config.ts`); rerun it after changing the mark.

`sw/sw.ts` is the service worker. `scripts/build-sw.ts` bundles it into `dist/sw.js` at the end of `bun run build` and injects the precache list with Workbox:

| What                                                                                            | How it is cached                                            |
| ----------------------------------------------------------------------------------------------- | ----------------------------------------------------------- |
| Home, glossary, about, author, works, commentators, offline page, scripts, styles, fonts, icons | Precached at install                                        |
| Aphorism pages                                                                                  | On first read; network first, the cached copy offline       |
| Search index, Qur'an files                                                                      | On first use; served from the cache and refreshed behind it |
| Any other page, offline                                                                         | The offline page                                            |

The API is never cached, so commentaries need a connection.

## Link previews

Every page carries Open Graph and Twitter card tags, written by `src/components/SeoMeta.astro` from `src/lib/seo/meta.ts`. Aphorism pages use their own 1200×630 card, `/og/<n>.jpg`; every other page uses `/og/site.jpg`.

- `bun run build:og` (part of `bun run build`, after `astro build`) renders the cards into `dist/og/`. `scripts/og/card.ts` lays each one out inside a page of the built site, so the Arabic is shaped by Chromium and the headpiece, tokens and fonts are the site's own. It needs Chromium (`bunx playwright install chromium`).
- Text is auto-sized to fit; the English ends in an ellipsis when it cannot fit, the Arabic is never cut.
- Rendered cards are cached in `.cache/og/` by a hash of the card's text and of the template, headpiece, tokens and fonts, so only changed aphorisms re-render. CI caches that directory.
- The cards are JPEG: smaller than PNG (about 100 KB, inside WhatsApp's limit) and accepted by every platform, unlike WebP.
- A card keeps its URL when its aphorism's text changes, so `public/_headers` caches `/og/*` for a day rather than for good.
- Absolute URLs use the build's origin, `siteOrigin` in `src/lib/seo/origin.ts`: `HIKAM_SITE_URL` if set, else the Workers Preview origin of the branch, else production. Astro's `site` takes the same value.
- `tests/og-build.test.ts` checks the built pages' tags and that each card exists; it skips without a build, and CI runs it after one.

## Deployment

`.github/workflows/deploy.yml` runs on every push. Both paths run the CI gates, build, apply the D1 migrations, store the master password hash, and seed the glossary, review questions and commentaries.

| Branch    | Deploys                                                                                                     | Database        | Notice                                         |
| --------- | ----------------------------------------------------------------------------------------------------------- | --------------- | ---------------------------------------------- |
| `main`    | `bun run deploy` (`cf deploy`): the reviewed site                                                           | `hikam`         | None                                           |
| Any other | `bun run deploy:preview` (`cf previews deploy`): one Workers Preview per branch, its URL in the job summary | `hikam-preview` | "Preview of branch <name>: unreviewed changes" |

`cf previews deploy` evaluates `worker/cloudflare.config.ts` with `isPreview` set, which binds `hikam-preview` instead of `hikam`, so editing on a preview never touches production data. All previews share that database. The D1 scripts reach it with `--preview`.

Cloudflare sets `X-Robots-Tag: noindex` on every `workers.dev` Preview URL and replaces any value the site sends, so `/edit` on a preview shows `noindex` rather than the `noindex, nofollow` from `public/_headers`. The page's robots meta tag still says `noindex,nofollow`.

The notice is a chip in the top bar beside the brand, its full text in a tooltip and, on a phone, in the menu. It comes from the build. `src/lib/build/branch.ts` reads the branch from, in order, `HIKAM_BRANCH`, Workers Builds' `WORKERS_CI_BRANCH`, and GitHub's `GITHUB_HEAD_REF` and `GITHUB_REF_NAME`. Any branch but `main` gets the notice; a local build with none of these set does not. To see it locally:

```sh
HIKAM_BRANCH=my-branch bun run build
```

Before the first deploy:

1. Create the databases with `cf d1 create hikam` and `cf d1 create hikam-preview`, and put their IDs in `worker/d1.ts`. The account ID is `accountId` in `worker/cloudflare.config.ts`.
2. Add these secrets to the GitHub repository, where both the `production` and the `preview` environments read them:

| Secret                  | Value                                                                 |
| ----------------------- | --------------------------------------------------------------------- |
| `CLOUDFLARE_API_TOKEN`  | API token with Workers Scripts: Edit and D1: Edit                     |
| `CLOUDFLARE_ACCOUNT_ID` | Cloudflare account ID, the same as `accountId`; cf refuses a mismatch |
| `HIKAM_MASTER_PASSWORD` | Master password, at least 12 characters                               |

Each deploy hashes the master password (PBKDF2-SHA256, salted) and stores only the hash in that environment's database. Changing the secret and redeploying changes the password.

### Auth

- `POST /api/auth/login` with `{ "password": "…" }` sets an HttpOnly, Secure, SameSite=Strict `__Host-` session cookie lasting 7 days.
- Every write route, and the review questions and revision history, require that cookie; writes also need a JSON body and a same-origin `Origin` header when one is sent.
- `/edit` sets a flag in localStorage so only the master's browser asks `/api/auth/session` whether it is signed in.
- Five failed logins from one client within 15 minutes block further attempts from it for the rest of the window.
