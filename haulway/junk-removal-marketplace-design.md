# HaulAway — Technical Design Document
## Junk Removal Marketplace Platform

**Version:** 1.0 (MVP)
**Date:** February 2026

---

## 1. Architecture Overview

### 1.1 High-Level Architecture

The platform follows an **event-driven microservices architecture** fronted by an API Gateway, with a mobile-first client layer.

```
┌─────────────────────────────────────────────────────────┐
│                    CLIENT LAYER                         │
│  ┌──────────┐  ┌──────────┐  ┌───────────────────────┐  │
│  │ Customer │  │ Provider │  │   Admin Dashboard     │  │
│  │ Mobile   │  │ Mobile   │  │   (Web SPA)           │  │
│  │ (RN)     │  │ (RN)     │  │                       │  │
│  └────┬─────┘  └────┬─────┘  └──────────┬────────────┘  │
└───────┼──────────────┼───────────────────┼──────────────┘
        │              │                   │
┌───────▼──────────────▼───────────────────▼──────────────┐
│                   API GATEWAY                           │
│            (Auth · Rate Limit · Routing)                │
└──┬──────┬──────┬──────┬──────┬──────┬──────┬────────────┘
   │      │      │      │      │      │      │
┌──▼──┐┌──▼──┐┌──▼──┐┌──▼──┐┌──▼──┐┌──▼──┐┌──▼──────────┐
│ Job ││Price││Match││Pay- ││GPS  ││User ││Notification │
│ Svc ││ Eng ││ Svc ││ment ││Track││ Svc ││   Service   │
└──┬──┘└──┬──┘└──┬──┘└──┬──┘└──┬──┘└──┬──┘└──┬──────────┘
   │      │      │      │      │      │      │
┌──▼──────▼──────▼──────▼──────▼──────▼──────▼────────────┐
│              EVENT BUS (Message Broker)                  │
│                                                         │
└──┬──────────────────────────────────────────────────────┘
   │
┌──▼──────────────────────────────────────────────────────┐
│                   DATA LAYER                            │
│  ┌──────────┐ ┌──────────┐ ┌──────┐ ┌───────────────┐  │
│  │PostgreSQL│ │  Redis    │ │  S3  │ │ TimescaleDB   │  │
│  │(Primary) │ │(Cache/Pub)│ │(Media│ │(GPS telemetry)│  │
│  └──────────┘ └──────────┘ └──────┘ └───────────────┘  │
└─────────────────────────────────────────────────────────┘
```

### 1.2 Recommended Tech Stack

| Layer | Technology | Rationale |
|---|---|---|
| **Mobile** | React Native + Expo | Shared codebase, fast iteration, OTA updates |
| **Admin Web** | Next.js + React | SSR for dashboards, shared component library |
| **API Gateway** | Kong or AWS API Gateway | Auth, rate limiting, request routing |
| **Backend Services** | Node.js (NestJS) or Python (FastAPI) | Strong async support, typing, rapid dev |
| **Database** | PostgreSQL 16 | JSONB for flexible fields, PostGIS for geo |
| **Cache / PubSub** | Redis | Session cache, real-time GPS pub/sub |
| **Object Storage** | AWS S3 / GCS | Photo/video uploads with CDN |
| **GPS Telemetry** | TimescaleDB (or Redis Streams) | High-frequency location writes |
| **Message Broker** | AWS SQS + SNS (or RabbitMQ) | Event-driven service communication |
| **Payments** | Stripe Connect | Escrow, split payouts, dispute handling |
| **Background Check** | Checkr API | Identity verification + criminal checks |
| **Push Notifications** | Firebase Cloud Messaging | Cross-platform push |
| **Maps / Routing** | Google Maps Platform | Geocoding, directions, distance matrix |
| **Hosting** | AWS (ECS Fargate) or GCP Cloud Run | Containerized, auto-scaling |
| **CI/CD** | GitHub Actions | Automated testing + deployment |

---

## 2. Database Schema Design

### 2.1 Core Tables

