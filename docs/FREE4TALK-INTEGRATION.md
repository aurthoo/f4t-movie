# Free4Talk Integration Notes

- Parent origin: `https://www.free4talk.com`
- Register `message` listener before sending `{ cmd: "READY" }`.
- Validate `event.source === window.parent` and exact `event.origin`.
- Handle `ME`, `PARTICIPANT_LIST`, `DISPLAY_MODE`, `READY`, and `MESSAGE`.
- Use the parent-provided `from` value as the sender identity; never trust a sender ID inside custom payload data.
- Use TCP for important state changes and UDP only for suitable high-frequency updates.
- On `MINIMIZED`, mute every audio output.
- Use the documented external-app-client profile iframe for participant name/avatar display.
- Do not collect identifying information or track participants across rooms.

Consult the official Free4Talk Integration Guide before production implementation:
https://github.com/daoquangphuong/app-store/blob/main/Integration-Guide.md
