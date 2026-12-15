# SOLACE — System Architecture

## Overview
SOLACE (*The Gift of Warmth*) is a community-powered winter assistance and intergenerational connection platform. It follows the principle: **let technology do the coordination; let humans do the caring.**

## Components
- **Client (`client/`)**: React 19 + Vite + Tailwind CSS v4 + Framer Motion + React Router v7.
  - Public landing experience (`LandingPage.jsx`) with Hero, Warmth Pillars, How It Works, Generations Connect, Christmas Tree of Kindness, and live Impact counters.
  - Interactive workflows: Share the Warmth (`/share`), Request Help (`/request`), Volunteer & Coordinator Hub (`/volunteer`), Generations Connect & Grandma's Kitchen (`/generations`), and Login / Privacy Settings (`/login`).
- **Server (`server/`)**: Modular Node.js HTTP server (`server/index.mjs`) structured around AWS Lambda-compatible handler modules (`server/functions/`) and domain services (`server/services/`).
  - **Persistence (`server/services/store.mjs`)**: Persists all entities to `server/data/db.json` with atomic writes and realistic seeded demo data on first boot. Designed with a clean repository interface ready for Amazon DynamoDB (`AWS_REGION`, `DYNAMODB_TABLE`).
  - **Explainable Matching (`server/services/matching.mjs`)**: Rules-based matching between available donations and open requests using category, quantity, condition, general area, and urgency—always returning human-readable match reasons for coordinator/donor review.
  - **Voice-to-Recipe Structuring (`server/services/recipes.mjs`)**: Parses spoken-style recipe transcripts into structured ingredients, steps, and notes, requiring contributor review and approval before publication.

## Safety & Privacy Boundaries
- Public listings never expose exact street addresses, phone numbers, or private contact details.
- Generations Connect introductions require mutual opt-in consent from both participants and include Pause, Block, and Report controls.
- Impact counters and Christmas Tree ornaments are computed strictly from verified, completed `ImpactEvent` records.
- SOLACE is a community coordination platform and is not an emergency, medical, veterinary, or crisis-response service.
