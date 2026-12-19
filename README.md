# MongoLens

**MongoLens** is a natural-language analytics copilot for MongoDB. Upload a CSV or JSON dataset, ask a question in plain English, and inspect the generated read-only aggregation, execution trace, chart, and concise insight.

> **GitHub publishing:** This checkout includes the project and setup instructions. Publishing it as a public GitHub repository must be done from an account with repository-creation access; no public repository URL is available yet.

## Features

- Start with a realistic 200-row SaaS and e-commerce sample dataset.
- Upload CSV or JSON datasets; numeric and ISO date strings are converted to native values.
- Ask analytics questions in natural language and review query history.
- Generate aggregation pipelines with Gemini via a four-step LangGraph workflow.
- Validate the pipeline against a read-only stage allowlist; recursively reject write and code-evaluation operators and cap unbounded results at 500 rows.
- Automatically retry failed generation/execution up to three attempts, with the last error fed back to the model.
- Display execution trace, plain-English insight, chart/table, and a copyable pipeline.
- Run the complete application stack with Docker Compose.

## Technologies

| Area | Technologies |
| --- | --- |
| Frontend | React, Vite, Tailwind CSS, Recharts, Lucide |
| API | Node.js, Express, Mongoose, Zod, Multer, csv-parse |
| Agent | LangGraph, LangChain Core, Google Gemini |
| Database | MongoDB |
| Tests | Jest, Supertest, mongodb-memory-server |
| Containers | Docker, Docker Compose, Nginx |

## Architecture

```text
┌──────────────────────────────────────┐
│ React + Vite workspace               │
│ Dataset sidebar · query · charts     │
└──────────────────┬───────────────────┘
                   │ /api
┌──────────────────▼───────────────────┐
│ Express API                          │
│ Zod validation · upload · history    │
│ LangGraph: inspect → generate →      │
│ validate/execute ↻ → synthesize      │
└───────────┬─────────────────┬────────┘
            │                 │
┌───────────▼────────┐  ┌─────▼────────────┐
│ MongoDB             │  │ Gemini API       │
│ Metadata + dynamic  │  │ Structured       │
│ dataset collections │  │ pipeline/insight │
└─────────────────────┘  └──────────────────┘
```

`server/src` contains the API, Mongoose models, import/coercion utilities, recursive pipeline guard, and LangGraph workflow. `client/src` contains the responsive analytics workspace and result renderers. Dataset records are stored in generated MongoDB collections; dataset metadata and query sessions live in Mongoose-managed collections.

## Requirements

- Docker Desktop with Docker Compose.
- A Google Gemini API key to run natural-language analytics queries.

## Run with Docker Compose

1. Set `GEMINI_API_KEY` in your shell or a root `.env` file:

   ```env
   GEMINI_API_KEY=your-google-gemini-api-key
   ```

2. Build and start the services:

   ```sh
   docker compose up --build
   ```

3. Open [http://localhost:5173](http://localhost:5173). The Express health endpoint is at [http://localhost:5000/api/health](http://localhost:5000/api/health).

Sample data is seeded at API startup when the datasets collection is empty. MongoDB data persists in the `mongolens-data` Docker volume.

All application dependencies and the client production build are installed inside Docker images. No Node.js installation on the host is required.

## API

| Method | Endpoint | Purpose |
| --- | --- | --- |
| `GET` | `/api/health` | API readiness |
| `GET` | `/api/datasets` | List datasets with schema metadata |
| `POST` | `/api/datasets/upload` | Upload one `.csv` or `.json` file as multipart field `file`; optional `name` |
| `DELETE` | `/api/datasets/:id` | Drop the dataset collection and remove its metadata |
| `POST` | `/api/analytics/query` | Run an analytics query with `{ "datasetId": "...", "question": "..." }` |
| `GET` | `/api/analytics/history/:datasetId` | List the latest saved sessions for a dataset |

Uploads are limited to 5 MB and 10,000 object records. API validation failures return a JSON `error` field and, for Zod validation, a `details` array. The analytics response includes `generatedPipeline`, `attemptCount`, `executionTrace`, `chartConfig`, `insightSummary`, and `resultRows`.

## Build and test in Docker

Generate reproducible lockfiles inside Docker, then validate Compose and build the app and test images:

```sh
docker compose run --rm server-lock
docker compose run --rm client-lock
docker compose config
docker compose build
```

Run the backend Jest/Supertest suite in its own container:

```sh
docker compose run --rm server-test
```

The test runner connects to the separate `mongolens_test` database in the Compose MongoDB service; application data remains in `mongolens`. The suite covers recursive pipeline guard behavior, file upload validation and coercion, and persisted analytics sessions. Docker installs dependencies and builds the client during image builds.

Audit the locked production server dependencies and the client build dependencies from Docker:

```sh
docker compose run --rm server-lock audit --omit=dev
docker compose run --rm client-lock audit
```

The lock-generation helper containers mount only their respective project folder and write the generated lockfile there. Runtime and build images use `npm ci` against those lockfiles.

## Known limitations

- Analytics generation and insights require a valid Gemini API key, network connectivity, and a supported model quota.
- The pipeline guard restricts aggregation stages and blocks selected write/evaluation operators; it is not a substitute for MongoDB network isolation, credentials with least privilege, or infrastructure-level controls.
- Result rows and history are intentionally capped. Upload currently expects a flat array of JSON objects or a header-based CSV.
- Authentication, per-user tenant isolation, background processing, and production observability are not included in this assessment build.
- Public hosting, screenshots, and a live demo URL must be added by the project owner after deployment.

## Code0 development experience

Complete and personalize these notes before submitting. Record only activities you actually performed with Code0 and verify each result independently.

| Activity | How Code0 helped | Independent verification and outcome |
| --- | --- | --- |
| Backend/API implementation | Used Code0 to plan the backend structure and implement dataset/query routes and MongoDB integration. | **Fill in:** commands run, response/data checks, and any corrections. |
| Aggregation safety and retries | Used Code0 to shape the recursive pipeline guard and LangGraph correction flow. | **Fill in:** unsafe nested pipeline cases checked and retry behavior verified. |
| Analytics workspace | Used Code0 to build the React query flow, execution trace, and chart/pipeline views. | **Fill in:** build result and manual interaction checks. |
| Testing and debugging | Used Code0 to add API and pipeline tests and diagnose failures. | **Fill in:** exact test command and final pass/fail results. |

### Screenshots or demonstration

Add screenshots or a short recording after running the application:

- `docs/screenshots/workspace.png` — main workspace with sample dataset.
- `docs/screenshots/analytics-result.png` — completed question with insight, chart, and pipeline.
- Live demo: **add deployment URL**.

## License

No license has been selected yet. Add a license before allowing reuse or redistribution.
