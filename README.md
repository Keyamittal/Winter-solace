# SOLACE — Where Every Heart Finds Warmth

> *Community-powered winter assistance and companionship platform built for **Winter Hacks 2026 (WeMakeDevs × AWS)** by **Team VibeCraft** (`259TW4`).*

**Live App:** `winter-solace.amplify.app`  
**AWS Region:** `ap-south-1` (Mumbai)  
**Team VibeCraft:** Keya Mittal (`@keyamittal`, Leader) & Rahul Kumar (`@rahull0017`)

---

## About SOLACE

**SOLACE** connects people who have extra winter essentials—blankets, coats, winter accessories, hot meals, and animal-care supplies—with elders, households, community lookouts, and street animals who need warmth. Beyond material donations, SOLACE helps fight winter loneliness through private **Helper Check-In Calls**, **cross-device warm connections**, and an interactive **Christmas Tree of Kindness** powered exclusively by live verified acts.

Everything runs on real, live data stored in **Amazon DynamoDB** with zero demo clutter.

---

## Key Features

- **Share a Warm Gift (`/share`)**
  - Donors post blankets, warm clothing, accessories, hot meals, or animal-care supplies with optional Christmas gift wrap and a warm greeting note.
  - Captures a **full pickup address** and **phone number**, kept hidden publicly and revealed **only to the volunteer who accepts the pickup**.
  - Displays live open community needs alongside a dedicated **Helper Check-In Call** flow: helpers click **`Check In`** (never *Donate* and never routed to an item form) to reveal the elder's private phone number and click **`I Checked In`** once they've spoken.
- **Request Support Privately (`/request`)**
  - Households and individuals can request winter items with urgency levels (`Standard`, `Priority`, `Urgent`), informed consent, and private contact preferences.
  - Shows each signed-in user their own requests and live delivery status.
- **Community Lookout Alerts (`/report`)**
  - Neighbours can flag people out in the cold or street animals needing warmth so donors and volunteers can respond quickly.
- **Elder Support & Daily Check-In (`/elder`)**
  - Large, high-contrast, accessible layout designed for elders living alone.
  - Two simple tabs: **Ask for Warmth** (one-tap item selection) and **Daily Check-In** (*"I'm Warm & Doing Well"* streak tracker or *"I'd Like a Helper Call"* with preferred time window, language, topic, and private phone number).
- **Volunteer Hub (`/volunteer`)**
  - Lists real, live deliveries and suggested gift-to-request matches ready for review.
  - Shows only the general route (`pickupArea → deliveryArea`) before accepting; once accepted by the signed-in volunteer, unlocks **full pickup address**, **donor phone (`tel:` link)**, **delivery details**, and **recipient phone** (when provided).
  - Supports step-by-step status tracking: **Accept → Mark On the Way → Confirm Delivered**.
- **Interactive Christmas Tree of Kindness (`/impact`)**
  - 6-tier snow-dusted evergreen tree with 18 ornament slots, gentle drifting snow, crystalline background snowflakes, wrapped gifts, and Santa.
  - Displays muted unlit ornaments by default; **1 ornament lights up when you sign in**, and subsequent ornaments light up automatically from live verified deliveries and completed check-in calls in DynamoDB.
- **Cross-Device Auth & Warm Connections (`/login`)**
  - Full **Username + Password** authentication secured in AWS Lambda with Node.js `crypto.scryptSync` (per-user 16-byte random salt) and `crypto.timingSafeEqual`.
  - Profiles, connection requests (`Accept` / `Remove`), and in-app chat sync live across devices via DynamoDB (`solace-users`, `solace-connections`).

---

## AWS Cloud Architecture (`ap-south-1` Mumbai)

```text
User Browser (React 19 + Vite + Tailwind CSS v4)
          │
          ▼
AWS Amplify Hosting (Gen 3) ── amplify.jsonc (SPA fallback to /index.html)
          │
          ▼  HTTPS / CORS
Amazon API Gateway (HTTP API — solace-http-api)
  Route: ANY /api/{proxy+}  (Payload Format 2.0)
          │
          ▼
AWS Lambda (solace-api, Node.js, zero external npm dependencies)
  Handler: aws/lambda/index.mjs
          │
          ▼  @aws-sdk/lib-dynamodb
Amazon DynamoDB (On-Demand, Partition Key: id [String])
  ├── solace-donations
  ├── solace-requests
  ├── solace-matches
  ├── solace-tasks
  ├── solace-impact-events
  ├── solace-users
  └── solace-connections
```

### Privacy & Security Design
- **Password Security:** Passwords are never stored in plain text or returned by the API; `sanitizeUser()` strips `passwordHash` and `passwordSalt` from every response.
- **Progressive Disclosure:**
  - `GET /api/requests` strips `safeContactMethod` and `contactPhone` publicly (`hasPhone` boolean only). An elder's phone number is returned **only** when a helper calls `PATCH /api/requests/:id/checkin` with `action: "accept"`.
  - A donor's full pickup address and phone number are displayed **only** to the signed-in volunteer after they accept the delivery task.
