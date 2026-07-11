# AI Financial Intelligence Platform

A production-ready **AI Financial Intelligence Platform** built using **Clean Architecture** principles. The application supports real-time market dashboards, AI-powered financial summaries, an interactive chat advisor, company intelligence reports, educational modules, financial PDF analyzers, watchlists, notifications trays, and a detailed administrator control panel.

---

## 🚀 Getting Started

### Prerequisites
- [Node.js](https://nodejs.org/) (v20+ recommended)
- [Docker & Docker Compose](https://www.docker.com/) (Optional, for full database/cache stack orchestration)

### Installation & Quick Start
If you do not have PostgreSQL running, the application will **automatically run in stateful In-Memory fallback mode**, allowing instant execution with pre-seeded mock records.

1. **Clone and Install Dependencies:**
   ```bash
   npm install
   ```

2. **Configure Environment Variables:**
   ```bash
   cp .env.example .env
   ```

3. **Start the Platform:**
   ```bash
   # Development hot-reload mode
   npm run dev
   ```

4. **Open the Application:**
   Access the dashboard in your web browser at `http://localhost:3000`.

---

## 🐳 Docker Stack Deployment

To run the complete production-grade stack including the Node Express server, a PostgreSQL database (pre-seeded with tables, schemas, triggers, indexes, and initial company datasets), and a Redis cache:

```bash
# Build and orchestrate the stack in detached background mode
docker-compose up --build -d
```

Containers details:
- **Web App**: Exposes `http://localhost:3000`
- **PostgreSQL**: Exposes port `5432`
- **Redis Cache**: Exposes port `6379`

---

## 📁 Clean Architecture Directory Structure

The repository is organized following clean architectural guidelines:

```text
ai-financial-platform/
├── server.js               # Entry point bootstrapper
├── package.json           # Project metadata and dependencies
├── Dockerfile             # Multi-stage production container builder
├── docker-compose.yml     # Local orchestration configurations
├── schema.sql             # Complete PostgreSQL DDL schema & inserts
├── src/
│   ├── domain/            # Pure Business Entities (Article, Company, Chat, Learning)
│   ├── repositories/      # Data access layer (Postgres queries + Stateful In-Memory Fallbacks)
│   ├── usecases/          # Pure Application Business Rules (grading, summarizing, analysis)
│   └── controllers/       # Interface adapters (REST API Routers & Request handlers)
├── public/                # UI Assets (HTML, Styles, App controllers)
│   ├── index.html         # Unified Glassmorphic SPA Layout
│   ├── style.css          # Curated dark mode styling tokens
│   └── app.js             # Client routing, fetches, and SVG charting engines
└── tests/                 # Automated test suites
```

---

## 🧪 Testing

Execute the automated test suites using the following commands:

```bash
# Run unit, API, integration, and security tests inside Jest
npm test

# Run API performance benchmark load simulations
npm run perf-test
```
For detailed descriptions on verification strategies and security constraints, refer to [tests/README.md](file:///c:/Users/sai/OneDrive/Desktop/NEW/tests/README.md).
