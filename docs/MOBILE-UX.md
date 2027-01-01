# Mobile-first UX and responsive behavior

The app is designed mobile-first because most room participants will discover and use the app inside a constrained browser or iframe on a phone. Desktop layouts are an enhancement, not the baseline.

## Layout behavior

- Small phones (320–599 CSS px): compact two-row header with horizontally scrollable navigation, single-column hero, two-column poster grid, vertically stacked hero actions on very narrow screens, and a bottom-sheet movie detail dialog.
- Larger phones and small tablets (600–899 CSS px): navigation returns to the header row, three-column catalog grid, centered detail dialog.
- Desktop (900+ CSS px): full navigation, spacious hero, four-column catalog grid; wide desktop screens can show five columns.
- Poster artwork uses a consistent 2:3 ratio so cards remain predictable across breakpoints.
- Horizontal scrolling is limited to intentional controls such as genre/source chips and the compact mobile navigation. The page itself should not require horizontal scrolling.

## Touch and accessibility

- Primary controls and navigation have at least 40–44 CSS px block size where practical.
- Search inputs use a 16px font on mobile to avoid unwanted browser zoom.
- Keyboard focus is visible; movie details traps focus, closes on Escape, locks background scrolling, and restores focus to the opener.
- Reduced-motion preferences disable nonessential animation and smooth scrolling.
- Dialog content uses a scrollable bottom sheet on mobile with safe-area padding.
- The layout must reflow at 320 CSS px without loss of information or functionality.

## Playback UI

Movie details now include a rights-aware playback panel. It displays only sources returned by the strict catalog resolver. If no title-level reviewed source is available, it clearly states that no authorized playback source is currently available instead of exposing arbitrary URLs or an unverified player.

## Manual responsive QA matrix

Before release, verify at least:

| Viewport | Expected behavior |
| --- | --- |
| 320 × 640 | No page-level horizontal overflow; all actions reachable |
| 360 × 800 | Two-column poster grid; readable title/metadata |
| 390 × 844 | Bottom-sheet dialog fits; internal scroll works |
| 430 × 932 | Search, genre chips and playback panel remain usable |
| 768 × 1024 | Tablet catalog and centered details dialog |
| 1024 × 768 | Desktop navigation and four-column grid |
| 1440 × 900 | Five-column grid with readable card content |

Also test portrait and landscape, keyboard navigation, screen reader labels, 200% zoom, and Free4Talk minimized mode inside an actual host iframe.

## Accessibility reference

The responsive target follows WCAG 2.2 reflow guidance: vertical content should work at a width equivalent to 320 CSS pixels without requiring two-dimensional scrolling, except where two-dimensional layout is essential. Touch target sizing should meet WCAG 2.2 SC 2.5.8 and use larger targets for frequent actions where practical.

- [W3C WAI — Understanding Reflow](https://www.w3.org/WAI/WCAG22/Understanding/reflow)
- [W3C — WCAG 2.2](https://www.w3.org/TR/WCAG22/)
