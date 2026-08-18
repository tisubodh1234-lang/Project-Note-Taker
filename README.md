# Note Taker

Full-stack personal note-taking app using React/Vite, Express, MongoDB/Mongoose, JWT authentication and Groq AI summarisation.

## Features
- Register and login with JWT
- Logout button and persistent sessions
- User-specific notes
- Create, edit, delete and complete notes
- Search and category filtering
- Groq AI summarisation

## Backend
```powershell
cd Backend
npm install
npm start
```

Create `Backend/.env` from `.env.example` and add your own Groq API key.

## Frontend
```powershell
cd Frontend
npm install
npm run dev
```

Open `http://localhost:5173`.

Auth endpoints:
- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/auth/me`

Notes are protected by JWT.

Groq uses Groq's OpenAI-compatible Responses API at `https://api.groq.com/openai/v1` with `openai/gpt-oss-20b` by default.
