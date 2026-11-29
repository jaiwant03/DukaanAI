# DukaanAI — Voice-First Smart Retail Business Assistant

**Tagline:** *"Speak to your business. Make smarter decisions."*

DukaanAI is a voice-first MERN prototype designed for small Indian retail and kirana store owners. Instead of manually typing bills, flipping through notebooks, or calculating daily profit by hand, a shop owner simply speaks a natural transaction—such as *"I sold 5 packets of rice and 3 litres of cooking oil"*—reviews an instant confirmation breakdown calculated from live inventory prices, confirms the sale, and hears a spoken summary while MongoDB updates sales, profit, and stock automatically.

---

## Core Workflow

**SPEAK → UNDERSTAND → CONFIRM → EXECUTE → UPDATE → RESPOND**

1. **Speak or Type:** Captures voice via the browser Web Speech API (`en-IN`, `hi-IN`, `ta-IN`) with an always-available text fallback.
2. **Understand:** A deterministic local natural-language parser extracts intent, products, and quantities with zero external API keys required.
3. **Confirm:** Backend computes revenue, cost, and gross profit strictly from live MongoDB prices and shows a preview without mutating stock yet.
4. **Execute & Update:** Confirmation performs an atomic stock check/deduction with idempotency protection, saves the sale, and logs `InventoryMovement` records.
5. **Respond:** Refreshes dashboard KPIs, sales history, and insights, and reads back a confirmation summary via `SpeechSynthesis`.

---

## Tech Stack

- **Frontend:** React 18 (JavaScript), Vite, pure CSS, Lucide React icons, Recharts, Web Speech API & SpeechSynthesis
- **Backend:** Node.js, Express.js, Mongoose, REST APIs
- **Database:** MongoDB 7 with persistent Docker volume
- **AI / Parsing:** Deterministic local command parser (default, zero-key) with optional external LLM provider support (`AI_API_KEY`)
- **Containerization:** Docker & Docker Compose with Nginx `/api` reverse proxy

---

## Quick Start with Docker Compose (Recommended)

No Node.js, MongoDB, `.env` file, or AI API key setup is required on your machine.

### 1. Clone and start everything with one command

```bash
git clone <YOUR_PUBLIC_GITHUB_REPOSITORY_URL>
cd DukaanAI
docker compose up --build
```

### 2. Open the application

