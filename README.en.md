# Trazability Sol — Solana Supply-Chain Traceability System

> [Leer en Español](README.md)

A fully on-chain logistics traceability platform built on Solana with Anchor. The system tracks the full lifecycle of shipments across multiple actors — from sender through hubs and carriers to the final recipient — with immutable checkpoints, cold-chain monitoring, geo-location recording, and incident management.

> **Program ID:** `6dVYDdA9ouzTsHTbXW8cbYGF9MRq684SZtUpne9hR2sU`

---

## General Architecture

```mermaid
graph TB
    subgraph USER["User Layer"]
        PH["Phantom / Solflare\nWallet"]
    end

    subgraph FE["Frontend — React + Vite (Port 5173)"]
        direction TB
        WA["WalletAdapter\n@solana/wallet-adapter-react"]
        AP["AnchorProvider\n(connection + signer)"]
        HK["Hooks Layer\nuseCreateShipment · useRequestRole\nuseRecordCheckpoint · useReportIncident\n...14 instruction hooks"]
        QY["React Query\nServer State Cache"]
        UI["UI Components\nDashboard · Admin · ShipmentMap\nShipmentDetail · Inspector"]
        ST["Zustand\nClient State"]

        WA --> AP
        AP --> HK
        HK --> QY
        QY --> UI
        UI --> ST
    end

    subgraph SOL["Solana Blockchain"]
        direction TB
        PG["trazability_sol Program\n6dVYDdA9...R2sU"]

        subgraph PDAs["PDA Accounts"]
            CFG["ProgramConfig\n(global counters)"]
            ACT["Actor\n(role + status)"]
            PRD["Product\n(registry)"]
            SHP["Shipment\n(lifecycle)"]
            CKP["Checkpoint\n(location · temp · humidity)"]
            INC["Incident\n(type · resolved)"]
            GEO["GeoLocation\n(lat · lon · timestamp)"]
            TRC["TraceRecord\n(audit trail)"]
        end

        PG --> CFG
        PG --> ACT
        PG --> PRD
        PG --> SHP
        SHP --> CKP
        SHP --> INC
        SHP --> GEO
        SHP --> TRC
    end

    subgraph BE["Backend — NestJS (Port 3001)"]
        direction TB
        API["REST API\n/products · /notifications"]
        MID["API Key Middleware\nx-api-key header"]
        SVC["SolanaService\nAnchor Program (keypair signer)"]
        BQ["Bull Queue\n(Redis async jobs)"]
        NS["NotificationsService"]

        MID --> API
        API --> SVC
        API --> BQ
        API --> NS
    end

    subgraph INF["Infrastructure"]
        PG2["PostgreSQL 16\n(products · notifications · queue_jobs)"]
        RD["Redis 7\n(Bull job queue)"]
    end

    PH -- "sign tx" --> WA
    HK -- "program.methods.*\nRPC calls" --> PG
    HK -- "POST /notifications\nPOST /products" --> API
    SVC -- "program.methods.registerProduct()\n(authority keypair)" --> PG
    BQ --> RD
    NS --> PG2
    SVC --> PG2

    style USER fill:#1e293b,stroke:#334155,color:#f8fafc
    style FE fill:#0f172a,stroke:#1d4ed8,color:#f8fafc
    style SOL fill:#0f172a,stroke:#7c3aed,color:#f8fafc
    style BE fill:#0f172a,stroke:#059669,color:#f8fafc
    style INF fill:#0f172a,stroke:#475569,color:#f8fafc
    style PDAs fill:#1e1b4b,stroke:#6d28d9,color:#e0e7ff
```

### Shipment Lifecycle State Machine

