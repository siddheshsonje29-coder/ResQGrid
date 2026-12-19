<div align="center">

# ResQGrid

### Smart Disaster Infrastructure Dependency Analyzer

**"Predict. Protect. Prevent Cascading Failures."**

[![Problem Statement](https://img.shields.io/badge/Problem%20Statement-DIS04-00D4FF?style=for-the-badge)](https://github.com)
[![Demo Mode](https://img.shields.io/badge/Demo%20Mode-Offline%20Ready-22C55E?style=for-the-badge)](#quick-start)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.7-3B82F6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![React](https://img.shields.io/badge/React-18.3-61DAFB?style=for-the-badge&logo=react&logoColor=0B1220)](https://react.dev/)
[![Express](https://img.shields.io/badge/Express-4.21-F59E0B?style=for-the-badge&logo=express&logoColor=white)](https://expressjs.com/)

*An interactive, simulation-based disaster resilience platform that models infrastructure dependencies, predicts cascading failures deterministically, explains node-level impacts, and prioritizes recovery operations.*

</div>

---

> **Simulation Disclaimer:** ResQGrid is a disaster preparedness and infrastructure resilience simulation prototype developed for official problem statement **DIS04**. All infrastructure data, geographic coordinates, outages, impact analyses, and recovery rankings are **fictional**. This application is **not** intended for actual emergency navigation, live evacuation instructions, response coordination, or real-world operational decision-making.

---

## Table of Contents

- [The Problem & Solution](#the-problem--solution)
- [Core Features](#core-features)
- [System Architecture](#system-architecture)
- [Nova City Fictional Dataset](#nova-city-fictional-dataset)
- [Deterministic Simulation Algorithm](#deterministic-simulation-algorithm)
- [Quick Start](#quick-start)
- [Environment Variables](#environment-variables)
- [REST API Reference](#rest-api-reference)
- [Project Structure](#project-structure)
- [Verification & Testing](#verification--testing)
- [2–3 Minute Hackathon Demo Script](#23-minute-hackathon-demo-script)
- [Deployment](#deployment)
- [Screenshots](#screenshots)
- [Security & Limitations](#security--limitations)

---

## The Problem & Solution

Urban essential services do not fail in isolation. A fault at a single high-voltage substation can ripple into electricity distribution rings, water treatment plants, pressurized pumping stations, hospitals, cellular backhaul towers, emergency dispatch centers, and rail networks within minutes.

**ResQGrid (DIS04)** turns opaque, interconnected infrastructure maps into clear, actionable preparedness intelligence:

- **Predict** multi-level cascading impacts using a repeatable, graph-based BFS propagation engine—never random visual effects.
- **Explain** *why* every affected node is impacted with grounded AI reports (Gemini / OpenAI) or a reliable deterministic local analysis engine.
- **Prioritize** simulated recovery sequences based on criticality, blast radius, cascade depth, dependency strength, and backup redundancy—then verify resilience gains interactively.

---

## Core Features

| Module | What It Does |
| --- | --- |
| **Overview Dashboard** | Live simulation KPIs (total, operational, potentially affected, critical at risk, active simulations, resilience score), Recharts health donut & sector bar charts, interactive network preview, critical alerts, recent history, and quick scenario launcher. |
| **Infrastructure Digital Twin** | Interactive **React Flow** dependency graph + **Leaflet (OpenStreetMap)** simulated geographic view. Supports zoom/pan, node search, category & status filters, solid high-contrast toggle pills (*Affected Only*, *Critical Only*, *Criticality Layer*, *Edge Labels*), layout reset, animated wave propagation (`L0 → L3+`), and a slide-in details panel. |
| **Disaster Scenario Center** | 6 predefined fictional scenarios with customizable initial outage node, compound outage toggle, severity controls (`low`, `moderate`, `high`, `severe`), progress indicator, vulnerability assumptions, and full BFS propagation sequence log. |
| **Impact Intelligence & Analytics** | Recharts category impact, cascade depth, and structural vulnerability rankings; grounded 7-section structured report (**A–G**: Disaster Overview, Infrastructure Impact, Cascading Failure Analysis, Critical Infrastructure, Resilience Assessment, Recovery Priorities, Uncertainty Analysis); searchable **Node-by-Node Impact Explanations**; and **Export JSON** report download. |
| **Recovery Prioritization Engine** | Transparent priority ranking with Recharts bar chart and live recovery simulation controls: mark individual assets **In Progress** / **Restore** / **Revert**, or use **`Restore #1 Priority`** and **`Restore All`** to recalculate network resilience instantly. |
| **Scenario History & Comparison** | Persists simulation snapshots in browser `localStorage` (with optional backend mirror). Reopen past reports, compare any two runs side by side, reset active runs, or clear demo history with confirmation. |
| **Demo Mode & Guided Walkthrough** | One-click **`LOAD DEMO SCENARIO`** (*Major Power Substation Failure — Smart City*) plus a 6-step interactive walkthrough bar and an in-app **`How to Use ResQGrid`** modal with a live demo progress checklist. |
| **Responsive & Accessible UI** | Dark (default Midnight Navy) and high-contrast Light mode toggle switch (`role="switch"`, `aria-checked`), responsive layouts from mobile to widescreen, keyboard `Escape` dismissal, focus rings, toast notifications, and React error boundary. |

---

## System Architecture

Both the frontend and backend share the exact same deterministic TypeScript engine under `src/core/`, guaranteeing identical simulation outcomes in offline Demo Mode and full-stack server mode.

```mermaid
flowchart LR
    subgraph Client["React + TypeScript Frontend"]
        UI["7 Pages + How-to-Use Modal + Guided Tour"]
        Graph["React Flow Digital Twin & Leaflet Geo Map"]
        Charts["Recharts Analytics & Reports"]
        Ctx["SimulationContext + localStorage History"]
    end

    subgraph Core["Shared Deterministic Core (src/core/)"]
        Data["Nova City Dataset (22 Nodes, 36 Edges, 6 Scenarios)"]
        Engine["BFS Cascade Propagation & Recovery Ranking"]
        LocalAI["Deterministic Local Report Generator"]
    end

    subgraph Server["Express + TypeScript API (server/)"]
        API["REST API (/api/health, /simulations, /ai/analyze)"]
        AISvc["AI Service (12s Timeout + Key Validation)"]
        ExtAI["Optional Gemini / OpenAI API"]
    end

    UI --> Ctx
    Graph --> Ctx
    Charts --> Ctx
    Ctx --> Engine
    Ctx --> LocalAI
    Engine --> Data
    Ctx -->|Optional live sync / AI upgrade| API
    API --> Engine
    API --> AISvc
    AISvc --> ExtAI
    AISvc -->|Automatic fallback| LocalAI
```

---

## Nova City Fictional Dataset

**Nova City — ResQGrid Simulation Environment** models **22 interconnected infrastructure nodes** across **8 categories** and **36 directed dependency edges**:

- **Electricity:** North Grid Power Substation, East Harbor Backup Substation, Electricity Distribution Network
- **Water:** Riverview Water Treatment Plant, Central Water Pumping Station, Highland Water Reservoir
- **Healthcare:** Nova General Hospital, Eastside Trauma Clinic
- **Transport:** Automated Traffic Control System, Central Railway Station, Metro Bus Transit Depot
- **Communication:** Metro Core Data Center, Central Communication Tower, Metro Fiber Exchange Hub, South Relay Communication Tower
- **Emergency Services:** Emergency Response Center, Fire & Rescue Station HQ
- **Fuel & Logistics:** Central Fuel Distribution Center, North Emergency Fuel Depot
- **Municipal Ops:** Municipal Operations Center, Civic Shelter Logistics Hub, Public Alert Broadcast Center

### Predefined Disaster Scenarios

| Scenario | Default Initial Node(s) | Default Severity | Primary Vulnerability |
| --- | --- | --- | --- |
| **Major Power Substation Failure** *(Demo)* | North Grid Power Substation | `high` | Electricity, water, healthcare, comms, and rail cascade |
| **Urban Flooding** | Riverview Water Treatment Plant | `high` | Pumping, hospital water main, reservoir, and hydrants |
| **Severe Storm** | Electricity Dist. + Comm Tower Alpha | `severe` | Compound grid & wireless dispatch disruption |
| **Communication Network Disruption** | Central Communication Tower | `high` | Emergency dispatch, public alerts, and telemetry |
| **Water Supply Failure** | Central Water Pumping Station | `moderate` | Hospital pressure and firefighting reserves |
| **Multi-Infrastructure Disruption** | Power Substation + Fuel Hub | `severe` | Standby generator fuel depletion under grid loss |

---

## Deterministic Simulation Algorithm

ResQGrid uses a transparent, repeatable multi-wave BFS graph model rather than random state changes.

1. **Seed Level 0:** Initial outage node(s) start at `simulated_outage` (exposure `0.96`). Restored nodes are isolated (`restored`) and do not propagate downstream stress.
2. **Weighted Edge Propagation:** For each directed edge `u → v`:
   $$\text{rawSignal} = \text{exposure}_u \times \text{strength} \times (1 - \text{edgeRedundancy}) \times \text{severityMult} \times \text{categoryMult}$$
   - If $\text{rawSignal} < \text{propagationThreshold}$, the link is flagged **buffered by redundancy** and halts propagation.
   - Otherwise, the signal passes through the target node's backup redundancy buffer:
     $$\text{dampedSignal} = \text{rawSignal} \times (1 - \text{targetRedundancy} \times 0.48)$$
3. **Noisy-OR Compound Exposure:** Multiple active upstream edges hitting the same target node combine cleanly:
   $$E_v = 1 - \prod_{e \in \text{activeIn}(v)} (1 - s_e)$$
4. **Status Classification:** Combines effective exposure, `impactWeight`, and `criticalityScore` to classify each node as `operational`, `potentially_affected`, `critical_risk`, `simulated_outage`, `recovery_in_progress`, or `restored`.
5. **Recovery Priority Score (`10–99`):** Weighted composite of:
   - Criticality score (`28%`)
   - Downstream affected blast radius (`24%`)
   - Current simulated impact (`18%`)
   - Direct dependent count (`12%`)
   - Cascade depth urgency (`10%`, prioritizing root `L0`–`L1` hubs)
   - Low redundancy vulnerability (`5%`)
   - Recovery complexity quick-win bonus (`3%`)

**Verified Demo Benchmark (*Major Power Substation Failure — High Severity*):**
- Baseline Resilience: **`84 / 100`** → Post-outage Resilience: **`37 / 100`**
- Impacted Nodes: **`14 / 22`** (`1` outage, `9` critical risk, `4` potentially affected) across **`3` cascade levels**
- Top Recovery Priorities: `#1 North Grid Power Substation (96)`, `#2 Electricity Distribution Network (77)`, `#3 Central Communication Tower (72)`
- Restoring the root substation immediately rebounds simulated resilience to **`85 / 100`**.

---

## Quick Start

### Prerequisites
- **Node.js** `18+` (verified on `v24.16.0`)
- **npm** `9+`

### 1. Install Dependencies
```bash
npm install
```

### 2. Optional Environment Configuration
Copy `.env.example` to `.env` only if you want to connect an optional AI API key or MongoDB URI. **Demo Mode works fully with zero keys.**
```bash
cp .env.example .env
```

### 3. Run Locally

**Option A — Single-Origin Full-Stack Mode (Recommended on locked-down Windows systems):**
Builds the frontend with `esbuild` + `tailwindcss` and serves both the UI and Express API on **`http://localhost:3001`**.
```bash
npm run start:local
```

> **Note:** On Windows environments with strict Application Control policies that block Rollup's unsigned native binary (`@rollup/rollup-win32-x64-msvc`), `npm run start:local` and `npm run build:web` bypass Rollup entirely using `esbuild` and `tailwindcss` CLI.

**Option B — Standard Vite Development Mode (Linux / macOS / WSL / unrestricted Windows):**
```bash
# Terminal 1 — Frontend dev server (http://localhost:5173)
npm run dev

# Terminal 2 — Express API server (http://localhost:3001, proxied via /api)
npm run dev:server
```

---

## Environment Variables

| Variable | Required | Default | Description |
| --- | --- | --- | --- |
| `PORT` | No | `3001` | Express API / full-stack server port |
| `NODE_ENV` | No | `development` | Runtime mode |
| `GEMINI_API_KEY` | No | — | Optional server-side Google Gemini API key |
| `GEMINI_MODEL` | No | `gemini-2.0-flash` | Gemini model used for grounded analysis |
| `OPENAI_API_KEY` | No | — | Optional server-side OpenAI API key |
| `OPENAI_MODEL` | No | `gpt-4o-mini` | OpenAI model used for grounded analysis |
| `MONGODB_URI` | No | — | Optional MongoDB Atlas connection string (demo uses `localStorage` + in-memory mirror) |

> API keys are strictly **server-side only** and are never bundled into frontend code. Placeholder values (e.g., `your_api_key`) are ignored safely, and external calls enforce a 12-second `AbortController` timeout with automatic fallback to `deterministic_local`.

---

## REST API Reference

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/api/health` | Service status, active AI provider (`gemini` \| `openai` \| `deterministic_local`), and database mode |
| `GET` | `/api/infrastructure` | Returns Nova City nodes, directed dependency edges, and baseline vulnerability ranking |
| `GET` | `/api/scenarios` | Lists all 6 predefined fictional disaster scenarios |
| `POST` | `/api/simulations/run` | Zod-validated simulation execution using the shared deterministic BFS engine |
| `POST` | `/api/ai/analyze` | Generates grounded 7-section impact report via Gemini/OpenAI or deterministic local fallback |
| `GET` | `/api/simulations/history` | Fetches in-memory session history mirror |
| `POST` | `/api/simulations/history` | Appends a simulation record (capped at latest 40) |
| `DELETE` | `/api/simulations/history` | Clears server-side demo history |

---

## Project Structure

```text
resqgrid-ai/
├── scripts/
│   └── build-web.mjs                 # esbuild + Tailwind production bundler (outputs to dist/)
├── server/
│   ├── index.ts                      # Express API + static dist/ SPA serving
│   └── aiService.ts                  # Grounded Gemini/OpenAI client with timeout & fallback
├── src/
│   ├── core/                         # Shared deterministic simulation logic
│   │   ├── types.ts                  # Domain & simulation TypeScript interfaces
│   │   ├── dataset.ts                # Nova City dataset (22 nodes, 36 edges, 6 scenarios)
│   │   ├── simulationEngine.ts       # Multi-wave BFS cascade engine & recovery ranking
│   │   ├── reportGenerator.ts        # Deterministic local 7-section report generator
│   │   └── simulationEngine.test.ts  # Vitest unit test suite
│   ├── components/
│   │   ├── layout/
│   │   │   ├── AppShell.tsx          # Collapsible sidebar, responsive header, theme switch, disclaimer
│   │   │   └── WalkthroughBar.tsx    # 6-step floating hackathon walkthrough bar
│   │   ├── graph/
│   │   │   ├── InfrastructureGraph.tsx     # React Flow interactive network canvas
│   │   │   ├── InfrastructureNodeCard.tsx  # Custom category-styled node card
│   │   │   └── GeoInfrastructureMap.tsx    # Leaflet OpenStreetMap simulated overlay
│   │   ├── ui/
│   │   │   ├── button.tsx            # Reusable button variants
│   │   │   ├── primitives.tsx        # Badge & Card primitives
│   │   │   └── ToastProvider.tsx     # Toast notification system
│   │   ├── CategoryIcon.tsx          # Sector-specific Lucide icon mapping
│   │   ├── ErrorBoundary.tsx         # Graceful runtime error fallback
│   │   ├── HowToUseModal.tsx         # Step-by-step guide & live demo checklist
│   │   └── InfrastructureDetailsPanel.tsx  # Slide-in node dependency inspector
│   ├── context/
│   │   └── SimulationContext.tsx     # Global simulation, animation, recovery, theme & history state
│   ├── lib/
│   │   ├── api.ts                    # Backend health/AI/history client with offline fallback
│   │   └── utils.ts                  # Status styling map & formatting helpers
│   ├── pages/
│   │   ├── OverviewDashboard.tsx     # KPIs, charts, preview graph, alerts & launcher
│   │   ├── DigitalTwinPage.tsx       # Full interactive graph/map workspace & filters
│   │   ├── DisasterSimulationsPage.tsx     # Scenario configurator & cascade timeline
│   │   ├── ImpactIntelligencePage.tsx      # Recharts analytics, report, node reasons & JSON export
│   │   ├── RecoveryPrioritiesPage.tsx      # Priority queue, Restore #1 / All & live recalculation
│   │   ├── ScenarioHistoryPage.tsx   # Persistence, reopen, 2-scenario comparison & cleanup
│   │   └── AboutPage.tsx             # Problem statement, architecture & disclaimer
│   ├── App.tsx                       # Root routing shell
│   ├── index.css                     # Dark & high-contrast Light theme styles + React Flow/Leaflet CSS
│   └── main.tsx                      # Entry point
├── .env.example
├── package.json
├── tailwind.config.js
├── tsconfig.app.json
├── tsconfig.server.json
└── vite.config.ts
```

---

## Verification & Testing

```bash
# Type-check frontend and backend
npx tsc -p tsconfig.app.json --noEmit
npx tsc -p tsconfig.server.json --noEmit

# Build standalone bundle (esbuild + Tailwind)
npm run build:web

# Run Vitest suite (requires unrestricted Rollup native binary)
npm test

# Standard Vite production build (Linux / macOS / WSL / unrestricted Windows)
npm run build
```

Verified checks in this workspace:
- Frontend TypeScript (`tsconfig.app.json`): **0 errors**
- Backend TypeScript (`tsconfig.server.json`): **0 errors**
- Standalone bundle (`scripts/build-web.mjs`): **Clean build to `dist/`**
- Deterministic engine assertions via `tsx`: **All passed** (22 nodes, 36 edges, 6 scenarios, exact determinism, multi-level cascades, severity scaling, recovery rebound, grounded report generation)
- Full-stack server smoke test on `http://localhost:3001`: `/`, `/assets/app.js`, `/assets/app.css`, `/api/health`, `/api/simulations/run`, and `/api/ai/analyze` all returning `200 OK`

---

## 2–3 Minute Hackathon Demo Script

1. **Overview Dashboard (20s):** Show baseline operational health (`84/100` resilience across 22 fictional Nova City nodes) and click **How to Use** to highlight the built-in onboarding checklist.
2. **Demo Cascade (40s):** Click **`LOAD DEMO SCENARIO`** — watch *Major Power Substation Failure* animate wave-by-wave (`L0 → L3`) across the **Infrastructure Digital Twin**.
3. **Node Inspection (25s):** Click **North Grid Power Substation** or **Nova General Hospital** to inspect upstream/downstream links, backup capacity, and toggle **Geo Map** vs. **Dependency Graph**.
4. **Impact Intelligence (30s):** Show the category/level Recharts graphs, the grounded 7-section report (noting the explicit engine badge), the **Node-by-Node Impact Explanations**, and **Export JSON**.
5. **Recovery Simulation (25s):** Open **Recovery Priorities** and click **`Restore #1 Priority`** to demonstrate live cascade isolation and resilience rebounding from `37` to `85/100`.
6. **Scenario Comparison (20s):** Launch *Communication Network Disruption*, open **Scenario History**, select both runs, and display the side-by-side comparison chart.

---

## Deployment

- **Single-Service Full Stack (Render / Railway / Fly.io):**
  - Build command: `npm install && npm run build:web`
  - Start command: `npx tsx server/index.ts`
  - Optional env vars: `GEMINI_API_KEY` or `OPENAI_API_KEY`
- **Static Frontend (Vercel / Netlify):**
  - Build command: `npm run build` (or `npm run build:web`)
  - Publish directory: `dist`
  - Runs seamlessly in offline Demo Mode without requiring backend secrets.

---

## Screenshots

> *Before final hackathon submission, add screenshots inside `docs/screenshots/` and link them below:*
- `docs/screenshots/overview-dashboard.png` — Overview Dashboard (Dark & Light Mode)
- `docs/screenshots/digital-twin-cascade.png` — React Flow Cascading Failure Propagation (`L0 → L3`)
- `docs/screenshots/impact-intelligence.png` — Analytics, Grounded Report & Node-by-Node Explanations
- `docs/screenshots/recovery-priorities.png` — Ranked Recovery Queue & Live Resilience Rebound
- `docs/screenshots/scenario-comparison.png` — Side-by-Side Scenario History Comparison

---

## Security & Limitations

- **No exposed secrets:** Optional LLM keys stay strictly on the Express backend.
- **No fabricated outputs:** AI prompts contain strict JSON grounding rules anchored exclusively to simulated node IDs, triggers, and metrics; any timeout, malformed JSON, or missing key falls back deterministically.
- **Static fictional assumptions:** Dependency weights, backup durations, and recovery hours represent illustrative weekday peaks. Real-world mutual-aid routing, dynamic weather shifts, and live utility telemetry are outside this prototype's scope.

---

<div align="center">

Built for **DIS04 — Smart Disaster Infrastructure Dependency Analyzer**  
*"Predict. Protect. Prevent Cascading Failures."*

</div>
