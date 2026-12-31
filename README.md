<div align="center">
  <h1><img src="./frontend/src/app/icon.svg" alt="MoonTask" width="38" height="38" align="absmiddle" />  MoonTask</h1>
  <p><strong>Simple Task Management App</strong> — Next.js, FastAPI, PostgreSQL & Gemini AI Assistant</p>
  <p><sub>Technical Test — Fullstack Developer Intern (Moonlay Technologies) · Live Frontend: <a href="https://moontasks.vercel.app">moontasks.vercel.app</a></sub></p>
  <p>
    <a href="#tampilan-aplikasi">Tampilan</a> •
    <a href="#arsitektur-sistem">Arsitektur</a> •
    <a href="#entity-relationship-diagram-erd">ERD</a> •
    <a href="#cara-menjalankan">Cara Menjalankan</a> •
    <a href="#dokumentasi-api--postman">API & Postman</a> •
    <a href="#fitur-bonus-ai-chatbot">AI Chatbot</a> •
    <a href="#pengujian">Pengujian</a>
  </p>
</div>

---

## Tampilan Aplikasi

<div align="center">
  <img src="./docs/screenshots/dashboard-board.png" alt="MoonTask Dashboard Kanban Board" width="100%" /><br />
  <sub><strong>Dashboard Kanban Board</strong> — Overview Panel dengan <em>segmented progress bar</em>, kontrol filter, dan papan 3 kolom drag-and-drop.</sub>
</div>

<br />

<table>
  <tr>
    <td align="center" width="50%">
      <img src="./docs/screenshots/login.png" alt="MoonTask Login Page" width="100%" /><br />
      <sub><strong>Halaman Masuk</strong> — Autentikasi JWT, toggle EN/ID, &amp; tombol isi akun demo cepat.</sub>
    </td>
    <td align="center" width="50%">
      <img src="./docs/screenshots/dashboard-chat.png" alt="MoonAsk AI Assistant" width="100%" /><br />
      <sub><strong>MoonAsk (AI Chatbot)</strong> — Menjawab pertanyaan tugas langsung dari PostgreSQL.</sub>
    </td>
  </tr>
</table>

<details>
<summary><strong>Lihat Tampilan Mode Daftar (List View)</strong></summary>

<div align="center">
  <img src="./docs/screenshots/dashboard-list.png" alt="MoonTask Dashboard List View" width="100%" /><br />
  <sub><strong>List View Responsif</strong> — Tabel tugas lengkap dengan ubah status inline, penanda terlambat, dan penanggung jawab.</sub>
</div>

</details>

---

## Arsitektur Sistem

```mermaid
flowchart LR
    User["User Browser"] --> Web["MoonTask Web\nNext.js 15 + TypeScript\nPort 3000"]
    Postman["Postman / Newman"] --> API
    Web -->|"REST + JWT Bearer"| API["MoonTask API\nFastAPI + SQLAlchemy 2.0\nPort 8000"]
    API --> DB[("PostgreSQL 16\nPort 5432")]
    API -->|"Function Calling"| AI["Google Gemini API\ngemini-3.5-flash-lite"]
    AI -.->|"Read-Only DB Tool"| API
```

<details>
<summary><strong>Struktur Proyek & Layanan</strong></summary>

| Layanan                | Direktori       | Port Lokal                | Stack &amp; Fungsi Utama                                                                                     |
| :--------------------- | :-------------- | :------------------------ | :----------------------------------------------------------------------------------------------------------- |
| **MoonTask Web** | `frontend/`   | `http://localhost:3000` | Next.js 15 (App Router), TypeScript, Tailwind CSS v4 — Auth, Board &amp; List, i18n EN/ID, Chat UI          |
| **MoonTask API** | `backend/`    | `http://localhost:8000` | Python 3.12, FastAPI, SQLAlchemy 2.0, Alembic, PyJWT — CRUD Task, Users, Auth JWT, AI Chatbot               |
| **Database**     | Docker (`db`) | `localhost:5432`        | PostgreSQL 16 — Skema migrasi Alembic + seeder otomatis                                                     |
| **Dokumentasi**  | `docs/`       | —                        | ERD (`moontask-erd.png` &amp; `.dbml`), Postman Collection, dan `screenshots/` UI |

```text
MoonTask/
├── .env.example                 # Template konfigurasi environment
├── docker-compose.yml           # Orkestrasi db + backend + frontend
├── docs/                        # ERD (PNG & DBML) dan Postman Collection v2.1
├── backend/
│   ├── alembic/                 # Migrasi skema PostgreSQL
│   ├── app/                     # core, models, schemas, repositories, services, api/routes
│   └── tests/                   # Suite pengujian pytest (coverage 96%)
└── frontend/
    └── src/                     # app (pages + icon.svg), components, context, hooks, i18n, services
```

