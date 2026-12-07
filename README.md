# Code Review Studio

[![React](https://img.shields.io/badge/React-19-61dafb?logo=react)](https://react.dev/)
[![Node.js](https://img.shields.io/badge/Node.js-Express-339933?logo=node.js)](https://nodejs.org/)
[![No paid API](https://img.shields.io/badge/API%20cost-%240-6d5dfc)](#how-reviewing-works)
[![License](https://img.shields.io/badge/License-MIT-yellow)](LICENSE)

Code Review Studio is a full-stack code review app that works locally and on ordinary cloud hosting without a local model server, provider account, API key, or usage credits. It uses a deterministic static-analysis engine in the Express backend, so the deployed review button remains available on the free Render plan.

## Features

- Review JavaScript, TypeScript, Python, Java, C, and C++
- Balanced, strict, and security-focused rule profiles
- Security, performance, readability, maintainability, and best-practice scores
- Drag-and-drop or file-picker code upload
- Import a public file directly from a GitHub file URL
- Apply conservative mechanical fixes to the editor
- Browser-local profile, review history, and saved reviews
- Export reviews as JSON for teammates or as PDF reports
- Responsive dark and light interface
- Optional MongoDB-backed authentication API
- Docker, Kubernetes, and GitHub Actions configuration

## How reviewing works

The backend runs a built-in rule engine. It detects common patterns such as hard-coded credentials, unsafe dynamic execution, SQL string interpolation, unbounded C/C++ operations, unsafe Python shell execution, loose JavaScript equality, async-loop mistakes, and maintainability issues.

Reviewing is free because no source code is sent to an external model. The trade-off is that results are deterministic rule-based analysis, not generative-AI reasoning. This is intentional: a cloud-hosted generative model always needs someone to pay for compute once any promotional quota ends.

## Project structure

```text
AI-Code-Review/
├── .github/workflows/ci.yml
├── codeReview/
│   ├── backend/
│   ├── frontend/
│   └── Dockerfile
├── k8s/deployment.yaml
├── docker-compose.yml
└── render.yaml
```

## Run locally

Requirements: Node.js 22+ and npm.

```bash
git clone https://github.com/rachit1807/AI-Code-Review.git
cd AI-Code-Review
npm ci --prefix codeReview/backend
npm ci --prefix codeReview/frontend
npm run build --prefix codeReview/frontend
npm start --prefix codeReview/backend
```

Open `http://localhost:3000`.

The review features need no environment variables. The optional authentication API requires:

```env
MONGODB_URI=mongodb+srv://...
JWT_SECRET=replace-with-a-long-random-value
```

If `MONGODB_URI` is omitted or the database is unavailable, the app starts normally and code review still works; only account storage is disabled.

## Deploy on Render

The included [`render.yaml`](render.yaml) builds the React frontend and serves it through the Express service.

1. Create or update a Render Blueprint from this repository.
2. Allow Render to deploy the `ai-code-review` web service.
3. Optionally set `MONGODB_URI` for registration and login. Render creates `JWT_SECRET` automatically.

No model endpoint or model API key is needed. Free Render services can sleep while idle, so the first request after inactivity may take longer.

## Docker

```bash
docker compose up --build
```

Then open `http://localhost:3000`.

## API

`POST /ai/get-review`

```json
{
  "code": "const value = input == 1;",
  "language": "javascript",
  "mode": "standard"
}
```

Modes are `standard`, `strict`, and `security`. The response contains scores, structured findings, safely improved code, and a Markdown report.

`GET /health` returns the service state and active review-engine type.

## CI/CD and Kubernetes

GitHub Actions installs both applications and builds the production frontend for every push and pull request. The Kubernetes manifest in [`k8s/deployment.yaml`](k8s/deployment.yaml) is ready for a container registry image; replace its example image name if your registry differs.

## Roadmap

These require additional infrastructure and are not presented as finished features:

- Whole-repository GitHub analysis
- Real-time team workspaces
- Email verification and password reset delivery
- Administrative role management
- Optional cloud generative-model integrations

The current profile, history, saved-review, and sharing tools use browser storage so they remain free and do not require a database.

## License

MIT
