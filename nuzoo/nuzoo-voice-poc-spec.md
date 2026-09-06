# NUZOO × Claude — Voice Encounter PoC: Technical Spec

Status: draft v1 · 2026-09-06 · Source: *NUZOO × Anthropic Rapid PoC Brief V2*

## 0. One-paragraph summary

A visitor stands in front of a lifesize wildlife clip (adult African savanna elephant dust-bathing, calf nearby) and simply talks. The app listens continuously, transcribes with ElevenLabs Scribe v2 Realtime, answers with Claude grounded in a curated, approved knowledge package plus a hard-coded scene context, and speaks the answer back with ElevenLabs TTS. Everything runs on one laptop driving one large display. No tracking, computer vision or show control in the first build. Later, Claude triggers short "animal reaction" clip variants so the encounter visibly responds; no human avatar.

## 1. Decisions already made

| Decision | Choice | Why |
|---|---|---|
| Voice pipeline | Self-built: Scribe STT → Claude → ElevenLabs TTS | Full control over grounding, citations, modes, turn-taking; nothing hidden inside a managed agent |
| Language / stack | TypeScript end to end (pnpm monorepo) | One language; first-party ElevenLabs and Anthropic Node SDKs; matches existing repo tooling |
| Activation | Always listening, VAD turn detection | Closest to "no visible interface"; Scribe has built-in VAD commit |
| Presentation | Animal reacts (pre-rendered clip variants), no human avatar | Keeps the animal at the centre, as the brief asks. Synthesia renders video offline, so it can't drive a live conversation anyway |
| Runs where | Locally on a laptop for the MVP | Brief wants something on screen fast; no deploy story needed yet |

## 2. What the PoC must prove (acceptance criteria)

1. **Understands the encounter.** Answers reference the species, behaviour, habitat and the calf without the visitor stating them. Test: "Why is she doing that?" gets a dust-bathing answer.
2. **Knows the science.** Every factual claim traces to an approved reference. When the references don't cover something, the answer says so instead of guessing. Test: a question outside the package ("How many teeth does she have?") produces an honest "the references I have don't say" plus what they do say.
3. **Meets people where they are.** Same question in child, general and expert mode gives materially different depth. Test: "Are elephants endangered?" in all three modes.
4. **Remembers.** Follow-ups work with pronouns only: "Is that her baby?" → "How long does it stay with her?" → "What happens after that?"
5. **Feels like NUZOO.** No visible chat UI. Time from end of speech to first spoken word under ~2 s in a quiet room. Clip never stops playing.
6. **Multilingual.** A question in Spanish, French or German gets a spoken answer in that language.

## 3. Architecture

```
┌──────────────── Laptop (local) ─────────────────────────────────────────────┐
│                                                                             │
│  Kiosk (browser, Chromium --kiosk)          Server (Node 22)                │
│  ┌───────────────────────────────┐          ┌─────────────────────────────┐ │
│  │ fullscreen video loop         │          │ Session (per visitor)       │ │
│  │ mic → AudioWorklet → 16k PCM ─┼─ ws ────▶│  STT: Scribe v2 Realtime ───┼─┼──▶ api.elevenlabs.io
│  │ ◀─ PCM 24k ← AudioWorklet ────┼─ ws ◀───┤  LLM: Claude (streaming) ───┼─┼──▶ api.anthropic.com
│  │ state glow / captions         │          │  TTS: stream-input ws ──────┼─┼──▶ api.elevenlabs.io
│  │ /operator panel (2nd window)  │◀─ ws ───┤  Sentence chunker, barge-in │ │
│  └───────────────────────────────┘          │  Knowledge + scene loader   │ │
│                                             └─────────────────────────────┘ │
└─────────────────────────────────────────────────────────────────────────────┘
```

Design rule: the **kiosk is dumb audio I/O and display**; the **server owns the whole pipeline**. That keeps API keys off the browser, lets any of STT / LLM / TTS be swapped without touching the client, and lets the same server later take context from NUZOO tracking and show control.

### 3.1 Packages

Add `nuzoo/apps/*` and `nuzoo/packages/*` to `pnpm-workspace.yaml`.

