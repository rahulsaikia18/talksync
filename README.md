# TalkSync AI

**Speak Naturally. Understand Globally.**

TalkSync AI is a real-time 1-on-1 video conferencing web application built with React, Vite, Tailwind CSS, Node.js, Express, MongoDB, WebRTC, Socket.IO, and Groq AI. Both participants can speak in their native languages while hearing the other participant's speech translated into their preferred listening language with AI voice dubbing and synchronized subtitles.

## Key Features

- **1-on-1 Video Meetings (Max 2 Participants):** Peer-to-peer WebRTC audio/video, screen sharing (`getDisplayMedia`), full-screen mode, meeting timer, and backend-enforced 2-participant room limit.
- **Independent Two-Way AI Translation:**
  - Voice-activity-based microphone chunking via Web Audio API + `MediaRecorder`.
  - Speech-to-Text via Groq Whisper (`whisper-large-v3-turbo`).
  - Real-time translation via Groq LLM (`llama-3.1-8b-instant`).
  - External TTS synthesis (ElevenLabs / OpenAI / Deepgram) with graceful browser `speechSynthesis` fallback when no TTS API key is configured.
  - Overlap-free FIFO audio playback queue; speakers never hear their own translated voice.
- **Live Bilingual Subtitles:** Dynamic subtitles showing speaker name, original speech, and translated text with independent visibility toggles.
- **Complete Authentication:** Registration with 6-digit email OTP verification (TTL-indexed), JWT login, remember-me session, and forgot/reset password via OTP.
- **Dashboard, History, Profile & Settings:** Meeting statistics, searchable/filterable meeting history, profile picture upload, email change with OTP, and AI voice/translation preferences.

## Project Structure

```text
Talksync/
├── backend/
│   ├── .env.example
│   └── src/
│       ├── config/          # DB, env, Nodemailer, Cloudinary
│       ├── controllers/     # Auth, User, Meeting, Translation, Contact
│       ├── middleware/      # JWT auth, rate limiters, multer, error handler
│       ├── models/          # User, Meeting, MeetingParticipant, OTP, ContactMessage
│       ├── routes/          # Express REST API routes
│       ├── services/        # OTP, JWT, Meeting, Groq AI, TTS
│       ├── sockets/         # Socket.IO WebRTC signaling & AI translation pipeline
│       ├── utils/           # ApiError, asyncHandler, languages
│       ├── validators/      # Request payload validators
│       ├── app.js
│       └── server.js
└── frontend/
    ├── .env.example
    └── src/
        ├── components/      # common, auth, meeting, translation
        ├── context/         # AuthContext, ThemeContext, SocketContext
        ├── hooks/           # useWebRTC, useAudioCapture, useTranslationAudioQueue
        ├── pages/           # Public, Auth, Dashboard, MeetingRoom, History, Profile, Settings
        ├── routes/          # AppRoutes
        ├── services/        # Axios API clients
        └── utils/           # Language list & formatters
```

## Setup Instructions

### 1. Prerequisites

- Node.js v18+ (tested with v22.20.0)
- MongoDB (local instance or MongoDB Atlas connection string)
- Groq API Key (`https://console.groq.com`)
- Optional: TTS API Key (ElevenLabs, OpenAI, or Deepgram) and SMTP credentials for OTP emails (if SMTP is omitted in development, OTP codes are logged to the backend console).

### 2. Backend Setup

```bash
cd backend
cp .env.example .env
# Edit .env with your MONGODB_URI, JWT_SECRET, GROQ_API_KEY, etc.
npm install
npm run dev
```

The backend runs on `http://localhost:5000` by default.

### 3. Frontend Setup

```bash
cd frontend
cp .env.example .env
# Ensure VITE_API_URL=http://localhost:5000/api and VITE_SOCKET_URL=http://localhost:5000
npm install
npm run dev
```

The frontend runs on `http://localhost:5173` by default.

### 4. Testing Two-Way Translation

1. Open two separate browser windows (or an incognito window) and register/verify two accounts.
2. User A creates a meeting, sets Speaking = **English**, Listening = **English**, and copies the invite link.
3. User B joins via the link, sets Speaking = **Hindi**, Listening = **Hindi**.
4. Speak into User A's microphone: User B will see English/Hindi subtitles and hear the translated Hindi voice, while User A continues speaking uninterrupted.
