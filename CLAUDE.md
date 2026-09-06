# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

**trashdash** is a two-sided junk removal marketplace platform. The repository contains a working MVP with a FastAPI backend, Vite+React web app, Expo mobile app, and admin panel.

## Repository Contents

- `haulway/junk-removal-marketplace-design.md` — Comprehensive technical design document covering architecture, database schema, API design, state machine, pricing engine, dispatch algorithm, payment flow, and MVP milestones.
- `haulway/haulaway-architecture.jsx` — React component that visualizes the platform architecture (service overview, job state machine, pricing formula, dispatch flow, payment flow). Standalone JSX; not part of a build system.

## Planned Architecture

- **Event-driven microservices** behind an API Gateway
- **Mobile clients**: React Native + Expo (customer & provider apps)
- **Admin dashboard**: Next.js + React
- **Backend**: Node.js (NestJS) or Python (FastAPI)
- **Database**: PostgreSQL 16 with PostGIS for geospatial queries
- **GPS telemetry**: TimescaleDB
- **Cache/PubSub**: Redis
- **Payments**: Stripe Connect (escrow model with split payouts)
- **Background checks**: Checkr API
- **Maps**: Google Maps Platform

## Key Domain Concepts

- **Job state machine**: draft → priced → booked → offered → accepted → en_route → on_site → completed → confirmed → paid_out (with disputed/cancelled as side states)
- **Pricing engine**: Deterministic, pure-function pricing based on labor time, volume, weight, distance, access surcharges, platform fee, and disposal cost. All monetary values in cents.
- **Dispatch cascade**: Weighted provider scoring (distance 40%, rating 30%, completion rate 20%, recency 10%) with sequential 2-minute offer timeouts
- **Escrow flow**: Payment captured at booking, held until customer confirms or 48hr auto-confirm, then split between provider payout, platform fee, and disposal fund

## NUZOO voice encounter PoC (`nuzoo/`)

Separate project from trashdash. `nuzoo/nuzoo-voice-poc-spec.md` is the technical spec for a voice-first wildlife encounter: ElevenLabs Scribe v2 Realtime (STT) → Claude (`claude-opus-5`, streaming, cached knowledge prefix) → ElevenLabs Flash v2.5 TTS, all TypeScript, run locally. Scene context and the approved knowledge package live under `nuzoo/content/animals/<slug>/`. Code packages (`nuzoo/apps/*`, `nuzoo/packages/*`) are planned but not yet created.
