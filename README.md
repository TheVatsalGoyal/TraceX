# TraceX — Pattern Matching for Justice

AI-powered criminal intelligence & Modus Operandi (M.O.) correlation platform built with **FastAPI**, **SQLite**, **NetworkX**, **React**, **Vite**, **Tailwind CSS**, and **vis-network**.

## Quick Start (Local)

### 1. Start Backend (`http://localhost:8000`)
```powershell
cd backend
.\.venv\Scripts\python.exe -m uvicorn app.main:app --host 0.0.0.0 --port 8000
```

### 2. Start Frontend (`http://localhost:5173`)
```powershell
cd frontend
npm run dev -- --host
```

## Optional: Docker Compose
```bash
docker compose up --build
```

## Key Features
- **MO Pattern Matcher (`/mo-matcher`)**: Extracts structured behavioral fingerprints from incident narratives or uploaded `.pdf` FIRs/judgments and ranks matches across 25+ SQLite dossiers.
- **Link Analysis (`/link-analysis`)**: Interactive NetworkX topological graph connecting suspects, corporate shells, shared MO tactics, and cold cases.
- **Timeline, Geospatial & Ledger (`/timeline`, `/geospatial`, `/cdrs-ledger`)**: Live case-aware event replay, trajectory waypoints with BOLO dispatch, and financial peel-chain + CDR telemetry with Title III seizure warrants.
- **Evidentiary Dossier (`/dossier`)**: Court-ready `.pdf` indictment brief and `.zip` evidence bundle export with SHA-256 Merkle root seals.
