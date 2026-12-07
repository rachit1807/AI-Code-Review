<div align="center">

# 🔍 Code Review Studio

### Free, fast and privacy-friendly multi-language code analysis

[![Live Demo](https://img.shields.io/badge/Live_Demo-Open_Application-6d5dfc?style=for-the-badge&logo=render&logoColor=white)](https://ai-code-review-n5gt.onrender.com/)
[![Build](https://img.shields.io/github/actions/workflow/status/rachit1807/AI-Code-Review/ci.yml?branch=main&style=for-the-badge&logo=githubactions&logoColor=white&label=Build)](https://github.com/rachit1807/AI-Code-Review/actions)
[![No API Key](https://img.shields.io/badge/API_Key-Not_Required-22c55e?style=for-the-badge)](#-how-it-works)
[![GitHub Stars](https://img.shields.io/github/stars/rachit1807/AI-Code-Review?style=for-the-badge&logo=github)](https://github.com/rachit1807/AI-Code-Review/stargazers)

**[View Live Application](https://ai-code-review-n5gt.onrender.com/)** · **[Report a Bug](https://github.com/rachit1807/AI-Code-Review/issues/new)** · **[Request a Feature](https://github.com/rachit1807/AI-Code-Review/issues/new)**

<br />

<img src="https://skillicons.dev/icons?i=react,vite,js,nodejs,express,mongodb,docker,kubernetes,githubactions&theme=dark" alt="React, Vite, JavaScript, Node.js, Express, MongoDB, Docker, Kubernetes and GitHub Actions" />

</div>

---

## 📖 Overview

**Code Review Studio** is a full-stack source-code analysis platform that reviews code without requiring a paid AI subscription, model API key or local model server. Its built-in deterministic analysis engine checks common security risks, quality problems and maintainability issues, then returns structured findings, category scores and conservative code improvements.

The application supports **JavaScript, TypeScript, Python, Java, C and C++** and is designed to work consistently both locally and on cloud hosting.

> [!IMPORTANT]
> Reviews are produced by a rule-based static-analysis engine, not a generative language model. This keeps the application free and predictable, but it does not replace human review, language-specific compilers or specialist security tools.

## ✨ Highlights

| Capability | What it provides |
|---|---|
| 🌐 Multi-language review | JavaScript, TypeScript, Python, Java, C and C++ |
| 🛡️ Security analysis | Detects common credential, injection, unsafe execution and memory-operation patterns |
| 📊 Quality dashboard | Overall, readability, performance, security, maintainability and best-practice scores |
| 🎚️ Review profiles | Balanced, Strict and Security Focus modes |
| 🗂️ Flexible input | Paste code, upload a file, drag and drop, or import a public GitHub file |
| 🛠️ Safe improvements | Applies conservative mechanical fixes while leaving behavior-changing decisions to the developer |
| 🕘 Local workspace | Browser-local profile, review history and saved reviews |
| 📤 Portable reports | Export a review as JSON or download it as PDF |
| 🌓 Responsive interface | Dark and light themes across desktop and mobile layouts |
| 🚀 Deployment ready | Render Blueprint, Docker, Kubernetes and GitHub Actions configuration |
| 🔐 Optional auth API | MongoDB, JWT and bcrypt-based registration/login endpoints |

## 🧰 Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React 19, Vite, JavaScript, React Markdown, PrismJS, jsPDF |
| Backend | Node.js, Express.js, REST API |
| Analysis | Custom deterministic multi-language rule engine |
| Optional data layer | MongoDB Atlas, Mongoose |
| Authentication API | JWT, bcrypt |
| Deployment | Render, Docker, Kubernetes |
| Automation | GitHub Actions |

## 🏗️ System Architecture

```mermaid
flowchart LR
    U[Developer] --> UI[React + Vite Interface]
    UI -->|POST /ai/get-review| API[Express REST API]
    API --> LN[Language Normalizer]
    LN --> RE[Static Rule Engine]
    RE --> SC[Category Scoring]
    SC --> RP[Markdown + JSON Report]
    RP --> UI

    UI <--> LS[(Browser localStorage)]
    API -. Optional accounts .-> DB[(MongoDB Atlas)]

    subgraph Client
        UI
        LS
    end

    subgraph Server
        API
        LN
        RE
        SC
        RP
    end
```

## 🔄 Review Flow

```mermaid
sequenceDiagram
    autonumber
    actor Developer
    participant App as React Application
    participant API as Express API
    participant Engine as Review Engine

    Developer->>App: Paste, upload, drop or import code
    Developer->>App: Select language and review mode
    App->>API: POST /ai/get-review
    API->>API: Validate request and size
    API->>Engine: Analyze code and selected profile
    Engine->>Engine: Detect issues and calculate scores
    Engine-->>API: Findings, scores and improved code
    API-->>App: Structured JSON report
    App-->>Developer: Dashboard, Markdown report and exports
    App->>App: Save history locally in the browser
```

## 📊 Scoring Model

The overall score is calculated from five weighted categories. Security receives the largest share so high-risk findings have a stronger effect on the result.

```mermaid
xychart-beta
    title "Overall Score Weight by Category"
    x-axis [Readability, Performance, Security, Maintainability, BestPractices]
    y-axis "Weight (%)" 0 --> 30
    bar [20, 15, 25, 20, 20]
```

| Category | Weight | Examples |
|---|---:|---|
| Readability | 20% | Long lines, trailing whitespace, unclear structure |
| Performance | 15% | Unawaited asynchronous loops and inefficient patterns |
| Security | 25% | Hard-coded credentials, injection and unsafe execution |
| Maintainability | 20% | Broad exception handling, mutable defaults and oversized review units |
| Best practices | 20% | Loose equality, debug output and hard-coded endpoints |

## 🗣️ Supported Languages

| Language | File types | Example checks |
|---|---|---|
| JavaScript | `.js`, `.jsx` | Loose equality, `eval`, unsafe HTML, async `forEach`, debug logs |
| TypeScript | `.ts`, `.tsx` | JavaScript rules plus TypeScript-aware language selection |
| Python | `.py` | Bare exceptions, shell execution, mutable defaults, wildcard imports |
| Java | `.java` | Runtime command execution, broad exceptions, console output |
| C | `.c`, `.h` | Unbounded input, buffer operations and memory ownership |
| C++ | `.cpp`, `.cc`, `.hpp` | Unsafe C APIs, buffer handling and manual allocation |

## 🧪 Review Modes

- **Balanced** — sensible defaults for everyday reviews.
- **Strict** — tighter readability thresholds and stronger scoring penalties.
- **Security Focus** — increases the impact of security findings.

## 📁 Project Structure

```text
AI-Code-Review/
├── .github/
│   └── workflows/
│       └── ci.yml                 # Continuous build verification
├── codeReview/
│   ├── backend/
│   │   ├── src/
│   │   │   ├── controllers/       # HTTP request handling
│   │   │   ├── middleware/        # Authentication middleware
│   │   │   ├── models/            # MongoDB models
│   │   │   ├── routes/            # API routes
│   │   │   └── services/          # Static review engine
│   │   ├── package.json
│   │   └── server.js
│   ├── frontend/
│   │   ├── src/                   # React application
│   │   ├── package.json
│   │   └── vite.config.js
│   └── Dockerfile
├── k8s/
│   └── deployment.yaml
├── docker-compose.yml
├── render.yaml
└── README.md
```

## 🚀 Getting Started

### Prerequisites

- Node.js 22 or newer
- npm
- Git
- MongoDB only if you want to use the optional authentication API

### Installation

```bash
git clone https://github.com/rachit1807/AI-Code-Review.git
cd AI-Code-Review

npm ci --prefix codeReview/backend
npm ci --prefix codeReview/frontend
npm run build --prefix codeReview/frontend
npm start --prefix codeReview/backend
```

Open **http://localhost:3000**.

### Development mode

Run the backend:

```bash
npm run dev --prefix codeReview/backend
```

In a second terminal, run the frontend:

```bash
npm run dev --prefix codeReview/frontend
```

Vite will display the frontend development URL in the terminal.

## 🔐 Environment Variables

Code reviewing works without environment variables. These values are needed only for the optional authentication API:

```env
PORT=3000
MONGODB_URI=mongodb+srv://username:password@cluster.example/database
JWT_SECRET=replace-with-a-long-random-secret
```

If MongoDB is missing or temporarily unavailable, the server remains online and review features continue to work. Account storage will be unavailable until the database reconnects.

## 🔌 API Reference

### Review code

```http
POST /ai/get-review
Content-Type: application/json
```

Request body:

```json
{
  "code": "const value = input == 1;",
  "language": "javascript",
  "mode": "standard"
}
```

Supported modes: `standard`, `strict`, `security`.

Example response:

```json
{
  "engine": "static-analysis",
  "language": "javascript",
  "mode": "standard",
  "scores": {
    "overall": 96,
    "readability": 10,
    "performance": 10,
    "security": 10,
    "maintainability": 10,
    "bestPractices": 8
  },
  "findings": [
    {
      "severity": "medium",
      "category": "bestPractices",
      "title": "Loose equality",
      "line": 1
    }
  ],
  "improvedCode": "const value = input === 1;\n",
  "review": "# Review summary..."
}
```

### Health check

```http
GET /health
```

```json
{
  "status": "ok",
  "reviewEngine": "static-analysis",
  "externalAI": false
}
```

## 🌐 GitHub File Import

The importer accepts a **public GitHub file URL**, not a repository homepage.

```text
✅ https://github.com/owner/repository/blob/main/src/App.jsx
❌ https://github.com/owner/repository
```

Open the file on GitHub, copy the URL from the browser address bar, paste it into the application and select **Import file**. Private files require authentication and are therefore not supported by the public importer.

## 🐳 Docker

```bash
docker compose up --build
```

Open **http://localhost:3000** after the container starts.

## ☸️ Kubernetes

The example manifest contains a Deployment, Service, resource limits and a readiness probe:

```bash
kubectl apply -f k8s/deployment.yaml
```

Before deploying, update the image in [`k8s/deployment.yaml`](k8s/deployment.yaml) to match your own container registry.

## ☁️ Render Deployment

The repository includes a Render Blueprint in [`render.yaml`](render.yaml). It installs both applications, builds the Vite frontend and serves the production files through Express as a single web service.

```mermaid
flowchart LR
    GH["Push to GitHub main"] --> CI["GitHub Actions build"]
    GH --> RD["Render auto-deploy"]
    RD --> FB["Build React frontend"]
    FB --> EB["Start Express backend"]
    EB --> LIVE["Live web application"]
    LIVE --> HC["GET /health readiness check"]
```

Live deployment: **https://ai-code-review-n5gt.onrender.com/**

> [!NOTE]
> A free Render service can sleep after inactivity. Its first request after sleeping may take longer while the service starts.

## ✅ Feature Status

| Feature | Status | Storage or dependency |
|---|---|---|
| Multi-language code review | ✅ Available | Built-in engine |
| Drag-and-drop file upload | ✅ Available | Browser |
| Public GitHub file import | ✅ Available | GitHub public raw file |
| Safe improved code | ✅ Available | Built-in engine |
| Review history | ✅ Available | Browser localStorage |
| Local profile | ✅ Available | Browser localStorage |
| Saved reviews | ✅ Available | Browser localStorage |
| Multiple review profiles | ✅ Available | Built-in engine |
| PDF and JSON export | ✅ Available | Browser |
| Docker support | ✅ Available | Docker |
| Kubernetes manifest | ✅ Available | Kubernetes |
| CI build workflow | ✅ Available | GitHub Actions |
| Full repository analysis | 🗓️ Planned | GitHub integration required |
| Real-time team collaboration | 🗓️ Planned | Shared database/realtime service required |
| Email verification | 🗓️ Planned | Email-delivery service required |
| Password reset email | 🗓️ Planned | Email-delivery service required |
| Role-based account UI | 🗓️ Planned | Database-backed accounts required |
| Optional generative-AI review | 🗓️ Planned | External model compute required |

## 🛡️ Privacy and Security

- Review requests are processed by the deployed Express service.
- Source code is not sent to an external model provider.
- Browser history, saved reviews and profile data remain in that browser's local storage.
- Secrets should never be committed to the repository; use environment variables in deployment settings.
- Static analysis improves review coverage but cannot prove that code is secure.

## 🤝 Contributing

Contributions are welcome.

1. Fork the repository.
2. Create a feature branch: `git checkout -b feature/your-feature`.
3. Commit your changes: `git commit -m "Add your feature"`.
4. Push the branch: `git push origin feature/your-feature`.
5. Open a pull request with a clear description and screenshots when UI changes are involved.

## 🗺️ Roadmap

- Whole-repository GitHub analysis
- Configurable rule packs
- Shared team workspaces
- Email verification and password-reset delivery
- Role-based administration
- Optional cloud model adapters
- Additional language-specific analyzers

## 👤 Author

**Rachit Tripathi**

- GitHub: [@rachit1807](https://github.com/rachit1807)
- Project: [AI-Code-Review](https://github.com/rachit1807/AI-Code-Review)
- Live application: [Code Review Studio](https://ai-code-review-n5gt.onrender.com/)

---

<div align="center">

Built for accessible, zero-subscription code feedback.

**[⬆ Back to top](#-code-review-studio)**

</div>
