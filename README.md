# CardioAI — Intelligent Insights for a Healthier Heart

> **Educational prototype only.** CardioAI is a machine-learning demonstration tool,  
> not a clinically validated medical device. Results are not a diagnosis.

---

## Overview

CardioAI is a full-stack educational platform that estimates heart-disease risk using a machine-learning model trained on the UCI Cleveland Heart Disease Dataset. It features a polished React frontend, a FastAPI backend, and a scikit-learn model pipeline.

---

## Features

| Feature | Status |
|---|---|
| ML risk prediction (13 clinical features on UCI Cleveland dataset) | ✅ Implemented |
| FastAPI REST backend & Pydantic v2 schemas | ✅ Implemented |
| Multi-step assessment form with English / Hindi (`EN \| HI`) toggle | ✅ Implemented |
| Clinical Reference Ranges Guide & popover explanations | ✅ Implemented |
| Simultaneous Multi-File Upload (Lab Report + ECG Rhythm Strip) | ✅ Implemented |
| On-device native OCR (Windows WinRT + PyMuPDF, zero cloud APIs) | ✅ Implemented |
| 3-Section Results Report (Quick Assessment, Detailed Report, ECG Analysis) | ✅ Implemented |
| Printable / PDF Export Report Layout | ✅ Implemented |
| Statistics page with interactive WHO & ICMR 2023 CVD data | ✅ Implemented |
| Personal dashboard with local assessment history & management | ✅ Implemented |
| Phone Number + OTP Authentication flow (Dev Mode disclosure) | ✅ Implemented |
| Dedicated Credits & Contributors page | ✅ Implemented |

---

## Technology Stack

**Frontend:** React 18, Vite, Tailwind CSS, Recharts, Lucide React, React Router v6  
**Backend:** Python 3.12, FastAPI, Pydantic v2, Uvicorn  
**Machine Learning:** scikit-learn, pandas, NumPy, joblib  
**Document Processing:** PyMuPDF, Pillow  
**Testing:** Pytest, pytest-asyncio, httpx

---

## Prerequisites

- **Node.js** ≥ 18 — [nodejs.org](https://nodejs.org/)
- **Python** ≥ 3.11 — [python.org](https://www.python.org/)
- **npm** or **pnpm**
- **Git**

---

## Installation

### 1. Clone the repository

```bash
git clone <your-repo-url>
cd CardioAI
```

### 2. Configure environment

```bash
copy .env.example .env
# Edit .env with your values (SECRET_KEY is required)
```

Generate a random SECRET_KEY:
```bash
python -c "import secrets; print(secrets.token_hex(32))"
```

### 3. Install backend dependencies

```bash
cd backend
py -3.12 -m pip install -r requirements.txt
# or: python -m pip install -r requirements.txt
cd ..
```

### 4. Install frontend dependencies

```bash
cd frontend
npm install
cd ..
```

---

## Dataset Preparation & Model Training

The training script automatically downloads the UCI Cleveland Heart Disease dataset.  
If the download fails (no network), it uses a built-in representative sample.

```bash
cd ml/training
py -3.12 train.py
cd ../..
```

This creates:
- `ml/artifacts/cardioai_model.joblib` — trained model pipeline
- `ml/artifacts/model_info.json` — model metadata
- `ml/evaluation/results.json` — evaluation metrics

**Dataset:** UCI Heart Disease (Cleveland), 303 records, 13 features  
**Source:** https://archive.ics.uci.edu/dataset/45/heart+disease  
**License:** Public domain (research use)

---

## Running the Application

### Option A: Automatic startup (Windows)

```bash
start.bat
```

### Option B: Manual (two terminals)

**Terminal 1 — Backend:**
```bash
cd backend
py -3.12 -m uvicorn app.main:app --reload --port 8000
```

**Terminal 2 — Frontend:**
```bash
cd frontend
npm run dev
```

Then open: **http://localhost:5173**

API docs available at: **http://localhost:8000/docs**

---

## Google OAuth Setup (Optional)

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a project → APIs & Services → Credentials → Create OAuth 2.0 Client ID
3. Application type: Web application
4. Authorised redirect URI: `http://localhost:8000/api/auth/google/callback`
5. Copy Client ID and Client Secret to your `.env` file:

```
GOOGLE_CLIENT_ID=your-client-id.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=your-secret
```

Without these values, the app runs in **demo mode** — authentication UI is present but login is clearly marked as requiring configuration.

---

## Running Tests

```bash
cd backend
py -3.12 -m pytest tests/ -v
```

---

## Project Structure

```
CardioAI/
├── frontend/          # React + Vite + Tailwind frontend
│   ├── src/
│   │   ├── components/    # Reusable UI components
│   │   ├── pages/         # Page components (routes)
│   │   ├── services/      # API service layer
│   │   ├── hooks/         # React hooks
│   │   └── styles/        # Global CSS
│   └── package.json
├── backend/           # FastAPI backend
│   ├── app/
│   │   ├── api/           # Route handlers
│   │   ├── schemas/       # Pydantic models
│   │   ├── services/      # Business logic
│   │   └── security/      # JWT auth utilities
│   ├── tests/
│   └── requirements.txt
├── ml/                # ML pipeline
│   ├── training/          # Training script
│   ├── artifacts/         # Saved model (gitignored)
│   └── evaluation/        # Metrics output
├── docs/
├── .env.example
├── .gitignore
└── README.md
```

---

## API Reference

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/health` | Health check |
| POST | `/api/predict` | Heart disease risk prediction |
| GET | `/api/model-info` | Model metadata and evaluation |
| GET | `/api/statistics` | CVD statistics (WHO/ICMR) |
| POST | `/api/reports/extract` | Extract values from multi-document medical & ECG reports |
| POST | `/api/auth/otp/send` | Send phone OTP (Dev Mode displays OTP) |
| POST | `/api/auth/otp/verify` | Verify OTP and issue JWT access token |
| GET | `/api/auth/me` | Get current user |

---

## Privacy & Data Handling

- Assessment inputs are processed in-memory; not stored server-side without authentication.
- Assessment history in demo mode is stored in browser localStorage only.
- Uploaded medical reports and ECG images are processed temporarily and deleted immediately after extraction.
- Zero data is sent to external cloud AI APIs.
- See the in-app [Privacy page](http://localhost:5173/privacy) for full details.

---

## Medical Disclaimer

**CardioAI is an educational machine-learning prototype.**  
Its estimates are based on patterns in the UCI Cleveland Heart Disease Dataset (303 records).  
Results are NOT a medical diagnosis. The model has not been clinically validated.  
Do not use this application to make medical decisions or to delay seeking professional care.  
If you are experiencing chest pain or a cardiac emergency, call your local emergency services immediately.

---

## Credits & Contributors

1. **Shivansh Thakur** — Student at Chandigarh University
2. **Japneet Kaur** — Student at Chandigarh University
3. **Robin Singh** — Student at Chandigarh University

**Project Acknowledgements:**
- UCI Machine Learning Repository: Heart Disease Dataset (Cleveland Clinic Foundation)
- World Health Organization (WHO): Global Health Observatory (Cardiovascular Diseases, 2023)
- Indian Council of Medical Research (ICMR): India: Health of the Nation's States Report (2023)
- Open-Source Libraries: FastAPI, scikit-learn, NumPy, React, Vite, Tailwind CSS, Recharts, Lucide React.
See the in-app [Credits page](http://localhost:5173/credits) for full details.

---

## License

Educational use only. The UCI dataset is used under public research terms.  
Refer to individual library licenses for open-source dependencies.

