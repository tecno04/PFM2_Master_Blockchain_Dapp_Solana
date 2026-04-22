# Trazability Sol — Sistema de Trazabilidad Logística en Solana

> [Read in English](README.en.md)

Plataforma de trazabilidad de cadena de suministro completamente on-chain, construida sobre Solana con Anchor. El sistema registra el ciclo de vida de los envíos a través de múltiples actores — desde el remitente, pasando por hubs y transportistas, hasta el destinatario final — con checkpoints inmutables, monitoreo de cadena de frío, geolocalización y gestión de incidentes.

> **Program ID:** `6dVYDdA9ouzTsHTbXW8cbYGF9MRq684SZtUpne9hR2sU`

---

## Arquitectura General

```mermaid
graph TB
    subgraph USER["Capa de Usuario"]
        PH["Phantom / Solflare\nWallet"]
    end

    subgraph FE["Frontend — React + Vite (Puerto 5173)"]
        direction TB
        WA["WalletAdapter\n@solana/wallet-adapter-react"]
        AP["AnchorProvider\n(connection + signer)"]
        HK["Capa de Hooks\nuseCreateShipment · useRequestRole\nuseRecordCheckpoint · useReportIncident\n...14 instruction hooks"]
        QY["React Query\nServer State Cache"]
        UI["Componentes UI\nDashboard · Admin · ShipmentMap\nShipmentDetail · Inspector"]
        ST["Zustand\nClient State"]

        WA --> AP
        AP --> HK
        HK --> QY
        QY --> UI
        UI --> ST
    end

    subgraph SOL["Blockchain Solana"]
        direction TB
        PG["Programa trazability_sol\n6dVYDdA9...R2sU"]

        subgraph PDAs["Cuentas PDA"]
            CFG["ProgramConfig\n(contadores globales)"]
            ACT["Actor\n(rol + estado)"]
            PRD["Product\n(registro)"]
            SHP["Shipment\n(ciclo de vida)"]
            CKP["Checkpoint\n(ubicación · temp · humedad)"]
            INC["Incident\n(tipo · resuelto)"]
            GEO["GeoLocation\n(lat · lon · timestamp)"]
            TRC["TraceRecord\n(auditoría)"]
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

    subgraph BE["Backend — NestJS (Puerto 3001)"]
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

    subgraph INF["Infraestructura"]
        PG2["PostgreSQL 16\n(products · notifications · queue_jobs)"]
        RD["Redis 7\n(Bull job queue)"]
    end

    PH -- "firma tx" --> WA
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

![alt text](<React API Job Queue-2026-04-15-185620.png>)

### Ciclo de Vida del Envío (Máquina de Estados)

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
    DeliveryAttempt --> InTransit : update_status (reintento)

    Created --> Cancelled : cancel_shipment
    InTransit --> Cancelled : cancel_shipment
    HubIn --> Cancelled : cancel_shipment
    Pending --> Cancelled : cancel_shipment
    HubOut --> Cancelled : cancel_shipment
    InTransit --> Returned : update_status

    Delivered --> [*]
    Cancelled --> [*]
```

**Flujo de actores por estado:**

```
Sender ──> Hub (HubIn → Pending → HubOut) ──> Carrier (InTransit → DeliveryAttempt) ──> Recipient (Delivered)
                                                        ↑
                                                Inspector (solo lectura — auditoría)
```

---

## Tabla de Contenidos

