# Talent dashboard

A single static Talent workspace for GitHub Pages. The active site has one entry point and these assets:

- `index.html` — semantic shell and content policy
- `assets/talent.css` — warm cream/beige design, responsive layout, dark theme, print view
- `assets/talent.js` — navigation, applications, interviews, résumé editing, history, local data, and accessibility controls
- `assets/responsive/` — `layout.js` selects mobile (up to 620 CSS pixels), tablet (up to 1024), or laptop (above 1024). The three profiles supply spacing to `layout.css` and adapt to resize and rotation. Print uses the existing résumé styles.

## Preserved and rebuilt behavior

| Area | Status |
| --- | --- |
| Sliding menu, fixed-height horizontal navigation, EN/ES, light/dark | Responsive across desktop, tablet and phone widths |
| Applications, stages, interview responses, history selection | Local records only; no employer message is sent |
| 30-day History and 180-day removal | Evaluated while open and on revisit; server scheduling is still needed |
| Résumé sections, reorder, visibility, contact icons, PDF print | Save PDF control is in the upload card |
| Uploaded PDF and profile picture | Stored in this browser with IndexedDB |
| Profile and privacy choices | Stored locally; individual recruiter visibility controls in Settings |

Profile, sections, contacts, application records, theme and language use browser local storage. Uploaded files use IndexedDB. 

## Development

Edit the relevant assets and refresh the version query in `index.html` when publishing. Keep one navigation source and one state model. Verify desktop and narrow layouts, keyboard reorder, light/dark contrast, local persistence, and PDF print before merging. No build or install step is required.

The Application page places Add résumé beneath the application list. On narrow screens the horizontal navigation stays below a consistent heading area and scrolls sideways to keep readable tap targets; selecting a section brings its tab into view. The top bar and navigation remain available while the page scrolls.
