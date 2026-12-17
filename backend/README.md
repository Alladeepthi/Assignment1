# Creators.app Backend

Node.js + Express REST API supporting email auth, phone OTP mock verification, OAuth-ready handlers, password reset requests, and creator onboarding persistence.

## Setup

```bash
npm install
cp .env.example .env
npm run dev
```

## API Endpoints

- `GET /api/health`
- `POST /api/auth/check-email`
- `POST /api/auth/register`
- `POST /api/auth/login`
- `POST /api/auth/oauth/:provider` (`google` | `apple`)
- `POST /api/auth/phone/send-otp`
- `POST /api/auth/phone/verify-otp` (mock OTP: `123456`)
- `POST /api/auth/forgot-password`
- `GET /api/auth/me` (Bearer JWT)
- `PUT /api/onboarding/profile` (Bearer JWT)
- `PUT /api/onboarding/website` (Bearer JWT)
- `POST /api/onboarding/complete` (Bearer JWT)
- `GET /api/bookings/state` (Bearer JWT)
- `PUT /api/bookings/settings` (Bearer JWT)
- `PUT /api/bookings/availability` (Bearer JWT)
- `PUT /api/bookings/ai-setup` (Bearer JWT)