```sql
-- ============================================================
-- USERS & AUTH
-- ============================================================

CREATE TABLE users (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    role            VARCHAR(20) NOT NULL CHECK (role IN ('customer', 'provider', 'admin')),
    email           VARCHAR(255) UNIQUE NOT NULL,
    phone           VARCHAR(20) UNIQUE,
    password_hash   VARCHAR(255) NOT NULL,
    first_name      VARCHAR(100) NOT NULL,
    last_name       VARCHAR(100) NOT NULL,
    avatar_url      TEXT,
    is_active       BOOLEAN DEFAULT true,
    email_verified  BOOLEAN DEFAULT false,
    phone_verified  BOOLEAN DEFAULT false,
    created_at      TIMESTAMPTZ DEFAULT now(),
    updated_at      TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX idx_users_role ON users(role);
CREATE INDEX idx_users_email ON users(email);

-- ============================================================
-- PROVIDER PROFILES
-- ============================================================

CREATE TABLE provider_profiles (
    id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id             UUID NOT NULL REFERENCES users(id),
    status              VARCHAR(20) NOT NULL DEFAULT 'pending'
                        CHECK (status IN ('pending', 'approved', 'suspended', 'rejected')),
    vehicle_type        VARCHAR(50),
    vehicle_capacity_cuyd DECIMAL(5,2),       -- cubic yards
    vehicle_plate       VARCHAR(20),
    vehicle_make_model  VARCHAR(100),
    insurance_doc_url   TEXT,
    insurance_expiry    DATE,
    background_check_id VARCHAR(100),         -- Checkr reference
    background_check_status VARCHAR(20),
    rating_avg          DECIMAL(3,2) DEFAULT 0.00,
    rating_count        INTEGER DEFAULT 0,
    strike_count        INTEGER DEFAULT 0,
    service_categories  TEXT[] NOT NULL DEFAULT '{}',  -- e.g. {'furniture','appliances','yard_waste'}
    service_radius_mi   DECIMAL(5,1) DEFAULT 25.0,
    is_available        BOOLEAN DEFAULT false,
    last_known_lat      DECIMAL(10,7),
    last_known_lng      DECIMAL(10,7),
    last_location_at    TIMESTAMPTZ,
    approved_at         TIMESTAMPTZ,
    created_at          TIMESTAMPTZ DEFAULT now(),
    updated_at          TIMESTAMPTZ DEFAULT now(),

    UNIQUE(user_id)
);

CREATE INDEX idx_provider_status ON provider_profiles(status);
CREATE INDEX idx_provider_location ON provider_profiles
    USING GIST (ST_MakePoint(last_known_lng, last_known_lat));
CREATE INDEX idx_provider_available ON provider_profiles(is_available)
    WHERE status = 'approved';

-- ============================================================
-- JOBS
-- ============================================================

CREATE TYPE job_status AS ENUM (
    'draft',
    'priced',
    'booked',
    'offered',
    'accepted',
    'en_route',
    'on_site',
    'completed',
    'confirmed',
    'paid_out',
    'disputed',
    'cancelled'
);

CREATE TYPE item_category AS ENUM (
    'furniture',
    'appliances',
    'electronics',
    'yard_waste',
    'construction_debris',
    'mattress',
    'general_junk',
    'hazardous',
    'tires',
    'other'
);

CREATE TABLE jobs (
    id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    customer_id         UUID NOT NULL REFERENCES users(id),
    provider_id         UUID REFERENCES users(id),

    -- Location
    pickup_lat          DECIMAL(10,7) NOT NULL,
    pickup_lng          DECIMAL(10,7) NOT NULL,
    pickup_address      TEXT NOT NULL,
    pickup_unit         VARCHAR(50),

    -- Items
    item_categories     item_category[] NOT NULL DEFAULT '{}',
    item_description    TEXT,
    estimated_volume_cuyd DECIMAL(5,2),       -- cubic yards
    estimated_weight_lbs  DECIMAL(7,1),       -- pounds

    -- Access modifiers
    has_stairs           BOOLEAN DEFAULT false,
    floor_number         INTEGER DEFAULT 1,
    carry_distance_ft    INTEGER DEFAULT 0,    -- distance from items to truck
    needs_disassembly    BOOLEAN DEFAULT false,

    -- Disposal
    disposal_site_id     UUID REFERENCES disposal_sites(id),
    disposal_distance_mi DECIMAL(6,1),

    -- Pricing (all in cents to avoid floating point)
    base_labor_charge    INTEGER,              -- cents
    volume_charge        INTEGER,
    weight_charge        INTEGER,
    distance_charge      INTEGER,
    access_surcharge     INTEGER,
    platform_fee         INTEGER,
    disposal_cost        INTEGER,
    customer_price       INTEGER,              -- total customer pays
    provider_payout      INTEGER,              -- what provider receives

    -- State
    status              job_status NOT NULL DEFAULT 'draft',
    offer_attempts      INTEGER DEFAULT 0,
    current_offer_id    UUID,

    -- Scheduling
    requested_date      DATE,
    requested_window    VARCHAR(20),           -- 'morning', 'afternoon', 'evening'

    -- Timestamps
    priced_at           TIMESTAMPTZ,
    booked_at           TIMESTAMPTZ,
    accepted_at         TIMESTAMPTZ,
    arrived_at          TIMESTAMPTZ,
    completed_at        TIMESTAMPTZ,
    confirmed_at        TIMESTAMPTZ,
    paid_out_at         TIMESTAMPTZ,
    cancelled_at        TIMESTAMPTZ,
    created_at          TIMESTAMPTZ DEFAULT now(),
    updated_at          TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX idx_jobs_customer ON jobs(customer_id);
CREATE INDEX idx_jobs_provider ON jobs(provider_id);
CREATE INDEX idx_jobs_status ON jobs(status);
CREATE INDEX idx_jobs_location ON jobs
    USING GIST (ST_MakePoint(pickup_lng, pickup_lat));

-- ============================================================
-- JOB PHOTOS
-- ============================================================

CREATE TABLE job_photos (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    job_id          UUID NOT NULL REFERENCES jobs(id),
    uploaded_by     UUID NOT NULL REFERENCES users(id),
    photo_type      VARCHAR(20) NOT NULL CHECK (photo_type IN ('pre_job', 'post_job')),
    url             TEXT NOT NULL,
    thumbnail_url   TEXT,
    file_size_bytes INTEGER,
    mime_type       VARCHAR(50),
    exif_lat        DECIMAL(10,7),
    exif_lng        DECIMAL(10,7),
    exif_timestamp  TIMESTAMPTZ,
    created_at      TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX idx_job_photos_job ON job_photos(job_id);

-- ============================================================
-- JOB OFFERS (dispatch cascade)
-- ============================================================

CREATE TABLE job_offers (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    job_id          UUID NOT NULL REFERENCES jobs(id),
    provider_id     UUID NOT NULL REFERENCES users(id),
    status          VARCHAR(20) NOT NULL DEFAULT 'pending'
                    CHECK (status IN ('pending', 'accepted', 'declined', 'expired')),
    offered_at      TIMESTAMPTZ DEFAULT now(),
    responded_at    TIMESTAMPTZ,
    expires_at      TIMESTAMPTZ NOT NULL,
    cascade_order   INTEGER NOT NULL          -- 1 = first choice, 2 = second, etc.
);

CREATE INDEX idx_offers_job ON job_offers(job_id);
CREATE INDEX idx_offers_provider ON job_offers(provider_id);
CREATE INDEX idx_offers_pending ON job_offers(status, expires_at)
    WHERE status = 'pending';

-- ============================================================
-- PAYMENTS & ESCROW
-- ============================================================

CREATE TABLE payments (
    id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    job_id              UUID NOT NULL REFERENCES jobs(id),
    stripe_payment_intent VARCHAR(100),
    stripe_transfer_id  VARCHAR(100),
    amount_captured     INTEGER NOT NULL,       -- cents
    platform_fee        INTEGER NOT NULL,
    provider_payout     INTEGER NOT NULL,
    disposal_cost       INTEGER NOT NULL,
    escrow_status       VARCHAR(20) NOT NULL DEFAULT 'held'
                        CHECK (escrow_status IN ('held', 'released', 'refunded', 'frozen')),
    captured_at         TIMESTAMPTZ,
    released_at         TIMESTAMPTZ,
    created_at          TIMESTAMPTZ DEFAULT now()
);

-- ============================================================
-- DISPOSAL SITES
-- ============================================================

CREATE TABLE disposal_sites (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    market_id       UUID NOT NULL REFERENCES markets(id),
    name            VARCHAR(200) NOT NULL,
    address         TEXT NOT NULL,
    lat             DECIMAL(10,7) NOT NULL,
    lng             DECIMAL(10,7) NOT NULL,
    fee_per_cuyd    INTEGER NOT NULL,          -- cents
    fee_per_lb      INTEGER,                   -- cents (nullable, some charge by volume only)
    accepted_categories item_category[] DEFAULT '{}',
    operating_hours JSONB,
    is_active       BOOLEAN DEFAULT true,
    created_at      TIMESTAMPTZ DEFAULT now()
);

-- ============================================================
-- MARKETS & PRICING CONFIG
-- ============================================================

CREATE TABLE markets (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name            VARCHAR(100) NOT NULL,     -- e.g. 'San Francisco Bay Area'
    region_code     VARCHAR(10),
    is_active       BOOLEAN DEFAULT true,
    timezone        VARCHAR(50) NOT NULL,
    created_at      TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE pricing_configs (
    id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    market_id           UUID NOT NULL REFERENCES markets(id),
    base_labor_rate     INTEGER NOT NULL,       -- cents per minute
    volume_rate         INTEGER NOT NULL,       -- cents per cu yd
    weight_rate         INTEGER NOT NULL,       -- cents per lb
    mileage_rate        INTEGER NOT NULL,       -- cents per mile
    stairs_surcharge    INTEGER NOT NULL,       -- cents per flight
    distance_surcharge  INTEGER NOT NULL,       -- cents per 50 ft carry
    disassembly_surcharge INTEGER NOT NULL,     -- flat cents
    platform_fee_pct    DECIMAL(4,2) NOT NULL,  -- e.g. 20.00 for 20%
    min_job_price       INTEGER NOT NULL,       -- cents
    effective_from      TIMESTAMPTZ NOT NULL,
    effective_to        TIMESTAMPTZ,            -- null = currently active
    created_at          TIMESTAMPTZ DEFAULT now(),

    UNIQUE(market_id, effective_from)
);

-- ============================================================
-- GPS TRACKING (high-frequency — use TimescaleDB hypertable)
-- ============================================================

CREATE TABLE gps_events (
    job_id          UUID NOT NULL,
    provider_id     UUID NOT NULL,
    lat             DECIMAL(10,7) NOT NULL,
    lng             DECIMAL(10,7) NOT NULL,
    speed_mph       DECIMAL(5,1),
    heading         DECIMAL(5,1),
    accuracy_m      DECIMAL(6,1),
    recorded_at     TIMESTAMPTZ NOT NULL
);

-- Convert to TimescaleDB hypertable for time-series optimization
SELECT create_hypertable('gps_events', 'recorded_at');

CREATE INDEX idx_gps_job ON gps_events(job_id, recorded_at DESC);

-- ============================================================
-- AUDIT LOG
-- ============================================================

CREATE TABLE audit_log (
    id              BIGSERIAL PRIMARY KEY,
    entity_type     VARCHAR(50) NOT NULL,      -- 'job', 'provider', 'payment'
    entity_id       UUID NOT NULL,
    action          VARCHAR(50) NOT NULL,       -- 'status_change', 'price_calculated'
    actor_id        UUID,                       -- user who triggered it (null = system)
    actor_role      VARCHAR(20),
    old_value       JSONB,
    new_value       JSONB,
    metadata        JSONB,
    ip_address      INET,
    created_at      TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX idx_audit_entity ON audit_log(entity_type, entity_id);
CREATE INDEX idx_audit_created ON audit_log(created_at);

-- ============================================================
-- IN-APP MESSAGING
-- ============================================================

CREATE TABLE messages (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    job_id          UUID NOT NULL REFERENCES jobs(id),
    sender_id       UUID NOT NULL REFERENCES users(id),
    body            TEXT NOT NULL,
    attachment_url  TEXT,
    read_at         TIMESTAMPTZ,
    created_at      TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX idx_messages_job ON messages(job_id, created_at);

-- ============================================================
-- REVIEWS & RATINGS
-- ============================================================

CREATE TABLE reviews (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    job_id          UUID NOT NULL REFERENCES jobs(id) UNIQUE,
    reviewer_id     UUID NOT NULL REFERENCES users(id),
    provider_id     UUID NOT NULL REFERENCES users(id),
    rating          INTEGER NOT NULL CHECK (rating BETWEEN 1 AND 5),
    comment         TEXT,
    created_at      TIMESTAMPTZ DEFAULT now()
);

-- ============================================================
-- STRIKES
-- ============================================================

CREATE TABLE strikes (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    provider_id     UUID NOT NULL REFERENCES users(id),
    job_id          UUID REFERENCES jobs(id),
    reason          VARCHAR(50) NOT NULL
                    CHECK (reason IN ('no_show','abandonment','fraud','policy_violation')),
    notes           TEXT,
    issued_by       UUID REFERENCES users(id),   -- admin or system
    created_at      TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX idx_strikes_provider ON strikes(provider_id);
```