```mermaid
stateDiagram-v2
    [*] --> Created : create_shipment (Sender)
    Created --> InTransit : update_status (Sender)
    InTransit --> HubIn : update_status (Hub)
    HubIn --> Pending : update_status (Hub)
    Pending --> HubOut : update_status (Hub)
    HubOut --> InTransit : update_status (Carrier)
    InTransit --> DeliveryAttempt : update_status (Carrier)
    DeliveryAttempt --> Delivered : confirm_delivery (Carrier / Recipient)
    DeliveryAttempt --> InTransit : update_status (retry)

    Created --> Cancelled : cancel_shipment
    InTransit --> Cancelled : cancel_shipment
    HubIn --> Cancelled : cancel_shipment
    Pending --> Cancelled : cancel_shipment
    HubOut --> Cancelled : cancel_shipment
    InTransit --> Returned : update_status

    Delivered --> [*]
    Cancelled --> [*]
```

**Actor flow by state:**

```
Sender ──> Hub (HubIn → Pending → HubOut) ──> Carrier (InTransit → DeliveryAttempt) ──> Recipient (Delivered)
                                                        ↑
                                               Inspector (read-only — audit)
```

---

## Table of Contents

1. [Program — Rust + Anchor](#1-program--rust--anchor)
2. [Frontend — React + Vite](#2-frontend--react--vite)
3. [Backend — NestJS](#3-backend--nestjs)
4. [Deployment Guide](#4-deployment-guide)

---

## 1. Program — Rust + Anchor

### Overview

The on-chain program is the single source of truth for the entire platform. All actors, products, shipments, checkpoints, incidents, and geo-location records live as PDA accounts on Solana. No mutable off-chain state is trusted for business logic.

### Tech Stack

| Layer | Technology |
|---|---|
| Language | Rust (edition 2021) |
| Framework | Anchor v0.32.1 |
| Serialization | `bincode` 1.3 · `postcard` 1.1 |
| Build | Cargo workspace (`programs/*`) |
| Testing | `ts-mocha` + Anchor test framework |

#### Note on serialization dependencies

The program uses both `bincode` and `postcard` for a deliberate design reason: **`bincode` is losing active maintenance**. To avoid being tied to a deprecated dependency, a serialization function was implemented with a **hexagonal architecture** — business logic does not call `bincode` directly, but instead goes through an internal swappable adapter. This allows replacing `bincode` with `postcard` (or any other library) at a single point in the codebase, with no need to refactor the rest of the program or redeploy data structures. A future migration is a one-line change.

### Program ID

```
6dVYDdA9ouzTsHTbXW8cbYGF9MRq684SZtUpne9hR2sU
```

### State Accounts (PDAs)

All accounts are Program Derived Addresses. Seeds and their purposes:

| Account | Seeds | Description |
|---|---|---|
| `ProgramConfig` | `"config"` | Global counters, program authority |
| `Actor` | `"actor"` + wallet | Role requests and approval status |
| `Product` | `"product"` + product_id (LE u64) | Product registry with SKU, price, IoT flag |
| `Shipment` | `"shipment"` + shipment_id (LE u64) | Full shipment lifecycle |
| `Checkpoint` | `"checkpoint"` + shipment_id + checkpoint_id | Location, temperature, humidity snapshots |
| `Incident` | `"incident"` + shipment_id + incident_id | Incident reports and resolution |
| `GeoLocation` | `"geo"` + shipment_id + geo_id | GPS coordinates with timestamp |
| `TraceRecord` | `"trace"` + shipment_id + trace_id | Immutable audit trail of all changes |

### Actor Roles

| Role | Permissions |
|---|---|
| `Sender` | Create shipments, initiate transit |
| `Hub` | Manage in/out status, resolve incidents |
| `Carrier` | Update status, record checkpoints and geo-locations |
| `Recipient` | Confirm delivery |
| `Inspector` | Read-only access — cannot write any state |

### Instructions (14)

| # | Instruction | Signer | Description |
|---|---|---|---|
| 1 | `initialize` | Authority | Bootstrap `ProgramConfig` — one-time |
| 2 | `request_role` | Any wallet | Create `Actor` PDA in `Pending` status |
| 3 | `re_request_role` | Actor (Rejected) | Resubmit role request after rejection |
| 4 | `approve_role` | Authority | Set actor status to `Approved` |
| 5 | `reject_role` | Authority | Set actor status to `Rejected` |
| 6 | `register_product` | Authority | Create `Product` PDA on-chain |
| 7 | `create_shipment` | Sender | Instantiate `Shipment` PDA with all parties |
| 8 | `update_shipment_status` | Actor (by role) | Advance the shipment state machine |
| 9 | `confirm_delivery` | Carrier / Recipient | Final delivery confirmation |
| 10 | `cancel_shipment` | Authority / Sender | Cancel from any non-final state |
| 11 | `record_checkpoint` | Actor | Log location, type, temperature, humidity |
| 12 | `report_incident` | Actor | Open an incident on a shipment |
| 13 | `resolve_incident` | Hub | Mark incident as resolved |
| 14 | `record_geo_location` | Actor | Record GPS lat/lon coordinate |

### Events Emitted

The program emits events consumable via `program.addEventListener()`:

```
ShipmentCreated        ShipmentStatusChanged
CheckpointRecorded     TempViolationDetected
DeliveryConfirmed      IncidentReported
IncidentResolved       RoleRequested
RoleApproved           RoleRejected
ProductRegistered      ProductDelivered
GeoLocationRecorded
```

### Cold-Chain Support

Checkpoints of type `SensorData` carry:
- `temperature`: validated in range `[-50 °C, +50 °C]`
- `humidity`: validated in range `[0 %, 100 %]`

A `TempViolationDetected` event is automatically emitted when readings exceed safe bounds. Shipments flagged with `requires_cold_chain = true` are subject to stricter monitoring.

### Build & Test

```bash
# Build the program
anchor build

# Run the test suite (localnet)
anchor test
```

---

## 2. Frontend — React + Vite

### Overview

A role-based single-page application that connects directly to the Solana program via the Anchor client. Users interact with the blockchain through their browser wallet (Phantom, Solflare, Backpack). The frontend also consumes the NestJS backend for notifications and bulk product operations.

### Tech Stack

| Category | Technology |
|---|---|
| Framework | React 19 + TypeScript 6 |
| Build | Vite 8 |
| Routing | React Router 7 |
| Server state | TanStack React Query 5 |
| Client state | Zustand 5 |
| Wallet | `@solana/wallet-adapter-react` 0.15 |
| Solana client | Anchor 0.32.1 (IDL-based) |
| Styling | Tailwind CSS 4 (Vite plugin) |
| Maps | Leaflet 1.9 + React Leaflet 5 |
| Alerts | SweetAlert2 11 |
| HTTP | Axios 1.14 |

### Directory Structure

```
trazability-frontend/
└── src/
    ├── solana/
    │   ├── program.ts          # AnchorProvider factory
    │   ├── pda.ts              # Client-side PDA derivation
    │   ├── constants.ts        # PROGRAM_ID, seeds, RPC config
    │   ├── sendTransaction.ts  # sendAndConfirmTx utility
    │   ├── autoGeoRecord.ts    # Geo-recording on shipment creation
    │   └── idl/                # trazability_sol.json + generated types
    ├── providers/
    │   ├── AppProviders.tsx    # Root provider tree
    │   ├── SolanaProvider.tsx  # WalletAdapter + Connection
    │   └── QueryProvider.tsx   # React Query client
    ├── hooks/
    │   ├── mutations/          # One hook per program instruction
    │   │   ├── useRequestRole.ts
    │   │   ├── useCreateShipment.ts
    │   │   ├── useUpdateShipmentStatus.ts
    │   │   ├── useRecordCheckpoint.ts
    │   │   ├── useReportIncident.ts
    │   │   ├── useResolveIncident.ts
    │   │   ├── useConfirmDelivery.ts
    │   │   ├── useCancelShipment.ts
    │   │   ├── useRegisterProduct.ts
    │   │   ├── useRecordGeoLocation.ts
    │   │   ├── useApproveRole.ts / useRejectRole.ts
    │   │   └── useCreateNotification.ts
    │   └── queries/            # React Query data-fetching hooks
    │       ├── useShipments.ts · useShipment.ts
    │       ├── useProducts.ts  · useProduct.ts
    │       ├── useCheckpoints.ts · useIncidents.ts
    │       ├── useGeoLocations.ts
    │       ├── useActor.ts     · useActors.ts
    │       ├── useNotifications.ts
    │       ├── useConfig.ts    · useTraceRecords.ts
    │       └── queryKeys.ts
    ├── components/
    │   ├── shipments/          # Shipment lifecycle UI
    │   ├── landing/            # Public-facing marketing page
    │   ├── admin/              # Admin dashboard + data tables
    │   ├── inspector/          # Inspector audit views
    │   ├── modals/             # Reusable modal dialogs
    │   ├── common/             # WalletConnect, buttons, inputs
    │   └── layout/             # Navbar, Footer, Sidebar
    ├── routes/
    │   ├── router.tsx
    │   └── layouts/
    │       ├── RootLayout.tsx
    │       ├── ProtectedLayout.tsx        # wallet + approved role required
    │       └── AdminProtectedLayout.tsx   # authority wallet only
    ├── stores/
    │   ├── useWalletStore.ts
    │   └── useUIStore.ts
    └── interfaces/             # TypeScript types for all entities
```

### Route Map

```
/                          → LandingPage (public)
/request-role              → RequestRolePage (wallet required)
/dashboard                 → DashboardPage (approved role required)
/dashboard/shipment/:id    → ShipmentDetailPage
/admin                     → AdminDashboardPage (authority only)
*                          → NotFoundPage
```

### Wallet Connection

```
Wallet Standard (auto-detect) → Phantom · Solflare · Backpack
     ↓
WalletAdapter (wallet-adapter-react)
     ↓
AnchorProvider(connection, wallet, { preflightCommitment: 'confirmed' })
     ↓
Program<TrazabilitySol>(idl, programId, provider)
```

**Transaction signing flow:**
1. Hook calls `program.methods.instruction(args).accounts({...}).transaction()`
2. `sendAndConfirmTx(provider, tx)` signs via `wallet.signTransaction()`
3. Submits with `connection.sendRawTransaction()` and `{ skipPreflight: false }`
4. Awaits confirmation at `confirmed` commitment
5. On success → React Query cache invalidation + notification creation

### Environment Variables

```bash
# .env
VITE_SOLANA_NETWORK=localnet          # localnet | devnet | mainnet-beta
VITE_RPC_URL=http://127.0.0.1:8899    # Solana RPC endpoint
VITE_API_BASE_URL=http://localhost:3001
VITE_API_KEY=<hex-api-key>
```

### Development

```bash
cd trazability-frontend
npm install
npm run dev       # http://localhost:5173
npm run build     # production bundle
npm run preview   # preview production build
```

---

## 3. Backend — NestJS

### Overview

A lightweight NestJS API that acts as the privileged authority signer for product registration. It uses the program's authority keypair server-side to submit on-chain transactions — actions that cannot be trusted to arbitrary browser wallets. It also handles notifications and provides async bulk product ingestion via a Bull/Redis job queue.

### Tech Stack

| Category | Technology |
|---|---|
| Framework | NestJS 11 + Express |
| Language | TypeScript 5.7 |
| ORM | TypeORM 0.3 |
| Database | PostgreSQL 16 |
| Queue | BullMQ 5 (Redis 7-alpine) |
| Validation | class-validator + class-transformer |
| Solana | Anchor 0.32.1 · @solana/web3.js 1.98 |
| Infrastructure | Docker Compose |

### Module Architecture

```
products-backend/
└── src/
    ├── main.ts                  # Bootstrap, port 3001
    ├── app.module.ts            # Root module
    ├── common/
    │   └── middleware/
    │       ├── api-key.middleware.ts       # x-api-key header validation
    │       └── api-key-only.middleware.ts  # strict variant
    ├── solana/
    │   ├── solana.service.ts    # Anchor client, authority signer
    │   └── idl/                 # trazability_sol.json
    ├── products/
    │   ├── products.controller.ts
    │   ├── products.service.ts
    │   ├── entities/
    │   │   ├── product.entity.ts
    │   │   └── queue-job.entity.ts
    │   └── dto/
    │       ├── create-product.dto.ts
    │       └── bulk-create-products.dto.ts
    └── notifications/
        ├── notifications.controller.ts
        ├── notifications.service.ts
        └── entities/notification.entity.ts
```

### REST API

All endpoints require the `x-api-key` header.

#### Products

| Method | Path | Description |
|---|---|---|
| `POST` | `/products` | Register a single product on-chain (sync) |
| `POST` | `/products/bulk` | Enqueue batch product registration (async) |
| `GET` | `/products` | Fetch all `Product` accounts from chain |

**`POST /products`** — Direct registration:
```json
{
  "name": "Widget A",
  "price": 1500,
  "description": "Industrial widget",
  "quantity": 100,
  "sku": "WGT-001",
  "purchaseDate": "2025-01-15",
  "isIot": false
}
```

**`POST /products/bulk`** — Enqueues jobs with retries (3 attempts, exponential backoff):
```json
{
  "products": [ { "...same shape..." } ]
}
```

#### Notifications

| Method | Path | Description |
|---|---|---|
| `POST` | `/notifications` | Create notification tied to a wallet |
| `GET` | `/notifications?wallet=<pubkey>` | Fetch all for a wallet |
| `PUT` | `/notifications/:id/read` | Mark single as read |
| `PUT` | `/notifications/read-all` | Mark all as read for a wallet |

### SolanaService

```typescript
// Reads keypair from SOLANA_KEYPAIR_PATH (~/.config/solana/id.json)
// Builds AnchorProvider with the authority keypair as signer
// Exposes:
solanaService.registerProduct(dto)  // → on-chain tx + stored txSignature
solanaService.getProducts()         // → all Product PDAs
solanaService.checkRpcHealth()      // → throws if RPC unavailable
```

Every `createProduct` and `bulkCreateProducts` call first invokes `ensureRpcAvailable()` before attempting on-chain writes.

### Database Schema

```
products
  id (uuid)  ·  name  ·  sku  ·  price  ·  quantity
  description  ·  purchase_date  ·  is_iot
  tx_signature  ·  created_at

queue_jobs
  id (uuid)  ·  status (PENDING | PROCESSING | SUCCESS | FAILED)
  payload (jsonb)  ·  attempts  ·  error  ·  created_at  ·  updated_at

notifications
  id (uuid)  ·  wallet (pubkey)  ·  title  ·  message
  type  ·  is_read  ·  created_at
```

### Security

| Mechanism | Detail |
|---|---|
| API Key | All routes require `x-api-key` matching the `API_KEY` env var |
| Authority Keypair | Server-side file, never exposed to clients |
| CORS | Enabled — restrict to the frontend origin in production |
| Input validation | `class-validator` DTOs on all endpoints |
| Job retries | Bull exponential backoff, max 3 attempts, failed jobs preserved |

### Infrastructure (Docker Compose)

```yaml
services:
  postgres:
    image: postgres:16
    ports: ["5432:5432"]
    volumes: [postgres_data:/var/lib/postgresql/data]

  redis:
    image: redis:7-alpine
    command: redis-server --requirepass ${REDIS_PASSWORD}
    ports: ["6379:6379"]
    volumes: [redis_data:/data]
```

### Environment Variables

```bash
# .env
PORT=3001
API_KEY=<secret-hex-key>

# Solana
SOLANA_RPC_URL=http://127.0.0.1:8899
SOLANA_PROGRAM_ID=6dVYDdA9ouzTsHTbXW8cbYGF9MRq684SZtUpne9hR2sU
ADMIN_WALLET=<program-authority-pubkey>
SOLANA_KEYPAIR_PATH=/Users/<user>/.config/solana/id.json

# Database
POSTGRES_HOST=localhost
POSTGRES_PORT=5432
POSTGRES_USER=postgres
POSTGRES_PASSWORD=postgres
POSTGRES_DB=products

# Redis
REDIS_HOST=localhost
REDIS_PORT=6379
REDIS_PASSWORD=<redis-password>
```

### Development

```bash
cd products-backend

# Start infrastructure
docker-compose up -d

# Install and run
npm install
npm run start:dev     # watch mode, port 3001

# Production build
npm run build
npm run start:prod
```

---

## 4. Deployment Guide

### The `deploy.sh` script

The repository includes `deploy.sh`, a complete deployment script that **not only deploys the program but also initializes it automatically** after the deploy — eliminating the manual step of running `initialize`. The script runs the following sequence autonomously:

```
1. Detect operating system
2. Verify system-level dependencies (build-essential, libudev-dev, etc.)
3. Verify CLI tools (rustc, cargo, solana, solana-keygen, anchor, node)
4. If any tool is missing → offer installation via the official installer
5. Verify Node.js is available (required for the initialization step)
6. Validate RPC endpoint health (getHealth → must respond "ok")
7. Verify wallet balance
8. anchor build
9. anchor deploy
10. Initialize ProgramConfig on-chain (runs initialize() with the authority keypair)
```

#### OS detection and compatibility

The script automatically detects the environment and adapts its behavior:

| Detected OS | Behavior |
|---|---|
| macOS | Checks Xcode Command Line Tools, offers to open the installer if missing |
| Linux (Debian/Ubuntu) | Checks and installs `build-essential`, `libudev-dev`, `llvm`, `libclang-dev`, `protobuf-compiler`, `openssl-dev` |
| Linux (RHEL/Fedora) | Checks and installs `c-development`, `development-tools` groups + `openssl-devel` |
| WSL (Debian/Ubuntu) | Same as Linux Debian + warning to use native WSL binaries |
| WSL (RHEL/Fedora) | Same as Linux RPM + native binaries warning |
| Git Bash | Warns about known incompatibilities, recommends WSL2, does not auto-install |

#### Tool verification and installation

If `rustc`, `cargo`, `solana`, `solana-keygen`, or `anchor` are not installed, the script offers to install them in a single step using the **official Solana installer** (which bundles Rust + Solana CLI + Anchor together):

```bash
curl --proto '=https' --tlsv1.2 -sSfL https://solana-install.solana.workers.dev | bash
```

Nothing is installed without explicit user confirmation (`y/N`). After installation, the script reloads the PATH and verifies all tools are accessible before continuing.

For Node.js, the script uses the official installer for each platform:
- **macOS**: `fnm` (Fast Node Manager) → Node.js 24 LTS
- **Linux/WSL Debian**: NodeSource `setup_24.x`
- **Linux/WSL RPM**: NodeSource `rpm.nodesource.com/setup_24.x`

#### RPC validation before any action

The script performs an RPC health check **before building or deploying**. If the node does not respond with `"ok"`, the script stops without running `anchor build` or spending any SOL:

```bash
# Health check fails → no action is taken
[ERROR] RPC node is NOT healthy.
[ERROR]   URL    : https://api.devnet.solana.com
[ERROR]   Cluster: devnet
[ERROR] Script stopped. No build or deploy was executed. No SOL was spent.
```

#### Mainnet safety gate

If the RPC URL points to mainnet-beta, the script requires an explicit confirmation by typing `yes`:

```bash
[WARN] You are about to deploy to MAINNET-BETA.
  Type 'yes' to confirm: _
```

#### Automatic post-deploy initialization

After a successful deploy, the script runs the program's `initialize()` instruction using Node.js + `@coral-xyz/anchor` with the authority keypair. If the program was already initialized (the PDA already exists), it detects this and skips gracefully — the script is **idempotent**:

```bash
[INFO]  Initializing program with admin wallet <pubkey>...
[INFO]  Program ID: 6dVYDdA9ouzTsHTbXW8cbYGF9MRq684SZtUpne9hR2sU
Program already initialized — skipping.          # if PDA already exists
[OK]    Program initialized with admin wallet <pubkey>.   # on first run
```

#### Usage

```bash
# Grant execution permissions (first time only)
chmod +x deploy.sh

# Localnet
./deploy.sh --url http://127.0.0.1:8899

# Devnet
./deploy.sh -u https://api.devnet.solana.com

# Devnet with a custom keypair
./deploy.sh -u https://api.devnet.solana.com -w ~/my-keypair.json

# Mainnet (will prompt for confirmation)
./deploy.sh -u https://api.mainnet-beta.solana.com -w ~/my-keypair.json

# Full options
./deploy.sh --url <rpc> --wallet <path> --program <name> --timeout <seconds>
```

| Option | Default | Description |
|---|---|---|
| `-u` / `--url` | — (required) | RPC endpoint of the cluster |
| `-w` / `--wallet` | `~/.config/solana/id.json` | Path to keypair JSON |
| `-p` / `--program` | `trazability_sol` | Anchor program name |
| `-t` / `--timeout` | `10` | Health check timeout in seconds |

---

### Step-by-Step Deployment

#### Minimum prerequisites

> If you don't have the tools installed, `deploy.sh` will install them automatically. You can skip this section and let the script handle it.

| Tool | Version | Purpose |
|---|---|---|
| Rust + Cargo | 1.70+ | Compile the Solana program |
| Solana CLI | 1.18+ | Keypair management, cluster interaction |
| Anchor CLI | 0.32.1 | Build, test, deploy the program |
| Node.js | 18+ | Frontend + Backend + program initialization |
| Docker + Compose | Latest | PostgreSQL + Redis |

#### Step 1 — Generate a keypair (if needed)

```bash
solana-keygen new --outfile ~/.config/solana/id.json
solana airdrop 2   # localnet or devnet only
```

#### Step 2 — Build and deploy the program

```bash
# Using the script (recommended) — also initializes automatically
./deploy.sh --url http://127.0.0.1:8899          # localnet
./deploy.sh -u https://api.devnet.solana.com      # devnet

# Manual (if you prefer full control)
solana-test-validator &   # localnet only
anchor build
anchor deploy
# Initialize manually (first time only)
ANCHOR_WALLET=~/.config/solana/id.json ANCHOR_PROVIDER_URL=http://127.0.0.1:8899 \
  anchor run initialize
```

#### Step 3 — Backend

```bash
cd products-backend
cp .env.example .env        # fill in your values
docker-compose up -d        # start postgres + redis
npm install
npm run start:dev
```

#### Step 4 — Frontend

```bash
cd trazability-frontend
cp .env.example .env        # set VITE_RPC_URL and VITE_API_BASE_URL
npm install
npm run dev                 # development: http://localhost:5173
npm run build               # production build
```

#### Step 5 — Verify

1. Open `http://localhost:5173`
2. Connect your wallet (Phantom / Solflare)
3. Go to `/request-role` and submit a role request
4. Open the Admin dashboard to approve the role
5. Create a shipment and observe the full lifecycle

### Network Reference

| Network | `VITE_SOLANA_NETWORK` | `VITE_RPC_URL` / `SOLANA_RPC_URL` |
|---|---|---|
| Localnet | `localnet` | `http://127.0.0.1:8899` |
| Devnet | `devnet` | `https://api.devnet.solana.com` |
| Mainnet | `mainnet-beta` | `https://api.mainnet-beta.solana.com` |

> For production, replace the public RPC URLs with a private RPC provider (Helius, QuickNode, Triton) to avoid rate limiting.

---

## License

Custom Non-Commercial License
Copyright (c) 2026 Mauro Lentini
Permission is granted to use, copy, modify, and distribute this software for non-commercial purposes only.
Commercial use of this software is strictly prohibited without explicit written permission from the author.
