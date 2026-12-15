# SOLACE — The Gift of Warmth

> *No one should feel cold, forgotten or alone.*

SOLACE is a community-powered winter assistance and intergenerational connection platform built for **Winter Hacks 2026 (WeMakeDevs × AWS)** by **Team VibeCraft**.

## Project Structure
- `client/` — React 19 + Vite + Tailwind CSS v4 frontend
- `server/` — Zero-dependency Node.js API server & AWS Lambda-ready handlers (`server/functions/`, `server/services/`)
- `docs/` — System architecture and database schema

## Running Locally

### 1. Start the Backend Server
```bash
cd server
npm start
```
The API server runs on `http://localhost:5001` and initializes `server/data/db.json` with clearly marked demo data.

### 2. Start the Frontend Client
```bash
cd client
npm install
npm run dev
```
The Vite dev server proxies `/api/*` requests to `http://localhost:5001`.

## Key Features
- **Physical Warmth (`/share`, `/request`, `/volunteer`)**: Shared donation & assistance request workflow (supporting both households and animal care), explainable rules-based matching, optional Gift of Warmth wrapping/greeting cards, and volunteer fulfilment tracking.
- **Emotional Warmth (`/generations`)**: Consent-based Generations Connect introductions, safety controls (Pause / Block / Report), and **Grandma's Kitchen** voice-to-recipe structuring with contributor review.
- **Community Warmth (`/` Impact & Christmas Tree of Kindness)**: Live verified counters and interactive ornament tree driven by completed `ImpactEvent` records.