| Package | Purpose | Key deps |
|---|---|---|
| `nuzoo/apps/kiosk` | Vite + React 19 + Tailwind 4. Fullscreen clip, mic capture, audio playback, state indicator, `/operator` route | `react`, `@ricky0123/vad-web` (local VAD for barge-in, V1) |
| `nuzoo/apps/server` | Node 22 + Fastify + `ws`. Session state machine, STT/LLM/TTS adapters, token minting, logging | `@anthropic-ai/sdk`, `@elevenlabs/elevenlabs-js`, `ws`, `fastify`, `zod`, `pino` |
| `nuzoo/packages/core` | Shared types and zod schemas: scene context, knowledge manifest, ws protocol, session events | `zod` |
| `nuzoo/content/` | Not code. Clips, scene files, approved knowledge markdown | — |

### 3.2 Runtime services

| Concern | Choice | Notes |
|---|---|---|
| STT | ElevenLabs Scribe v2 Realtime, model `scribe_v2_realtime`, websocket, `commit_strategy=vad`, 16 kHz mono PCM | ~150 ms latency. Auto language detection; `keyterms` (up to 50) biased to "dust bath", "matriarch", "calf", "savanna", "tusk", "poaching", "CITES". Try `scribe_v2_realtime_turbo` if latency matters more than accuracy |
| LLM | Claude `claude-opus-5` via `client.messages.stream`, adaptive thinking (default), `output_config.effort: "low"` for conversational latency | Measure time-to-first-token. If > 900 ms p50, trial `claude-sonnet-5` with the same prompt. Include `fallbacks: "default"` (beta `server-side-fallback-2026-07-01`) so a safety refusal is re-served rather than leaving the visitor in silence |
| TTS | ElevenLabs `wss://api.elevenlabs.io/v1/text-to-speech/{voice_id}/stream-input?model_id=eleven_flash_v2_5&output_format=pcm_24000` | ~75 ms model latency, 32 languages. Send sentence-sized chunks as Claude streams; flush on end of turn. Request alignment data for captions and (later) reaction timing. Use `eleven_v3` only for pre-rendered narration; it's not the low-latency model |
| VAD (turn end) | Scribe VAD, `vad_silence_threshold_secs` ≈ 0.8–1.0 (default 1.5 is too slow; kids pause mid-sentence, so don't go below 0.7) | Tune on the demo mic |
| Barge-in | V0: half-duplex (mic ignored while speaking). V1: local Silero VAD in kiosk + `echoCancellation: true`; sustained speech > 300 ms during playback cancels TTS and LLM stream | Needs a directional mic or headset in a noisy room |
| Memory | Full transcript kept in the Claude `messages` array for the session; sessions are minutes long, so no summarisation | Session ends after 90 s silence or operator reset |
| Knowledge | Curated markdown files → Claude `document` blocks with `citations: {enabled: true}` in a cached prefix | See §5 |

## 4. Conversation pipeline (per turn)

```
mic PCM ──▶ Scribe ws ──partial──▶ (show faint "hearing you" cue)
                      ──committed─▶ Session.onUtterance(text, lang)
                                       │
                                       ├─ push user turn onto messages
                                       ├─ Claude messages.stream(...)
                                       │     text_delta ──▶ SentenceChunker
                                       │                       │ "Sentence one."
                                       │                       ▼
                                       │                    TTS ws: {text, flush:false}
                                       │     message_stop ─▶ TTS ws: {text:"", flush:true}
                                       │
                                       └─ TTS audio chunks ──▶ kiosk ws ──▶ AudioWorklet ring buffer ──▶ speakers
                                                  alignment ──▶ kiosk captions (optional)
```

### 4.1 Session state machine

`idle → listening → thinking → speaking → listening … → idle`

| State | Kiosk shows | Mic | Notes |
|---|---|---|---|
| idle | clip loop, no glow | open, VAD armed | Any committed utterance starts a session and greets nothing; Claude just answers |
| listening | soft glow pulses with input level | open | Partial transcripts shown on operator panel only |
| thinking | glow holds | open (V1) / closed (V0) | Target ≤ 1 s. If Claude TTFT > 1.2 s, play a short pre-rendered filler ("Hmm, good question…") from a small cached pool, chosen by language |
| speaking | glow breathes with output level; captions optional | V0 closed, V1 open for barge-in | Barge-in cancels TTS ws and aborts the Claude stream via `AbortController` |

Turn-end race: if a new committed utterance arrives while `thinking`, append it to the same user turn (kids ask two things at once) rather than starting a second request.

### 4.2 Latency budget (end of visitor speech → first audio sample)

| Stage | Target | Levers |
|---|---|---|
| VAD silence wait | 800 ms | `vad_silence_threshold_secs` |
| Scribe commit | 150 ms | fixed |
| Claude time to first token | 500–900 ms | effort low, cached prefix, short system prompt tail, model choice |
| First sentence complete + TTS first byte | 300–500 ms | Flash v2.5, sentence chunker fires on first `.`/`?`/`!` or 120 chars |
| **Total** | **≈ 1.8–2.3 s** | Fill with glow change + optional filler audio |

Log every stage per turn (`pino` JSON) and show p50/p95 on the operator panel. This is the single most important tuning loop for "does it feel natural".

## 5. Grounding: scene context and knowledge package

### 5.1 Scene context (`content/animals/<slug>/scene.json`)

```json
{
  "id": "elephant-dust-bath-v1",
  "species": { "common": "African savanna elephant", "scientific": "Loxodonta africana" },
  "individuals": [
    { "role": "adult female", "label": "she / the mother", "notes": "likely the calf's mother; herds are matriarchal" },
    { "role": "calf", "label": "the calf", "approx_age": "1-2 years" }
  ],
  "behaviour": { "primary": "dust bathing", "secondary": ["calf standing nearby", "ear flapping"] },
  "habitat": "dry-season savanna, daytime, sparse acacia, dust and bare ground",
  "clip": { "file": "clips/elephant-dust-bath-loop.mp4", "loop_seconds": 42 },
  "visitor_can_see": ["dust being thrown over back", "loose skin", "tusks", "calf's trunk movements"],
  "do_not_claim": ["exact age of individuals", "that this is a specific named elephant", "location beyond 'savanna'"]
}
```

`do_not_claim` matters: Claude sees a description, not the video, and must not invent details the visitor can check against the screen.

### 5.2 Knowledge package (`content/animals/<slug>/knowledge/*.md`)

Each file is one approved source, with frontmatter:

```markdown
---
title: African savanna elephant — IUCN Red List assessment summary
source: IUCN Red List (Gobush et al., 2021)
url: https://www.iucnredlist.org/species/181008073/223031019
approved_by: NUZOO science lead
approved_on: 2026-09-10
topics: [conservation status, population trend, threats]
---
Listed as Endangered (2021). Population decline of at least 60% over ...
```

`manifest.yaml` lists the files in order and a one-line scope note. A build step (`pnpm nuzoo:knowledge`) validates frontmatter, counts tokens with `messages.countTokens`, and fails if the package exceeds a budget (start at 40 k tokens; the cache makes this cheap, but shorter packages give faster first tokens).

Content guidelines for the science team:
- Prefer primary and review sources: IUCN, Elephant Voices, peer-reviewed behaviour papers, Save the Elephants, CITES.
- Write short declarative facts with the uncertainty stated in the text ("thought to", "estimates range from…"). Claude will echo that hedging.
- Include a "What people can do" file. The brief calls it out and it's the natural conversation ending.
- Include a "Common misconceptions" file (elephants are afraid of mice, they never forget, etc.).

### 5.3 Prompt assembly (ordered for prompt caching)

```
system[0]  persona + rules                     (stable, cache_control ttl 1h)
messages[0] user: [document blocks: knowledge files, citations enabled]
                  [text: scene context JSON]    (stable per scene, cache_control ttl 1h)
messages[1] assistant: "Ready."                (fixed acknowledgement so history starts cleanly)
messages[2..] real conversation
messages[n]  system: "Visitor mode: child. Answer language: es."   ← mid-conversation system
                                                                     message; changes per turn
                                                                     without invalidating the cache
```

Mid-conversation `role: "system"` messages are supported on Claude Opus 5 and are the right channel for mode and language switches. Never put the mode into the top-level system prompt or the whole cache re-writes each time it changes. Verify with `usage.cache_read_input_tokens` > 0 from the second turn on.

Persona rules (draft, to be iterated in the text harness):

- You are the voice of this NUZOO encounter. The visitor is looking at the scene described in the context. Speak as if you are standing beside them.
- Answer from the approved references only. If they don't cover the question, say so in one short sentence and offer what they do cover. Never invent numbers, names or locations.
- Spoken output: 1–3 sentences for child and general modes, up to 5 for expert. No lists, no markdown, no citations read aloud. Numbers as words when small.
- Refer to what's on screen ("see how she flicks the dust over her back") when it's in `visitor_can_see`.
- End about one answer in three with a light invitation to keep looking or asking, never a quiz.
- Register: child mode uses concrete comparisons and no jargon; expert mode uses scientific terms and cites source names in passing ("the 2021 IUCN assessment").
- Answer in the visitor's language. If unsure, match the language of the last utterance.
- Off-topic requests: gently bring it back to the animal. Don't discuss the AI, the technology or NUZOO's business.

Citations from the response are **not** spoken; they are shown on the operator panel so the team can verify grounding during the demo, and later could drive an on-screen "source" chip.

## 6. Modes and languages

| Mode | V1 | V2 |
|---|---|---|
| child / general / expert | Operator hotkeys `1` `2` `3` on the kiosk window and a toggle on the operator panel; default general | Claude infers register from vocabulary, sentence length and content of the first two utterances and reports it in a `set_register` tool call; operator override still wins |
| language | Scribe reports detected language on each committed transcript; server sets the answer language and TTS `language_code` accordingly | Add a language allow-list per scene to prevent mis-detections flipping the voice on short utterances (require two consecutive detections before switching) |

Voice: one multilingual voice from the ElevenLabs library (or a cloned NUZOO narrator later). Pick a warm, unhurried voice and test it in child mode with real children before locking it in.

## 7. Kiosk UI

- Fullscreen `<video autoplay muted loop playsinline>` with the NUZOO clip; H.264 1080p or 4K depending on the display.
- One indicator: a soft radial glow near the bottom edge. Idle: off. Listening: pulses with mic level. Thinking: steady. Speaking: breathes with output level. No text, no button.
- Optional captions (operator toggle) in a large, short-lived lower-third, driven by TTS alignment data. Useful for accessibility and for the demo video.
- `/operator` route opened in a second window on the laptop screen: live transcript with partials, Claude's answer with citation highlights, mode/language controls, latency stats per stage, session reset, "mute mic", "replay last answer".
- Chromium launch: `--kiosk --autoplay-policy=no-user-gesture-required --use-fake-ui-for-media-stream --enable-features=WebRTCPipeWireCapturer`. The fake-UI flag auto-grants mic permission.

## 8. Websocket protocol (kiosk ↔ server)

Binary frames: PCM audio (up: 16 kHz int16 mono; down: 24 kHz int16 mono). JSON frames (all validated with zod in `packages/core`):

| Direction | Message | Fields |
|---|---|---|
| ↑ | `hello` | `sceneId`, `mode?`, `captions?` |
| ↑ | `barge_in` | `at` (ms) — from local VAD |
| ↑ | `set_mode` / `reset` | operator actions |
| ↓ | `state` | `listening \| thinking \| speaking \| idle` |
| ↓ | `transcript` | `text`, `final`, `lang` |
| ↓ | `answer_delta` | `text` (for captions / operator) |
| ↓ | `alignment` | ElevenLabs character timings |
| ↓ | `citations` | `[{ quote, sourceTitle, url }]` (operator only) |
| ↓ | `metrics` | per-stage timings |
| ↓ | `reaction` | `name` (V3, see §10) |

## 9. Local development and running

```
pnpm install
cp nuzoo/.env.example nuzoo/.env    # ANTHROPIC_API_KEY, ELEVENLABS_API_KEY, ELEVENLABS_VOICE_ID
pnpm nuzoo:knowledge                # validate + token-count the package
pnpm nuzoo:chat                     # text-only REPL against the same session code (no audio) for prompt iteration
pnpm nuzoo:dev                      # server :8787 + kiosk :5173, opens /operator too
```

Hardware for the demo: laptop (Apple Silicon or recent x86), HDMI/USB-C to the display, a USB directional or boundary mic (a headset for the noisy-room fallback), powered speakers. Stable wifi or ethernet: all three services are cloud calls.

Auth: `new Anthropic()` reads `ANTHROPIC_API_KEY` or an `ant auth login` profile; ElevenLabs key stays server-side only.

Privacy defaults: no audio is stored; transcripts are kept in memory for the session and written to a local JSONL log only when `NUZOO_LOG_TRANSCRIPTS=1` (for the working session). Put a small "this exhibit listens and uses AI" notice next to the display when testing with the public.

## 10. Later: the animal reacts (replaces the avatar idea)

Instead of a human avatar, the encounter responds. Approach:

1. NUZOO renders a small set of **reaction clips** for the scene, each starting and ending on the same pose as the main loop so the kiosk can crossfade in and out: `look_toward_visitor`, `ear_flap`, `trunk_dust_throw`, `calf_approaches_mother`, `rumble` (audio only).
2. Claude gets one tool, `trigger_reaction(name)`, with the allowed names and a description of when each is appropriate ("when the visitor asks about the calf, prefer `calf_approaches_mother`"). At most one reaction per answer.
3. Server forwards the `reaction` event; kiosk crossfades to the clip and back. TTS alignment timing can delay the trigger so the reaction lands mid-sentence rather than before speech starts.
4. The same event later maps onto NUZOO show control (lighting, spatial audio, tactile) with no change to the Claude side.

Why not Synthesia: it produces rendered videos from scripts asynchronously; it can't lip-sync a live streamed answer. If a human guide is ever wanted, the real-time options are HeyGen Interactive Avatar, Tavus CVI, Anam or Simli, all of which take streamed audio or text and return a video stream; they would plug in at the "TTS audio out" point of this pipeline. Not planned.

## 11. Delivery plan

| Version | Scope | Done when |
|---|---|---|
| **V0 · 1–3 days** | Kiosk with clip; server with Scribe → Claude → Flash TTS; hard-coded scene; half-duplex; general mode only; operator panel with transcript and timings; text REPL | The six questions from the brief get correct, spoken, connected answers on the big screen |
| **V1 · ~1 week** | Knowledge package with citations; `do_not_claim`; child/expert hotkeys; barge-in with local VAD + AEC; filler audio; idle reset; latency tuning to target | Acceptance criteria 1–5 pass in a quiet room; p50 end-of-speech-to-audio ≤ 2.3 s |
| **V2 · ~2 weeks** | Language detection and switching; register inference; captions; NUZOO presentation polish (glow, typography, clip crossfade); scripted eval set with an LLM judge for grounding and register; demo-day runbook | Acceptance criterion 6 passes in es/fr/de; a 20-question eval scores ≥ 90% grounded |
| **V3 · if it feels good** | Reaction clips + `trigger_reaction`; scene context fed from NUZOO tracking (`visitor_position`, `dwell_time`) as mid-conversation system messages; second animal/scene to prove the content pipeline | Encounter visibly reacts once per conversation without breaking the loop |

## 12. Cost sketch (per 5-minute conversation, ~8 answers)

| Item | Estimate |
|---|---|
| Scribe v2 Realtime at $0.39/h | ~$0.03 |
| Flash TTS ~1.2 k chars/answer at $0.05 per 1 k chars | ~$0.50 |
| Claude Opus 5: ~40 k cached tokens read per turn ($0.50/MTok) + ~150 output tokens ($25/MTok) | ~$0.20 |
| **Total** | **≈ $0.75** |

Order-of-magnitude only; the first cache write of the package costs about 25% more than a normal read, once per hour.

## 13. Risks and mitigations

| Risk | Mitigation |
|---|---|
| Room noise, echo from speakers into the mic | Directional mic, AEC on, half-duplex in V0, ducking during speech, headset fallback |
| Children's speech recognised poorly | Scribe `keyterms`, VAD thresholds tuned on kids, ask Claude to answer the likely question when transcript is garbled and confirm briefly |
| Claude latency spikes | Effort low, cached prefix, filler audio, streaming from first sentence, Sonnet 5 as a measured fallback |
| Hallucinated scene detail | `do_not_claim`, persona rule, operator citation view, eval set |
| Visitor tries to break it (jailbreaks, rude content) | Narrow persona, off-topic redirect rule, refusal fallback so there's never dead air |
| Wifi drops mid-demo | Reconnect logic on all three sockets with a spoken "one moment" from the cached filler pool; ethernet on demo day |

## 14. Open questions for the working session with Beck

1. Voice: narrator-style third person ("she's throwing dust…") or a light character ("I'm the ranger here…")? Affects persona and voice pick.
2. Which references are approved for V1, and who signs them off?
3. Captions on by default for accessibility, or off to protect the "no interface" feel?
4. Which languages must work on demo day?
5. Does NUZOO already have clip variants that could serve as reactions, or is that a fresh render?
6. Do we want a named identity for the voice at all, or keep it unnamed and ambient?
