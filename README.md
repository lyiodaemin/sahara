# SAHARA — Sistem Administrasi Harian Warga

> **Nama lama:** KelurahanDoc
> Digital document automation untuk kantor kelurahan Indonesia.

**Tagline:** "Dari warga untuk lurah — surat tanpa antre"

**Pilot:** Kelurahan Sekip Lama, Kota Singkawang
**Kompetisi:** #JuaraVibeCoding by Google/GDG Indonesia

## Tech Stack

- **Frontend:** Next.js 14 (App Router) + Tailwind CSS
- **Backend:** FastAPI (Python 3.11) + SQLAlchemy 2.0
- **Database:** Cloud SQL PostgreSQL (local: SQLite for dev)
- **LLM:** Gemini 2.0 Flash (Vertex AI)
- **OCR:** Tesseract.js (client-side, no server storage)
- **PDF:** WeasyPrint / reportlab
- **Hosting:** Cloud Run (frontend + backend)
- **Storage:** Cloud Storage (PDF archives)
- **Digital Signature:** BSrE TTE (opsional)
- **Google Workspace:** Google Docs API (staff editing), Google Drive API (arsip)

## Quick Start

### Prerequisites

- Node.js 20+
- Python 3.11+
- Docker + Docker Compose (for local dev)
- GCP project with APIs enabled + service account key

### Local Development

```bash
# Clone + enter
cd sahara

# Backend
cd backend
cp ../.env.example .env
# Edit .env with your keys
pip install -r requirements.txt
python -m uvicorn main:app --reload --port 8000

# Frontend (new terminal)
cd frontend
cp ../.env.example .env
# Edit .env
npm install
npm run dev
```

### With Docker Compose

```bash
docker compose up --build
```

## Project Structure

```
sahara/
├── frontend/          # Next.js 14 app
├── backend/           # FastAPI
├── infra/             # GCP deployment configs
├── scripts/           # Deployment scripts
└── docker/            # Dockerfiles
```

## Docs

- [PRD](./PRD.md) — Product requirements & spec
- [API Reference](./docs/API.md) — Backend API docs
- [Deployment](./docs/deployment.md) — Cloud Run deployment guide