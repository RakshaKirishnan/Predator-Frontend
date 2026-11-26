# Predator — Face Auth Frontend

Next.js 14 facial biometric authentication and security management console for **Predator**. Uses **MediaPipe Face Mesh** in the browser for real-time facial landmark guidance and streams captured frames to the Predator FastAPI backend for verification.

---

## Key Features

- **Real-Time Face Capture**: Guided webcam capture powered by `@mediapipe/face_mesh` and `@mediapipe/camera_utils`.
- **Passwordless Onboarding & Login**: Face sign-up, face login, and invite-based enrollment (`/auth/accept-invite`).
- **Security Dashboard**: View authentication metrics and recent usage logs (`/dashboard`).
- **Member Management**: Inspect and manage enrolled members (`/members`).
- **Email Template Settings**: Customize, preview, and reset invitation/alert email templates (`/settings`).
- **Standalone Production Build**: Configured with `output: "standalone"` and a multi-stage `node:20-alpine` Dockerfile.

---

## Tech Stack

| Layer                      | Technology                                                            |
| :------------------------- | :-------------------------------------------------------------------- |
| **Framework**        | Next.js 14 (`^14.1.0`, App Router)                                  |
| **UI Library**       | React (`>=18`), TypeScript (`^5.4.0`), Lucide React (`^1.31.0`) |
| **Face Tracking**    | `@mediapipe/face_mesh`, `@mediapipe/camera_utils`                 |
| **Containerization** | Docker & Docker Compose (`node:20-alpine`)                          |

---

## Project Structure

```text
frontend/
├── public/                    # Static assets
├── src/
│   ├── api/                   # Backend API client helpers
│   ├── app/                   # Next.js App Router pages
│   │   ├── auth/accept-invite/  # Invite acceptance & face enrollment page
│   │   ├── dashboard/           # Security overview & usage logs
│   │   ├── help/                # Documentation & help page
│   │   ├── members/             # Member directory & management
│   │   ├── settings/            # Email template configuration
│   │   ├── layout.tsx           # Root layout
│   │   └── page.tsx             # Landing / Face Login & Signup
│   ├── components/            # Reusable UI & face-capture components
│   ├── hooks/                 # Custom React hooks (camera, auth, etc.)
│   ├── lib/                   # Shared utilities
│   ├── services/              # Frontend service layer
│   ├── types/                 # TypeScript interfaces
│   ├── index.ts               # Package entrypoint
│   └── middleware.ts          # Next.js route protection middleware
├── .env.example               # Environment variable template
├── Dockerfile                 # Multi-stage production Docker image
├── docker-compose.yml         # Frontend container definition
├── next.config.js             # Next.js config (standalone output)
├── package.json               # Dependencies & npm scripts
└── tsconfig.json              # TypeScript configuration
```

---

## Prerequisites

- **Node.js 18+** (`v20 LTS` recommended) and **npm**
- **Predator Backend** running at `http://localhost:8090` (or the URL configured in `.env`)
- **Webcam** with browser camera permissions granted (browsers allow camera access on `http://localhost` without HTTPS)

---

## Quick Start (Local Development)

### 1. Configure Environment Variables

**macOS / Linux:**

```bash
cp .env.example .env
```

**Windows (PowerShell):**

```powershell
Copy-Item .env.example .env
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Start the Development Server

```bash
npm run dev
```

Open **`http://localhost:3000`** in your browser.

## Available Scripts

| Command           | Description                                                              |
| :---------------- | :----------------------------------------------------------------------- |
| `npm run dev`   | Starts the Next.js development server on port `3000` with Fast Refresh |
| `npm run build` | Builds the optimized production bundle (`.next/standalone`)            |
| `npm run start` | Runs the production Next.js server                                       |

---

## Production Deployment (Docker)

`frontend/docker-compose.yml` joins the external `predator-net` Docker network created by the backend stack. Ensure the backend Docker stack is started first (`cd ../backend && docker compose up -d`), then run:

```bash
docker compose up -d --build
```

- Exposes the Next.js standalone server on port `3000`.
- Bakes `NEXT_PUBLIC_FACE_AUTH_API_URL` at build time (defaults to `http://localhost:8090`).
- Includes a container healthcheck against `http://127.0.0.1:3000/`.

---

## Environment Variables

| Variable                          | Default                   | Description                                    |
| :-------------------------------- | :------------------------ | :--------------------------------------------- |
| `NEXT_PUBLIC_FACE_AUTH_API_URL` | `http://localhost:8090` | Base URL of the Predator Face Auth backend API |

---

## Application Routes

| Route                   | Purpose                                              |
| :---------------------- | :--------------------------------------------------- |
| `/`                   | Primary authentication screen (Face Login / Sign Up) |
| `/auth/accept-invite` | Member invitation acceptance and face registration   |
| `/dashboard`          | Authentication telemetry cards and usage logs        |
| `/members`            | Enrolled member management                           |
| `/settings`           | Email template editor, preview, and reset            |
| `/help`               | User help and guidance                               |
