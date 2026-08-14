# Okta API Access Management — SE Enablement App

Deployed via GitHub → Vercel auto-deploy.

An interactive internal tool for Okta Sales Engineers to learn, demo, and prep for API Access Management conversations.

## What's Inside

| Section | What it does |
|---------|-------------|
| **Concept Explorer** | Side-by-side Org vs Custom Auth Server comparison, architecture diagram, multi-server pattern |
| **OAuth Simulator** | Animated step-by-step walkthrough of Auth Code + PKCE, Client Credentials, and Device Flow |
| **Token Playground** | Generate realistic mock JWTs — see custom claims, missing org-server claims, and API validation |
| **AI Assistant** | Claude-powered chat for API AM questions, objection handling, and demo prep |
| **Demo Scripts** | Canned scripts for Banking, Healthcare, and SaaS verticals with talk tracks and objection handling |

## Setup

### 1. Clone / copy this project

```bash
cd ~/
# project is at okta-apiam-enablement/
cd okta-apiam-enablement
```

### 2. Install dependencies

```bash
npm install
```

> **Okta corporate machines:** `npm` is shimmed through internal Artifactory. Make sure you're on Okta VPN before running installs.

### 3. Configure your Anthropic API key

Copy the example env file and add your key:

```bash
cp .env.local.example .env.local
```

Edit `.env.local`:

```
ANTHROPIC_API_KEY=sk-ant-...your-key-here...
```

Get an API key from [console.anthropic.com](https://console.anthropic.com).

> The AI Assistant section requires a valid key. All other sections work without it.

### 4. Start the dev server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Project Structure

```
okta-apiam-enablement/
├── app/
│   ├── layout.tsx                    # Root layout with sidebar
│   ├── page.tsx                      # Redirect to /concept-explorer
│   ├── concept-explorer/page.tsx     # Auth server comparison + diagrams
│   ├── oauth-simulator/page.tsx      # Animated OAuth flow walkthroughs
│   ├── token-playground/page.tsx     # Mock JWT generator + validator
│   ├── ai-assistant/page.tsx         # Claude chat interface
│   ├── demo-scripts/page.tsx         # Canned demo scenarios
│   └── api/chat/route.ts             # Streaming Anthropic API route
├── components/
│   └── Sidebar.tsx                   # Navigation sidebar
├── lib/
│   ├── data.ts                       # OAuth flow steps + demo scripts
│   └── jwt.ts                        # Mock JWT generation logic
└── .env.local                        # API keys (not committed)
```

## Tech Stack

- **Next.js 14** (App Router)
- **Tailwind CSS** with custom Okta brand colors
- **TypeScript**
- **Anthropic SDK** (`@anthropic-ai/sdk`) — streaming chat

## Customizing

### Adding a new OAuth flow step

Edit `lib/data.ts` → `oauthFlows` object. Each step has:
- `title` — shown in the step header
- `direction` — one of `client→okta`, `okta→client`, `user→okta`, `client→api`
- `method` — HTTP method (GET, POST, etc.)
- `endpoint` — full URL shown
- `request` / `response` — code block content
- `highlight` — blue callout box below the code
- `note` — prose explanation

### Changing the AI model

Edit `app/api/chat/route.ts` → `model` field (currently `claude-sonnet-4-20250514`).

### Adding a demo script vertical

Edit `lib/data.ts` → `demoScripts` array. Follow the `DemoScript` type shape.

### Updating mock JWT claims

Edit `lib/jwt.ts` → `PERSONAS` object. Each persona has `baseScopes`, `customClaims`, and `orgScopes`.

## Building for Production

```bash
npm run build
npm start
```

## Notes

- All JWT payloads are **mock data** for visualization — signatures are fake and tokens are not valid Okta JWTs.
- The app has no backend database — all state is in-memory / client-side.
- The `.env.local` file is gitignored by default (standard Next.js behavior). Never commit API keys.
