# Gravity Claw — Backend Foundation

The core foundation layer for Gravity Claw, a local-first, self-hosted AI operating system. This layer provides a high-performance, secure, and observable Fastify-based backend.

## 🚀 Quick Start

### 1. Prerequisites

- Node.js 20+
- npm

### 2. Setup

```bash
# Install dependencies
npm install

# Setup environment
cp .env.example .env.local
```

### 3. Development

```bash
# Start the server in development mode (with hot-reload)
npm run dev
```

The server will be available at `http://localhost:4000`.

## ⚙️ Configuration

Configuration is managed via environment variables. See `.env.example` for the full list of available options.

| Variable         | Description                   | Default                |
| ---------------- | ----------------------------- | ---------------------- |
| `AUTH_TOKEN`     | Bearer token for API access   | (auto-generated)       |
| `PORT`           | Server port                   | `4000`                 |
| `DB_PATH`        | Path to SQLite database       | `data/gravity-claw.db` |
| `NODE_ENV`       | `development` or `production` | `development`          |
| `LOG_LEVEL`      | Logging verbosity             | `info`                 |
| `RATE_LIMIT_RPM` | Max requests per minute       | `60`                   |

## 🏗️ Architecture

- **Server**: Fastify with pino logging.
- **Database**: SQLite (`better-sqlite3`) with a custom migration runner.
- **Events**: Type-safe `SystemEventBus` for internal communication.
- **Security**: Token-based authentication and rate limiting (token bucket).
- **Observability**: Prometheus metrics (`/metrics`) and health check (`/health`).

## 🛠️ Scripts

- `npm run dev`: Start development server with `tsx`.
- `npm run build`: Type-check the codebase.
- `npm test`: Run unit and integration tests with `vitest`.
- `npm run typecheck`: Run TypeScript compiler in `noEmit` mode.

## 🔒 Security Policy

Gravity Claw follows a **Zero External API Policy** for core services. All processing (except AI model inference) happens locally. Credentials are never sent to external providers; only the user-provided API keys are used for model access.
