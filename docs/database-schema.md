# SOLACE — Database Schema (Conceptual & Local Store)

All entities use stable IDs, ISO-8601 timestamps, and explicit status values. Exact home addresses and private contact details are never exposed in public-facing records.

## Entities

### `users`
- `id`: string (e.g. `usr_donor_1`)
- `displayName`: string
- `role`: `"donor" | "requester" | "volunteer" | "coordinator" | "participant"`
- `language`: string
- `interests`: string[]
- `availability`: string
- `privacySettings`: `{ allowPublicStory: boolean, allowPhoto: boolean, notificationsEnabled: boolean }`
- `createdAt`: ISO string

### `donations`
- `id`: string (`don_...`)
- `donorId`: string
- `donorName`: string
- `category`: `"Blankets & Bedding" | "Warm Clothing" | "Winter Accessories" | "Hot Meals & Food" | "Animal Care Supplies"`
- `description`: string
- `quantity`: number
- `condition`: `"New" | "Gently Used — Clean"`
- `generalArea`: string
- `giftWrap`: boolean
- `greetingMessage`: string
- `status`: `"Available" | "Matched" | "In Delivery" | "Delivered"`
- `isDemo`: boolean
- `createdAt`: ISO string

### `requests`
- `id`: string (`req_...`)
- `requesterId`: string
- `supportCategory`: `"Person / Household" | "Animal Care"`
- `itemCategory`: string
- `description`: string
- `quantity`: number
- `urgency`: `"Standard" | "Priority" | "Urgent"`
- `generalArea`: string
- `safeContactMethod`: string
- `consentGiven`: boolean
- `beSomeonesSanta`: boolean
- `status`: `"Open" | "Matched" | "In Progress" | "Fulfilled"`
- `isDemo`: boolean
- `createdAt`: ISO string

### `matches`
- `id`: string (`mat_...`)
- `donationId`: string
- `requestId`: string
- `score`: number (0–100)
- `reasons`: string[]
- `reviewStatus`: `"Suggested" | "Approved" | "Overridden"`
- `createdAt`: ISO string

### `volunteerTasks`
- `id`: string (`tsk_...`)
- `matchId`: string
- `requestId`: string
- `donationId`: string
- `title`: string
- `generalArea`: string
- `volunteerId`: string | null
- `volunteerName`: string | null
- `status`: `"Open" | "Accepted" | "In Progress" | "Delivered" | "Unable to Complete"`
- `coordinatorConfirmed`: boolean
- `createdAt`: ISO string
- `updatedAt`: ISO string

### `connectionProfiles` & `connections`
- `connectionProfiles`: `{ id, userId, displayName, generation, language, interests, availability, storySnippet, optedIn, checkInOptIn }`
- `connections`: `{ id, participantAId, participantBId, sharedInterests, reason, consentA, consentB, status ("Suggested" | "Active" | "Paused" | "Blocked" | "Reported"), messages: [...] }`

### `recipes`
- `id`: string (`rec_...`)
- `contributorId`: string
- `contributorName`: string
- `title`: string
- `transcript`: string
- `ingredients`: string[]
- `steps`: string[]
- `storyNote`: string
- `status`: `"Draft" | "Published"`
- `createdAt`: ISO string

### `impactEvents`
- `id`: string (`imp_...`)
- `eventType`: `"gift_delivered" | "request_fulfilled" | "volunteer_task_completed" | "connection_formed"`
- `linkedId`: string
- `label`: string
- `verified`: boolean
- `createdAt`: ISO string
