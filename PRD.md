# SAHARA — Sistem Administrasi Harian Warga

> **Nama lama:** KelurahanDoc
> **Status:** Draft v1.5 — untuk review sebelum coding
> **Pilot:** Kelurahan Sekip Lama, Kota Singkawang
> **Kompetisi:** #JuaraVibeCoding by Google/GDG Indonesia
> **Stack utama:** Gemini API + Cloud Run

---

## 1. Product Overview

### 1.1 Nama Produk
**KelurahanDoc** — Aplikasi pengajuan surat keterangan kelurahan secara digital

### 1.2 Tagline
"Dari warga untuk lurah — surat tanpa antre"

### 1.3 Problem Statement

Mayoritas kantor kelurahan di Indonesia masih menggunakan proses manual untuk pembuatan surat keterangan:

| Pain Point | Dampak |
|------------|--------|
| Input data berulang | NIK, nama, alamat diketik ulang setiap buat dokumen berbeda |
| Template tidak seragam | Setiap lurah pakai format berbeda untuk dokumen sama |
| Antrean fisik | Warga harus datang pagi-pagi, tunggu berjam-jam |
| Tanda tangan basah | Harus print → sign → scan/foto |
| Tidak ada tracking status | Warga tidak tahu dokumen sudah approve atau belum |
| Jam kerja terbatas | Hanya jam kantor, warga bekerja sulit hadir |

### 1.4 Solution Summary

Platform self-service onde warga bisa:
1. Pilih jenis dokumen
2. Input data via form atau OCR scan KTP
3. Submit permohonan
4. Dapat notifikasi status

Staff/Lurah bisa:
1. Review permohonan masuk
2. Approve/tolak dengan catatan
3. Sign manual atau TTE
4. Kirim notifikasi ke warga

### 1.5 Key Principles

- **Privacy-first:** Data KTP di-extract lokal, tidak disimpan di server
- **Offline-friendly:** OCR jalan di browser (client-side)
- **Simple UX:** Warga yang tidak tech-savvy bisa pakai
- **Verifiable:** Setiap step ada log, bisa di-audit

---

## 2. User Roles & Flows

### 2.1 User Roles

| Role | Description |
|------|-------------|
| **Warga** | Pemohon surat — input data, submit, download |
| **Staff Kelurahan** | Staff operational — review, approve, sign |
| **Lurah** |-authority tertinggi — approve khusus dokumen penting |
| **Admin Sistem** | Setup template, manage users (opsional untuk pilot) |

### 2.2 User Flow — Warga

```
+---------------------------------------------------------------+
| WARGAS FLOW                                                    |
+---------------------------------------------------------------+
| Step 1: Pilih Jenis Dokumen                                    |
|   -> Tampilkan kartu: SKTM | Domisili | Pengantar KTP | SKU   |
|   -> Klik pilih                                               |
|                                                               |
| Step 2: Input / Autofill Data                                  |
|   -> opsi: Ketik manual (NIK, Nama, Alamat, Telp)             |
|   -> opsi: Upload/Scan KTP -> OCR autofill (client-side)      |
|   -> Disclaimer: "Data hanya untuk proses ini, tidak disimpan" |
|                                                               |
| Step 3: Isi Form Tambahan                                      |
|   -> Tergantung jenis dokumen                                  |
|   -> Contoh SKTM: keperluan, penghasilan, jumlah tanggungan    |
|   -> Contoh SKU: nama usaha, alamat usaha, jenis usaha         |
|                                                               |
| Step 4: Review & Submit                                        |
|   -> Tampilkan preview dokumen (render dari template)          |
|   -> Konfirmasi -> Submit                                      |
|   -> Dapat tracking number + estimasi waktu                    |
|                                                               |
| Step 5: Monitoring Status                                      |
|   -> Dashboard: Menunggu | Diproses | Selesai | Ditolak        |
|   -> Notifikasi: WhatsApp (opsional)                           |
|                                                               |
| Step 6: Download                                               |
|   -> Kalau status "Selesai" -> Download PDF                    |
|   -> QR code di dokumen untuk verifikasi                       |
+---------------------------------------------------------------+
```

### 2.3 User Flow -- Staff/Lurah (dengan Google Docs Integration)

```
+---------------------------------------------------------------+
| STAFF WORKFLOW (with Google Docs Integration)                  |
+---------------------------------------------------------------+
| Step 1: Login                                                 |
|   -> Username + password (simple, tidak perlu SSO dulu)        |
|                                                               |
| Step 2: Lihat Dashboard Queue                                 |
|   -> Tabel: No, Nama, Jenis Dokumen, Tanggal, Status          |
|   -> Filter: Semua | Menunggu | Diproses | Selesai | Ditolak  |
|   -> Sort: Terbaru | Terlama                                  |
|                                                               |
| Step 3: Review Permohonan                                     |
|   -> Klik row -> detail view                                 |
|   -> Lihat data applicant + dokumen yang dimohon              |
|                                                               |
| Step 4: Edit Dokumen (2 opsi)                                |
|                                                               |
|   OPSI A: Edit Langsung di Sistem                            |
|   -> Klik "Edit Isi Dokumen"                                 |
|   -> Rich text editor (TipTap/Monaco) muncul                  |
|   -> Edit langsung di browser                                 |
|   -> Save -> generate PDF preview                             |
|                                                               |
|   OPSI B: Open in Google Docs (REKOMENDASI)                  |
|   -> Klik "Open in Google Docs"                              |
|   -> Sistem generate Google Doc dari template + data applicant |
|   -> Doc terbuka di tab baru (staff edit di Google Docs)      |
|   -> Setelah selesai, staff klik "Selesai Edit"               |
|   -> Sistem pull content dari Google Doc -> generate PDF      |
|                                                               |
| Step 5: Decision                                             |
|   -> Tombol: Approve | Tolak (dengan catatan)                |
|   -> Kalau perlu revisi -> Kembalikan ke warga (dengan catatan)
|                                                               |
| Step 6: Sign Dokumen                                         |
|   -> OPSI A (DEFAULT): Upload tanda tangan (gambar PNG)       |
|   -> OPSI B: TTE BSrE (kalau staff sudah setup)              |
|   -> OPSI C: Print -> sign -> upload scan (manual)           |
|                                                               |
| Step 7: Selesai                                              |
|   -> Status berubah -> notifikasi ke warga                    |
|   -> Dokumen masuk arsip digital (Google Drive juga)          |
+---------------------------------------------------------------+
```

---

## 3. Document Types (v1 Pilot)

### 3.1 Priority Documents

| # | Dokumen | Form Fields | Template |
|---|---------|-------------|----------|
| 1 | **SKTM** (Surat Keterangan Tidak Mampu) | Keperluan (sekolah/bantuan sosial/lainnya), penghasilan bulanan, jumlah tanggungan, alasan | 1 template |
| 2 | **Surat Keterangan Domisili** | Tujuan (kerja/sekolah/lainnya), lama domisili | 1 template |
| 3 | **Surat Pengantar KTP/KK** | Jenis permohonan (KTP baru/KK baru/mutasi), alasan | 1 template |
| 4 | **SKU** (Surat Keterangan Usaha) | Nama usaha, jenis usaha, alamat usaha, tahun berdiri | 1 template |

