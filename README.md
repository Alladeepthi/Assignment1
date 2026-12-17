# Creators.app — Full-Stack Monorepo (`frontend/` & `backend/`)

Clean two-folder separation for the **Creators.app** authentication, onboarding, and website preview platform.

## Folder Structure

```text
assignment1/
├── frontend/          # React + Vite (JSX) client application
└── backend/           # Python FastAPI REST API & JWT authentication
```

## Quick Start

Run the backend and frontend in two separate terminals:

### 1. Backend (`backend/` — FastAPI)

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
uvicorn app.main:app --reload --port 5000
```

Runs on `http://localhost:5000` (Swagger docs at `http://localhost:5000/docs`).

### 2. Frontend (`frontend/`)

```bash
cd frontend
npm install
npm run dev
```

Runs on `http://localhost:5173` and proxies `/api/*` requests to `http://localhost:5000`.

## Mock Integrations Requiring Production Credentials

See `backend/.env.example` for environment keys:
- **OAuth**: Google (`GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`) and Apple (`APPLE_CLIENT_ID`, `APPLE_TEAM_ID`, `APPLE_KEY_ID`)
- **SMS OTP**: Twilio (`TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN`, `TWILIO_PHONE_NUMBER`) — mock verification code is `123456`
- **Password Reset Email**: Transactional email provider (`EMAIL_API_KEY`, `EMAIL_FROM`)
- **Database & Media Storage**: Replace `backend/src/store/db.js` JSON storage with PostgreSQL/MongoDB and S3/R2 for avatar uploads
- **Bookings Calendar, Payments & AI Calls**: Booking availability, INR pricing, and AI brand call preferences are persisted via `backend/src/routes/bookingRoutes.js` and `localStorage`; real calendar sync, Razorpay/Stripe payments, and live AI voice calling require production provider credentials.
