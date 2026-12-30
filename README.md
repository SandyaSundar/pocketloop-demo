# PocketLoop

**A campus-first food, essentials, pooling and rewards experience for students.**

**Live demo:** https://pocketloop.onrender.com/ (click "Continue as demo")

PocketLoop brings campus food discovery, group ordering, quick essentials, Dineout and a student wallet into one application. It is designed around the Saveetha Engineering College – Thandalam campus experience, with shared gate-drop orders and a connected campus shop workflow.

> This repository contains the standalone PocketLoop web application. It is a working prototype/demo: orders and activity are recorded in the application database, but a real payment gateway and production delivery-partner integration are not included.

## Product Areas

| Area | What it includes |
|---|---|
| Discover | Browse campus restaurants, food categories, featured dishes, offers and combos. |
| Restaurant Menus | View restaurant details, browse dishes and add items to the cart. |
| Group Ordering / Gate Drop | Create or join a time-limited pool for a shared campus gate drop. |
| Instamart-style Essentials | Browse campus essentials and combos, view product details and place essentials orders. |
| Order Tracking | Follow food and essentials order states through the Gate Drop tracking experience. |
| Pocket | View the student wallet, Loop Coins, coin activity and weekly food budget. |
| Dineout | Explore participating dining venues, offers and bill-splitting screens. |
| Shopkeeper | Shop partner sign-in, applications, order handling, scan/pack workflow, stock, restock requests and earnings views. |
| PocketLoop AI | Get recommendations using available menu, venue, coupon, pool and student context. |

## Prototype Boundaries

- The sign-in screen currently offers **Continue as demo**, backed by Supabase anonymous authentication. Google OAuth is not currently implemented.
- The Dineout crew shown in Split & Pay is sample data. The current implementation records the signed-in student's own share; it does not settle a shared bill across multiple accounts.
- Checkout records orders in Supabase. No payment provider is connected, so the app does not charge a payment method.
- Tracking represents application order states and estimated progress; it is not a live third-party courier GPS integration.
- The catalog, venues, offers and shop inventory are seeded/demo data. They are not a live Swiggy merchant or inventory feed.
- The AI assistant does not place orders, take payments or join pools.

## Technology Stack

- **Frontend:** React 19, TypeScript, TanStack Start, TanStack Router and TanStack Query
- **Build and server:** Vite 8, Nitro Node server preset
- **Styling and UI:** Tailwind CSS 4, Radix UI primitives, shadcn-style components, Motion and Lucide icons
- **Backend services:** Supabase (PostgreSQL, Auth, Row Level Security and SQL functions)
- **AI:** Google Gemini through the Vercel AI SDK (`@ai-sdk/google`)
- **Validation:** Zod
- **Testing:** Vitest, Testing Library and jsdom
- **Deployment:** Render Web Service (Node runtime)

Node.js **22.12 or newer** is required. The Render configuration uses Node **22.22.0**.

## Repository Structure

```text
.
├── public/                 # Static assets served by the app
├── scripts/
│   └── fetch-images.mjs    # Ensures referenced image assets exist in public/
├── src/
│   ├── assets/             # Image asset manifests
│   ├── components/         # Shared and UI components
│   ├── features/           # Account, assistant, catalog, food, pool, wallet,
│   │                       # Dineout, shopkeeper, tracking and related features
│   ├── integrations/
│   │   └── supabase/       # Supabase clients, auth integration and generated types
│   ├── lib/                # Server-side assistant and shared utilities
│   └── routes/             # TanStack file-based routes and chat API
├── supabase/
│   └── setup.sql           # Database schema, policies, functions and seed data
├── drizzle/                # Drizzle schema/migration artifacts
├── render.yaml             # Render Blueprint configuration for a new service
├── .env.example            # Environment-variable template
└── package.json
```

## Getting Started Locally

### 1. Prerequisites

- Node.js 22.12+
- npm
- A Supabase project
- A Gemini API key if you want to use the AI assistant

### 2. Install Dependencies

```bash
npm install
```

### 3. Create and Configure Supabase

1. Create a Supabase project.
2. Open **SQL Editor** in the Supabase dashboard.
3. Run the contents of [`supabase/setup.sql`](supabase/setup.sql) once against the new, empty project. The script creates the application tables, indexes, Row Level Security policies, database functions and demo seed data.
4. Open **Project Settings → API Keys** and copy the project URL and publishable key. Copy the server-side secret key as well for server operations.

Do not run the setup script repeatedly against an already initialized database unless you have reviewed its SQL and reset/migration plan.

### 4. Configure Environment Variables

Copy the example file.

**Windows PowerShell**

```powershell
Copy-Item .env.example .env
```

**macOS / Linux**