### 3.2 Document Field Reference

#### SKTM
```
- NIK: text[16]
- Nama Lengkap: text
- Tempat/Tgl Lahir: text, date
- Alamat: textarea
- No. HP/Telp: text
- Keperluan: select[sekolah, bantuan_sosial, kesehatan, lain]
- Penghasilan Bulanan: number
- Jumlah Tanggungan: number
- Alasan: textarea
```

#### Surat Keterangan Domisili
```
- NIK: text[16]
- Nama Lengkap: text
- Alamat Sekarang: textarea
- Tujuan: select[kerja, sekolah, lainnya]
- Lama Tinggal: text
```

#### Surat Pengantar KTP/KK
```
- NIK: text[16]
- Nama Lengkap: text
- Alamat: textarea
- Jenis Permohonan: select[KTP_baru, KTP_hilang, KK_baru, KK_tambah, KK_mutasi]
- Alasan: textarea
```

#### SKU
```
- NIK: text[16]
- Nama Lengkap: text
- Nama Usaha: text
- Jenis Usaha: text
- Alamat Usaha: textarea
- Tahun Berdiri: number (year)

---

## 4. Architecture Overview

### 4.1 System Context

```
                                    ┌──────────────────┐
                                    │   SIAK / SIDEKA  │  (future)
                                    │   (read-only)    │
                                    └────────┬─────────┘
                                             │ (future)
                    ┌─────────────────────────┼─────────────────────────┐
                    │              ┌──────────┴──────────┐               │
                    │              │                     │               │
              ┌─────┴─────┐  ┌─────┴─────┐        ┌─────┴─────┐         │
              │  warga    │  │  staff    │        │  lurah    │         │
              │  (web/    │  │  (web     │        │  (web     │         │
              │   mobile) │  │   admin)  │        │   admin)  │         │
              └─────┬─────┘  └─────┬─────┘        └─────┬─────┘         │
                    │              │                     │               │
                    │              │                     │               │
              ┌─────┴──────────────┴─────────────────────┴─────────────┐
              │                                                           │
              │               KELURAHANDOC BACKEND                        │
              │                     (Cloud Run)                           │
              │                                                           │
              │  ┌──────────┐  ┌───────────┐  ┌──────────┐  ┌─────────┐ │
              │  │  FastAPI │  │  Gemini   │  │  DocGen  │  │ Notif   │ │
              │  │  REST    │  │  (LLM)    │  │  (PDF)   │  │ Service │ │
              │  └──────────┘  └───────────┘  └──────────┘  └─────────┘ │
              │                                                           │
              │  ┌──────────────────────────────────────────────────────┐ │
              │  │                  PostgreSQL / SQLite                  │ │
              │  │     applications | documents | users | audit_log      │ │
              │  └──────────────────────────────────────────────────────┘ │
              └───────────────────────────────────────────────────────────┘
                                    │
                    ┌───────────────┴────────────────┐
                    │                               │
              ┌─────┴─────┐                   ┌─────┴─────┐
              │ Cloud     │                   │  WhatsApp  │
              │ Storage   │                   │  / Email   │
              │ (PDF      │                   │  (notif    │
              │  archive) │                   │   trigger) │
              └───────────┘                   └────────────┘
```

### 4.2 Component Architecture

```
kelurahandoc/
├── frontend/                    # React / Next.js
│   ├── pages/
│   │   ├── index.tsx           # Landing + document type select
│   │   ├── apply/[type].tsx    # Application form (warga)
│   │   ├── track/[id].tsx      # Status tracking (warga)
│   │   ├── admin/
│   │   │   ├── dashboard.tsx   # Queue list (staff)
│   │   │   ├── review/[id].tsx # Review + approve (staff/lurah)
│   │   │   └── settings/       # Template management (admin)
│   ├── components/
│   │   ├── DocumentForm.tsx    # Reusable form by document type
│   │   ├── KTPOCR.tsx          # Client-side OCR (no server storage)
│   │   ├── DocumentPreview.tsx # PDF preview before submit
│   │   └── StatusBadge.tsx     # Status indicator
│   └── lib/
│       └── api.ts              # API client
│
├── backend/                     # Python FastAPI
│   ├── main.py                 # FastAPI app
│   ├── routers/
│   │   ├── applications.py     # POST /applications, GET /applications
│   │   ├── documents.py        # GET /documents/[id]/pdf
│   │   ├── auth.py             # Login (simple, no SSO for pilot)
│   │   └── admin.py            # CRUD templates, user management
│   ├── services/
│   │   ├── gemini_service.py   # Gemini LLM calls
│   │   ├── pdf_service.py      # PDF generation
│   │   ├── ocr_service.py      # (optional server-side OCR fallback)
│   │   └── notification_service.py  # WhatsApp/email notification
│   ├── models/
│   │   ├── application.py      # Application DB model
│   │   ├── document.py         # Document template model
│   │   └── user.py             # Staff/lurah user model
│   ├── templates/              # Document templates (.docx)
│   │   ├── sktm.docx
│   │   ├── domisili.docx
│   │   ├── pengantar_ktp.docx
│   │   └── sku.docx
│   └── db/
│       └── database.py         # SQLite for pilot (upgrade to PG later)
│
└── docs/
    ├── PRD.md                  # This document
    ├── API.md                  # API reference
    └── deployment.md           # Cloud Run deployment guide
## 5. Tech Stack (Google Cloud Platform)

> **Catatan:** Simplified untuk MVP + #JuaraVibeCoding — fokus demo-able dalam waktu pendek, deployable ke GCP free tier.

### 5.1 Frontend

| Layer | Pilihan | Google Cloud Equivalent |
|-------|---------|------------------------|
| **Framework** | Next.js 14 (App Router) | Firebase Hosting / Cloud Run |
| **Styling** | Tailwind CSS | — |
| **Form** | React Hook Form + Zod | — |
| **State** | Zustand / React Context | — |
| **HTTP** | fetch / axios | — |
| **PDF Preview** | @react-pdf/renderer | — |
| **OCR (client-side)** | Tesseract.js | — |
| **Rich Text Editor** | TipTap | — |
| **Deploy** | Cloud Run | Cloud Run (free tier: 2M req/bulan) |

### 5.2 Backend

| Layer | Pilihan | Google Cloud Equivalent |
|-------|---------|------------------------|
| **Framework** | FastAPI (async) | Cloud Run |
| **ORM** | SQLAlchemy 2.0 (async) + Alembic | — |
| **Database** | PostgreSQL 15 | Cloud SQL PostgreSQL (free tier: 10GB) |
| **PDF Generation** | WeasyPrint / reportlab | — |
| **JWT Auth** | PyJWT + passlib | — |
| **Field Encryption** | `cryptography` (Fernet/GCM) | — |
| **Validation** | Pydantic v2 | — |
| **Storage** | Google Cloud Storage | Cloud Storage (free tier: 5GB) |
| **Monitoring** | Cloud Logging + Cloud Monitoring | Cloud Logging + Cloud Monitoring |
| **Secrets** | Secret Manager | Secret Manager |

### 5.3 AI & ML

