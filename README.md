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

```mermaid
flowchart LR
  User["User Browser"] -->|"HTTP :5173"| Nginx["Nginx + React/Vite UI"]
  Nginx -->|"/api/* (600s timeout)"| API["Express API (:5000)"]

  subgraph Server["Node.js Server"]
    API --> Upload["Multer + csv-parse + coerceData"]
    API --> Agent["LangGraph Analytics Agent"]
    Agent -->|"1. Inspect Schema"| DB
    Agent -->|"2. Generate Pipeline"| Gemini["Google Gemini (gemini-3.8-flash)"]
    Agent -->|"3. Guard & Execute"| Guard["Pipeline Guard (Read-only, <=500 rows)"]
    Agent -->|"4. Synthesize Insight"| Gemini
  end

  Upload -->|"insertMany()"| DB[("MongoDB 7 (:27017)")]
  Guard -->|"aggregate()"| DB
  API -->|"Metadata & Sessions"| DB
```

`server/src` contains the API, Mongoose models, import/coercion utilities, recursive pipeline guard, and LangGraph workflow. `client/src` contains the responsive analytics workspace and result renderers. Dataset records are stored in generated MongoDB collections (`ds_*`); dataset metadata and query sessions live in Mongoose-managed collections.

## Application screenshot

![MongoLens analytics workspace showing a generated insight, chart, and dataset sidebar](analytics-result.png)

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

Code0 was used as a planning and implementation assistant throughout the MongoLens build. It helped break the work into backend, frontend, Docker/testing, and documentation tasks, then implement the requested application pieces. I independently checked its output by inspecting the resulting code and running the project checks in containers; model-generated queries remain guarded by server-side validation before MongoDB execution.

| Development activity | How Code0 helped | Independent verification and outcome |
| --- | --- | --- |
| Backend, upload API, and sample dataset | Code0 helped create the Express/Mongoose API, validation, JSON/CSV coercion, generated collections, and automatic sample-data seed. | Reviewed request handlers, Mongoose models, and seed logic; Docker API tests passed for upload validation/coercion and database-backed session persistence. |
| Read-only analytics agent | Code0 helped implement the LangGraph schema/generation/validation/execution/insight workflow, retry trace, and recursive pipeline guard. | Pipeline guard tests passed for nested blocked operators, unsupported stages, and automatic result limits; unsafe pipelines are rejected before aggregate execution. |
| React analytics workspace | Code0 helped build the dataset sidebar, uploader, query prompts/history, execution trace, insight, dynamic visualization, and pipeline viewer. | `docker compose build` ran the Vite production build successfully; chart rendering is split into a lazy-loaded chunk (437.46 kB, below the 500 kB warning threshold). |
| Docker-first workflow and dependency cleanup | Code0 helped configure Compose services, Docker-only lockfile generation, reproducible `npm ci` images, and address dependency audit findings. | Docker server production and client dependency audits each reported 0 vulnerabilities; the Compose test runner passed all 6 tests across 3 suites. |
