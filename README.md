# Steady

**Weekly guidance for recovery and load.**

Steady is a local-first Progressive Web App that helps you determine your weekly training state using a green-orange-red model. It is designed for adults managing training load alongside work, family, and limited recovery margin.

This is not a fitness dashboard. It is a decision-support tool for weekly load management.

## Core idea

Each week gets a color:

- **Green** — there is margin. Train normally (2 sessions + easy movement + walks).
- **Orange** — margin is getting thin. Reduce to 1 session + easy movement. Protect recovery.
- **Red** — recovery first. Walk. Rest. One gentle session at most, only if it helps.

The classification comes from two sources:
1. **Imported data** — sleep scores, activity logs, heart rate (from CSV, text file, or Garmin Connect)
2. **Weekly check-in** — a short set of questions about energy, fatigue, pressure, and how training feels

Every recommendation explains why. No black boxes.

## Quick start

```bash
cd steady
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). The app works entirely locally — no account, no backend, no data leaving your device.

To see the app with data, go to **Settings > Load sample data (4 weeks)**.

## Stack

| Layer | Technology |
|-------|-----------|
| Framework | Next.js 16 (App Router) |
| Language | TypeScript (strict) |
| Styling | Tailwind CSS v4 + shadcn/ui |
| State | Zustand (UI state only) |
| Storage | Dexie.js (IndexedDB, local-first) |
| Charts | Recharts |
| Validation | Zod v4 |
| Parsing | Papa Parse |
| Testing | Vitest + React Testing Library |
| PWA | Web App Manifest + Service Worker |

## Architecture

```
src/
├── domain/              # Pure business logic — zero framework deps
│   ├── models/          # Zod schemas + TypeScript types
│   ├── engine/          # Week classification engine
│   ├── rules/           # 11 individual signal rules
│   ├── recommendations/ # Weekly plan generator
│   └── parsers/         # CSV + text file parsers
├── infrastructure/      # Data layer
│   ├── db/              # Dexie database + repositories
│   ├── providers/       # DataProvider interface (File, Garmin)
│   └── export/          # JSON export/import
├── app/                 # Next.js App Router (single page)
├── components/          # React UI components
├── hooks/               # useLiveQuery wrappers, classification hook
├── stores/              # Zustand (ephemeral UI state)
└── lib/                 # Utilities, feature flags, seed data
```

**Key design decision:** The `domain/` layer has no React, no Dexie, no Next.js imports. It can be extracted and reused in a native iOS app by translating Zod schemas to Swift types.

**State management:** Zustand holds only ephemeral UI state (active tab, wizard step). All persistent data lives in Dexie via the repository pattern. Reactive UI updates come from `useLiveQuery` (dexie-react-hooks).

## Classification engine

The engine runs 11 rules against the week's data and check-in:

| Rule | Source | Orange trigger | Red trigger |
|------|--------|---------------|-------------|
| Sleep score | Imported | Avg 60-65 | Avg < 60 |
| Sleep debt | Imported | > 2h accumulated | > 4h accumulated |
| Morning energy | Check-in | Score 3 | Score 4-5 |
| Resistance to intensity | Check-in | Score 3 | Score 4-5 |
| Work pressure | Check-in | Score 3 | Score 4-5 |
| Life/family pressure | Check-in | Score 3 | Score 4-5 |
| Lingering fatigue | Check-in | Score 3 | Score 4-5 |
| Irritability | Check-in | Score 3 | Score 4-5 |
| Training felt heavy | Check-in | Yes | - |
| Resting HR | Imported | +5 bpm | +10 bpm |
| Severe fatigue override | Check-in | - | Fatigue 5 + Energy 5 |

**Aggregation:** Red if 3+ red signals OR severe fatigue override. Orange if 2+ orange signals. Green otherwise.

Each signal has a human-readable explanation. The "Why this week is orange" panel shows every active signal.

## Data import

The app accepts CSV and TSV files with flexible column mapping:

1. Upload a file
2. Auto-detected column mappings are shown (fuzzy matching against 14 known field aliases)
3. Adjust mappings manually if needed
4. Preview the parsed data with validation warnings
5. Import

Supported data sources:
- Garmin Connect CSV export
- Apple Health CSV export
- Any CSV/TSV with date + sleep or activity columns

## PWA / iOS

The app is installable on iOS as a home screen web app:
1. Open in Safari
2. Tap Share > Add to Home Screen
3. Launch from home screen (runs in standalone mode)

## Garmin Connect integration

Garmin integration is scaffolded behind a feature flag. It requires:
1. Approved Garmin developer access (developer.garmin.com)
2. OAuth 1.0a credentials
3. `NEXT_PUBLIC_GARMIN_ENABLED=true` in `.env.local`

The app is fully functional without Garmin. Use CSV export from Garmin Connect instead.

## Testing

```bash
npm test          # Run all tests
npm run test:watch # Watch mode
```

114 tests covering:
- All 11 classification rules
- Classification engine aggregation
- Data completeness calculation
- CSV parser + field mapping
- Row transformation + date parsing
- Text/TSV file detection
- Data validators

## Privacy

- All data stored locally in IndexedDB
- No account creation required
- No analytics, no tracking
- No data leaves the device unless you export it
- Full JSON export/import for backup

## Design principles

- First determine the week color, then recommend what to do
- The system must be explainable, not a black box
- Walking has explicit value, not "non-training"
- One session per week is a replaceable bonus, not core
- Easy runs must stay easy
- Strength/mobility can replace intensity, not just be added on top
- This is not about reduced ambition. It is about realistic load capacity in a full life
