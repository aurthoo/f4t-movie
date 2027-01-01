# Testing Strategy

## Unit
- Free4Talk message validation and origin filtering
- event revisions and duplicate handling
- synchronization drift calculations
- provider capability validation

## Integration
- initial Free4Talk handshake
- participant updates and display mode
- owner creates session; guest joins
- full state snapshot and reconnect

## End-to-end
- two simulated clients in one room
- play, pause, seek
- late join
- owner departure and handover
- minimized mode mutes audio
- unsupported provider controls fail gracefully

Test against a real Free4Talk room before submitting for review.
