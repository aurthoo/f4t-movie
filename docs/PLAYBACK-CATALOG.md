# Curated Playback Catalog

## Policy

The catalog is intentionally empty until individual titles have been reviewed. A playable URL, a trailer, an archive listing, or the presence of a video file is not evidence that the app may stream or embed it.

Each entry must include:

- The matching TMDB movie ID and a stable, unique source ID.
- A direct HTTPS media URL and MIME type.
- A media hostname explicitly listed in `VITE_AUTHORIZED_MEDIA_HOSTS`.
- A public rights-evidence URL.
- A rights status (`public-domain` or `authorized`).
- A review timestamp, reviewer, meaningful review notes, and permission scope.
- Territory restrictions where applicable.

The current schema requires explicit permission for streaming, and distinguishes permission to embed from permission to stream. Entries are not added based solely on a platform's general collection-level statement.

## Review checklist

Before adding an entry, a reviewer must establish:

1. The exact film/version represented by the media URL.
2. Copyright status in every intended territory, or written permission from the relevant rightsholder.
3. Permission for the app's intended distribution, streaming and embedding method.
4. Any underlying rights (music, screenplay, performances, archival inserts), donor restrictions, privacy/publicity rights, and source terms.
5. That the media URL is stable, direct, HTTPS, and served from an approved exact hostname.
6. That the source can be embedded and played in the target browsers without bypassing access controls or DRM.

If any material fact is uncertain, do not add the source. The resolver returns `no-reviewed-source` and the UI should offer discovery/watchlist actions instead of an unverified player.

## Important limitations

- The catalog is a static frontend asset; there is no server-side proxy or private credential store.
- The hostname allowlist is a technical guardrail, not proof of ownership or permission.
- Rights evidence and review metadata are not a legal guarantee. Review must account for the user's target territories.
- Do not scrape third-party stream URLs, defeat DRM, bypass access controls, or treat metadata/trailer endpoints as playable movie sources.
- The initial catalog is empty. No titles are represented as currently playable.

## Reference guidance

The Library of Congress says rights assessments are item-specific and that materials may have privacy, publicity, licensing, trademark, donor, or foreign-country restrictions. Its National Screening Room also notes that some works are available only by special permission for educational purposes. See:

- [Library of Congress — Selections from the National Film Registry: Rights and Access](https://www.loc.gov/collections/selections-from-the-national-film-registry/about-this-collection/rights-and-access/)
- [Library of Congress — National Screening Room: Rights and Access](https://www.loc.gov/collections/national-screening-room/about-this-collection/rights-and-access/)
- [Library of Congress — Understanding Copyright](https://www.loc.gov/legal/security-copyright-and-privacy/understanding-copyright/)
- [U.S. Copyright Office — Fair Use FAQ](https://www.copyright.gov/help/faq/faq-fairuse.html)

These sources are guidance, not title-level clearance for any film.