| Layer | Pilihan | Google Cloud Equivalent |
|-------|---------|------------------------|
| **LLM** | Gemini 2.0 Flash | Vertex AI (pay-per-token — sangat murah) |
| **Embedding** | Gemini embeddings | Vertex AI Text Embedding API |

> **OCR:** Cukup Tesseract.js (client-side) — tidak perlu Cloud Vision API. Server-side fallback cukup sebagai备用方案.

### 5.4 Google Workspace Integration

| Service | Use Case | Status |
|---------|----------|--------|
| **Google Docs API** | Staff edit dokumen langsung di Google Docs | **KEEP — differentiator lomba** |
| **Google Drive API** | Archive dokumen yang sudah diproses | **KEEP — berbeda dari lomba** |

### 5.5 Auth (Simplified — Not Firebase)

> **Catatan:** Firebase Auth di-cut untuk MVP. Implementasi sederhana cukup untuk pilot.

| Method | Implementation |
|--------|---------------|
| **User model** | Tabel `users` dengan `hashed_password` |
| **Session** | JWT access token (15 min) + refresh token |
| **Staff role** | Enum di tabel users: `admin`, `staff` |
| **Password** | `passlib` (bcrypt) |

> **Opsional Future:** Tambah Firebase Auth / Google SSO kalau sudah ada Google Workspace organization.

### 5.6 Removed from MVP (Phase 2+)

| Service | Alasan Di-cut | Revisi |
|---------|--------------|--------|
| **Firebase Auth** | Overkill — simple auth sudah cukup | Simple JWT + DB users |
| **Memorystore (Redis)** | Belum ada caching need urgent — stateless API | Hapus MVP |
| **Cloud Vision API** | Tesseract.js (client-side) sudah cukup | Hapus MVP |
| **Document AI** | OCR sudah dihandle Tesseract | Hapus MVP |
| **Google Chat API** | Terlalu enterprise untuk pilot | Dashboard in-app notification |
| **Google Sheets API** | Reporting bukan core feature | Export CSV dulu |
| **Terraform** | Terlalu kompleks untuk 2 Cloud Run services | Deployment script (`gcloud run deploy`) |

### 5.7 Infrastructure Topology

```
                          INTERNET
                             |
                      +------+------+
                      |  Cloud Run  |
                      |  (Next.js   |
                      |   Frontend) |
                      +------+------+
                             |
                      [private VPC]
                      +------+------+
                      |  Cloud Run  |
                      |  (FastAPI   |
                      |   Backend)  |
                      +------+------+
                             |
             +---------------+---------------+
             |               |               |
       +-----+-----+   +-----+-----+  +-----+-----+
       | Cloud SQL  |   |  (stateless   |Cloud Store|
       | PostgreSQL |   |  API - no     |(assets +  |
       |(database)  |   |  Redis yet)   | archives) |
       +------------+   +-------------+  +-----------+

       +--------------------------------------------------+
       |          Google Cloud Services                   |
       |  Vertex AI (Gemini) | Secret Manager             |
       +--------------------------------------------------+
```

### 5.8 Free Tier Compatibility

| Service | Free Tier | Notes |
|---------|-----------|-------|
| **Cloud Run** | 2M requests/bulan | Cukup untuk MVP + pilot |
| **Cloud SQL** | 10GB storage, 7GB RAM | Cukup untuk pilot |
| **Cloud Storage** | 5GB regional | Cukup untuk asset + arsip |
| **Vertex AI (Gemini)** | Pay-per-token | Sangat murah — $0.075/1K tokens (gemini-2.0-flash) |
| **Secret Manager** | 6 active secrets | Cukup untuk pilot |

### 5.9 Project Structure — Directory

```
kelurahandoc/
├── frontend/                    # Next.js 14 -> Cloud Run
│   ├── app/
│   │   ├── page.tsx            # Landing + document select
│   │   ├── apply/
│   │   │   └── [type]/
│   │   │       └── page.tsx    # Application form
│   │   ├── track/
│   │   │   └── [id]/
│   │   │       └── page.tsx    # Status tracking
│   │   ├── admin/
│   │   │   ├── dashboard/
│   │   │   ├── review/
│   │   │   └── templates/
│   │   ├── login/
│   │   └── api/
│   ├── components/
│   ├── lib/
│   ├── public/
│   ├── Dockerfile
│   └── next.config.js
│
├── backend/                     # FastAPI -> Cloud Run
│   ├── main.py
│   ├── routers/
│   ├── services/
│   ├── models/
│   ├── schemas/
│   ├── templates/              # Starter templates (HTML/LaTeX)
│   ├── db/
│   │   └── database.py
│   ├── config.py
│   ├── auth.py                 # Simple JWT + password hashing
│   ├── Dockerfile
│   └── requirements.txt
│
├── shared/                      # Shared types/models (mono-repo)
│   └── types/
│
├── scripts/                     # Deployment scripts
│   └── deploy.sh               # gcloud run deploy (替代 Terraform)
│
├── docker-compose.yml           # Local dev (Postgres only)
└── .env.example
```

### 5.10 Dockerfile Reference

**Frontend (Next.js multi-stage):**
```
FROM node:20-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM node:20-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production
COPY --from=builder /app/.next/standalone ./
COPY --from=builder /app/.next/static ./.next/static
EXPOSE 3000
CMD ["node", "server.js"]
```

**Backend (FastAPI distroless):**
```
FROM python:3.11-slim
WORKDIR /app
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY . .
CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8000"]
```

### 5.11 Environment Variables

```
# Backend
DATABASE_URL=postgresql+asyncpg://user:pass@/kelurahandoc
JWT_SECRET=your-secret-here
GEMINI_API_KEY=your-gemini-key
GOOGLE_DOCS_CLIENT_ID=your-client-id
GOOGLE_DOCS_CLIENT_SECRET=your-client-secret
CLOUD_STORAGE_BUCKET=kelurahandoc-assets

# Frontend
NEXT_PUBLIC_API_URL=https://kelurahandoc-run.oncall RUN_ID/supabase
NEXT_PUBLIC_GOOGLE_DOCS_CLIENT_ID=your-client-id
```

## 6. API Design
# Backend (FastAPI on Cloud Run)
# Source: Secret Manager → Cloud Run env injection

# Core
GEMINI_API_KEY=...
VERTEX_AI_PROJECT=projects/YOUR_PROJECT/locations/us-central1
DATABASE_URL=postgresql+asyncpg://user:pass@/kelurahandoc
# or Cloud SQL proxy: /cloudsql/project:region:instance

# Google Workspace
GOOGLE_DOCS_CLIENT_ID=...
GOOGLE_DOCS_CLIENT_SECRET=...
GOOGLE_DRIVE_FOLDER_ID=...

# Frontend (Next.js on Cloud Run)
NEXT_PUBLIC_API_URL=https://api.kelurahandoc.run.app
NEXT_PUBLIC_APP_URL=https://kelurahandoc.run.app
```

---

*Document version: 1.3 — GCP full stack compatibility + infrastructure topology added*

## 6. API Design

### 6.1 Endpoints — Warga (Public)

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/documents/types` | List document types available |
| `GET` | `/api/documents/types/{type}/fields` | Get required fields for document type |
| `POST` | `/api/applications` | Submit new application |
| `GET` | `/api/applications/{id}` | Get application status |
| `GET` | `/api/applications/{id}/pdf` | Download approved PDF |
| `POST` | `/api/ocr/extract` | (Optional) OCR extract from KTP image |

