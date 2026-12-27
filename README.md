# AquaFarm AI

### Intelligent Aquaculture Decision-Support Platform

Designed for fish and prawn farmers, with a focus on Andhra Pradesh, India. AquaFarm AI brings pond records, water-quality interpretation, weather context, practical planning tools, and farmer-friendly AI into one Telugu- and English-accessible web application.

> **Implementation note:** This repository contains a single Gemini assistant and a deterministic fish advisory function. It does **not** currently contain separate `fishAgent.js`, `prawnAgent.js`, or `agentRegistry.js` modules. The agent section below documents the implemented architecture accurately rather than presenting planned agents as existing features.

<p align="center">
  <img src="public/aquafarm-mark.svg" alt="AquaFarm AI logo" width="140">
</p>

## Contents

- [Project overview](#project-overview)
- [Features](#features)
- [AI and species-aware advisory architecture](#ai-and-species-aware-advisory-architecture)
- [AI Voice Assistant](#ai-voice-assistant)
- [Technology stack and integrations](#technology-stack-and-integrations)
- [System architecture](#system-architecture)
- [Installation and setup](#installation-and-setup)
- [Environment variables](#environment-variables)
- [Project structure](#project-structure)
- [Safety, data status, and limitations](#safety-data-status-and-limitations)
- [Future enhancements](#future-enhancements)
- [Contributors](#contributors)

## Project overview

Aquaculture decisions depend on changing pond conditions, reliable records, timely weather information, and access to trustworthy local guidance. Farmers may have to piece these together from lab reports, notebooks, public portals, and informal advice.

AquaFarm AI is intended to make those workflows easier. Farmers can manage ponds and daily activities, record or analyze water-quality reports, compare results with species-specific reference ranges, view weather-related pond risks, and ask an AI assistant questions in English or Telugu. The application is a **decision-support tool**; it is not an autonomous farm manager, laboratory, or substitute for a qualified fisheries professional.

## Features

- **Farmer profiles and pond setup** — profile and pond forms support fish or shrimp culture, pond location, area, variety, stocking information, and notes. Authentication and optional SMS OTP delivery are implemented server-side.
- **Fish and prawn pond records** — farmers can manage multiple ponds and select the pond relevant to reports, records, and assistant conversations. Shrimp is the codebase's species value for prawn culture.
- **Water-quality reports** — enter report measurements manually, extract values from a report image with Gemini when configured, or use voice extraction. Extracted values can be reviewed before confirmation.
- **Water-quality analysis** — compare recorded measurements with reference ranges for the selected pond's species, view warnings and history, and request expert follow-up where warranted.
- **Daily activity and planning** — record feed, feeding response, mortality, water appearance, body weight, aeration, water exchange, and observations; review calendar tasks and historical trends.
- **AI farming assistant** — ask pond-specific questions. When Gemini is configured, the server sends the selected pond, latest confirmed report, recent logs, species-filtered reference values, conversation context, and optional live weather context to the shared assistant.
- **Weather insights** — fetch current conditions and forecasts for a chosen location, plus rule-based weather alerts and potential pond risks.
- **Laboratory and expert directory** — view laboratory and expert records, request nearby services through Google Places when configured, and record report or service history.
- **Market information and government guidance** — browse market records and scheme links. Sample market data is explicitly identified as synthetic; scheme details and eligibility should be verified on the linked official portals.
- **Telugu and English accessibility** — the UI has Telugu (`te`) and English (`en`) translations. The assistant returns both languages when Gemini is available.
- **Responsive farmer/admin experiences** — includes farmer dashboards, pond and report workflows, and a role-restricted administration area.

The repository includes illustrative pond and water-testing images in `src/assets/images/`. No application UI screenshots were found in the project.

## AI and species-aware advisory architecture

### What is implemented

The live assistant is a **single Gemini-backed service**, implemented in `server/gemini.ts` and called by the authenticated `/api/assistant/chat` route in `server.ts`. This is LLM inference using a configured provider; there is no model training or fine-tuning pipeline in this repository.

For each chat request, the server validates access to the requested pond and gathers the pond, latest confirmed water report, recent activity logs, matching species reference ranges, and optional weather context. It sends those inputs to the shared Gemini assistant. The response contains English and Telugu answer text and an expert-escalation suggestion; the requested language determines the displayed answer.

Species-specific reference records are filtered by the selected pond's `species` before they are sent to water-quality analysis and assistant workflows. The Gemini system instructions also tell the model not to mix fish and shrimp guidance and to escalate uncertain or critical cases. This is **species-aware context selection and prompt guidance**, not two isolated agent runtimes; prompt instructions alone cannot guarantee that an LLM will never make an error.

### Fish Agent (requested module not present)

There is no `fishAgent.js` module. The implemented fish-specific deterministic logic is `src/utils/fishEngine.ts`, exported as `getPondAdvisory`. It is a rule/calculation function, not a trained model or a conversational agent. The active server imports it directly for the separate `/api/ai/ask` advisory route.

The function uses stocking date, fish species, seed count, latest average body weight, feed used, expenses, optional lab values, and a market-price input to calculate or return:

- Days of culture and a rule-table growth stage, from pond preparation through pre-harvest.
- Stage-based feed rate, feed size, protein percentage, and daily feed estimate.
- Estimated survival, live count, biomass, feed-conversion ratio, projected revenue, and projected profit.
- Threshold-based lab alerts for dissolved oxygen, pH, ammonia, and alkalinity.
- Stage task lists, with a disclaimer to verify application guidance with a local fisheries officer or laboratory specialist.

These outputs are deterministic estimates based on code constants and the supplied inputs; they are not learned predictions. They should be checked against actual farm conditions.

### Prawn Agent (requested module not present)

There is no `prawnAgent.js` or dedicated prawn/shrimp rule engine in the active application. Prawn culture is represented as `shrimp` in pond and reference data. The shared Gemini assistant and water-analysis workflow can receive the selected shrimp pond and shrimp-filtered reference ranges, but the code does not dispatch to a separate prawn agent.

### Agent registry, selection, and isolation

There is no `agentRegistry.js` or agent-selection registry in this repository. The UI's selected pond ID is sent with assistant requests; `server.ts` loads that pond and filters reference ranges by its `species`. The server then invokes the **same** `chatWithAssistantGemini` implementation for fish and shrimp.

Consequently, selecting a fish or prawn pond selects the pond context and the species-specific reference subset; it does **not** activate a distinct Fish Agent or Prawn Agent. Reference filtering helps keep the data context species-specific, while the shared model's safety rules provide an additional instruction. The current architecture does not provide hard process-level isolation between two agents.

```mermaid
flowchart LR
    Farmer[Farmer] --> UI[Web app and selected pond]
    UI --> Chat[/api/assistant/chat/]
    Chat --> Context[server.ts: authorize pond and load context]
    Context --> Species{Selected pond species}
    Species -->|fish| FishRefs[Fish-only reference subset]
    Species -->|shrimp / prawn| ShrimpRefs[Shrimp-only reference subset]
    FishRefs --> Gemini[Single Gemini assistant]
    ShrimpRefs --> Gemini
    Gemini --> Response[English and Telugu response plus escalation flag]
    Response --> UI
    Context -. separate /api/ai/ask path .-> FishEngine[src/utils/fishEngine.ts deterministic fish rules]
    FishEngine --> Advisory[Rule-based fish advisory response]
```

**Response shapes:** the chat route returns `reply`, `replyEn`, `replyTe`, `suggestExpert`, `engine`, and `conversationId`. The fish advisory route returns the rule-engine `advisory` (stage, feed plan, metrics, tasks, lab alerts, and economics) and, when configured, a Groq-generated explanation. Water-quality analysis combines deterministic comparisons with a Gemini result when available.

The older `backend/routes/aiRoutes.js` and `backend/utils/fishEngine.js` are separate prototype files; `npm run dev` starts `server.ts`, not `backend/server.js`.

## AI Voice Assistant

The voice interface supports spoken questions and voice-assisted form entry in Telugu or English, subject to browser and server capabilities.

### Voice interaction flow

```mermaid
flowchart TD
    Farmer[Farmer speaks] --> Permission[Browser microphone permission]
    Permission --> Capture{Available voice path}
    Capture -->|MediaRecorder and server transcription configured| Audio[Record audio]
    Audio --> Upload[Authenticated POST /api/voice/transcribe]
    Upload --> Whisper[Groq Whisper transcription]
    Capture -->|Server transcription unavailable or unsupported| Browser[Browser SpeechRecognition fallback]
    Whisper --> Transcript[Editable transcript]
    Browser --> Transcript
    Transcript --> Review[Farmer reviews or edits text]
    Review -->|Assistant question| Chat[POST /api/assistant/chat with selected pond context]
    Review -->|Daily log, report, or supported form| Parse[Gemini field extraction when configured]
    Chat --> Gemini[Shared Gemini assistant]
    Parse --> Confirm[Farmer confirms before saving]
    Gemini --> Reply[Text response]
    Reply --> TTS[Optional browser speechSynthesis]
```

- Audio capture uses the browser's microphone APIs. The server transcription route sends recorded audio to Groq's Whisper API when `GROQ_API_KEY` is configured; it tries `whisper-large-v3-turbo` and can fall back to `whisper-large-v3`.
- If server transcription is not configured, supported browsers can use the Web Speech `SpeechRecognition`/`webkitSpeechRecognition` API. Browser support varies. Typing remains available.
- The assistant uses the resulting transcript as text in its normal pond-aware Gemini chat flow. The browser's speech synthesis API can read responses aloud; Telugu voice availability depends on the device/browser.
- Gemini can extract values from voice transcripts for supported daily-log, water-report, profile, pond, and expert-request workflows. The farmer can review and edit extracted information; forms are not automatically submitted.
- The interface requests microphone permission explicitly and provides retry, cancel, and manual-entry paths. The microphone is stopped when recording ends or is cancelled.

Voice transcription and Gemini parsing require their respective server integrations to be configured. Without them, some extraction actions are unavailable; browser recognition and typing may still be used where supported.

## Technology stack and integrations

| Area | Technologies and current use |
| --- | --- |
| Frontend | React 19, TypeScript, Vite, Tailwind CSS, Recharts, and Lucide icons |
| Backend | Node.js, Express, TypeScript, Vite middleware in development |
| Persistence | Mongoose with MongoDB. When MongoDB is not connected, the server repository uses an in-memory store; that data is not durable across restarts. |
| AI | Google Gemini via `@google/genai` for chat, water-report extraction/analysis, translation, and voice-to-form parsing. Groq API calls are implemented for Whisper transcription and selected chat/translation routes. |
| Voice | Browser `MediaRecorder`, Web Speech recognition when available, and browser `speechSynthesis` for optional spoken replies |
| Weather | Open-Meteo forecast API works without a key; OpenWeatherMap is an optional primary provider configured with `WEATHER_API_KEY` |
| Nearby services | Google Places API (New) is called by the server when `GOOGLE_MAPS_API_KEY` is configured |
| SMS | Optional server-side HTTPS JSON SMS gateway for OTP delivery |
| Other configuration | Supabase and Firebase variables are reported as capabilities, and a Supabase SQL schema reference is present; neither provider is wired as active application persistence/authentication in the current server. `DATA_GOV_IN_API_KEY` is checked for market capability status, but no live data.gov.in fetch is implemented. |
| Deployment | No deployment platform configuration is included. `npm run build` creates the Vite production bundle; `npm start` serves `dist` when `NODE_ENV=production`. |

## System architecture

```mermaid
flowchart LR
    Farmer[Farmer or administrator] --> Browser[React web application]
    Browser -->|Authenticated JSON API| Express[Express server: server.ts]
    Express --> Auth[JWT and role checks]
    Express --> Repo[Repository abstraction]
    Repo --> Mongo[(MongoDB via Mongoose)]
    Repo -. when MongoDB is unavailable .-> Memory[In-memory store]

    Express --> AI[Gemini service: server/gemini.ts]
    AI --> GeminiAPI[Google Gemini API]
    Express --> Voice[Groq transcription and selected Groq routes]
    Voice --> GroqAPI[Groq API]
    Express --> Weather[Weather proxy]
    Weather --> OpenMeteo[Open-Meteo]
    Weather --> OWM[OpenWeatherMap when configured]
    Express --> Places[Nearby services lookup]
    Places --> GooglePlaces[Google Places API when configured]
    Express --> SMS[Optional SMS gateway]

    Express --> FishRules[Deterministic fish advisory function]
    Express --> StaticGuidance[Reference ranges, scheme links, stored market records]
    Browser --> Language[Telugu and English UI]
```

## Installation and setup

### Prerequisites

- Git
- Node.js 20.19+ or 22.12+ and npm (Vite 8-compatible versions)
- MongoDB Atlas account for persistent database storage (optional for a local in-memory run)
- Gemini API key for the Gemini-powered assistant and extraction features
- Optional provider credentials for Groq voice transcription, Google Places, OpenWeatherMap, and SMS

### Run locally (PowerShell)

```powershell
git clone https://github.com/V-HASINI17/AquaFarm-AI-AGENT.git
Set-Location AquaFarm-AI-AGENT
npm ci
if (-not (Test-Path .env)) { Copy-Item .env.example .env }
```

Edit `.env` locally with the variables you intend to use. The copy command preserves an existing `.env`.

For MongoDB Atlas, create a database user, allow the development machine's IP address in Network Access, and set `MONGODB_URI` to the Atlas connection string. Set `MONGODB_DB_NAME` to the desired database name (the application defaults to `aquafarm_ai`). URL-encode special characters in the database user's password. Never commit or share the connection string.

Start the development application:

```powershell
npm run dev
```

By default, the Express server and Vite development middleware are served at `http://localhost:3000`. To check the server's database and provider configuration without exposing credentials, visit `http://localhost:3000/api/health`.

### Build and verify

```powershell
npm run lint
npm run build
```

For a local production-mode smoke test after building:

```powershell
$env:NODE_ENV = 'production'
npm start
```

The project does not include deployment infrastructure, provider provisioning, or production secrets; configure those in the chosen hosting environment.

## Environment variables

Copy `.env.example` to `.env` and fill only the values for integrations you use. **Use placeholders in documentation and keep actual values private.** Variables marked “not wired” are currently read only as configuration/status or supplied as a schema reference; setting them does not enable a full integration.

| Variable | Purpose |
| --- | --- |
| `PORT` | HTTP port; defaults to `3000`. |
| `NODE_ENV` | Runtime mode; use `production` to serve the built `dist` directory. |
| `CLIENT_URL`, `APP_URL` | Additional allowed browser origins for CORS. |
| `MONGODB_URI` | MongoDB connection URI. `MONGO_URI` is also accepted as a fallback name. |
| `MONGODB_DB_NAME` | MongoDB database name; defaults to `aquafarm_ai`. |
| `JWT_SECRET` | Secret used to sign access tokens. Set a strong, private value outside development. |
| `JWT_EXPIRES_IN` | Access-token lifetime; defaults to `7d`. |
| `GEMINI_API_KEY` | Enables Gemini chat, water analysis/report extraction, translation, and supported voice-form parsing. |
| `GROQ_API_KEY` | Enables Groq Whisper transcription and selected Groq chat/translation routes. |
| `WEATHER_API_KEY` | Optional OpenWeatherMap key; Open-Meteo is the live-weather fallback and requires no key. |
| `GOOGLE_MAPS_API_KEY` | Optional Google Places API (New) key for nearby laboratory/service lookup. This variable is used by the server but is not currently listed in `.env.example`. |
| `SMS_PROVIDER`, `SMS_API_KEY`, `SMS_SENDER_ID`, `SMS_API_URL` | Optional HTTPS SMS gateway configuration for OTP delivery. |
| `ADMIN_PASSCODE` | Optional server-side admin passcode. |
| `DATA_GOV_IN_API_KEY` | Market API capability/status flag only at present; live data.gov.in retrieval is not implemented. |
| `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY`, `SUPABASE_SECRET_KEY` | Supabase configuration placeholders; the active app currently uses MongoDB/in-memory storage, not Supabase. |
| `FIREBASE_API_KEY`, `FIREBASE_AUTH_DOMAIN`, `FIREBASE_PROJECT_ID`, `FIREBASE_APP_ID`, `FIREBASE_MESSAGING_SENDER_ID` | Firebase configuration placeholders; Firebase authentication is not wired into the active app. |

Example format only (replace with private values in the local `.env`; do not commit them):

```dotenv
MONGODB_URI=<mongodb-atlas-connection-uri>
MONGODB_DB_NAME=aquafarm_ai
GEMINI_API_KEY=<your-gemini-api-key>
JWT_SECRET=<long-random-secret>
```

## Project structure

```text
.
├── src/
│   ├── api/                 # Browser API client
│   ├── assets/images/       # Existing pond and water-testing visuals
│   ├── components/          # Farmer/admin pages and reusable UI
│   ├── hooks/               # Voice capture and dynamic translation hooks
│   ├── i18n/                # Telugu/English strings and species labels
│   ├── services/            # Demo/sample data and local demo-store helpers
│   └── utils/fishEngine.ts  # Deterministic fish advisory calculations
├── server/
│   ├── db.ts                # MongoDB connection and status
│   ├── gemini.ts            # Gemini assistant, analysis, extraction, translation
│   ├── jwt.ts               # JWT handling
│   ├── models.ts            # Mongoose models
│   ├── repository.ts        # MongoDB/in-memory repository operations
│   ├── sms.ts               # Optional SMS gateway
│   └── store.ts             # In-memory store and seed/reference records
├── shared/                  # Shared types and location data
├── public/                  # Logo and browser icons
├── backend/                 # Older, separate prototype code; not started by npm scripts
├── frontend/                # Standalone prototype component; not the Vite entry point
├── supabase/schema.sql      # Reference schema only; not active persistence
├── server.ts                # Active Express/Vite server entry point
├── .env.example             # Safe environment-variable template
├── .gitignore               # Excludes local secrets, dependencies, and build output
└── package.json             # npm scripts and dependencies
```

## Safety, data status, and limitations

- **Decision support only:** AI explanations and deterministic calculations are not expert diagnosis, a lab result, or an autonomous control system. Farmers should verify important decisions with a qualified fisheries officer or local laboratory.
- **No dosage prescription:** The Gemini safety instructions prohibit chemical, pesticide, and medication dosages. Some deterministic fish tasks mention broad actions and explicitly require local verification; do not treat those as dosage instructions.
- **Uncertainty is surfaced:** AI extraction is instructed to leave unclear measurements empty and report missing or uncertain fields. Review all extracted values before confirming or saving.
- **Species-aware, not isolated agents:** The server selects reference records for the chosen fish or shrimp pond, but there are no separate Fish/Prawn agents or registry. The shared LLM can still be wrong.
- **Demo data is not operational data:** the repository contains sample user/pond/report records, pending sample reference ranges, synthetic market prices, and explicitly fictional laboratory listings. Do not rely on sample data for real production decisions.
- **Persistence depends on MongoDB:** when Atlas or another MongoDB instance cannot be reached, the server uses an in-memory store. New changes in that fallback are lost when the server restarts.
- **External service availability varies:** AI, voice, SMS, nearby-place, and optional weather features depend on provider keys, network access, quotas, browser support, and service availability.
- **Markets and schemes:** market samples are synthetic unless an administrator has entered a verified record; the current market refresh route does not fetch a live government-market feed. Scheme links and eligibility must be checked directly with the relevant official authority.
- **No endorsement:** AquaFarm AI is not a government service and does not submit scheme applications.
- **Credentials:** `.env`, `.env.*` (except `.env.example`), private keys, and credential files are excluded by `.gitignore`. Keep secrets in environment configuration, never in source or public issue reports.

## Future enhancements

- Implement and test genuinely separate Fish and Prawn domain handlers and an explicit, validated registry keyed by the selected pond's species.
- Add hard validation boundaries for species context, reference provenance, missing data, and AI response schemas.
- Implement a real, provenance-preserving government market-data importer and clearly distinguish live, manually entered, historical, and sample prices.
- Replace fictional lab/service fixtures with verified provider directories and add an administrator workflow for data verification.
- Add automated tests for species routing, analysis fallbacks, AI safety constraints, and multilingual voice workflows.
- Add deployment/CI configuration, operational monitoring, and durable non-Mongo fallback or clearer production startup requirements.
- Evaluate voice transcription and Telugu text-to-speech quality across supported devices and connectivity conditions.

## Contributors

No contributor names could be verified from the repository's history before publication; the GitHub repository was empty. Contributors should be identified through attributable commits rather than inferred from sample data or project metadata.
