# Project Guidance

## User Preferences

- Keep the initial site small and easy to replace with a fuller website later.

## Accepted Requirements

- The site is StopAIHacking.com: a static page for the Small Business Security book in five languages (English, Spanish, Simplified Chinese, Bengali, Arabic).

## Verified Commands

- **typecheck**: `pnpm typecheck`
- **fix**: `pnpm fix`
- **build**: `Frontend: pnpm build; backend: mops build; root: pnpm bindgen`

## Learnings

- The eyebrow line now reads For Small Business Owners (en) with translated es, zh, bn, ar equivalents in the T dictionary in src/frontend/index.html; the .eyebrow CSS rule is now 1.5rem.
- The English sub-headline sentence 'Stop hackers in 10 simple steps.' is wrapped in a strong element in both the static p.sub and T.en.sub in src/frontend/index.html; applyLang sets innerHTML for the sub key. Other languages are unchanged.
- The green button pulse is the goGlow keyframes on .go in src/frontend/index.html (larger ring plus scale pulse); the prefers-reduced-motion rule must stay after the .go animation rule.
- The og:description and meta description in src/frontend/index.html start with 'Free:' (English only, no per-language metadata); landing-page.test.ts covers this.
- The English h1 headline lives in two places in src/frontend/index.html (static h1 and T.en.h1, both keeping the span.hl markup) and reads Don't let A.I. scammers target your business.; H1_TEXT.en in landing-page.test.ts must match.
- The book card (aside.book) in src/frontend/index.html is a fixed bottom dock at every width; sizeDock writes its measured height to --dock for the page bottom padding, and the dock height is capped.
- Browser testing at 390px width found the footer can stay hidden behind the dock while the audio player is open; verify this in a real browser before further dock changes.
- The Listen player play/pause icons (svg#p-ico-play, svg#p-ico-pause inside button#p-play) are switched in render() in src/frontend/index.html by toggling the hidden attribute; SVG elements have no hidden property, so never assign .hidden on them.
- The .eyebrow CSS rule in src/frontend/index.html is now 1.75rem (was 1.5rem) for phone readability; it wraps in its pill at 390px.
- A 'Why this site exists' section (h2 plus four p lines, data-t keys, bold free via innerHTML branch in apply()) sits between section.hero and aside.book in src/frontend/index.html, translated in en, es, zh, bn, ar.
- The language function in src/frontend/index.html is apply(code); only h1, sub and the why4 key use innerHTML, other data-t keys use textContent.
- The book card (aside.book) in src/frontend/index.html is a fixed bottom dock below 880px and a sticky right-hand grid column (340px, spanning hero and why rows) at 880px and up; the .wrap bottom padding override and sizeDock still apply for the narrow dock. In Arabic (dir=rtl on main#content) the grid mirrors, so the book box sits on the left.
- Tests in src/frontend/src/__tests__/landing-page.test.ts allow a min-width:880px override of the .book position; keep the DOM order section.hero, section.why, aside.book.
- The Why section in src/frontend/index.html now has six p lines: why1, why2, why3, why3a, why3b (statistics with strong figures, innerHTML in apply()) and why4; why3a and why3b exist in T for en, es, zh, bn, ar. Any new bold copy in T needs the innerHTML branch in apply().
- The Why section static p order in src/frontend/index.html is now why3a, why3b (statistics first), why1, why2, why3, why4; the why3 line reads 'Big Tech is not helping them.' (translated in es, zh, bn, ar in T). T dictionary keys are unchanged and apply() works by key, so DOM order only matters in the static HTML. landing-page.test.ts reflects this order.
- The English h1 now reads Don't let A.I. scammers hack your business. (all five languages say hack in T.<lang>.h1 and the static h1 in src/frontend/index.html); H1_TEXT in landing-page.test.ts must match.
- The StopAIHacking.com span.brand now sits at the end of footer.bottom with the only share button (button#share-btn); header.top holds only the language switcher and free note. The old #share-top button and its top logic are removed.
- The Why section why2 line says small business in all five languages (English: Small businesses cannot pay for computer or security staff.).
- The Read the full book button is a#book.btn.read in aside.book in src/frontend/index.html (not .go, which is the free guide button); #book.btn is position:fixed at the bottom right at every width, using var(--dock) for its bottom offset below 880px and 16px at 880px and up.
- The Read the full book button (a#book.btn.read) in src/frontend/index.html is position:fixed at the true bottom right corner at every width: right max(16px, safe-area), bottom calc(16px + safe-area), no longer offset by var(--dock). This supersedes the earlier note about var(--dock) below 880px.
- The eyebrow line now reads Free Cyber Security for Small Business Owners (en), with translated es, zh, bn, ar entries in the T dictionary and the static p.eyebrow in src/frontend/index.html; EYEBROW_TEXT in landing-page.test.ts must match.
- The book card (aside.book) in src/frontend/index.html is now a fixed bottom dock at every width (the 880px sticky right-hand column was removed); a 1100px+ media rule trims its bottom padding. This supersedes the earlier notes about a sticky column at 880px and up. Full-page screenshots can make a fixed dock look mid-page; judge by viewport position in a real browser.
- landing-page.test.ts asserts no .book, grid or sticky rules in the 880px media block; .wrap bottom padding stays calc(var(--dock) + 96px).
- The book box (aside.book) in src/frontend/index.html is now a single compact fixed box at the lower right corner at every width (right max(16px, safe-area), bottom calc(16px + safe-area), width min(360px, 100vw - 32px)); a#book.btn is an in-flow button inside div.actions, no longer separately fixed. This supersedes earlier notes about a full-width bottom dock, the 1100px padding rule and the fixed #book button. landing-page.test.ts was updated to match; browser check at 1280px and 390px confirmed the footer stays readable above the box.
- Link preview tags (og:*, twitter:*) in the head of src/frontend/index.html point at https://www.stopaihacking.com/images/social-preview.jpg (1200x630 JPEG at src/frontend/public/images/social-preview.jpg, no book cover); covers/en.jpg stays only in img#cover in the book card.
