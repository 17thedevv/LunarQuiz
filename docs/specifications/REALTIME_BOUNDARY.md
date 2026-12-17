# Phase 1 realtime boundary

The production Worker currently serves the app shell and account foundation. Future room REST and socket admission will live in that Worker and route a server-verified principal to one SQLite-backed Durable Object per active room. The [realtime protocol](REALTIME_PROTOCOL.md) defines the routes, scoped capabilities, admission limits and commands. The [Phase 0 local evidence](../evidence/phase-0/realtime-load.json) concerns a disposable experiment. Its whole-state persistence is unsuitable as the production persistence model.

The future seam is a Worker ROOMS binding and its SQLite class migration when room behavior enters scope. Room admission must perform Origin checks, authoritative host session and ownership checks, or room-scoped guest verification, then forward identity internally. Future room code uses deterministic server scoring and deadlines, per-record commits before acknowledgement or broadcast, command idempotency, bounded replay and reconnect state recovery. D1 remains for durable business summaries and metadata.

Phase 3 needs actual hibernation, restart recovery, idempotency, durable outbox, protection of answer keys before close, and reconnect under concurrent load. The current account sessions can authenticate a future host. Guests keep the protocol's account-free admission model.