### 6.2 Endpoints — Staff (Authenticated)

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/admin/applications` | List all applications (filterable) |
| `GET` | `/api/admin/applications/{id}` | Get application detail |
| `POST` | `/api/admin/applications/{id}/approve` | Approve + generate PDF |
| `POST` | `/api/admin/applications/{id}/reject` | Reject with reason |
| `POST` | `/api/admin/applications/{id}/return` | Return to warga for revision |
| `POST` | `/api/admin/applications/{id}/google-docs/create` | Create Google Doc from application |
| `GET` | `/api/admin/applications/{id}/google-docs/{doc_id}` | Get Google Doc link |
| `POST` | `/api/admin/applications/{id}/google-docs/import` | Pull content from Google Doc → update draft |
| `GET` | `/api/admin/templates` | List document templates |
| `POST` | `/api/admin/templates` | Upload new template (admin) |
| `POST` | `/api/admin/assets` | Upload logo/header/signature assets |

### 6.3 Request/Response Shapes

#### POST /api/applications
```json
// Request
{
  "document_type": "sktm",
  "applicant": {
    "nik": "6101054567890001",
    "name": "Budi Santoso",
    "birth_place": "Singkawang",
    "birth_date": "1990-03-15",
    "address": "Jl. Garuda No. 5, Kel. Sekip Lama",
    "phone": "081234567890"
  },
  "fields": {
    "keperluan": "sekolah",
    "penghasilan": 2500000,
    "tanggungan": 3,
    "alasan": "Anak akan masuk SMAN 1 Singkawang"
  }
}

// Response
{
  "id": "app_abc123",
  "tracking_number": "SKTM-2026-00042",
  "status": "submitted",
  "estimated_days": 3,
  "message": "Permohonan berhasil diajukan. Pantau status di halaman tracking."
}
```

#### GET /api/admin/applications
```json
// Response
{
  "applications": [
    {
      "id": "app_abc123",
      "tracking_number": "SKTM-2026-00042",
      "document_type": "sktm",
      "applicant_name": "Budi Santoso",
      "submitted_at": "2026-05-06T10:30:00Z",
      "status": "submitted"
    }
  ],
  "total": 42,
  "page": 1,
  "per_page": 20
}
```

---

## 7. Data Model

### 7.1 Database Schema

```sql
-- Document types (reference table)
CREATE TABLE document_types (
    id TEXT PRIMARY KEY,  -- 'sktm', 'domisili', 'ktp', 'sku'
    name TEXT NOT NULL,
    description TEXT,
    fields_schema JSON NOT NULL,  -- {field_name: {type, required, options}}
    is_active BOOLEAN DEFAULT TRUE
);

