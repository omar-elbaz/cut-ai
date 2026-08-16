# Chief of Staff

The go-to place for executives and executive assistants — executive profiles
with roles and preferences, and a library of AI agents that automate the
busywork around them, so EAs move faster and executives without one can
reclaim their time.

## What's here

- **Home** — overview, stats, and quick links into both directories.
- **Executives** (`/executives`) — a searchable, filterable directory of
  executive profiles. Each profile stores role, department, contact info,
  assigned EA, and detailed preferences (communication style, working hours,
  do-not-disturb, meeting rules, dietary needs, focus areas, travel
  preferences). Profiles can be created, edited, and deleted from the UI.
- **Agents** (`/agents`) — a library of AI agents (scheduling, inbox triage,
  meeting prep, travel, expenses, research, follow-up tracking), filterable
  by category. Each agent has a detail page describing its capabilities and
  a "run" flow: pick an optional executive, describe what you need, and
  watch a simulated run complete with sample output. Run history is kept per
  agent and per executive.

Executive profiles and agent run history persist to `localStorage`, seeded
from mock data on first load.

## Stack

- React 19 + TypeScript, built with Vite
- React Router for client-side routing
- Tailwind CSS v4 for styling
- lucide-react for icons

## Development

```bash
npm install
npm run dev      # start the dev server
npm run build    # type-check and build for production
npm run lint      # run oxlint
```