### 2.2 Entity Relationship Diagram (Mermaid)

```
erDiagram
    USERS ||--o{ JOBS : "creates (customer)"
    USERS ||--o{ JOBS : "fulfills (provider)"
    USERS ||--|| PROVIDER_PROFILES : "has"
    JOBS ||--o{ JOB_PHOTOS : "has"
    JOBS ||--o{ JOB_OFFERS : "dispatched via"
    JOBS ||--|| PAYMENTS : "paid through"
    JOBS ||--o{ MESSAGES : "discussed in"
    JOBS ||--|| REVIEWS : "reviewed via"
    JOBS }o--|| DISPOSAL_SITES : "routed to"
    MARKETS ||--o{ DISPOSAL_SITES : "contains"
    MARKETS ||--o{ PRICING_CONFIGS : "governed by"
    PROVIDER_PROFILES ||--o{ STRIKES : "accumulates"
```

---

## 3. Job State Machine — Detailed Transitions

```
┌───────┐
│ DRAFT │ ──── Customer submits photos + details
└───┬───┘
    │ calculatePrice()
    ▼
┌────────┐
│ PRICED │ ──── Price shown to customer
└───┬────┘
    │ customer.book() → capturePayment()
    ▼
┌────────┐
│ BOOKED │ ──── Payment captured, escrow held
└───┬────┘
    │ dispatch() → findProviders()
    ▼
┌─────────┐        decline/timeout
│ OFFERED │ ──────────────────────┐
└───┬─────┘                       │
    │ provider.accept()      cascade to next
    ▼                         provider or
┌──────────┐                 ┌────▼────┐
│ ACCEPTED │                 │RE-OFFER │
└───┬──────┘                 └─────────┘
    │ provider starts driving
    ▼
┌──────────┐
│ EN_ROUTE │ ──── GPS tracking active, ETA shown
└───┬──────┘
    │ geofence arrival trigger
    ▼
┌─────────┐
│ ON_SITE │ ──── Provider performing removal
└───┬─────┘
    │ provider uploads completion photos
    ▼
┌───────────┐
│ COMPLETED │ ──── Pending customer confirmation
└───┬───────┘
    │ customer.confirm() OR 48hr auto-confirm
    ▼
┌───────────┐
│ CONFIRMED │ ──── Release escrow
└───┬───────┘
    │ processPayouts()
    ▼
┌──────────┐
│ PAID_OUT │ ──── Terminal state
└──────────┘

Parallel states:
─ DISPUTED can be entered from COMPLETED or CONFIRMED
─ CANCELLED can be entered from DRAFT, PRICED, BOOKED, or OFFERED
```