-- Users (staff/lurah)
CREATE TABLE users (
    id TEXT PRIMARY KEY,
    username TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    role TEXT NOT NULL,  -- 'staff', 'lurah', 'admin'
    full_name TEXT NOT NULL,
    kelurahan TEXT,  -- 'Sekip Lama'
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Applications
CREATE TABLE applications (
    id TEXT PRIMARY KEY,
    tracking_number TEXT UNIQUE NOT NULL,
    document_type TEXT NOT NULL REFERENCES document_types(id),
    applicant_data JSON NOT NULL,  -- {nik, name, address, ...}
    fields_data JSON NOT NULL,  -- {keperluan, penghasilan, ...}
    status TEXT NOT NULL DEFAULT 'submitted',
        -- submitted | reviewed | approved | rejected | returned
    assigned_to TEXT REFERENCES users(id),
    rejection_reason TEXT,
    revision_notes TEXT,
    submitted_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    reviewed_at TIMESTAMP,
    completed_at TIMESTAMP,
    completed_by TEXT REFERENCES users(id)
);

-- Generated documents (PDF archive)
CREATE TABLE documents (
    id TEXT PRIMARY KEY,
    application_id TEXT UNIQUE NOT NULL REFERENCES applications(id),
    pdf_path TEXT NOT NULL,
    signature_type TEXT,  -- 'manual', 'tte'
    signature_image_path TEXT,  -- uploaded signature image (for manual)
    generated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Audit log
CREATE TABLE audit_logs (
    id TEXT PRIMARY KEY,
    application_id TEXT REFERENCES applications(id),
    user_id TEXT REFERENCES users(id),
    action TEXT NOT NULL,  -- 'submit', 'review', 'approve', 'reject', 'return'
    details JSON,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Template assets (logo, header, footer, signature)
CREATE TABLE template_assets (
    id TEXT PRIMARY KEY,
    kelurahan TEXT NOT NULL,  -- scope per kelurahan
    asset_type TEXT NOT NULL,  -- 'logo', 'header', 'footer', 'signature'
    file_path TEXT NOT NULL,
    uploaded_by TEXT REFERENCES users(id),
    uploaded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

---

## 8. Security & Privacy

> **Regulatory context:** Sistem ini tunduk pada UU No. 27 Tahun 2022 tentang Pelindungan Data Pribadi (UU PDP). Seluruh fitur dan keputusan desain harus comply dengan UU ini.

---

### 8.1 Data Classification

| Kategori | Contoh Data | Sensitivity | Protection Level |
|----------|-------------|-------------|-----------------|
| **Data Pribadi Sensitif** | NIK, foto KTP, tanda tangan, alamat | HIGH | Encrypt at rest, encrypted in transit, access logged |
| **Data Pribadi Umum** | Nama, tanggal lahir, nomor telepon | MEDIUM | Encrypt at rest, encrypted in transit |
| **Data Administratif** | Jenis dokumen, status permohonan, timestamp | LOW | Standard access control |
| **Data Asset** | Logo kelurahan, header template | PUBLIC | Standard storage access |

**Implikasi:**
- NIK dan foto KTP = data pribadi sensitif → tidak boleh logging jelas, encrypt di DB
- Tanda tangan warga = data pribadi sensitif → treat seperti NIK
- Staff credentials = akses level tinggi → bcrypt hash + JWT

---

### 8.2 Threat Model

**Assets yang dilindungi:**
1. Data pribadi warga (NIK, KTP, signature, alamat)
2. Dokumen yang di-generate (SKTM, domisili, dll)
3. Kredensial staff (username, password)
4. Template assets (logo, header kelurahan)

**Threat actors:**

| Actor | Capability | Intent |
|-------|-----------|--------|
| **Warga的好奇** | Low | Accidentally access other people's applications |
| **Staff non-authorized** | Medium | Access applications outside their kelurahan |
| **External attacker** | High | Steal personal data, inject malicious content |
| **Insider threat** | Medium | Staff misuse access to view/s Export data |
| **API abuser** | Medium | Rate limit exhaustion, spam submissions |

**Attack vectors:**

| Vector | Mitigation |
|--------|-----------|
| **Unauthorized data access** | Row-level security (kelurahan scoping) |
| **SQL injection** | Parameterized queries (SQLAlchemy), input validation |
| **XSS** | Output encoding, CSP headers, sanitized input |
| **CSRF** | CSRF tokens (Next.js built-in), SameSite cookies |
| **JWT theft** | Short-lived tokens (15 min), HTTPOnly cookies |
| **Credential stuffing** | Rate limiting on login, failed attempt lockout |
| **Data exfiltration** | Row-level access control, no bulk export for staff |
| **Phishing** | Clear staff training, no credential sharing policy |

---

### 8.3 Authentication & Authorization

**Authentication flow (JWT — simple, not Firebase):**

```
LOGIN:
1. Staff submit username + password
2. Backend verify against hashed password (bcrypt)
3. Return: access_token (15 min) + refresh_token (7 days)
4. Tokens stored HTTPOnly cookie (not localStorage)
5. Refresh token rotation on every use

SUBSEQUENT REQUESTS:
1. Frontend attaches access_token in Authorization header
2. Backend validates signature + expiry
3. On expiry: auto-refresh using refresh_token
4. On refresh token expiry: force re-login

LOGOUT:
1. Clear HTTPOnly cookies
2. Blacklist refresh_token in DB (until expiry)
```

**Role-Based Access Control (RBAC):**

| Role | Scope | Permissions |
|------|-------|-------------|
| `admin` | All kelurahan | Full CRUD all documents, manage users, edit templates, view audit logs |
| `staff` | Own kelurahan only | View queue, review, approve/reject, sign, edit templates for own kelurahan |
| `warga` | Own applications only | Submit application, track status, download own approved documents |

**Row-Level Security (RLS) — critical untuk data isolation:**

```
-- Staff hanya bisa lihat aplikasi di kelurahan mereka
SELECT * FROM applications
WHERE kelurahan_id = :staff_kelurahan_id
AND status IN ('pending', 'processing');

-- Warga hanya bisa lihat aplikasi mereka sendiri
SELECT * FROM applications
WHERE applicant_nik = :user_nik;
```

---

### 8.4 Data Protection

**Encryption:**

| Layer | Implementation |
|-------|---------------|
| **In transit** | HTTPS (TLS 1.2+) — all traffic, including assets |
| **At rest (Cloud SQL)** | Cloud SQL encryption at rest (Google-managed key) |
| **At rest (application-level)** | Field-level encryption untuk NIK, nama, alamat menggunakan `cryptography` (Fernet/GCM) — encryption key di Secret Manager |
| **Key management** | Google Secret Manager untuk API keys, JWT secrets, **dan field encryption key** |
| **Backup encryption** | Cloud SQL automated backups encrypted |

**Field-level encryption note:**
- NIK, nama lengkap, alamat di-encrypt di aplikasi sebelum masuk ke DB
- Decrypt hanya saat generate dokumen
- Encryption key rotation via Secret Manager

**No-KTP-Storage Policy:**

```
PRIVACY RULE #1 — Non-negotiable

1. OCR dilakukan 100% client-side (Tesseract.js di browser)
2. Gambar KTP TIDAK di-unggah ke server dalam bentuk apapun
3. Yang di-submit ke backend = hasil extract teks NIK, nama, alamat
4. Server TIDAK menyimpan dan TIDAK punya akses ke gambar KTP
5. Frontend harus tampilkan notice eksplisit ke user

Staff yang butuh validasi KTP → harus minta warga dateng langsung (di luar sistem ini)
```

**Data minimalisasi:**

| Data point | Collected? | Alasan |
|------------|-----------|--------|
| Foto KTP | NO | Not stored — hanya untuk OCR lokal |
| NIK | YES | Required untuk pengajuan dokumen legal |
| Nama lengkap | YES | Required di surat |
| Alamat | YES | Required di surat |
| Foto wajah | NO | Tidak diperlukan untuk permohonan dokumen |
| Nomor HP | YES | Untuk notifikasi status — di-hash di DB |
| Email | Optional | Alternatif notifikasi |

**Data retention & deletion:**

| Data | Retention | deletion |
|------|-----------|---------|
| Application data | 2 tahun (arsip) | Auto-delete via scheduled job |
| NIK (approved docs) | 2 tahun | Hapus dari DB, keep anonymized stats |
| Audit logs | 3 tahun | Retain for compliance |
| Deleted applications | Immediate | Hard delete from DB (with backup snapshot) |

**Right to be forgotten (UU PDP Article 5):**
- Warga bisa request deletion via email/letter ke kelurahan
- Staff proses request dalam 3x24 jam (UU PDP requirement)
- Data yang sedang dalam proses (pending) tidak bisa di-delete until resolved

---

### 8.5 API Security

**Rate limiting (per endpoint):**

| Endpoint | Limit | Window | Response |
|----------|-------|--------|----------|
| `/api/auth/login` | 5 attempts | 15 min | 429 + lockout |
| `/api/applications` (POST) | 3 requests | 1 hour | 429 |
| `/api/auth/refresh` | 10 requests | 1 hour | 429 |
| All other authenticated | 100 requests | 1 min | 429 |
| Public (status check) | 30 requests | 1 min | 429 |

**Input validation —Defense in depth:**

```
LAYER 1: Frontend (Zod)
- Schema validation sebelum submit
- NIK: regex ^\d{16}$ (16 digit)
- Nama: max 100 char, no special chars
- Alamat: max 500 char

LAYER 2: Backend (Pydantic)
- Type coercion disabled
- Strict types
- Length limits
- SQL injection prevention (SQLAlchemy parameterized)

LAYER 3: API (FastAPI)
- Request size limit (1MB max body)
- Timeout: 30 seconds
- Max concurrent requests per user: 10
```

**Output encoding (XSS prevention):**
- All user input escaped before rendering (React default)
- CSP header: `default-src 'self'; script-src 'self'`
- No `dangerouslySetInnerHTML` tanpa sanitization

**Security headers (Next.js):**
```typescript
// next.config.js
headers: [
  {
    source: '/(.*)',
    headers: [
      { key: 'X-Content-Type-Options', value: 'nosniff' },
      { key: 'X-Frame-Options', value: 'DENY' },
      { key: 'X-XSS-Protection', value: '1; mode=block' },
      { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
      { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
    ],
  },
]
```

---

### 8.6 Audit, Compliance & Incident Response

**Audit log — semua action di-capture:**

```sql
CREATE TABLE audit_logs (
    id TEXT PRIMARY KEY,
    timestamp TIMESTAMP NOT NULL DEFAULT NOW(),
    user_id TEXT REFERENCES users(id),
    user_role TEXT NOT NULL,
    action TEXT NOT NULL,     -- 'submit', 'review', 'approve', 'reject', 'edit', 'login', 'delete'
    resource_type TEXT NOT NULL,  -- 'application', 'template', 'user'
    resource_id TEXT,
    ip_address TEXT,
    user_agent TEXT,
    details JSONB,  -- {before: {...}, after: {...}}
    created_at TIMESTAMP DEFAULT NOW()
);
```

**Logged actions:**

| Actor | Actions logged |
|-------|---------------|
| Warga | submit_application, download_document |
| Staff | review, approve, reject, edit_document, sign_document |
| Admin | create_user, delete_user, edit_template, delete_application |
| System | login_success, login_failed, rate_limit_triggered, token_refresh |

**Compliance checklist (UU PDP):**

| Requirement | Implementation |
|-------------|---------------|
| Article 5 — Consent | Mandatory checkbox sebelum submit: "Saya menyatakan data yang saya berikan adalah benar" |
| Article 6 — Lawful basis | Legitimate interest (administrasi publik) — displayed di privacy notice |
| Article 13 — Data access request | Staff can export citizen data for their applications |
| Article 15 — Correction request | Warga hubungi kelurahan → staff bisa edit |
| Article 16 — Deletion request | Email ke kelurahan → staff process within 3x24h |
| Article 24 — Breach notification | Incident response plan (below) |

**Incident response — Data breach protocol:**

```
TIER 1: Suspicious activity detected (log anomaly)
→ Alert staff admin
→ Review audit logs
→ No citizen data exposed yet

TIER 2: Confirmed unauthorized access
→ Immediately revoke affected sessions/tokens
→ Isolate affected data
→ Document timeline and scope
→ Begin internal assessment

TIER 3: Confirmed data breach (data leaked/stolen)
→ Notify kelurahan head within 1 hour
→ Notify affected citizens within 3x24 hours (UU PDP Article 24)
→ Report to regulator (Kominfo) within 3x24 hours
→ Document all actions taken
→ Post-incident review within 7 days
```

---

### 8.7 Privacy Notice (Updated — Warga-facing)

```text
PERNYATAAN PRIVASI — KelurahanDoc

Sebelum menggunakan layanan ini, mohon baca pernyataan privasi kami:

DATA YANG KAMI KUMPULKAN
• Data yang Anda isi pada formulir (NIK, nama, alamat, dll)
• Data ini digunakan semata-mata untuk memproses permohonan surat
  di Kantor Kelurahan Sekip Lama, Kota Singkawang

TENTANG FOTO KTP ANDA
• Foto KTP diproses secara LOKAL di browser Anda
• Kami TIDAK menerima, menyimpan, atau memiliki salinan foto KTP Anda
• Jika Anda merasa tidak nyaman, Anda bisa mengisi data secara manual
  tanpa mengunggah foto KTP

PENGAMBILAN KEPUTUSAN
• Dokumen Anda akan direview oleh staff kelurahan
• Keputusan approve/reject adalah sepenuhnya hak staff kelurahan

RETENSI DATA
• Data permohonan disimpan selama 2 tahun untuk keperluan arsip
• Anda memiliki hak untuk mengajukan penghapusan data dengan
  menghubungi Kantor Kelurahan Sekip Lama

HUKUM YANG BERLAKU
• Layanan ini tunduk pada UU No. 27 Tahun 2022 tentang
  Pelindungan Data Pribadi (UU PDP)

SETUJU DAN LANJUTKAN
 Dengan menekan "Ajukan Permohonan", Anda menyatakan telah
 membaca, memahami, dan menyetujui pernyataan privasi ini.
```

---

### 8.8 Security Pre-Launch Checklist

**Sebelum go-live ke pilot (checklist untuk dev + admin):**

```
INFRASTRUCTURE
[ ] HTTPS enforced (no HTTP fallback)
[ ] Cloud SQL encryption at rest enabled
[ ] Secret Manager untuk semua secrets (no hardcoded keys)
[ ] Cloud Run ingress = private (no public internet for backend)
[ ] IAM roles properly scoped (no allUsers access to Cloud Run)
[ ] VPC firewall rules configured

AUTHENTICATION
[ ] JWT secret min 32 chars, random
[ ] Password policy: min 8 chars, not in common password list
[ ] Login rate limiting active
[ ] Failed login lockout: 5 attempts = 15 min lockout
[ ] Refresh token rotation working
[ ] Logout clears all tokens

AUTHORIZATION
[ ] RBAC tested: staff cannot access other kelurahan
[ ] RBAC tested: warga cannot access other applications
[ ] Row-level security verified in all queries
[ ] Admin actions logged

DATA PROTECTION
[ ] No-KTP-storage verified (Tesseract.js only, no upload API)
[ ] NIK, nama, alamat encrypted at application level (Fernet/GCM)
[ ] Encryption key stored in Secret Manager (not in code/repo)
[ ] Field encryption key rotation mechanism tested
[ ] PII fields decrypt only when generating documents
[ ] PII fields encrypted at rest in DB verified

API SECURITY
[ ] Rate limits active on all endpoints
[ ] Input validation (Zod + Pydantic) tested
[ ] No SQL injection possible (parameterized queries)
[ ] No XSS possible (CSP headers active)
[ ] Security headers verified (X-Frame-Options=DENY, etc)

AUDIT
[ ] All actions logged (submit, review, approve, reject)
[ ] Audit logs include IP, user agent, timestamp
[ ] Audit logs not deletable by staff (append-only table)

COMPLIANCE
[ ] Privacy notice displayed before form
[ ] Consent checkbox mandatory
[ ] Staff trained on UU PDP obligations
[ ] Incident response plan documented and contactable
[ ] Deletion request process documented

TESTING
[ ] Penetration test (internal — OWASP ZAP or similar)
[ ] Load test: 50 concurrent users on Cloud Run
[ ] All auth flows tested (login, logout, token refresh, expiry)
[ ] Session hijacking test (token in cookie vs localStorage)
[ ] Sensitive data exposure test (can staff access other warga data?)
```

---

### 8.9 Security Out of Scope (Phase 2+)

| Item | Why Out of Scope | Priority |
|------|-----------------|----------|
| OAuth/SSO (Google/Gov) | Staff SSO complex untuk MVP | Medium |
| MFA/2FA | Adds friction untuk staff yang belum tech-savvy | Medium |
| Full penetration test by external firm | Budget constraint | Low |
| SOC 2 / ISO 27001 | Overkill untuk pilot | Low |
| Data residency (Indonesia-specific region) | Cloud Run multi-region sudah ok | Low |
| Backup encryption (customer-managed key) | Cloud SQL Google-managed encryption cukup | Low |

---

**Open Security Questions — Jawaban:**

| # | Pertanyaan | Jawaban | Implikasi |
|---|------------|---------|-----------|
| 1 | NIK storage encryption | **Aplikasi-level encryption juga** | Tambahkan field-level encryption untuk NIK, nama, alamat di aplikasi (gunakan library seperti `cryptography` dengan Fernet/GCM) |
| 2 | Staff device | **Perangkat kantor** | Tidak perlu remote wipe — perangkat dikelola IT kantor, risk lebih rendah |
| 3 | Network access | **Tidak perlu IP allowlist** | Backend bisa public-facing, rely pada auth + RBAC |
| 4 | Backup retention | **Cukup** | Cloud SQL 7-day backup sudah cukup untuk compliance |

---

## 9. Deployment

### 9.1 Environment Variables

```env
# Backend
GEMINI_API_KEY=...
DATABASE_URL=sqlite:///./kelurahandoc.db
SECRET_KEY=...  # For session signing
CLOUD_STORAGE_BUCKET=kelurahandoc-assets

# Frontend
NEXT_PUBLIC_API_URL=https://api.kelurahandoc.dev
NEXT_PUBLIC_APP_URL=https://kelurahandoc.dev
```

### 9.2 Cloud Run Config

```yaml
# backend/service.yaml (for Cloud Run)
spec:
  containers:
  - image: gcr.io/PROJECT/kelurahandoc-backend
    ports:
    - containerPort: 8000
    env:
    - name: GEMINI_API_KEY
      valueFrom:
        secretKeyRef:
          name: gemini-key
          key: latest
    resources:
      limits:
        memory: 1Gi
        cpu: "1"
```

### 9.3 CI/CD Pipeline (Future)

```
GitHub Actions:
1. Lint + type-check (every PR)
2. Unit tests (every PR)
3. Build + push Docker image (on merge to main)
4. Deploy to Cloud Run (on merge to main)
5. Smoke test (after deploy)
```

---

## 10. Build Sequence (Phases)

### Phase 1 — MVP (1-2 minggu)
**Goal:** Bikin prototype yang bisa jalan untuk demonstrasi #JuaraVibeCoding

- [ ] Setup project structure (Next.js + FastAPI)
- [ ] Database schema + models
- [ ] 1 document type (SKTM) — form + template + PDF generation
- [ ] Warga flow: form → submit → get tracking number
- [ ] Staff flow: login → see queue → approve → generate PDF
- [ ] **Google Docs integration** — "Open in Google Docs" → edit → pull back
- [ ] Staff asset upload — logo, signature image
- [ ] Deploy backend ke Cloud Run
- [ ] Basic UI dengan Tailwind

### Phase 2 — Polish (1 minggu)
**Goal:** UI bagus, UX smooth, ready untuk pilot

- [ ] Remaining 3 document types (Domisili, KTP, SKU)
- [ ] Status tracking page untuk warga
- [ ] OCR scan KTP (client-side Tesseract.js)
- [ ] Template variabel (logo, nomor surat format, dll)
- [ ] Notifikasi WhatsApp (via WA Business API)
- [ ] Google Drive archive integration

### Phase 3 — Pilot (minggu 4+)
**Goal:** Test real di Kelurahan Sekip Lama, Singkawang

- [ ] Feedback incorporation dari staff + warga
- [ ] TTE BSrE integration (kalau feasible)
- [ ] Multi-kelurahan support (kalau diminta)
- [ ] Performance optimization
- [ ] Full testing + documentation

---

## 11. Out of Scope (v1)

- SSO / integrasi with govt ID systems (infrastructure belum ready)
- Mobile app (responsive web sudah cukup untuk MVP)
- Payment gateway (gratis untuk pilot)
- WhatsApp chatbot ( Phase 2+, perlu API cost)
- Full-text search / advanced analytics
- Multi-format export (hanya PDF untuk v1)

---

## 12. Success Metrics

| Metric | Target |
|--------|--------|
| Waktu proses dokumen (lurah) | < 5 menit per permohonan |
| Waktu warga datang ke kelurahan | Berkurang 50% (bisa track online dulu) |
| User satisfaction | > 4/5 dari warga + staff |
| Dokumen ter-generate | 100+ per bulan (di pilot) |
| Error rate | < 5% dari total submission |

---

## 13. Open Questions — Jawaban

| # | Pertanyaan | Jawaban |
|---|------------|---------|
| 1 | Integrasi SIAK | Tidak ada API resmi — input NIK manual atau OCR |
| 2 | Tanda tangan | Ada scan tanda tangan, tapi masih dominan manual (print → sign → scan/foto) |
| 3 | Logo/header | Sudah ada format logo + header — bisa diupload sebagai asset template |
| 4 | Notifikasi | WhatsApp viable — warga rata-rata punya WA |
| 5 | Custom asset | Sistem punya fitur untuk staff upload logo + TTE aset sendiri |

### Implikasi ke UX

**Dokumen tetap fisik/print:**
- Output utama: PDF yang bisa di-print
- Staff signature: upload scan tanda tangan → apply ke PDF (bukan TTE wajib)
- TTE BSrE sebagai opsi kedua (kalau staff mau, bukan mandatory)

**Asset customization untuk staff:**
- Upload logo kelurahan
- Upload header/footer template
- Upload signature image
- Semua asset di-database, bukan hardcoded

### Implikasi ke Feature

**Staff/Lurah workflow adjustment:**

```
Step 5: Sign Dokumen
  → Opsı A (DEFAULT): Upload tanda tangan (gambar PNG) → apply ke PDF
  → Opsı B: TTE BSrE (kalau staff sudah setup, bukan mandatory)
  → Opsı C: Print → sign → upload scan (fallback manual)
```

**Asset management page (admin):**
- Upload logo (PNG/JPG)
- Upload header image
- Upload footer image
- Preview template dengan asset mereka sendiri

---

---

## 14. Template System

### 14.1 Template Priority

| Priority | Source | Keterangan |
|----------|--------|------------|
| **1** | Custom staff template | Staff upload sendiri via template editor |
| **2** | Starter template | Built-in default, jalan tanpa custom asset |

### 14.2 Starter Templates (Built-in)

Sistem menyediakan 4 starter template yang langsung jalan:

#### SKTM Starter Template
```
+---------------------------------------------------------------+
| KOP SURAT (logo + header)                                      |
| PEMERINTAH KOTA SINGKAWANG                                     |
| KELURAHAN SEKIP LAMA                                           |
| Alamat: Jl.. No. Telp:                                         |
+---------------------------------------------------------------+
|                                                               |
| SURAT KETERANGAN                                              |
| TIDAK MAMPU (SKTM)                                            |
|                                                               |
| Nomor:  /KM.05.04.04.04/   /2026                             |
|                                                               |
| Yang bertanda tangan di bawah ini, Lurah Sekip Lama,           |
| dengan ini Menerangkan bahwa:                                  |
|                                                               |
| DATA WARGA                                                    |
|                                                               |
|  NIK              : [NIK]                                      |
|  Nama             : [Nama]                                     |
|  Tempat/Tgl Lahir : [Tempat], [Tanggal Lahir]                 |
|  Alamat           : [Alamat]                                   |
|                                                               |
| Berdasarkan data yang kami miliki, nama tersebut               |
| di atas adalah keluarga yang berdomisili di wilayah            |
| Kelurahan Sekip Lama dan termasuk keluarga kurang              |
| mampu / tidak mampu.                                           |
|                                                               |
| Surat keterangan ini diberikan untuk keperluan:                |
| [Keperluan]                                                   |
|                                                               |
|  Penghasilan Bulanan : Rp [Penghasilan]                        |
|  Jumlah Tanggungan   : [Tanggungan] orang                      |
|                                                               |
| Demikian surat keterangan ini dibuat dengan sebenar-            |
| benarnya dan dapat dipergunakan sebagaimana mestinya.           |
|                                                               |
|  Singkawang, [Tanggal Surat]                                   |
|  LURAH SEKIP LAMA                                              |
|                                                               |
|  [Tanda Tangan]                                               |
|  [Nama Lengkap Lurah]                                          |
+---------------------------------------------------------------+
```

#### Domisili Starter Template
```
#### Domisili Starter Template
```
+---------------------------------------------------------------+
| KOP SURAT (logo + header)                                      |
|                                                               |
| SURAT KETERANGAN                                              |
| DOMISILI                                                      |
|                                                               |
| Nomor:  /KM.05.04.04.04/   /2026                             |
|                                                               |
| Yang bertanda tangan di bawah ini, Lurah Sekip Lama,           |
| dengan ini Menerangkan bahwa:                                  |
|                                                               |
|  NIK              : [NIK]                                      |
|  Nama             : [Nama]                                     |
|  Alamat Sekarang   : [Alamat]                                  |
|                                                               |
| Adalah benar warga yang berdomisili di wilayah                 |
| Kelurahan Sekip Lama, Kota Singkawang.                         |
|                                                               |
|  Tujuan       : [Tujuan]                                       |
|  Lama Tinggal : [Lama Tinggal]                                 |
|                                                               |
| Demikian surat keterangan ini dibuat dengan sebenar-            |
| benarnya dan dapat dipergunakan sebagaimana mestinya.           |
|                                                               |
|  Singkawang, [Tanggal Surat]                                   |
|  LURAH SEKIP LAMA                                              |
|  [Tanda Tangan]                                               |
|  [Nama Lengkap Lurah]                                          |
+---------------------------------------------------------------+
```

#### Pengantar KTP/KK Starter Template
```
+---------------------------------------------------------------+
| KOP SURAT (logo + header)                                      |
|                                                               |
| SURAT PENGANTAR                                               |
| KTP / KARTU KELUARGA                                         |
|                                                               |
| Nomor:  /KM.05.04.04.04/   /2026                             |
|                                                               |
| Yang bertanda tangan di bawah ini, Lurah Sekip Lama,           |
| dengan ini Menerangkan bahwa:                                  |
|                                                               |
|  NIK        : [NIK]                                           |
|  Nama       : [Nama]                                          |
|  Alamat     : [Alamat]                                        |
|                                                               |
| Dengan ini memberikan izin/pengantar untuk pembuatan:           |
| [Jenis Permohonan]                                            |
|                                                               |
|  Alasan: [Alasan]                                             |
|                                                               |
| Demikian surat pengantar ini diberikan dengan sebenar-          |
| benarnya.                                                      |
|                                                               |
|  Singkawang, [Tanggal Surat]                                   |
|  LURAH SEKIP LAMA                                              |
|  [Tanda Tangan]                                               |
|  [Nama Lengkap Lurah]                                          |
+---------------------------------------------------------------+
```

#### SKU Starter Template
```
+---------------------------------------------------------------+
| KOP SURAT (logo + header)                                      |
|                                                               |
| SURAT KETERANGAN USAHA                                        |
|                                                               |
| Nomor:  /KM.05.04.04.04/   /2026                             |
|                                                               |
| Yang bertanda tangan di bawah ini, Lurah Sekip Lama,           |
| dengan ini Menerangkan bahwa:                                  |
|                                                               |
|  NIK           : [NIK]                                        |
|  Nama          : [Nama]                                       |
|                                                               |
|  Nama Usaha    : [Nama Usaha]                                 |
|  Jenis Usaha   : [Jenis Usaha]                                |
|  Alamat Usaha  : [Alamat Usaha]                               |
|  Tahun Berdiri : [Tahun]                                      |
|                                                               |
| Usaha tersebut benar-benar beroperasi di wilayah                |
| Kelurahan Sekip Lama dan masih aktif beroperasi.               |
|                                                               |
| Demikian surat keterangan ini dibuat dengan sebenar-            |
| benarnya dan dapat dipergunakan untuk kepentingan usaha.        |
|                                                               |
|  Singkawang, [Tanggal Surat]                                   |
|  LURAH SEKIP LAMA                                              |
|  [Tanda Tangan]                                               |
|  [Nama Lengkap Lurah]                                          |
+---------------------------------------------------------------+
```

### 14.3 Template Editor (Staff-facing)

Staff bisa custom template via web editor:

**Editor Features:**
| Feature | Description |
|---------|-------------|
| **WYSIWYG Editor** | Drag-drop editor (TipTap atau similar) |
| **Variable Insert** | Insert field: `{{NIK}}`, `{{Nama}}`, `{{Tanggal}}`, dll |
| **Logo Upload** | Upload logo kelurahan (PNG/JPG) |
| **Header/Footer** | Custom header + footer per template |
| **Preview** | Live preview dengan data sample |
| **Save as Draft** | Simpan template tanpa publish |
| **Publish** | Activate template untuk digunakan |
| **Version History** | History perubahan template |

**Variable List (available in all templates):**
```
{{NIK}}              — NIK applicant
{{Nama}}             — Nama lengkap
{{Tempat_Lahir}}     — Tempat lahir
{{Tanggal_Lahir}}    — Tanggal lahir (format: DD Month YYYY)
{{Alamat}}           — Alamat lengkap
{{Tanggal_Surat}}    — Tanggal surat (auto-fill)
{{Nomor_Surat}}      — Nomor surat (auto-generate format)
{{Keperluan}}        — Keperluan (SKTM)
{{Penghasilan}}       — Penghasilan bulanan
{{Tanggungan}}        — Jumlah tanggungan
{{Jenis_Permohonan}}  — Jenis permohonan (KTP/KK)
{{Nama_Usaha}}       — Nama usaha (SKU)
{{Jenis_Usaha}}      — Jenis usaha
{{Alamat_Usaha}}     — Alamat usaha
{{Tahun_Berdiri}}     — Tahun usaha berdiri
{{Lama_Domisili}}     — Lama tinggal domisili
{{Tujuan_Domisili}}   — Tujuan domisili
{{Nama_Lurah}}       — Nama lurah (dari user profile)
{{Jabatan}}          — Jabatan (default: "Lurah Sekip Lama")
```

### 14.4 Fallback Logic

```
When generating document:

1. Check: does staff have custom template for this document type?
   ├── YES → use custom template + custom assets (logo, signature)
   └── NO  → use starter template (built-in, no asset needed)

2. Check: does staff have custom logo?
   ├── YES → use custom logo in kop
   └── NO  → use text-only kop (no image)

3. Check: does staff have custom signature?
   ├── YES → use custom signature image
   └── NO  → use blank space for manual sign
```

**Result:** Staff can use the system immediately after install — no setup required. Customization optional, bisa done gradually.

### 14.5 Template Storage

```sql
-- Document templates
CREATE TABLE document_templates (
    id TEXT PRIMARY KEY,
    document_type TEXT NOT NULL REFERENCES document_types(id),
    is_custom BOOLEAN DEFAULT FALSE,  -- TRUE = staff-created
    template_html TEXT NOT NULL,      -- HTML content with {{variables}}
    created_by TEXT REFERENCES users(id),
    is_active BOOLEAN DEFAULT FALSE,  -- only one active per type
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Starter templates (pre-installed, cannot be deleted)
CREATE TABLE starter_templates (
    id TEXT PRIMARY KEY,
    document_type TEXT NOT NULL UNIQUE,
    template_html TEXT NOT NULL,
    version TEXT DEFAULT '1.0'
);
```

---

*Document version: 1.2 — template system + starter templates added*  
*Last updated: 2026-05-07*  
*Author: Tim KelurahanDoc*