```bash
cp .env.example .env
```

Set the values in `.env`:

| Variable | Purpose | Required |
|---|---|---|
| `VITE_SUPABASE_URL` | Supabase project URL used by the browser build | Yes |
| `VITE_SUPABASE_PUBLISHABLE_KEY` | Supabase publishable key used by the browser build | Yes |
| `SUPABASE_URL` | Supabase project URL for server-side access | Yes |
| `SUPABASE_PUBLISHABLE_KEY` | Publishable key used by the server-side Supabase client | Yes |
| `SUPABASE_SERVICE_ROLE_KEY` | Server-only elevated Supabase key used by trusted assistant operations | Required for personalized assistant context and server admin queries |
| `GEMINI_API_KEY` | Google Gemini API key for PocketLoop AI | Optional; required to enable AI replies |
| `GEMINI_MODEL` | Gemini model identifier | Optional; defaults to `gemini-3.5-flash-lite` |

Use the same Supabase project URL and publishable key for the corresponding browser and server variables.

### Security

- Never commit `.env` or paste secret values into issues, screenshots or chat.
- Never prefix `SUPABASE_SERVICE_ROLE_KEY` with `VITE_`. It must remain server-side.
- The Supabase service/secret key bypasses Row Level Security. Use it only in trusted server code.
- `VITE_*` variables are embedded into the browser build and must contain only public configuration, never secret keys.

### 5. Start the Development Server

```bash
npm run dev
```

Open the local URL printed by Vite (normally `http://localhost:5173`).

The `predev` script runs `scripts/fetch-images.mjs` before the dev server. The script checks the referenced image assets and downloads any missing files into `public/`. The repository includes the generated public assets so normal builds can use the checked-in copies.

## Useful Commands

| Command | Description |
|---|---|
| `npm run dev` | Start the local development server |
| `npm run build` | Create the production Node/Nitro build |
| `npm start` | Start the built production server |
| `npm run preview` | Preview the Vite build |
| `npm test` | Run the Vitest test suite once |
| `npm run test:watch` | Run tests in watch mode |
| `npm run lint` | Run ESLint |
| `npm run format` | Format project files with Prettier |
| `npx tsc --noEmit` | Run TypeScript type checking |

The production server entry is generated at `.output/server/index.mjs`. Run `npm run build` before `npm start`.

## Deploying to Render

PocketLoop must run as a **Node Web Service**, not a Static Site, because TanStack Start uses a Nitro server at runtime.

### Existing Render Service

To deploy this repository through an existing Render service while keeping that service's URL:

1. In the existing service, open **Settings → Build → Source** and connect `SandyaSundar/pocketloop-demo`.
2. Set the branch to `main` and leave **Root Directory** blank.
3. Set **Runtime** to Node.
4. Set the commands:

**Build Command**

```bash
npm install --include=dev && npm run build
```

**Start Command**

```bash
npm start
```

5. In **Environment**, add the variables listed above and set:

```text
NODE_VERSION=22.22.0
```

6. Save the settings and deploy the latest commit.

Changing the repository and commands on the existing service does not require creating a second Render service. Keep the existing service; do not create a new Blueprint service if the goal is to retain its current URL.

### Render Blueprint

`render.yaml` describes a Node Web Service with the same build/start commands and environment-variable declarations. It is intended for creating a service from a Blueprint. Do not use it to create a duplicate when deploying through an existing service.

## Database Overview

The SQL setup defines the main application data areas, including:

- Student profiles and preferences
- Restaurant venues, menu items, fee tiers, coupons and combos
- Dineout venue information
- Campus gates and shop/pod records, staff links, SKUs and stock
- Pools and food/essentials orders
- Loop Coin ledger entries and Dineout bill records

Row Level Security is enabled on the application tables, with policies and grants defined in the setup SQL. Database functions support pool fees, coin balance, order/pool progression and Dineout share recording.

## Current Implementation Status

The project includes the core student and shopkeeper flows, Supabase-backed data access, demo seed data, the Gemini assistant integration and automated tests. It remains a prototype rather than a fully commercial ordering platform.

Before a real-world launch, the following work remains:

- Integrate and test a real payment provider.
- Replace sample Dineout crew members with real multi-account bill sharing and settlement.
- Integrate real merchant, inventory and delivery-partner systems where required.
- Review authentication, email confirmation, password protections and production access policies.
- Complete end-to-end testing with production-like accounts and data.

## Contributing

1. Create a feature branch.
2. Make focused changes and add or update tests.
3. Run `npm test`, `npx tsc --noEmit` and `npm run lint`.
4. Open a pull request describing the change and any environment or database updates.

## License

No license file is currently included. Unless a license is added to this repository, the code is not granted an open-source license by default.