### 3.1 Transition Rules (Enforced Server-Side)

| From | To | Trigger | Guards |
|---|---|---|---|
| `draft` | `priced` | System | Photos uploaded, volume/weight estimated |
| `priced` | `booked` | Customer | Payment method valid, payment captured |
| `priced` | `cancelled` | Customer | — |
| `booked` | `offered` | System | ≥ 1 eligible provider found |
| `booked` | `cancelled` | Customer | Refund issued, cancellation fee possible |
| `offered` | `accepted` | Provider | Provider accepts within timeout |
| `offered` | `offered` | System | Current offer expired, cascade to next |
| `offered` | `cancelled` | System | All providers exhausted |
| `accepted` | `en_route` | Provider | Provider starts navigation |
| `en_route` | `on_site` | System | Geofence arrival detected |
| `on_site` | `completed` | Provider | ≥ 1 post-job photo uploaded |
| `completed` | `confirmed` | Customer or System | Customer confirms OR 48hr timeout |
| `completed` | `disputed` | Customer | Customer raises dispute |
| `confirmed` | `paid_out` | System | Payout transfer succeeded |
| `confirmed` | `disputed` | Customer | Within dispute window |
| `disputed` | `confirmed` | Admin | Dispute resolved in favor of provider |
| `disputed` | `cancelled` | Admin | Dispute resolved in favor of customer |

