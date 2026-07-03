# Contributing to Krak.AI

Thanks for your interest in improving Krak.AI — a real-time concrete surface crack
detection system (Wavelet-CNN + Grad-CAM) with a GenAI assistance layer. This guide
covers local setup, how to run checks, and the conventions we follow.

## Project layout

| Path         | What it is                                                        |
|--------------|-------------------------------------------------------------------|
| `backend/`   | FastAPI inference server (CNN + Grad-CAM) + GenAI layer (Gemini)  |
| `frontend/`  | React 19 + Vite web app (Home, Live, Import, Assistant, …)         |
| `training/`  | Reproducible training config & notes                              |
| `notebook/`  | Data-science notebook + dataset (`data/Positive`, `data/Negative`) |
| `docs/`      | Report images (confusion matrix, Grad-CAM, etc.)                  |

## Prerequisites

- **Python 3.11+**
- **Node.js 20+**

## Local setup

### Backend

```bash
cd backend
python -m venv .venv
.venv\Scripts\activate        # Windows
source .venv/bin/activate     # Linux / macOS
pip install -r requirements.txt -r requirements-dev.txt
cp .env.example .env          # then fill GEMINI_API_KEY for the GenAI features
uvicorn main:app --reload --port 8000
```

> The core CV endpoints (`/predict`, `/ws`) work without any API key. The GenAI
> features (Advisor, Report, Assistant, VLM second-opinion) need `GEMINI_API_KEY`
> — get a free key at <https://aistudio.google.com/apikey>.

### Frontend

```bash
cd frontend
npm install
cp .env.example .env          # defaults point at http://localhost:8000
npm run dev                   # http://localhost:5173
```

## Running checks (must pass before a PR)

These are exactly what CI runs (`.github/workflows/ci.yml`):

```bash
# Backend
cd backend
ruff check .
ruff format --check .
pytest -q

# Frontend
cd frontend
npm run lint
npm run test
npm run build
```

Auto-fix formatting locally with `ruff format .` (backend). The frontend is plain
JavaScript (no TypeScript); styling is done with CSS variables + the small `s()`
helper in `src/lib/style.js` (no Tailwind).

## Commit & branch conventions

- Use **[Conventional Commits](https://www.conventionalcommits.org/)**:
  `feat(live): …`, `fix(import): …`, `refactor(api): …`, `docs: …`, `test: …`,
  `chore: …`. Keep each commit scoped to one logical change.
- Branch off `main` (e.g. `feat/live-fps-counter`); open a PR against `main`.
- Do **not** commit secrets (`.env`), build artifacts (`dist/`, `node_modules/`),
  or large binaries. Model weights live at `backend/best_model.pth` (tracked on
  purpose — the Docker image and HF Space need it).

## Reporting issues

Open a GitHub issue with steps to reproduce, expected vs. actual behavior, and
environment (OS, Python/Node versions). For model/detection issues, include a
sample image and the returned label + confidence if possible.

## Contributors

- **Muhammad Akbar Pradana** ([@Devaaldo](https://github.com/Devaaldo)) — Data
  Scientist & AI / Infrastructure Engineer; project lead.

New contributors welcome — add yourself here in your first PR.