- **Frontend (Main App):** [http://localhost:3000](http://localhost:3000)
- **Health Check (via Frontend Proxy):** [http://localhost:3000/api/health](http://localhost:3000/api/health)

When started for the first time, the backend automatically seeds **Demo Retail Store** with 6 sample retail products (Rice packet, Cooking oil, Sugar, Milk packet, Wheat flour, and Tea powder). Restarts preserve existing data in the persistent `dukaanai-mongodb-data` Docker volume without creating duplicate products.

To stop containers while preserving data:

```bash
docker compose down
```

To reset all containers and database volume back to fresh demo data:

```bash
docker compose down -v
docker compose up --build
```

---

## Demonstration Workflow (Quick Verification)

1. Open [http://localhost:3000](http://localhost:3000) to view the **DukaanAI SaaS Landing Page**.
2. Click **Get Started** (`/signup`) to register a new shop account (optionally pre-populated with 6 starter retail staples) OR click **Login** (`/login`) and click **Fill Demo Retail Store Account** (`demo@dukaanai.in` / `Demo@1234`).
3. Inside the protected **DukaanAI Chatbot** (`/app`), click the **Microphone** button (or type in the message bar) and enter:
   `I sold 5 packets of rice and 3 litres of cooking oil.`
4. Verify the inline **YOUR SALE SUMMARY** preview:
   - Rice packet: `5 × ₹60 = ₹300` (Cost: `₹225`)
   - Cooking oil (1 litre): `3 × ₹150 = ₹450` (Cost: `₹375`)
   - Total Revenue: `₹750` | Total Cost: `₹600` | Gross Profit: `₹150`
   - Verify inventory in **Inventory** has **not** changed before confirming.
5. Click **Confirm Sale**.
6. Verify:
   - Spoken confirmation announces ₹750 total, 45 rice packets left, and 27 litres of cooking oil left.
   - **Rice packet** stock updates to `45 packets`, **Cooking oil (1 litre)** updates to `27 litres`.
   - **Today's Revenue** updates to `₹750`, **Number of Sales** to `1`, and **Gross Profit** to `₹150`.
   - The transaction appears in **Sales History**, **Inventory → Movement Log**, and persistent **Recent Conversations**.
7. Ask a business question via voice or text:
   - `"What are my total sales today?"`
   - `"How much rice stock is remaining?"`
   - `"Which product sold the most?"`
   - `"How much gross profit did I make today?"`
   - `"Which products need restocking?"`

---

## Local Development (Without Docker)

Ensure MongoDB is running locally on `mongodb://127.0.0.1:27017/dukaanai`.

### Backend

```bash
cd backend
npm install
npm start
```

### Frontend

```bash
cd frontend
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

---

## Running Automated Tests

The backend includes unit tests for command parsing and financial calculations as well as end-to-end API + MongoDB workflow tests:

```bash
cd backend
npm test          # Unit tests (command parser & sales calculator)
npm run test:all  # Unit + full MongoDB workflow tests (requires local MongoDB)
```

---

## Environment Variables

Both `backend/.env.example` and `frontend/.env.example` are provided as templates. **No `.env` file is required to run the application.**

- `AI_API_KEY` and `AI_PROVIDER` are strictly optional. When absent, DukaanAI runs 100% locally via its deterministic command parser and gracefully reports `"AI API key not configured"` if an external AI test is triggered in Settings.

---

## Project Structure

```text
DukaanAI/
├── backend/
│   ├── config/          # Environment and MongoDB connection helpers
│   ├── controllers/     # Express REST controllers
│   ├── middleware/      # Error handling and request validation
│   ├── models/          # Mongoose schemas (User, Business, Product, Sale, InventoryMovement)
│   ├── routes/          # API route definitions
│   ├── scripts/         # Idempotent demonstration data seeder
│   ├── services/        # Deterministic parser, sales calculator, inventory, analytics, optional AI
│   ├── tests/           # Node test runner unit & workflow suites
│   ├── utils/           # Error classes, async wrapper, multilingual number parser
│   ├── app.js           # Express application factory
│   ├── server.js        # Server bootstrapper with DB retry and startup seeding
│   ├── Dockerfile
│   └── .env.example
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/  # VoiceAssistantStudio, TransactionPreviewCard, Sidebar, Modals
│   │   ├── context/     # StoreContext global reactive store
│   │   ├── hooks/       # Web Speech API & SpeechSynthesis hooks
│   │   ├── pages/       # Overview, Voice Assistant, Sales History, Inventory, Insights, Settings
│   │   ├── services/    # Relative /api fetch client
│   │   ├── styles/      # Pure CSS design system
│   │   ├── utils/       # INR currency, dates, stock status formatters
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── Dockerfile
│   ├── nginx.conf       # Serves built app on :3000 and proxies /api to backend:5000
│   └── .env.example
├── docker-compose.yml
├── .dockerignore
├── .gitignore
├── DEMO_SCRIPT.md
├── PITCH_DECK.md
├── PITCH_DECK.pdf
└── README.md
```

---

## Cloud Deployment (Vercel Frontend + Render Backend + MongoDB Atlas)

The repository includes `render.yaml` and `frontend/vercel.json` so you can deploy directly from GitHub without breaking local Docker Compose.

### Step 1: Create a MongoDB Atlas Database
1. Create a free M0 cluster in MongoDB Atlas and create a database user.
2. Allow network access (`0.0.0.0/0` for Render dynamic IPs) and copy your connection string:
   `mongodb+srv://<user>:<password>@<cluster>.mongodb.net/dukaanai?retryWrites=true&w=majority`

### Step 2: Deploy Backend to Render
1. Push this repository to GitHub.
2. In Render, click **New → Web Service** (or **New → Blueprint** using `render.yaml`).
3. Configure:
   - **Root Directory:** `backend`
   - **Build Command:** `npm install --omit=dev`
   - **Start Command:** `npm start`
   - **Health Check Path:** `/api/health`
4. Add Environment Variables on Render:
   - `NODE_ENV=production`
   - `MONGODB_URI=<your-mongodb-atlas-uri>`
   - `ALLOWED_ORIGINS=https://your-app.vercel.app,https://*.vercel.app` *(optional; leave empty initially until Vercel gives you the URL)*
5. Verify your Render URL works by visiting `https://<your-render-service>.onrender.com/api/health`.

### Step 3: Deploy Frontend to Vercel
1. In Vercel, click **Add New → Project** and import your GitHub repository.
2. Configure:
   - **Framework Preset:** `Vite`
   - **Root Directory:** `frontend`
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
3. Add Environment Variable on Vercel:
   - `VITE_API_BASE_URL=https://<your-render-service>.onrender.com/api`
4. Deploy! `frontend/vercel.json` handles React Router SPA rewrites (`/login`, `/signup`, `/app`, etc.) automatically.
5. Once Vercel gives you the live URL (e.g. `https://dukaan-ai.vercel.app`), add it to Render's `ALLOWED_ORIGINS` environment variable for strict CORS protection.

> **Note on Voice & Free Tier:** Web Speech API (`SpeechRecognition`) requires **HTTPS** (which Vercel provides automatically) and works best in Chrome or Edge. On Render's free tier, the first request after inactivity may take 20–40 seconds to wake the backend; the frontend client waits up to 35 seconds automatically.

---

## Publishing to GitHub

```bash
git init
git add .
git commit -m "Build DukaanAI voice-first retail prototype"
git branch -M main
git remote add origin YOUR_PUBLIC_GITHUB_REPOSITORY_URL
git push -u origin main
```