---

## 4. API Design

### 4.1 RESTful API Structure

**Base URL:** `https://api.haulaway.com/v1`

All responses follow a consistent envelope:
```json
{
  "success": true,
  "data": { ... },
  "meta": { "request_id": "uuid", "timestamp": "ISO8601" },
  "error": null
}
```

### 4.2 Customer Endpoints

```
POST   /jobs                          Create draft job
PATCH  /jobs/:id                      Update draft (add photos, details)
POST   /jobs/:id/photos               Upload pre-job photos
GET    /jobs/:id/price                 Get calculated price
POST   /jobs/:id/book                  Book & pay (capture payment)
GET    /jobs/:id                       Get job details + status
GET    /jobs/:id/tracking              Get live provider location + ETA
POST   /jobs/:id/confirm               Confirm completion
POST   /jobs/:id/dispute               Open dispute
POST   /jobs/:id/cancel                Cancel job
POST   /jobs/:id/review                Submit review
GET    /jobs?status=...&page=...       List customer's jobs
GET    /jobs/:id/messages              Get messages
POST   /jobs/:id/messages              Send message
```

### 4.3 Provider Endpoints

```
POST   /provider/apply                 Submit provider application
GET    /provider/profile               Get own profile
PATCH  /provider/profile               Update availability, location
GET    /provider/offers                List pending job offers
POST   /provider/offers/:id/accept     Accept job offer
POST   /provider/offers/:id/decline    Decline job offer
POST   /jobs/:id/start-route           Signal en route (start tracking)
POST   /jobs/:id/arrive                Signal arrival (or auto via geofence)
POST   /jobs/:id/complete              Mark complete + upload photos
POST   /jobs/:id/photos                Upload completion photos
PUT    /provider/location              Update GPS (high frequency)
GET    /provider/earnings              Earnings summary
GET    /provider/jobs                  Job history
```

### 4.4 Admin Endpoints

```
GET    /admin/providers?status=...     List providers with filters
POST   /admin/providers/:id/approve    Approve provider
POST   /admin/providers/:id/suspend    Suspend provider
POST   /admin/providers/:id/reject     Reject provider
GET    /admin/jobs?status=...          List all jobs
POST   /admin/jobs/:id/override        Override job state
GET    /admin/disputes                 List open disputes
POST   /admin/disputes/:id/resolve     Resolve dispute
GET    /admin/markets                  List markets
POST   /admin/markets                  Create market
CRUD   /admin/markets/:id/pricing      Manage pricing configs
CRUD   /admin/markets/:id/disposal     Manage disposal sites
GET    /admin/audit-log                Query audit log
POST   /admin/providers/:id/strike     Issue strike
GET    /admin/dashboard/metrics        KPI dashboard data
```

### 4.5 WebSocket Events (Real-Time)

```
Channel: job:{job_id}

Events (server → client):
  job.status_changed     { job_id, old_status, new_status }
  job.provider_assigned  { job_id, provider: { name, rating, vehicle } }
  job.location_update    { job_id, lat, lng, speed, heading, eta_seconds }
  job.provider_arrived   { job_id, arrived_at }
  job.completed          { job_id, photos: [...] }
  job.message            { job_id, sender, body, created_at }

Channel: provider:{user_id}

Events (server → client):
  offer.new              { offer_id, job_summary, expires_at }
  offer.expired          { offer_id }
```

---

## 5. Pricing Engine — Implementation

### 5.1 Algorithm (Pseudocode)

```python
def calculate_price(job: Job, market: Market) -> PriceBreakdown:
    config = get_active_pricing_config(market.id)
    disposal = get_nearest_disposal_site(job.pickup_lat, job.pickup_lng, job.item_categories)

    # Core charges
    labor_time_min = estimate_labor_time(job)
    base_labor = config.base_labor_rate * labor_time_min

    volume_charge = job.estimated_volume_cuyd * config.volume_rate
    weight_charge = job.estimated_weight_lbs * config.weight_rate

    disposal_distance = calculate_distance(
        job.pickup_lat, job.pickup_lng,
        disposal.lat, disposal.lng
    )
    distance_charge = disposal_distance * config.mileage_rate

    # Disposal cost
    disposal_cost = (job.estimated_volume_cuyd * disposal.fee_per_cuyd)
    if disposal.fee_per_lb:
        disposal_cost += (job.estimated_weight_lbs * disposal.fee_per_lb)

    # Access surcharges
    access_surcharge = 0
    if job.has_stairs:
        access_surcharge += (job.floor_number - 1) * config.stairs_surcharge
    if job.carry_distance_ft > 50:
        access_surcharge += ((job.carry_distance_ft - 50) // 50) * config.distance_surcharge
    if job.needs_disassembly:
        access_surcharge += config.disassembly_surcharge

    # Subtotal
    subtotal = base_labor + volume_charge + weight_charge + distance_charge + access_surcharge

    # Platform fee
    platform_fee = round(subtotal * (config.platform_fee_pct / 100))

    # Customer price
    customer_price = subtotal + platform_fee + disposal_cost
    customer_price = max(customer_price, config.min_job_price)

    # Provider payout
    provider_payout = customer_price - platform_fee - disposal_cost

    return PriceBreakdown(
        base_labor_charge=base_labor,
        volume_charge=volume_charge,
        weight_charge=weight_charge,
        distance_charge=distance_charge,
        access_surcharge=access_surcharge,
        platform_fee=platform_fee,
        disposal_cost=disposal_cost,
        customer_price=customer_price,
        provider_payout=provider_payout,
        disposal_site_id=disposal.id,
        disposal_distance_mi=disposal_distance
    )


def estimate_labor_time(job: Job) -> int:
    """Deterministic labor time estimate in minutes."""
    base_time = 15  # minimum 15 min
    volume_time = job.estimated_volume_cuyd * 10  # ~10 min per cu yd
    weight_bonus = max(0, (job.estimated_weight_lbs - 200) * 0.05)
    stairs_time = (job.floor_number - 1) * 5 if job.has_stairs else 0
    disassembly_time = 15 if job.needs_disassembly else 0
    return round(base_time + volume_time + weight_bonus + stairs_time + disassembly_time)
```