- **Explainable Matching:** Every donation-to-request match computes a transparent score (up to 99) based on category match, quantity availability, neighbourhood proximity, urgency weight, and gift-wrap eligibility.
- **Verified Impact Only:** Every ornament added after go-live corresponds to a real completed delivery or check-in call recorded in `solace-impact-events`.

---

## Tech Stack

| Layer | Technology |
| --- | --- |
| **Frontend** | React 19, Vite, React Router, Tailwind CSS v4, Framer Motion, Lucide Icons |
| **Hosting** | AWS Amplify Hosting (`ap-south-1`, `amplify.jsonc` SPA fallback) |
| **API Layer** | Amazon API Gateway (HTTP API, CORS enabled) |
| **Backend Compute** | AWS Lambda (`solace-api`, Node.js ES Modules, zero external dependencies) |
| **Database** | Amazon DynamoDB (7 On-Demand tables) |
| **Auth & Crypto** | Native Node.js `crypto` (`scryptSync` + `timingSafeEqual` + random salt) |
| **Local Dev Server** | Node.js HTTP server (`server/`) with JSON persistence |

---

## Key Routes

| Route | Purpose |
| --- | --- |
| `/` | Landing page & winter community overview |
| `/share` | Donor gift form (with private pickup address & phone), recent gifts, and live needs / Check-In Call actions |
| `/request` | Private winter assistance request form for households |
| `/report` | Community lookout alerts for neighbours and street animals |
| `/volunteer` | Match approvals, delivery queue, progressive address/phone reveal, and delivery confirmation |
| `/elder` | Accessible elder support hub (Ask for Warmth & Daily Check-In / Helper Call request) |
| `/impact` | Live community impact metrics & interactive **Christmas Tree of Kindness** |
| `/login` | Username + password sign-in/sign-up, profile preferences, and cross-device connections |

---

## API Endpoints (`aws/lambda/index.mjs`)

| Method | Path | Description |
| --- | --- | --- |
| `GET` | `/api/health` | Service health check |
| `GET` | `/api/impact` | Verified impact metrics and live tree ornaments |
| `GET` / `POST` | `/api/donations` | List or create donations (stores `pickupAddress` & `donorPhone`) & auto-compute matches |
| `GET` / `POST` | `/api/requests` | List public requests (strips `contactPhone` / `safeContactMethod`) or create new requests |
| `PATCH` | `/api/requests/:id/checkin` | `accept` reveals private `contactPhone` to the helper; `complete` marks fulfilled & logs a verified impact event |
| `GET` | `/api/matches` | List explainable donation-to-request matches |
| `PATCH` | `/api/matches/:id/review` | Approve (creates volunteer task) or override a match |
| `GET` | `/api/tasks` | List enriched volunteer delivery tasks |
| `PATCH` | `/api/tasks/:id` | Accept, update status, or confirm delivery (writes verified impact events) |
| `GET` / `POST` | `/api/users` | List sanitized profiles or create a new user with salted scrypt password hash |
| `POST` | `/api/auth/login` | Authenticate by username & password |
| `PATCH` | `/api/users/:id` | Update profile/privacy settings (preserves auth credentials) |
| `GET` / `POST` | `/api/connections` | List or send cross-device connection requests |
| `PATCH` | `/api/connections/:id` | `accept` or `remove` a connection |
| `POST` | `/api/connections/:id/messages` | Send an in-app message within a connection |

---

## Project Structure

```text
Winter-solace/
├── amplify.jsonc          # Amplify Gen 3 SPA fallback config
├── aws/
│   └── lambda/
│       └── index.mjs      # Complete AWS Lambda handler backed by DynamoDB
├── client/                # React 19 + Vite + Tailwind CSS v4 frontend
│   ├── public/images/     # Curated winter editorial photography
│   └── src/
│       ├── components/    # Navbar, Footer, Snowfall, ChristmasTree, WarmConnections
│       ├── context/       # AuthContext (cloud-synced profiles & connections)
│       ├── pages/         # Landing, Share, Request, Report, Volunteer, Elder, Impact, Login
│       └── services/      # api.js client targeting API Gateway / local server
├── server/                # Optional local Node.js API server for offline dev
└── docs/                  # Architecture & schema documentation
```

---

## Running Locally

### 1. Start the Optional Local Backend
```bash
cd server
npm start
```

### 2. Start the Frontend
```bash
cd client
cp .env.example .env.local   # set VITE_API_BASE_URL to /api for local or your API Gateway URL for AWS
npm install
npm run dev
```

### 3. Deploy Backend Updates to AWS Lambda
```bash
cd aws/lambda
rm -f /tmp/solace-api.zip
zip -r /tmp/solace-api.zip index.mjs
```
Upload `/tmp/solace-api.zip` in **AWS Lambda Console (`ap-south-1`) → `solace-api` → Upload from → `.zip file`**.

### 4. Deploy Frontend Updates to AWS Amplify
Push to `main` on GitHub — **AWS Amplify Hosting** automatically builds `client/` and publishes to `winter-solace.amplify.app`.

---

*Built with warmth by **Team VibeCraft** — Winter Hacks 2026 (WeMakeDevs × AWS).*
