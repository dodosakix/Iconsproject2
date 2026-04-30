# CareScribe

AI-powered patient voice journal and clinical pre-visit summary demo. Built with Next.js 14, TypeScript, Tailwind CSS, Recharts, and OpenAI.

CareScribe sits at the intersection of two ideas:

1. A **patient-facing voice journal** that captures symptoms between visits, with an AI gap-check that asks follow-up questions when standard fields are missing.
2. A **doctor-facing standardized pre-visit chart** that renders every patient in the same format with red-flag alerts and trend charts, plus a live visit ambient scribe.

## Demo features

### Patient
- **Daily check-in** with a large mic button and friendly reminder card.
- **Voice journal** with live transcription via the Web Speech API, AI-driven follow-up questions if the patient missed standard intake fields (severity, duration, location, triggers, associated symptoms, medication adherence).
- **Quick vitals** entry: pain (0–10), mood (emoji 1–5), sleep, BP, glucose, weight.
- **History** with day-grouping and type filters.
- **Pre-visit brief** generation rolled up into the standardized §3 schema.

### Doctor
- **Standardized chart** in the exact required order: Patient Snapshot → Since Last Visit → Current Concerns → Clinical Alerts → Visit Transcript Summary → Trend Dashboard.
- **Red-flag detection** (chest pain, shortness of breath, suicidal ideation, severe headache, stroke symptoms, etc.).
- **Trend Dashboard** with Recharts: BP, glucose, pain, mood, sleep, weight.
- **Live visit scribe** that turns a physician–patient transcript into Chief Complaint / HPI / Relevant History / Assessment / Plan.

### Demo data
On first load, the app seeds itself with **Maya Chen, 21**, a college student with mild persistent asthma. Her timeline includes a red-flag night ("woke up at 3am with severe chest tightness, hard to breathe, used my inhaler twice"), so the Clinical Alerts section visibly fires and the trend charts render meaningfully.

## Run it

```bash
npm install
cp .env.local.example .env.local   # optional — fill in OPENAI_API_KEY to use real LLM
npm run dev
```

Then open http://localhost:3000.

The role switcher in the top-right toggles between **Patient** and **Doctor** views.

## OpenAI vs mocks

The app calls three server-side endpoints, each of which:

1. Calls `gpt-4o-mini` (override with `OPENAI_MODEL`) in JSON mode if `OPENAI_API_KEY` is set.
2. Falls back to a **deterministic mock** that produces schema-compliant output if the key is missing or the call fails.

This means the demo works with **zero setup**, but the moment you add a key to `.env.local` and restart, every AI feature switches to live LLM output. Each AI-derived UI surface labels its source (`AI source: OpenAI` vs `Mock`).

| Endpoint | Used by | System prompt |
| --- | --- | --- |
| `POST /api/ai/gap-check` | Voice journal follow-ups | `lib/ai/prompts.ts → GAP_CHECK_SYSTEM` |
| `POST /api/ai/pre-visit-summary` | Patient brief + Doctor chart | `lib/ai/prompts.ts → PRE_VISIT_SYSTEM` |
| `POST /api/ai/visit-scribe` | Live visit scribe | `lib/ai/prompts.ts → VISIT_SCRIBE_SYSTEM` |

## Browser support

The voice features use the Web Speech API, which works best in **Chrome, Edge, and Safari** on desktop and recent iOS/Android. In unsupported browsers the app falls back to a textarea so every feature is still usable.

## Project structure

```
app/
  api/ai/{gap-check,pre-visit-summary,visit-scribe}/route.ts   # server-side AI routes
  page.tsx              # patient home / daily check-in
  onboarding/           # patient profile setup
  journal/              # voice journal + gap-check
  vitals/               # quick vitals entry
  history/              # entry log
  brief/                # patient pre-visit brief
  doctor/               # doctor chart (standardized format)
  visit/                # live visit scribe
components/             # AppShell, MicButton, BriefView, TrendChart, etc.
hooks/useSpeechRecognition.ts
lib/
  types.ts              # Patient, LogEntry, Brief schemas
  store.ts              # localStorage persistence
  seed.ts               # Maya Chen + 10 days of seed entries
  ai/
    openai.ts           # OpenAI client + JSON mode helper
    prompts.ts          # system prompts (verbatim from spec §6)
    mocks.ts            # deterministic fallback responders
```

## What's intentionally out of scope

- Real EHR integration (Epic, Cerner, etc.)
- HIPAA-grade backend (storage is browser-local for the demo)
- Authentication
- Native push notifications (a daily in-app card is used instead)

## Disclaimer

This is a demo. CareScribe does not provide medical advice and does not replace a clinician. In an emergency, call 911.
