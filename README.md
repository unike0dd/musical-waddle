# Talent dashboard

A single static Talent workspace for GitHub Pages. The active site has one entry point and two assets:

- `index.html` — semantic shell and content policy
- `assets/talent.css` — warm cream/beige design, responsive layout, dark theme, print view
- `assets/talent.js` — navigation, applications, interviews, résumé editing, history, local data, and accessibility controls
- `404.html` — returns old page URLs to the single entry point

## Preserved and rebuilt behavior

| Area | Status |
| --- | --- |
| Sliding menu, horizontal navigation, EN/ES, light/dark | Interactive in this browser |
| Applications, stages, interview responses, history selection | Local records only; no employer message is sent |
| 30-day History and 180-day removal | Evaluated while open and on revisit; server scheduling is still needed |
| Résumé sections, reorder, visibility, contact icons, PDF print | Interactive in this browser |
| Uploaded PDF and profile picture | Stored in this browser with IndexedDB |
| Profile and privacy choices | Stored locally; previous browser profile can be imported from Settings |
| Cloudflare/Firebase/auth/recruiter delivery | Not connected by this static site |

Profile, sections, contacts, application records, theme and language use browser local storage. Uploaded files use IndexedDB. The older `gabo-consumer-profile` database is never deleted; importing it is a deliberate Settings action. A saved résumé copy remains attached to a local application record. No email is read, sent, or connected.

## Archived site

`purge/legacy-site-2026-12-26/` contains the previous root files byte-for-byte for inspection. The pre-existing `purge/` entries remain. The active site does not load those files. Review them before permanent deletion. GitHub history also retains the earlier commits.

## Development

Edit the two assets and refresh the version query in `index.html` when publishing. Keep one navigation source and one state model. Verify desktop and narrow layouts, keyboard reorder, light/dark contrast, local persistence, and PDF print before merging. No build or install step is required.