### 5.2 Performance Target

Pricing calculations are pure functions with no external I/O beyond config lookups (cached in Redis with 5-minute TTL). Expected response time: **< 50ms** (well within the 2s requirement).

---

## 6. Provider Matching & Dispatch

### 6.1 Matching Algorithm

```python
def find_eligible_providers(job: Job) -> List[ScoredProvider]:
    """Find and rank providers for a job."""

    candidates = query_providers(
        status='approved',
        is_available=True,
        capacity_gte=job.estimated_volume_cuyd,
        categories_overlap=job.item_categories,
        rating_gte=MIN_PROVIDER_RATING,        # e.g. 3.5
        within_radius_mi=MAX_DISPATCH_RADIUS,   # e.g. 15 miles
        center=(job.pickup_lat, job.pickup_lng)
    )

    scored = []
    for provider in candidates:
        distance = haversine(
            provider.last_known_lat, provider.last_known_lng,
            job.pickup_lat, job.pickup_lng
        )
        score = compute_score(provider, distance)
        scored.append(ScoredProvider(provider, distance, score))

    # Sort by score descending
    return sorted(scored, key=lambda s: s.score, reverse=True)


def compute_score(provider, distance_mi) -> float:
    """Weighted scoring: closer + higher rated = preferred."""
    distance_score = max(0, 100 - (distance_mi * 5))    # 0–100
    rating_score = provider.rating_avg * 20               # 0–100
    completion_rate = get_completion_rate(provider.id)     # 0–100
    recency_bonus = 10 if provider.last_job_completed_within(hours=24) else 0

    return (
        distance_score * 0.40 +
        rating_score * 0.30 +
        completion_rate * 0.20 +
        recency_bonus * 0.10
    )
```

### 6.2 Dispatch Cascade

```python
OFFER_TIMEOUT_SECONDS = 120  # 2 minutes per provider

async def dispatch_job(job_id: UUID):
    job = get_job(job_id)
    providers = find_eligible_providers(job)

    for order, scored_provider in enumerate(providers, start=1):
        offer = create_offer(
            job_id=job_id,
            provider_id=scored_provider.provider.id,
            cascade_order=order,
            expires_at=now() + timedelta(seconds=OFFER_TIMEOUT_SECONDS)
        )

        # Send push notification
        notify_provider(scored_provider.provider.id, offer)

        # Wait for response or timeout
        response = await wait_for_response(offer.id, timeout=OFFER_TIMEOUT_SECONDS)

        if response == 'accepted':
            transition_job(job_id, 'accepted', provider_id=scored_provider.provider.id)
            return

        # Declined or timed out — continue cascade
        mark_offer(offer.id, 'declined' if response == 'declined' else 'expired')

    # All providers exhausted
    transition_job(job_id, 'cancelled', reason='no_providers_available')
    refund_customer(job_id)
    notify_customer(job.customer_id, 'no_providers')
```

---

## 7. GPS Tracking & Geofencing

### 7.1 Location Update Flow

```
Provider App                API                    Redis PubSub           Customer App
    │                        │                        │                        │
    │── PUT /provider/location ─▶│                    │                        │
    │   { lat, lng, speed,   │                        │                        │
    │     heading, accuracy }│                        │                        │
    │                        │── Write to TimescaleDB │                        │
    │                        │── PUBLISH job:{id}     │                        │
    │                        │   location_update ─────▶── Push to client ─────▶│
    │                        │                        │   via WebSocket        │
    │                        │── Check geofences      │                        │
    │                        │   (arrival/departure)  │                        │
    │                        │                        │                        │
```

### 7.2 Update Frequency

| Provider State | Update Interval | Rationale |
|---|---|---|
| `accepted` (idle) | 30 seconds | Battery conservation |
| `en_route` | 5 seconds | Active navigation |
| `on_site` | 30 seconds | Low priority |

### 7.3 Geofencing Logic

```python
ARRIVAL_RADIUS_METERS = 100
DEPARTURE_RADIUS_METERS = 200

def check_geofences(job: Job, provider_lat: float, provider_lng: float):
    distance = haversine_meters(
        provider_lat, provider_lng,
        job.pickup_lat, job.pickup_lng
    )

    if job.status == 'en_route' and distance <= ARRIVAL_RADIUS_METERS:
        transition_job(job.id, 'on_site')
        notify_customer(job.customer_id, 'provider_arrived')

    # Departure detection (fraud prevention)
    if job.status == 'on_site' and distance > DEPARTURE_RADIUS_METERS:
        flag_for_review(job.id, 'provider_left_site_early')
```

