# Streaming Providers and Rights

## Provider categories

1. Curated public-domain or explicitly authorized free sources.
2. Third-party providers whose terms explicitly allow the intended playback and embedding.

Do not scrape streaming websites or publish unauthorized movie URLs.

## Provider requirements

A synchronized provider should expose:
- play and pause
- current playback position
- seek
- state/buffering events
- lifecycle cleanup

If a provider cannot expose these capabilities, it must not be offered as synchronized playback.

## Rights evidence

Each catalog source should record:
- source URL
- rights classification
- evidence URL
- review date
- permitted embedding / distribution terms
- reviewer and review notes

A public URL or API response is not evidence of permission to redistribute or embed content.
