# SOLACE — Where Every Heart Finds Warmth.

> *Community-powered winter assistance built for **Winter Hacks 2026 (WeMakeDevs × AWS)** by **Team VibeCraft** (`259TW4`).*

**Team:** Keya Mittal (`@keyamittal`) & Rahul Kumar (`@rahull0017`)  
**Hosting:** AWS Amplify Hosting (`ap-south-1` Mumbai) — `solace.amplify.app`

SOLACE connects people who have extra winter essentials—blankets, coats, accessories, hot meals, and animal-care supplies—with elders, households, community lookouts, and street animals who need them, while protecting personal privacy at every step.

## AWS Architecture (`ap-south-1` Mumbai)

- **AWS Amplify Hosting** — Serves the React 19 + Vite + Tailwind CSS v4 frontend globally.
- **Amazon API Gateway (HTTP API)** — Public REST entry point (`ANY /api/{proxy+}`) with CORS enabled.
- **AWS Lambda (`solace-api`, Node.js)** — Zero-dependency backend (`aws/lambda/index.mjs`) handling donations, requests, explainable matching, volunteer delivery tasks, and verified impact events.
- **Amazon DynamoDB (On-Demand)** — Five tables keyed by `id`:
  - `solace-donations`
  - `solace-requests`
  - `solace-matches`
  - `solace-tasks`
  - `solace-impact-events`

### Privacy & Trust Guardrails
- Exact home addresses and private contact details (`safeContactMethod`) are stripped from public API responses and never shown in listings or matches.
- **Explainable Matching:** Every donation-to-request match calculates a transparent score using category, available quantity, general neighbourhood, urgency, and gift-wrap eligibility.
- **Verified Impact Only:** Counters and ornaments on the **Christmas Tree of Kindness** update strictly from coordinator-confirmed deliveries.

## Key Routes

| Route | Purpose |
| --- | --- |
| `/` | Role-based entry landing page & winter overview |
| `/share` | Donor hub to share gifts, view live community needs, and confirm matches |
| `/request` | Private assistance request form for households & animal care |
| `/report` | Community lookout alerts for neighbours or street animals in the cold |
| `/volunteer` | Delivery pickup queue, status tracking, and coordinator confirmation |
| `/elder` | Simplified elder support flow (ask for warmth & daily check-in) |
| `/impact` | Live impact metrics & interactive **Christmas Tree of Kindness** |
| `/login` | Profile selector & account/privacy preferences |

## Project Structure

- `client/` — React 19 + Vite + Tailwind CSS v4 frontend
- `aws/lambda/index.mjs` — Self-contained AWS Lambda handler backed by DynamoDB (includes one-time safe `/api/seed` route)
- `server/` — Local Node.js API server (`http://localhost:5001`) backed by `server/data/db.json` for offline development
- `docs/` — Architecture & database schema notes

## Running Locally

### 1. Start the Local Backend
```bash
cd server
npm start
```

### 2. Start the Frontend
```bash
cd client
cp .env.example .env.local   # uses VITE_API_BASE_URL=/api for local dev
npm install
npm run dev
```

For production builds targeting AWS, set `VITE_API_BASE_URL` in `client/.env.local` to your API Gateway Invoke URL ending in `/api`, then run `npm run build`.
