# NUZOO voice encounter PoC

Spec: [nuzoo-voice-poc-spec.md](./nuzoo-voice-poc-spec.md)

Layout (planned):
- `apps/kiosk` — Vite + React fullscreen display and audio I/O
- `apps/server` — Node pipeline: ElevenLabs Scribe → Claude → ElevenLabs TTS
- `packages/core` — shared types and zod schemas
- `content/animals/<slug>/` — scene context and approved knowledge package