</details>

<details>
<summary><strong>Ringkasan Fitur Lengkap (Frontend & Backend)</strong></summary>

| Frontend (`frontend/`)                                                                                                                                   | Backend &amp; AI (`backend/`)                                                                                                                                    |
| :--------------------------------------------------------------------------------------------------------------------------------------------------------- | :----------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Autentikasi &amp; Demo Cepat:** Login &amp; Register tervalidasi (syarat sandi min. 8 karakter) + 1 tombol isi akun demo.                          | **Arsitektur Berlapis:** Pemisahan `routes → services → repositories → models` dengan PyJWT + `bcrypt` &amp; Pydantic v2.                             |
| **Overview Panel &amp; Progress Bar:** Satu kartu ringkasan progres tugas dengan *segmented progress bar* &amp; metrik fase bulan.                         | **CRUD Task &amp; Anti N+1:** 12 endpoint REST, filter server-side (`status`, `assignee_id`, `search`), `PUT` dukung `null`, &amp; `joinedload`. |
| **Kanban Board &amp; List View:** Drag-and-drop 3 kolom di desktop, tab status ringkas di mobile, tabel responsif, &amp; dropdown assignee dari API. | **Migrasi &amp; Seeder Otomatis:** Skema PostgreSQL lewat Alembic (`task_status` enum, `date`, FK `SET NULL`, 3 index) + seeder idempotent.            |
| **Dwibahasa (EN / ID) &amp; Dialog Rapi:** Lokalisasi natural Inggris/Indonesia, dialog native `<dialog>`, dan widget **MoonAsk**.  | **AI Chatbot Function Calling:** Query PostgreSQL read-only via SDK `google-genai` dengan konteks tanggal `Asia/Jakarta`.                                |

</details>

---

## Entity Relationship Diagram (ERD)

<div align="center">
  <img src="./docs/moontask-erd.png" alt="MoonTask ERD" width="680" /><br />
  <sub>Sumber DBML: <a href="./docs/moontask-erd.dbml"><code>docs/moontask-erd.dbml</code></a> — relasi <code>users (1) → tasks (0..*)</code> (<code>ON DELETE SET NULL</code>), enum <code>task_status</code>, dan index pada <code>status</code>, <code>deadline</code>, <code>assignee_id</code>.</sub>
</div>

---

## Cara Menjalankan

### Docker Compose (Direkomendasikan)

```bash
cp .env.example .env       # Windows PowerShell: Copy-Item .env.example .env
# (Opsional) isi GEMINI_API_KEY di .env untuk mengaktifkan AI Chatbot
docker compose up --build
```

- **Aplikasi Web:** `http://localhost:3000`
- **Swagger API Docs:** `http://localhost:8000/docs`
- **Health Check:** `http://localhost:8000/api/health`

> Jika port `5432` sedang dipakai PostgreSQL lokal, ubah `POSTGRES_PORT=5434` di `.env` sebelum menjalankan Docker.

**Akun Demo Default** *(kata sandi semua akun: `password123`)*: `admin` (Admin), `budi` (Budi Santoso), `siti` (Siti Rahma), `andi` (Andi Wijaya).

<details>
<summary><strong>Setup Manual Lokal (Tanpa Docker)</strong></summary>

1. Buat database `moontask` di PostgreSQL lokal lalu sesuaikan `DATABASE_URL` pada `.env`.
2. Jalankan Backend:
   ```bash
   cd backend
   python -m venv .venv
   .\.venv\Scripts\Activate.ps1   # macOS/Linux: source .venv/bin/activate
   pip install -r requirements.txt
   alembic upgrade head
   python -m app.seed
   uvicorn app.main:app --reload --port 8000
   ```
3. Jalankan Frontend (terminal terpisah):
   ```bash
   cd frontend
   npm install
   npm run dev
   ```

</details>

---

## Dokumentasi API & Postman

1. Import [`docs/moontask-api.postman_collection.json`](./docs/moontask-api.postman_collection.json) di Postman dan pilih **No Environment** *(variabel `base_url`, `token`, `task_id` sudah tertanam di Collection Variables)*.
2. Jalankan **Auth → Login** untuk otomatis menyimpan `{{token}}`, atau klik **Run collection** untuk menguji seluruh **16 request & 31 test** sekaligus *(Saved Examples sukses & error tersedia di setiap request)*.

