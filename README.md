# Creators.app — Authentication, Onboarding & Booking Flow

A responsive **React + Vite** implementation of the Creators.app authentication, creator onboarding, website preview, and 1:1 bookings & availability flows.

## Tech Stack

- **React 18** (JSX)
- **Vite**
- **React Router DOM**
- **React Hook Form**
- **React Easy Crop**
- **Lucide React**
- **Plain CSS** design system (`variables.css`, `typography.css`, `global.css`, `components.css`, `responsive.css`)
- **LocalStorage** state persistence (`creators_app_users_v1`, `creators_app_session_v1`, `creators_app_bookings_v3`)

## Local Setup

```bash
npm install
npm run dev
```

Runs locally at `http://localhost:5173`.

## Production Build & Vercel Deployment

```bash
npm run build
```

Configured for zero-config deployment on **Vercel** (`vercel.json` handles SPA rewrites so direct route refreshes work cleanly).

## Notes on Demo State

- **Phone OTP Verification**: Enter mock verification code `123456`.
- **Google / Apple Sign-In**: Simulates OAuth sign-in (`creator.demo@gmail.com` / `creator.demo@icloud.com`) and routes to onboarding or `/dashboard`.
- **Image Upload Failure Fallback**: Selecting a file containing `fail` in its filename triggers the `Upload Failed` modal for QA testing.
- **Persistence**: User accounts, profile edits, website theme/font choices, weekly availability, unavailable days, booking requests, and upcoming calls persist in browser `localStorage`.
