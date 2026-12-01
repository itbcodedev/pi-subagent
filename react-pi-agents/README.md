# React + TypeScript + Pi Agent Example

This is a full-stack example application showing how to integrate Pi agent into a React + TypeScript app.

## Architecture

- **Frontend**: React + TypeScript + Vite
- **Backend**: Express + TypeScript + `@earendil-works/pi-coding-agent` SDK
- **Communication**: HTTP API with Server-Sent Events (SSE) for streaming

## Prerequisites

- Node.js 22.19 or newer
- Pi installed globally
- AI provider credentials (API key or OAuth)

## Setup

```bash
# Install all dependencies
npm run install:all

# Or install manually
cd backend && npm install
cd ../frontend && npm install
```

## Configure Credentials

Create `backend/.env`:

```bash
ANTHROPIC_API_KEY=your-key
# or
OPENAI_API_KEY=your-key
```

Alternatively, use `pi login` to store credentials in `~/.pi/agent/auth.json`.

## Run

```bash
npm run dev
```

- Frontend: http://localhost:5173
- Backend: http://localhost:3001

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/health` | Health check |
| POST | `/api/sessions` | Create new Pi session |
| GET | `/api/sessions/:id` | Get session info |
| POST | `/api/sessions/:id/prompt` | Send prompt (SSE stream) |

## Project Structure

```
react-pi-agents/
├── backend/
│   ├── src/
│   │   └── server.ts
│   ├── package.json
│   └── tsconfig.json
├── frontend/
│   ├── src/
│   │   ├── App.tsx
│   │   ├── api.ts
│   │   ├── main.tsx
│   │   ├── App.css
│   │   └── index.css
│   ├── package.json
│   ├── tsconfig.json
│   └── vite.config.ts
└── package.json
```

## How It Works

1. User clicks "Start Session" → frontend calls `POST /api/sessions`
2. Backend creates a Pi agent session using `createAgentSession()`
3. User types a message → frontend calls `POST /api/sessions/:id/prompt`
4. Backend calls `session.prompt()` and streams Pi events via SSE
5. Frontend renders streaming text in real-time

## Customization

- Change model in backend by passing `model` option to `createAgentSession()`
- Add custom tools by passing `customTools` option
- Load project resources by setting `cwd` to your project directory
- Enable codemode/MCP extensions via `DefaultResourceLoader`

## Security Notes

- Never expose Pi credentials or API keys to the frontend
- The backend runs with the same permissions as the user who starts it
- Review any project-local resources before granting trust