<details>
<summary><strong>Daftar Endpoint REST API (12 Endpoint)</strong></summary>

| Method                           | Endpoint                             | Auth | Fungsi                                                                  |
| :------------------------------- | :----------------------------------- | :--: | :---------------------------------------------------------------------- |
| `GET`                          | `/api/health`                      |  —  | Cek status API &amp; koneksi PostgreSQL                                 |
| `POST`                         | `/api/auth/register` · `/login` |  —  | Registrasi (`201`) &amp; Login JWT (`200`)                          |
| `GET`                          | `/api/auth/me`                     | JWT | Profil user yang sedang login                                           |
| `GET`                          | `/api/users`                       | JWT | Daftar seluruh user (dropdown assignee)                                 |
| `GET` · `POST`              | `/api/tasks`                       | JWT | List task (`?status=&assignee_id=&search=`) &amp; buat task (`201`) |
| `GET` · `PUT` · `DELETE` | `/api/tasks/{id}`                  | JWT | Detail, ubah seluruh field (dukung `null`), &amp; hapus (`204`)     |
| `PATCH`                        | `/api/tasks/{id}/status`           | JWT | Ubah status task secara cepat                                           |
| `POST`                         | `/api/chat`                        | JWT | AI Chatbot asisten tugas (Bonus)                                        |

</details>

---

## Fitur Bonus: AI Chatbot

- **Cara Kerja:** Endpoint `POST /api/chat` menggunakan pola **Function Calling** — model tidak menebak dari prompt mentah, melainkan memanggil 3 fungsi query SQL *read-only* ke PostgreSQL lalu menyusun jawaban faktual dalam bahasa pesan terakhir user (Indonesia / Inggris) dengan konteks tanggal `Asia/Jakarta`.
- **Library &amp; Model:** Official Python SDK **`google-genai`** dengan model default **`gemini-3.5-flash-lite`** (configurable via `GEMINI_MODEL`, dengan fallback otomatis ke `gemini-3.1-flash-lite` / `gemini-flash-lite-latest` saat lonjakan 503).
- **Cara Menjalankan:** Isi `GEMINI_API_KEY` di `.env` (dari [Google AI Studio](https://aistudio.google.com/apikey)), lalu jalankan ulang backend/Docker. Tanpa API key, aplikasi inti tetap berjalan normal dan `/api/chat` mengembalikan `503`.
- **Contoh Pertanyaan:** *"Tampilkan semua task yang statusnya belum selesai."*, *"Berapa jumlah task yang sudah selesai?"*, *"Tugas apa saja yang deadlinenya hari ini?"*, *"Siapa assignee dari task Build Kanban Board UI?"*.

<details>
<summary><strong>Diagram Alur Function Calling & Detail Tool</strong></summary>

```mermaid
sequenceDiagram
    participant U as User (Web / Postman)
    participant API as FastAPI (/api/chat)
    participant LLM as Gemini (google-genai)
    participant DB as PostgreSQL
    U->>API: Pesan + riwayat (JWT)
    API->>LLM: System prompt (tanggal WIB) + 3 deklarasi tool
    LLM-->>API: functionCall (list_tasks / get_task_statistics / get_task_details)
    API->>DB: Query SQL read-only terstruktur
    DB-->>API: Data aktual
    API->>LLM: functionResponse
    LLM-->>API: Jawaban final sesuai bahasa user (ID / EN)
    API-->>U: { reply, tools_used }
```

- `list_tasks` — Filter status, tugas belum selesai (`unfinished_only`), terlambat (`overdue_only`), nama assignee, kata kunci, atau rentang tanggal (`deadline_from`–`deadline_to`).
- `get_task_statistics` — Hitungan presisi langsung dari PostgreSQL (`total`, `todo`, `in_progress`, `done`, `unfinished`, `overdue`, `due_today`).
- `get_task_details` — Pencarian judul parsial (*case-insensitive*) untuk melihat assignee, status, dan tenggat.

</details>

---

## Pengujian

Seluruh pengujian otomatis lulus: **22/22 pytest (96% coverage)**, **ruff (0 issues)**, **tsc &amp; ESLint (0 errors)**, dan **Newman (16/16 requests, 31/31 assertions)**.

<details>
<summary><strong>Perintah Menjalankan Pengujian</strong></summary>

```bash
# Backend (lint, format, tests, coverage)
cd backend && ruff check . && pytest --cov=app

# Frontend (typecheck, lint, production build)
cd frontend && npm run typecheck && npm run lint && npm run build

# Postman Collection CLI
npx newman run docs/moontask-api.postman_collection.json
```

</details>
