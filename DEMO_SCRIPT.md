# DukaanAI — Three-Minute Live YouTube Demonstration Script

**Target Duration:** ~2 minutes 55 seconds (under 3 minutes)  
**Setup Before Recording:**
1. Run `docker compose down -v && docker compose up --build` so **Demo Retail Store** starts in a clean, freshly seeded state.
2. Open Google Chrome or Microsoft Edge at `http://localhost:3000` (Web Speech API works best in Chromium browsers).
3. Allow microphone permission in the browser before starting the recording, and keep speakers/system audio enabled so viewers can hear `SpeechSynthesis` confirmation.

---

## Scene-by-Scene Script

### 0:00–0:20 — Introduction & Problem Statement
**On Screen:** DukaanAI main Overview screen (`http://localhost:3000`) showing **Demo Retail Store**.  
**Narration:**
> "Hi everyone! Across India, millions of small kirana and retail store owners track daily sales in paper notebooks and calculate profits manually at the end of the day. Typing every item into complex billing software during a busy rush isn't practical. Meet **DukaanAI** — a voice-first smart retail business assistant. Speak to your business, and make smarter decisions."

---

### 0:20–0:40 — Dashboard & Sample Inventory
**On Screen:** Point out the KPI cards (**Today's Revenue: ₹0**, **Number of Sales: 0**, **Today's Gross Profit: ₹0**), then scroll slightly or briefly click **Inventory** and back to **Overview** to show initial stock.  
**Narration:**
> "DukaanAI runs locally in Docker with MongoDB and requires zero external AI API keys. We've preloaded **Demo Retail Store** with six common retail products—for example, Rice packet at ₹60 selling price with 50 packets in stock, and Cooking oil at ₹150 with 30 litres in stock. Right now, Today's Revenue is ₹0 and no fake transactions exist."

---

### 0:40–1:15 — Live Voice Input
**On Screen:** Return to **Overview**, highlight the **DukaanAI Voice Assistant** centerpiece, click the blue **Microphone** button, watch the animated waveform, and speak clearly:  
**Spoken Command:**
> *"I sold 5 packets of rice and 3 litres of cooking oil."*

*(Fallback tip during demo: if recording in a silent environment or browser without mic, type the exact sentence into the manual command bar and click **Process Command**.)*

**Narration (while transcript appears):**
> "Watch how DukaanAI captures speech in real time, displays the recognized transcript, and parses both items locally without calling any paid LLM API."

---

### 1:15–1:40 — Product Recognition & Transaction Preview
**On Screen:** Show the **YOUR SALE SUMMARY** confirmation card that opens below the studio. Point to each row and total.  
**Narration:**
> "Before saving anything or touching inventory, DukaanAI pulls actual prices from MongoDB and calculates: 5 Rice packets at ₹60 equals ₹300, 3 litres of Cooking oil at ₹150 equals ₹450—a total revenue of ₹750, total cost of ₹600, and a gross profit of ₹150. Notice inventory is still 50 and 30 until I confirm."

---

### 1:40–2:00 — Confirm Transaction & Spoken Response
**On Screen:** Click **Confirm Sale** (or speak *"confirm"*). Wait for the spoken response banner and `SpeechSynthesis` voice playback.  
**Narration:**
> "Now I click **Confirm Sale**. DukaanAI executes an atomic stock check, saves the sale in MongoDB, logs inventory movements, and speaks the confirmation back to the shopkeeper."  
*(Pause briefly so viewer hears DukaanAI speak: "Your sale has been recorded successfully. You sold 5 rice packets and 3 litres of cooking oil. Your total sale amount is 750 rupees. Your rice stock is now 45 packets and cooking oil stock is 27 litres.")*

---

### 2:00–2:30 — Updated Stock, Revenue, Sales History & Insights
**On Screen:**
1. Highlight updated Overview KPIs (**Today's Revenue: ₹750**, **Number of Sales: 1**, **Gross Profit: ₹150**) and **Live Inventory Snapshot** (Rice: **45 packets**, Cooking oil: **27 litres**).
2. Click **Sales History** in the sidebar to show the persisted `TXN-...` record.
3. Click **Business Insights** to show real DB charts and data-driven insights.  
**Narration:**
> "Instantly, Today's Revenue jumps to ₹750, Gross Profit shows ₹150, Rice drops to 45 packets, and Cooking oil drops to 27 litres. In Sales History we have a complete MongoDB audit record, and Business Insights generates real charts strictly from recorded data—never fabricated numbers."

---

### 2:30–2:50 — Voice-Based Business Question
**On Screen:** Click **Overview** (or **Voice Assistant**), tap the Microphone (or click the sample prompt), and ask:  
**Spoken Question:**
> *"What are my total sales today?"*  
*(Optionally follow up with "How much rice stock is remaining?")*  
**Narration:**
> "Shop owners can also ask natural business questions—like *'What are my total sales today?'*—and DukaanAI queries MongoDB and speaks back the exact answer."

---

### 2:50–3:00 — Conclusion
**On Screen:** Overview screen with live stats and DukaanAI logo.  
**Narration:**
> "DukaanAI eliminates manual bookkeeping for small Indian retailers using a reliable, offline-capable voice workflow: Speak, Understand, Confirm, Execute, Update, and Respond. Thank you!"