### 7.4 ETA Calculation

Use the **Google Maps Directions API** with real-time traffic data. Cache the route polyline and update ETA every 30 seconds using the provider's current position.

---

## 8. Payment Flow — Stripe Connect Integration

### 8.1 Account Structure

```
┌────────────────────────────────────┐
│  HaulAway Platform Account         │
│  (Stripe Connect Platform)         │
│                                    │
│  ┌──────────────┐                  │
│  │ Customer A   │──▶ PaymentIntent │
│  └──────────────┘     │            │
│                       ▼            │
│              ┌──────────────┐      │
│              │   ESCROW     │      │
│              │  (on-hold)   │      │
│              └──────┬───────┘      │
│                     │              │
│        ┌────────────┼──────────┐   │
│        ▼            ▼          ▼   │
│  ┌──────────┐ ┌──────────┐ ┌────┐ │
│  │ Provider  │ │ Platform │ │Disp│ │
│  │ Payout   │ │ Revenue  │ │osal│ │
│  │ (Connect)│ │          │ │Fund│ │
│  └──────────┘ └──────────┘ └────┘ │
└────────────────────────────────────┘
```

### 8.2 Payment Lifecycle

```python
# Step 1: At booking — capture payment
async def book_job(job_id, payment_method_id):
    job = get_job(job_id)

    payment_intent = stripe.PaymentIntent.create(
        amount=job.customer_price,
        currency='usd',
        payment_method=payment_method_id,
        capture_method='manual',  # authorize only
        confirm=True,
        metadata={'job_id': str(job_id)}
    )

    # Capture immediately (funds held by Stripe)
    stripe.PaymentIntent.capture(payment_intent.id)

    create_payment(
        job_id=job_id,
        stripe_payment_intent=payment_intent.id,
        amount_captured=job.customer_price,
        platform_fee=job.platform_fee,
        provider_payout=job.provider_payout,
        disposal_cost=job.disposal_cost,
        escrow_status='held'
    )
    transition_job(job_id, 'booked')


# Step 2: On confirmation — release escrow
async def release_escrow(job_id):
    payment = get_payment(job_id)
    job = get_job(job_id)

    # Transfer to provider's connected account
    transfer = stripe.Transfer.create(
        amount=payment.provider_payout,
        currency='usd',
        destination=get_provider_stripe_account(job.provider_id),
        source_transaction=payment.stripe_payment_intent,
        metadata={'job_id': str(job_id)}
    )

    update_payment(payment.id,
        stripe_transfer_id=transfer.id,
        escrow_status='released',
        released_at=now()
    )
    transition_job(job_id, 'paid_out')


# Step 3: On dispute — freeze escrow
async def freeze_escrow(job_id):
    payment = get_payment(job_id)
    update_payment(payment.id, escrow_status='frozen')
```

### 8.3 Auto-Confirm Timer

If the customer doesn't confirm or dispute within **48 hours** of `completed` status, the system auto-confirms:

```python
# Scheduled job running every 15 minutes
async def auto_confirm_stale_jobs():
    stale_jobs = query_jobs(
        status='completed',
        completed_at__lt=now() - timedelta(hours=48)
    )

    for job in stale_jobs:
        transition_job(job.id, 'confirmed', actor='system')
        await release_escrow(job.id)
        notify_customer(job.customer_id, 'auto_confirmed')
```

---

## 9. Provider Onboarding Flow

```
┌──────────────┐     ┌──────────────┐     ┌──────────────┐
│  1. REGISTER │────▶│ 2. SUBMIT    │────▶│ 3. BACKGROUND│
│  Basic info  │     │ Documents    │     │ CHECK        │
│  + vehicle   │     │ Insurance    │     │ (Checkr API) │
└──────────────┘     │ ID photo     │     └──────┬───────┘
                     └──────────────┘            │
                                                 ▼
┌──────────────┐     ┌──────────────┐     ┌──────────────┐
│  6. ACTIVE   │◀────│ 5. TRAINING  │◀────│ 4. ADMIN     │
│  Can receive │     │ App tutorial │     │ REVIEW       │
│  jobs        │     │ + guidelines │     │ Manual check │
└──────────────┘     └──────────────┘     └──────────────┘
```

### 9.1 Checkr Integration

```python
async def initiate_background_check(provider_id: UUID):
    provider = get_provider(provider_id)

    candidate = checkr.Candidate.create(
        first_name=provider.user.first_name,
        last_name=provider.user.last_name,
        email=provider.user.email,
        phone=provider.user.phone
    )

    invitation = checkr.Invitation.create(
        candidate_id=candidate.id,
        package='driver_pro'  # includes MVR + criminal
    )

    update_provider(provider_id,
        background_check_id=invitation.id,
        background_check_status='pending'
    )

# Webhook handler for Checkr results
async def handle_checkr_webhook(event):
    if event.type == 'report.completed':
        provider = get_provider_by_checkr_id(event.data.candidate_id)
        result = 'clear' if event.data.result == 'clear' else 'flagged'
        update_provider(provider.id, background_check_status=result)

        if result == 'clear':
            notify_admin('provider_ready_for_review', provider.id)
```

---

## 10. Fraud & Compliance Controls

### 10.1 Photo Metadata Validation

