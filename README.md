# PikAI — Deterministic Packaged Commodity Compliance Engine

PikAI is a specialized food-label compliance assistant for Legal Metrology (Packaged Commodities) Rules, 2011.

It isolates AI uncertainty from regulatory logic using a two-stage architecture:
1. **AI Extraction:** Gemini 3.6 Vision extracts raw observations (e.g., "What text is printed next to MRP?") from uploaded images into a strictly validated Pydantic `ProductContext`.
2. **Deterministic Rules:** Deterministic Python code executes the 8 V1 compliance rules against the `ProductContext` to decide the outcome (`pass`, `fail`, `needs_review`). AI is strictly forbidden from making compliance decisions.

## V1 Scope: 8 Mandatory Declarations

PikAI V1 implements 8 specific checks corresponding to Rule 6:
1. **LMPC-001** — MRP / Retail Sale Price
2. **LMPC-002** — Net Quantity
3. **LMPC-003** — Generic/Common Product Name
4. **LMPC-004** — Manufacturer / Packer / Importer
5. **LMPC-005** — Consumer-Care Information
6. **LMPC-006** — Country of Origin
7. **LMPC-007** — Date Declaration
8. **LMPC-008** — Unit Sale Price

## Architecture

```
Images (JPEG/PNG/WebP, max 5, up to 10MB)
  ↓
[ FastAPI Backend ]
  ↓
Gemini 3.6 Flash (Vision Extraction)
  ↓
Pydantic Validation (ProductContext schema)
  ↓
8 Deterministic Python Rules (LMPC-001 to LMPC-008)
  ↓
Evidence Generation (Linking findings back to specific images)
  ↓
[ React Frontend ]
```

## Evidence Model
PikAI ties every finding to specific images via Evidence IDs.
- Findings never invent coordinates or visual bounding boxes.
- Multiple-image behavior safely attributes observations across all provided images.
- If data is ambiguous or unobserved, rules fail safely to a "Needs Review" state rather than hallucinating confidence.

## Tech Stack

- **Frontend:** React, TypeScript, Vite, Tailwind CSS v4
- **Backend:** FastAPI, Pydantic, Uvicorn, Google GenAI SDK (`google-genai`)
- **Testing:** `unittest` (Backend), `oxlint` (Frontend Lint)

## Local Setup

### 1. Environment Variables
Create a single `.env` file in the repository root directory (i.e., `C:\Users\tejas\pikai\.env`):
```env
GEMINI_API_KEY=your_gemini_api_key_here
GEMINI_MODEL=gemini-3.6-flash
```
*Note: The frontend does not require or contain any API keys. The backend manages all external credentials.*

### 2. Backend
Requires Python 3.10+ (tested on Python 3.13).
```bash
cd backend
python -m venv .venv
# Activate venv (Windows): .\venv\Scripts\activate
# Activate venv (Unix): source .venv/bin/activate
pip install -r requirements.txt

# Run the API
python -m uvicorn backend.main:app --reload
```
The API runs at `http://127.0.0.1:8000` (Swagger docs at `/docs`).

### 3. Frontend
Requires Node.js 18+.
```bash
cd frontend
npm install

# Run the development server
npm run dev
```
The UI runs at `http://127.0.0.1:5173`.

### 4. Testing
Backend tests include 65 verified tests validating the failure paths and deterministic rules engine.
```bash
# Run backend tests from the project root
$env:PYTHONPATH="C:\Users\tejas\pikai"; .\backend\.venv\Scripts\python.exe -m unittest discover -s backend/tests -p "test_*.py" -v
```

## Known Limitations & Status

**IMPORTANT: This is a demo/portfolio project.**
- **Live Extraction Dependency:** Successful real-world image extraction depends strictly on providing valid, functional Gemini API credentials. Currently, real-package extraction has not been successfully demonstrated or deployed live due to external API credential blockers.
- **No Certification:** This tool does NOT provide legal certification or guarantee real-world compliance accuracy. The compliance verdicts are for demonstration purposes.
- **Accuracy Claims:** There are no claimed real-world accuracy percentages, confidence scores, or fake success rates.
- **Deployment:** The simplest deployment path involves deploying the built Vite static assets to a frontend host (e.g., Vercel, Netlify) and the FastAPI app to a backend host (e.g., Render, Railway) with the `GEMINI_API_KEY` configured in the backend environment.