1. [Programa — Rust + Anchor](#1-programa--rust--anchor)
2. [Frontend — React + Vite](#2-frontend--react--vite)
3. [Backend — NestJS](#3-backend--nestjs)
4. [Guía de Despliegue](#4-guía-de-despliegue)

---

## 1. Programa — Rust + Anchor

### Descripción

El programa on-chain es la fuente de verdad de toda la plataforma. Todos los actores, productos, envíos, checkpoints, incidentes y registros de geolocalización viven como cuentas PDA en Solana. Ningún estado off-chain mutable es confiado para la lógica de negocio.

### Stack Técnico

| Capa | Tecnología |
|---|---|
| Lenguaje | Rust (edition 2021) |
| Framework | Anchor v0.32.1 |
| Serialización | `bincode` 1.3 · `postcard` 1.1 |
| Build | Cargo workspace (`programs/*`) |
| Testing | `ts-mocha` + Anchor test framework |

#### Nota sobre las dependencias de serialización

El programa utiliza tanto `bincode` como `postcard` por una razón de diseño explícita: **`bincode` está perdiendo mantenimiento activo**. Para no quedar atado a una dependencia en desuso, se implementó una función de serialización con **arquitectura hexagonal** — la lógica de negocio no llama directamente a `bincode`, sino a un adaptador interno intercambiable. Esto permite reemplazar `bincode` por `postcard` (o cualquier otra librería) en un único punto del código, sin necesidad de refactorizar el resto del programa ni volver a desplegar estructuras de datos. La migración futura es un cambio de una línea.

### Program ID

```
6dVYDdA9ouzTsHTbXW8cbYGF9MRq684SZtUpne9hR2sU
```

### Cuentas de Estado (PDAs)

Todas las cuentas son Program Derived Addresses. Seeds y sus propósitos:

| Cuenta | Seeds | Descripción |
|---|---|---|
| `ProgramConfig` | `"config"` | Contadores globales, autoridad del programa |
| `Actor` | `"actor"` + wallet | Solicitudes de rol y estado de aprobación |
| `Product` | `"product"` + product_id (LE u64) | Registro de productos con SKU, precio, flag IoT |
| `Shipment` | `"shipment"` + shipment_id (LE u64) | Ciclo de vida completo del envío |
| `Checkpoint` | `"checkpoint"` + shipment_id + checkpoint_id | Ubicación, temperatura, humedad |
| `Incident` | `"incident"` + shipment_id + incident_id | Reportes de incidentes y resolución |
| `GeoLocation` | `"geo"` + shipment_id + geo_id | Coordenadas GPS con timestamp |
| `TraceRecord` | `"trace"` + shipment_id + trace_id | Auditoría inmutable de todos los cambios |

### Roles de Actores

| Rol | Permisos |
|---|---|
| `Sender` | Crear envíos, iniciar tránsito |
| `Hub` | Gestionar entrada/salida de hub, resolver incidentes |
| `Carrier` | Actualizar estado, registrar checkpoints y geolocalizaciones |
| `Recipient` | Confirmar entrega |
| `Inspector` | Solo lectura — no puede escribir ningún estado |

### Instrucciones (14)

| # | Instrucción | Firmante | Descripción |
|---|---|---|---|
| 1 | `initialize` | Authority | Bootstrap de `ProgramConfig` — una sola vez |
| 2 | `request_role` | Cualquier wallet | Crea `Actor` PDA en estado `Pending` |
| 3 | `re_request_role` | Actor (Rejected) | Reenvía solicitud de rol tras rechazo |
| 4 | `approve_role` | Authority | Establece estado del actor en `Approved` |
| 5 | `reject_role` | Authority | Establece estado del actor en `Rejected` |
| 6 | `register_product` | Authority | Crea `Product` PDA on-chain |
| 7 | `create_shipment` | Sender | Instancia `Shipment` PDA con todas las partes |
| 8 | `update_shipment_status` | Actor (por rol) | Avanza la máquina de estados del envío |
| 9 | `confirm_delivery` | Carrier / Recipient | Confirmación final de entrega |
| 10 | `cancel_shipment` | Authority / Sender | Cancela desde cualquier estado no final |
| 11 | `record_checkpoint` | Actor | Registra ubicación, tipo, temperatura, humedad |
| 12 | `report_incident` | Actor | Abre un incidente sobre un envío |
| 13 | `resolve_incident` | Hub | Marca el incidente como resuelto |
| 14 | `record_geo_location` | Actor | Registra coordenada GPS lat/lon |

### Eventos Emitidos

El programa emite eventos consumibles vía `program.addEventListener()`:

```
ShipmentCreated        ShipmentStatusChanged
CheckpointRecorded     TempViolationDetected
DeliveryConfirmed      IncidentReported
IncidentResolved       RoleRequested
RoleApproved           RoleRejected
ProductRegistered      ProductDelivered
GeoLocationRecorded
```

### Soporte de Cadena de Frío

Los checkpoints de tipo `SensorData` incluyen:
- `temperature`: validado en rango `[-50 °C, +50 °C]`
- `humidity`: validado en rango `[0 %, 100 %]`

Se emite automáticamente `TempViolationDetected` cuando las lecturas superan los límites seguros. Los envíos marcados con `requires_cold_chain = true` están sujetos a monitoreo estricto.

### Build y Test

```bash
# Compilar el programa
anchor build

# Ejecutar tests (localnet)
anchor test
```

---

## 2. Frontend — React + Vite

### Descripción

Aplicación de página única con control de acceso basado en roles que se conecta directamente al programa de Solana a través del cliente Anchor. Los usuarios interactúan con la blockchain desde su wallet de navegador (Phantom, Solflare, Backpack). El frontend también consume el backend NestJS para notificaciones y operaciones masivas de productos.

### Stack Técnico

| Categoría | Tecnología |
|---|---|
| Framework | React 19 + TypeScript 6 |
| Build | Vite 8 |
| Routing | React Router 7 |
| Estado servidor | TanStack React Query 5 |
| Estado cliente | Zustand 5 |
| Wallet | `@solana/wallet-adapter-react` 0.15 |
| Cliente Solana | Anchor 0.32.1 (basado en IDL) |
| Estilos | Tailwind CSS 4 (plugin Vite) |
| Mapas | Leaflet 1.9 + React Leaflet 5 |
| Alertas | SweetAlert2 11 |
| HTTP | Axios 1.14 |

### Estructura de Directorios

```
trazability-frontend/
└── src/
    ├── solana/
    │   ├── program.ts          # Factory del AnchorProvider
    │   ├── pda.ts              # Derivación de PDAs lado cliente
    │   ├── constants.ts        # PROGRAM_ID, seeds, configuración RPC
    │   ├── sendTransaction.ts  # Utilidad sendAndConfirmTx
    │   ├── autoGeoRecord.ts    # Geo-registro al crear envío
    │   └── idl/                # trazability_sol.json + tipos generados
    ├── providers/
    │   ├── AppProviders.tsx    # Árbol de providers raíz
    │   ├── SolanaProvider.tsx  # WalletAdapter + Connection
    │   └── QueryProvider.tsx   # Cliente React Query
    ├── hooks/
    │   ├── mutations/          # Un hook por instrucción del programa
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
    │   └── queries/            # Hooks de fetching con React Query
    │       ├── useShipments.ts · useShipment.ts
    │       ├── useProducts.ts  · useProduct.ts
    │       ├── useCheckpoints.ts · useIncidents.ts
    │       ├── useGeoLocations.ts
    │       ├── useActor.ts     · useActors.ts
    │       ├── useNotifications.ts
    │       ├── useConfig.ts    · useTraceRecords.ts
    │       └── queryKeys.ts
    ├── components/
    │   ├── shipments/          # UI del ciclo de vida de envíos
    │   ├── landing/            # Página pública de marketing
    │   ├── admin/              # Panel de administración + tablas
    │   ├── inspector/          # Vistas de auditoría para Inspector
    │   ├── modals/             # Modales reutilizables
    │   ├── common/             # WalletConnect, botones, inputs
    │   └── layout/             # Navbar, Footer, Sidebar
    ├── routes/
    │   ├── router.tsx
    │   └── layouts/
    │       ├── RootLayout.tsx
    │       ├── ProtectedLayout.tsx        # wallet + rol aprobado
    │       └── AdminProtectedLayout.tsx   # solo wallet de autoridad
    ├── stores/
    │   ├── useWalletStore.ts
    │   └── useUIStore.ts
    └── interfaces/             # Tipos TypeScript para todas las entidades
```

### Mapa de Rutas

```
/                          → LandingPage (público)
/request-role              → RequestRolePage (requiere wallet)
/dashboard                 → DashboardPage (requiere rol aprobado)
/dashboard/shipment/:id    → ShipmentDetailPage
/admin                     → AdminDashboardPage (solo authority)
*                          → NotFoundPage
```

### Conexión de Wallet

```
Wallet Standard (auto-detect) → Phantom · Solflare · Backpack
     ↓
WalletAdapter (wallet-adapter-react)
     ↓
AnchorProvider(connection, wallet, { preflightCommitment: 'confirmed' })
     ↓
Program<TrazabilitySol>(idl, programId, provider)
```

**Flujo de firma de transacciones:**
1. El hook llama `program.methods.instruction(args).accounts({...}).transaction()`
2. `sendAndConfirmTx(provider, tx)` firma via `wallet.signTransaction()`
3. Envía con `connection.sendRawTransaction()` y `{ skipPreflight: false }`
4. Espera confirmación en commitment `confirmed`
5. Éxito → invalidación del caché React Query + creación de notificación

### Variables de Entorno

```bash
# .env
VITE_SOLANA_NETWORK=localnet          # localnet | devnet | mainnet-beta
VITE_RPC_URL=http://127.0.0.1:8899    # Endpoint RPC de Solana
VITE_API_BASE_URL=http://localhost:3001
VITE_API_KEY=<hex-api-key>
```

### Desarrollo

```bash
cd trazability-frontend
npm install
npm run dev       # http://localhost:5173
npm run build     # bundle de producción
npm run preview   # preview del build de producción
```

---

## 3. Backend — NestJS

### Descripción

API NestJS ligera que actúa como firmante con privilegio de autoridad para el registro de productos. Usa el keypair de autoridad del programa server-side para enviar transacciones on-chain — acciones que no se pueden confiar a wallets de navegador arbitrarios. También gestiona notificaciones y provee ingesta asíncrona masiva de productos via un job queue con Bull/Redis.

### Stack Técnico

| Categoría | Tecnología |
|---|---|
| Framework | NestJS 11 + Express |
| Lenguaje | TypeScript 5.7 |
| ORM | TypeORM 0.3 |
| Base de datos | PostgreSQL 16 |
| Cola | BullMQ 5 (Redis 7-alpine) |
| Validación | class-validator + class-transformer |
| Solana | Anchor 0.32.1 · @solana/web3.js 1.98 |
| Infraestructura | Docker Compose |

### Arquitectura de Módulos

```
products-backend/
└── src/
    ├── main.ts                  # Bootstrap, puerto 3001
    ├── app.module.ts            # Módulo raíz
    ├── common/
    │   └── middleware/
    │       ├── api-key.middleware.ts       # Validación header x-api-key
    │       └── api-key-only.middleware.ts  # Variante estricta
    ├── solana/
    │   ├── solana.service.ts    # Cliente Anchor, firmante authority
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

### API REST

Todos los endpoints requieren el header `x-api-key`.

#### Productos

| Método | Ruta | Descripción |
|---|---|---|
| `POST` | `/products` | Registra un producto on-chain (síncrono) |
| `POST` | `/products/bulk` | Encola registro masivo de productos (asíncrono) |
| `GET` | `/products` | Obtiene todas las cuentas `Product` de la chain |

**`POST /products`** — Registro directo:
```json
{
  "name": "Widget A",
  "price": 1500,
  "description": "Widget industrial",
  "quantity": 100,
  "sku": "WGT-001",
  "purchaseDate": "2025-01-15",
  "isIot": false
}
```

**`POST /products/bulk`** — Encola jobs con reintentos (3 intentos, backoff exponencial):
```json
{
  "products": [ { "...misma estructura..." } ]
}
```

#### Notificaciones

| Método | Ruta | Descripción |
|---|---|---|
| `POST` | `/notifications` | Crea notificación asociada a una wallet |
| `GET` | `/notifications?wallet=<pubkey>` | Obtiene todas para esa wallet |
| `PUT` | `/notifications/:id/read` | Marca una como leída |
| `PUT` | `/notifications/read-all` | Marca todas como leídas para la wallet |

### SolanaService

```typescript
// Lee el keypair desde SOLANA_KEYPAIR_PATH (~/.config/solana/id.json)
// Construye AnchorProvider con el keypair de autoridad como firmante
// Expone:
solanaService.registerProduct(dto)  // → tx on-chain + txSignature en DB
solanaService.getProducts()         // → todas las Product PDAs
solanaService.checkRpcHealth()      // → lanza error si RPC no disponible
```

Cada llamada a `createProduct` y `bulkCreateProducts` invoca `ensureRpcAvailable()` antes de intentar escrituras on-chain.

### Schema de Base de Datos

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

### Seguridad

| Mecanismo | Detalle |
|---|---|
| API Key | Todas las rutas requieren `x-api-key` coincidente con `API_KEY` del entorno |
| Authority Keypair | Archivo server-side, nunca expuesto a clientes |
| CORS | Habilitado — restringir al origen del frontend en producción |
| Validación de entrada | DTOs con `class-validator` en todos los endpoints |
| Reintentos de jobs | Bull backoff exponencial, máx. 3 intentos, jobs fallidos preservados |

### Infraestructura (Docker Compose)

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

### Variables de Entorno

```bash
# .env
PORT=3001
API_KEY=<secret-hex-key>

# Solana
SOLANA_RPC_URL=http://127.0.0.1:8899
SOLANA_PROGRAM_ID=6dVYDdA9ouzTsHTbXW8cbYGF9MRq684SZtUpne9hR2sU
ADMIN_WALLET=<program-authority-pubkey>
SOLANA_KEYPAIR_PATH=/Users/<user>/.config/solana/id.json

# Base de datos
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

### Desarrollo

```bash
cd products-backend

# Iniciar infraestructura
docker-compose up -d

# Instalar y ejecutar
npm install
npm run start:dev     # modo watch, puerto 3001

# Build de producción
npm run build
npm run start:prod
```

---

## 4. Guía de Despliegue

### El script `deploy.sh`

El repositorio incluye `deploy.sh`, un script de despliegue completo que **no solo despliega el programa, sino que también lo inicializa automáticamente** tras el deploy — eliminando el paso manual de ejecutar `initialize`. El script ejecuta la siguiente secuencia de forma autónoma:

```
1. Detectar sistema operativo
2. Verificar dependencias del sistema (build-essential, libudev-dev, etc.)
3. Verificar herramientas CLI (rustc, cargo, solana, solana-keygen, anchor, node)
4. Si falta alguna herramienta → ofrecer instalación con el instalador oficial
5. Verificar que Node.js esté disponible (requerido para el paso de inicialización)
6. Validar salud del endpoint RPC (getHealth → debe responder "ok")
7. Verificar balance de la wallet
8. anchor build
9. anchor deploy
10. Inicializar el ProgramConfig on-chain (ejecuta initialize() con el keypair de autoridad)
```

#### Detección de SO y compatibilidad

El script detecta automáticamente el entorno y adapta su comportamiento:

| SO detectado | Comportamiento |
|---|---|
| macOS | Verifica Xcode Command Line Tools, ofrece abrirlos si faltan |
| Linux (Debian/Ubuntu) | Verifica e instala `build-essential`, `libudev-dev`, `llvm`, `libclang-dev`, `protobuf-compiler`, `openssl-dev` |
| Linux (RHEL/Fedora) | Verifica e instala grupos `c-development`, `development-tools` + `openssl-devel` |
| WSL (Debian/Ubuntu) | Igual que Linux Debian + advertencia de usar binarios nativos WSL |
| WSL (RHEL/Fedora) | Igual que Linux RPM + advertencia de binarios nativos |
| Git Bash | Advierte incompatibilidades, recomienda usar WSL2, no instala automáticamente |

#### Verificación e instalación de herramientas

Si `rustc`, `cargo`, `solana`, `solana-keygen` o `anchor` no están instalados, el script ofrece instalarlos en un solo paso usando el **instalador oficial de Solana** (que incluye Rust + Solana CLI + Anchor juntos):

```bash
curl --proto '=https' --tlsv1.2 -sSfL https://solana-install.solana.workers.dev | bash
```

Se instala solo con confirmación explícita del usuario (`y/N`). Tras la instalación, el script recarga el PATH y verifica que todas las herramientas sean accesibles antes de continuar.

Para Node.js, el script usa el instalador oficial según plataforma:
- **macOS**: `fnm` (Fast Node Manager) → Node.js 24 LTS
- **Linux/WSL Debian**: NodeSource `setup_24.x`
- **Linux/WSL RPM**: NodeSource `rpm.nodesource.com/setup_24.x`

#### Validación del RPC antes de cualquier acción

El script realiza un health check del endpoint RPC **antes de compilar o desplegar**. Si el nodo no responde con `"ok"`, el script se detiene sin ejecutar `anchor build` ni gastar SOL:

```bash
# El health check falla → no se ejecuta ninguna acción
[ERROR] RPC node is NOT healthy.
[ERROR]   URL    : https://api.devnet.solana.com
[ERROR]   Cluster: devnet
[ERROR] Script stopped. No build or deploy was executed. No SOL was spent.
```

#### Gate de seguridad para mainnet

Si el RPC apunta a mainnet-beta, el script exige confirmación explícita escribiendo `yes`:

```bash
[WARN] You are about to deploy to MAINNET-BETA.
  Type 'yes' to confirm: _
```

#### Inicialización automática post-deploy

Tras el deploy exitoso, el script ejecuta la instrucción `initialize()` del programa usando Node.js + `@coral-xyz/anchor` con el keypair de autoridad. Si el programa ya fue inicializado previamente (la PDA ya existe), lo detecta y lo omite sin error — el script es **idempotente**:

```bash
[INFO]  Initializing program with admin wallet <pubkey>...
[INFO]  Program ID: 6dVYDdA9ouzTsHTbXW8cbYGF9MRq684SZtUpne9hR2sU
Program already initialized — skipping.   # si ya existe
[OK]    Program initialized with admin wallet <pubkey>.   # si es primera vez
```

#### Uso

```bash
# Dar permisos de ejecución (solo la primera vez)
chmod +x deploy.sh

# Localnet
./deploy.sh --url http://127.0.0.1:8899

# Devnet
./deploy.sh -u https://api.devnet.solana.com

# Devnet con keypair personalizado
./deploy.sh -u https://api.devnet.solana.com -w ~/mi-keypair.json

# Mainnet (pedirá confirmación)
./deploy.sh -u https://api.mainnet-beta.solana.com -w ~/mi-keypair.json

# Opciones completas
./deploy.sh --url <rpc> --wallet <path> --program <name> --timeout <segundos>
```

| Opción | Default | Descripción |
|---|---|---|
| `-u` / `--url` | — (requerido) | Endpoint RPC del cluster |
| `-w` / `--wallet` | `~/.config/solana/id.json` | Path al keypair JSON |
| `-p` / `--program` | `trazability_sol` | Nombre del programa Anchor |
| `-t` / `--timeout` | `10` | Timeout del health check en segundos |

---

### Despliegue Paso a Paso

#### Prerrequisitos mínimos

> Si no tenés las herramientas instaladas, el script `deploy.sh` las instala automáticamente. Podés saltearte esta sección y dejar que el script se encargue.

| Herramienta | Versión | Propósito |
|---|---|---|
| Rust + Cargo | 1.70+ | Compilar el programa Solana |
| Solana CLI | 1.18+ | Gestión de keypairs, interacción con cluster |
| Anchor CLI | 0.32.1 | Build, test, deploy del programa |
| Node.js | 18+ | Frontend + Backend + inicialización del programa |
| Docker + Compose | Latest | PostgreSQL + Redis |

#### Paso 1 — Generar keypair (si es necesario)

```bash
solana-keygen new --outfile ~/.config/solana/id.json
solana airdrop 2   # solo en localnet o devnet
```

#### Paso 2 — Compilar y desplegar el programa

```bash
# Con el script (recomendado) — también inicializa automáticamente
./deploy.sh --url http://127.0.0.1:8899          # localnet
./deploy.sh -u https://api.devnet.solana.com      # devnet

# Manual (si preferís control total)
solana-test-validator &   # solo para localnet
anchor build
anchor deploy
# Inicializar manualmente (solo la primera vez)
ANCHOR_WALLET=~/.config/solana/id.json ANCHOR_PROVIDER_URL=http://127.0.0.1:8899 \
  anchor run initialize
```

#### Paso 3 — Backend

```bash
cd products-backend
cp .env.example .env        # completar con tus valores
docker-compose up -d        # levanta postgres + redis
npm install
npm run start:dev
```

#### Paso 4 — Frontend

```bash
cd trazability-frontend
cp .env.example .env        # configurar VITE_RPC_URL y VITE_API_BASE_URL
npm install
npm run dev                 # desarrollo: http://localhost:5173
npm run build               # build de producción
```

#### Paso 5 — Verificar

1. Abrir `http://localhost:5173`
2. Conectar la wallet (Phantom / Solflare)
3. Ir a `/request-role` y solicitar un rol
4. Abrir el panel Admin para aprobar el rol
5. Crear un envío y observar el ciclo de vida completo

### Referencia de Redes

| Red | `VITE_SOLANA_NETWORK` | `VITE_RPC_URL` / `SOLANA_RPC_URL` |
|---|---|---|
| Localnet | `localnet` | `http://127.0.0.1:8899` |
| Devnet | `devnet` | `https://api.devnet.solana.com` |
| Mainnet | `mainnet-beta` | `https://api.mainnet-beta.solana.com` |

> Para producción, reemplazar las URLs públicas de RPC con un proveedor privado (Helius, QuickNode, Triton) para evitar rate limiting.

---

## Licencia

Custom Non-Commercial License
Copyright (c) 2026 Mauro Lentini
Permission is granted to use, copy, modify, and distribute this software for non-commercial purposes only.
Commercial use of this software is strictly prohibited without explicit written permission from the author.