```python
def validate_completion_photo(photo_file, job: Job) -> ValidationResult:
    exif = extract_exif(photo_file)

    checks = {
        'has_gps': exif.gps is not None,
        'location_match': (
            exif.gps and
            haversine_meters(exif.gps.lat, exif.gps.lng,
                           job.pickup_lat, job.pickup_lng) < 500
        ),
        'timestamp_recent': (
            exif.timestamp and
            (now() - exif.timestamp).total_seconds() < 3600  # within 1 hour
        ),
        'not_duplicate': not is_duplicate_hash(photo_file)
    }

    return ValidationResult(
        passed=all(checks.values()),
        checks=checks,
        flagged=not all(checks.values())
    )
```

### 10.2 Strike System

| Violation | Strikes | Auto-Action |
|---|---|---|
| Job abandonment | 1 | Warning notification |
| No-show | 1 | Warning + priority reduction |
| Fraudulent completion photo | 2 | — |
| Accumulated 3 strikes | — | 7-day suspension |
| Accumulated 5 strikes | — | Permanent deactivation |

### 10.3 Communication Containment

All communication between customer and provider goes through in-app messaging only. Phone numbers are never exchanged. This creates an auditable trail for disputes.

---

## 11. Notification Matrix

| Event | Customer | Provider | Admin | Channel |
|---|---|---|---|---|
| Price calculated | ✅ | — | — | Push + In-app |
| Job booked | ✅ | — | — | Push |
| Offer sent | — | ✅ | — | Push (urgent) |
| Offer accepted | ✅ | — | — | Push |
| Provider en route | ✅ | — | — | Push + SMS |
| Provider arrived | ✅ | — | — | Push |
| Job completed | ✅ | — | — | Push |
| Auto-confirmed | ✅ | ✅ | — | Push |
| Dispute opened | — | ✅ | ✅ | Push + Email |
| Strike issued | — | ✅ | — | Push + Email |
| Provider application | — | — | ✅ | Email |
| Payout sent | — | ✅ | — | Push |

---

## 12. Infrastructure & Deployment

### 12.1 Environment Strategy

```
┌────────────┐    ┌────────────┐    ┌────────────┐
│    DEV      │───▶│  STAGING   │───▶│ PRODUCTION │
│ Feature     │    │ Integration│    │ Blue/Green │
│ branches    │    │ testing    │    │ deploy     │
└────────────┘    └────────────┘    └────────────┘
```

### 12.2 Scaling Considerations

| Component | Scaling Strategy |
|---|---|
| API servers | Horizontal auto-scale (CPU/request count) |
| GPS ingestion | Dedicated worker pool, Redis Streams buffer |
| Pricing engine | Stateless, cache pricing configs |
| Dispatch workers | Queue-based, one worker per active dispatch |
| WebSocket servers | Sticky sessions via Redis adapter |
| Database | Read replicas for queries, primary for writes |
| Media uploads | Direct-to-S3 presigned URLs |

### 12.3 Monitoring & Observability

- **APM**: Datadog or New Relic for request tracing
- **Logging**: Structured JSON logs → CloudWatch / ELK
- **Metrics**: Custom dashboards for job throughput, pricing latency, dispatch success rate
- **Alerting**: PagerDuty integration for payment failures, dispatch exhaustion, GPS outages

---

## 13. Security Considerations

- **Authentication**: JWT with short-lived access tokens (15 min) + refresh tokens (7 days)
- **Authorization**: Role-based access control (RBAC) enforced at middleware layer
- **Data encryption**: TLS in transit, AES-256 at rest for PII
- **PCI compliance**: Stripe handles card data — no raw card numbers touch our servers
- **Rate limiting**: Per-user rate limits on all endpoints, stricter on GPS updates
- **Input validation**: Zod or Joi schema validation on every request
- **OWASP**: SQL injection prevention (parameterized queries), XSS protection, CSRF tokens

---

## 14. MVP Milestone Plan

| Phase | Duration | Deliverables |
|---|---|---|
| **Phase 1: Foundation** | 4 weeks | Auth, user management, DB schema, CI/CD pipeline |
| **Phase 2: Core Job Flow** | 6 weeks | Job CRUD, state machine, pricing engine, photo upload |
| **Phase 3: Payments** | 3 weeks | Stripe Connect integration, escrow, payouts |
| **Phase 4: Dispatch & GPS** | 4 weeks | Provider matching, offer cascade, real-time tracking |
| **Phase 5: Provider Onboarding** | 2 weeks | Application flow, Checkr integration, admin approval |
| **Phase 6: Admin Panel** | 3 weeks | Dashboard, dispute resolution, pricing config, market management |
| **Phase 7: Polish & Launch** | 3 weeks | Notifications, fraud controls, load testing, app store submission |
| **Total** | **~25 weeks** | — |

---

## 15. Cost Estimates (Monthly at Launch Scale)

Assuming ~500 jobs/month in a single market:

| Service | Estimated Cost |
|---|---|
| AWS infrastructure (ECS, RDS, Redis, S3) | $400–800 |
| Google Maps Platform (geocoding, directions, distance matrix) | $200–500 |
| Stripe fees (2.9% + $0.30 per transaction) | Variable |
| Checkr background checks (~$30 per provider) | Variable |
| Firebase (push notifications) | Free tier |
| Monitoring (Datadog) | $100–300 |
| **Total fixed infrastructure** | **~$700–1,600/mo** |

---

*This document serves as the technical blueprint. Detailed API contracts (OpenAPI spec), wireframes, and test plans should be developed as separate artifacts during each phase.*
