# DukaanAI — Round 2 Hackathon Pitch Deck

---

## Slide 1: DukaanAI
**Tagline:** *Speak to your business. Make smarter decisions.*

**Introduction:**  
DukaanAI is a voice-first smart retail business assistant built for small Indian retail stores and kirana shops, turning everyday spoken transactions into accurate bookkeeping, automatic inventory updates, and real-time profit visibility.

---

## Slide 2: Problem & Solution

### The Problem Small Indian Retailers Face
- **Manual Notebooks & Mental Math:** Millions of independent store owners still write sales in paper registers and wait until late night to add totals or estimate profit.
- **Friction with Traditional Billing Software:** Keyboard-heavy POS systems slow down customer service during peak hours and require complex setup.
- **Blind Inventory & Profit Leakage:** Without real-time stock tracking, fast-moving staples run out unexpectedly and owners rarely see per-sale gross profit.

### The DukaanAI Solution
- **Voice-First Transaction Recording:** Owners speak naturally (*"I sold 5 packets of rice and 3 litres of cooking oil"*).
- **Verified Before Saving:** DukaanAI pulls real database prices, computes revenue, cost, and gross profit on the backend, and asks for confirmation before touching stock.
- **Core Product Loop:**  
  **SPEAK → UNDERSTAND → CONFIRM → EXECUTE → UPDATE → RESPOND**

---

## Slide 3: Target Users & Market

### Primary Target Users
- Small neighborhood grocery and kirana stores
- Provision and general merchandise stores
- Independent single-counter retail merchants managing sales, stock, and purchasing themselves

### Initial Pilot Strategy (Proposed)
- **Proposed Pilot Scope:** **50–100 small retail businesses** in neighborhood commercial hubs.
- **Transparency Note:** *This 50–100 store cohort is our proposed Round 2 validation pilot—not claimed as existing active users today. All prototype demonstrations currently run on labeled demonstration store data (`Demo Retail Store`).*

---

## Slide 4: Product Demonstration Workflow

1. **Voice Input:** Shop owner clicks the microphone (English primary; Hindi & Tamil selectable) or uses the text command fallback.
2. **Product Recognition:** Deterministic parser extracts product names and quantities and matches live MongoDB catalog items without guessing ambiguous entries.
3. **Preview & Confirmation:** Displays itemized revenue, cost, gross profit, and projected remaining stock before saving (`Confirm Sale`, `Edit Transaction`, or `Cancel`).
4. **Atomic Execution & Inventory Update:** On confirmation, MongoDB validates available stock, records the transaction with duplicate-prevention idempotency, reduces stock, and logs inventory movements.
5. **Spoken Response & Voice Q&A:** `SpeechSynthesis` confirms the exact amount and updated stock aloud, and owners can ask live questions such as *"What are my total sales today?"* or *"How much rice stock is remaining?"*.

---

## Slide 5: Technology Stack & Dependency Resilience

### Core Architecture (MERN + Docker)
- **Frontend:** React.js (JavaScript), Vite, pure CSS, Recharts, Web Speech API (`SpeechRecognition`), and `SpeechSynthesis`
- **Backend:** Node.js, Express.js, Mongoose REST APIs
- **Database:** MongoDB 7 with persistent Docker volume storage
- **Parsing Engine:** Local deterministic natural-language parser + optional backend LLM integration (`AI_API_KEY`)

### What Happens If External AI Becomes Expensive or Unavailable?
- **Zero-Key Core Operation:** DukaanAI starts and completes the entire sales recording, inventory update, and Q&A workflow with **no `.env` file and no external AI API keys**.
- **Deterministic Fallback:** All supported retail commands and calculations are handled locally by our deterministic parser and backend financial engine—AI models never fabricate prices or totals.
- **Graceful Voice & API Fallbacks:** Browser speech tools power voice where supported, manual text input remains available everywhere, and optional external AI features disable cleanly with clear status feedback without breaking core store operations.

---

## Slide 6: Launch Plan

1. **Pilot Cohort (50–100 Stores):** Begin with a focused pilot across 50–100 independent grocery and provision stores.
2. **Grassroots Distribution:** Reach shopkeepers through local merchant associations, neighborhood retail networks, and college entrepreneurship chapters.
3. **Hands-On Counter Onboarding:** Conduct live 3-minute in-shop demonstrations using each owner's top 15–20 everyday SKUs.
4. **Feedback-Driven Accuracy:** Collect real-world voice phrasing, Hinglish/Tamil terminology, and unit variations from pilot stores to expand deterministic parser coverage.
5. **Organic Growth:** Scale via shopkeeper-to-shopkeeper referrals, wholesaler partnerships, and regional language packs.

---

## Slide 7: Expected Impact & Future Scope

### Expected Impact for Shop Owners
- **Less Manual Recordkeeping:** Replaces end-of-day paper tallying with instant spoken logging.
- **Real-Time Inventory Visibility:** Automatic stock deductions and reorder threshold alerts prevent unexpected stockouts.
- **Accessible Business Decisions:** Instant answers on daily revenue, gross profit, and top-selling staples—no accounting expertise required.
- **Smarter Purchasing:** Clear sales velocity helps merchants allocate working capital to high-demand items.

### Future Scope
- Deeper regional multilingual intelligence (Tamil, Hindi, Telugu, Kannada, Marathi voice patterns)
- Supplier purchasing & low-stock reorder lists
- Multi-week historical demand forecasting once genuine transaction history accumulates
- Optional GST-ready invoice export and WhatsApp daily summary reports
