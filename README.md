# DevLens API

[![Node.js](https://img.shields.io/badge/Node.js-18%2B-339933?logo=node.js&logoColor=white)](https://nodejs.org/)
[![Express](https://img.shields.io/badge/Express-5.x-000000?logo=express&logoColor=white)](https://expressjs.com/)
[![GPT-4o Mini](https://img.shields.io/badge/AI-GPT--4o%20Mini-412991?logo=openai&logoColor=white)](https://github.com/marketplace/models)
[![Rate Limited](https://img.shields.io/badge/Rate%20Limited-5%20req%2Fmin-red)](https://github.com/muhammadSaadXCII/DevLens_API)
[![Made For](https://img.shields.io/badge/Powers-DevLens%20App-orange)](https://github.com/muhammadSaadXCII/DevLens_App)

A lightweight Node.js/Express middleware that sits between the [DevLens Flutter app](https://github.com/muhammadSaadXCII/DevLens_App) and GitHub's AI Inference API — keeping the `GITHUB_TOKEN` on the server and completely out of the client.

---

## 🧠 How It Works

```
Flutter App  →  POST /api/review  →  Express Server  →  GitHub AI (GPT-4o Mini)
                                            ↑
                                   GITHUB_TOKEN lives here
                                   (never reaches the client)
```

The server receives raw code from the Flutter app, validates the input, checks the rate limit, then forwards the request to GPT-4o Mini with a structured Senior Engineer system prompt — returning feedback formatted in clean Markdown covering language detection, bugs, security risks, performance issues, and an improved version of the submitted code.

---

## ✨ Features

- **Secure token handling** — `GITHUB_TOKEN` stored server-side via `.env`, never exposed to the client
- **Rate limiting** — max 5 requests per IP per 60 seconds to prevent API key abuse
- **Input validation** — rejects empty or invalid requests before they reach the AI endpoint
- **GPT-4o Mini via GitHub AI Inference** — uses `@azure-rest/ai-inference` with `AzureKeyCredential`
- **Structured AI prompt** — system prompt instructs the model to act as a Senior Software Engineer: detect language, identify issues, and return a better version of the code
- **Markdown response** — AI feedback returned as clean, structured Markdown ready for rendering
- **CORS enabled** — configured to accept cross-origin requests from the Flutter app

---

## 🛠️ Tech Stack

| | Technology |
|---|---|
| Runtime | Node.js 18+ |
| Framework | Express 5.x |
| AI Client | @azure-rest/ai-inference |
| AI Model | GPT-4o Mini via GitHub Models |
| Auth | AzureKeyCredential (GITHUB_TOKEN) |
| Rate Limiting | express-rate-limit |
| Config | dotenv |
| CORS | cors |

---

## 🚀 Getting Started

### Prerequisites

- Node.js v18+
- A GitHub Personal Access Token with access to [GitHub Models](https://github.com/marketplace/models)

### Installation

```bash
# 1. Clone the repo
git clone https://github.com/muhammadSaadXCII/DevLens_API.git
cd DevLens_API

# 2. Install dependencies
npm install
```

### Configuration

Create a `.env` file in the project root:

```env
PORT=8000
GITHUB_TOKEN=your_github_token_here
```

> ⚠️ Never commit your `.env` file — it's already in `.gitignore`.

### Run the Server

```bash
node server.js
# Server running on Port 8000
```

---

## 📡 API Reference

### `POST /api/review`

Submits code for AI-powered review.

**Request Body:**
```json
{
  "code": "def add(a, b):\n  return a + b"
}
```

**Success — `201 Created`:**
```json
{
  "review": "## Code Review\n\n**Language Detected:** Python\n\n### Issues Found\n..."
}
```

**Bad Request — `400`:**
```json
{
  "message": "No code provided."
}
```

**Rate Limited — `429 Too Many Requests`:**
```json
{
  "message": "Too many requests. Try again in 60 seconds."
}
```

**Error — `500 Internal Server Error`:**
```json
{
  "message": "Internal Server Error",
  "error": "error details here"
}
```

---

## 📂 Project Structure

```
DevLens_API/
├── server.js          # Express server, rate limiter, input validation, AI route
├── package.json       # Dependencies and metadata
├── package-lock.json  # Dependency lock file
├── .gitignore         # Excludes node_modules and .env
└── .env               # Environment variables (not committed)
```

---

## 🔐 Security Notes

- The `GITHUB_TOKEN` is loaded from `.env` at runtime and passed via `AzureKeyCredential` — it never appears in any response or log
- Rate limiting is enforced on `/api/review` — max 5 requests per IP per 60 seconds to prevent API key abuse
- Input validation rejects empty or invalid requests before they reach the AI endpoint
- CORS is enabled globally — for production, restrict allowed origins to your Flutter app's domain

---

## 🔗 Related

| Repo | Description |
|------|-------------|
| [DevLens_App](https://github.com/muhammadSaadXCII/DevLens_App) | Flutter frontend — clean architecture, Riverpod, split-panel UI |
| [DevLens_API](https://github.com/muhammadSaadXCII/DevLens_API) | This repo — Node.js/Express backend |
