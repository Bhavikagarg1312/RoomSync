# RoomSync — Delhi NCR Accommodation & Flatmate Marketplace

> **Tagline:** See exactly what's verified.  
> **Market:** Delhi NCR, India (Mukherjee Nagar, Laxmi Nagar, Saket, Hauz Khas, Noida Sec 62, Gurugram, Dwarka, Rohini)  
> **Architecture:** Next.js (Frontend) + Python FastAPI (Backend) + SQLite / PostgreSQL (Database) + Private Object Storage (MinIO / Local signed tokens)

---

## 🌟 Core Product Features & Invariants

1. **Evidence-Based Trust Cards**: Every profile and listing shows an itemised Trust Card detailing exact check dates, methods, evidence summaries, and limitations. Never claims 100% verification.
2. **Double Opt-In Matching Engine**: Seeker applies $\rightarrow$ Host accepts $\rightarrow$ Seeker confirms within 48 hours. **Only after mutual confirmation does private 1:1 chat unlock.**
3. **Automated Expiry Timers**: Applications expire after 7 days if unreviewed by host; host-accepted offers expire after 48 hours if unconfirmed by seeker.
4. **Anti-Triangulation Location Privacy**: Property coordinates are deterministically snapped to a 500m spatial grid. Exact physical addresses are hidden from public searches and only revealed when the host voluntarily shares them in a confirmed match.
5. **Fresh Video Challenge**: Server-generated, single-use 15-minute challenge codes (e.g., `SYNC-7429`) verify recency of physical access to a room.
6. **Simulated Identity Provider**: Prominently labeled *"Demo verification — not a real identity check"* for safe prototype demonstration without collecting real government IDs.
7. **Perceptual Image Screening**: Static image pHash comparison detects reused media and queues listings for human review (never auto-bans).
8. **Staff Moderation & Immutable Audit Logs**: All adverse moderation decisions require written justifications and write append-only records to `audit_logs`.
9. **DPDP Act (India) Compliance**: Right to data portability (download all data as JSON) and right to erasure (account deletion with 30-day document pruning).

---

## 🚀 Quick Start Local Development Guide (For Beginners)

### 1. Start the FastAPI Backend

Open your first terminal window:

```powershell
cd d:\projects\roomsync\backend

# Activate the Python virtual environment
.\venv\Scripts\activate

# (Optional) Seed the database with fictional Delhi NCR data if needed
python app\seed\seed_data.py

# Launch the FastAPI server with auto-reload
uvicorn app.main:app --reload --port 8000
```

* Backend API will be live at: `http://localhost:8000`
* Interactive API Documentation (Swagger): `http://localhost:8000/docs`
* Health Check: `http://localhost:8000/api/health`

---

### 2. Start the Next.js Frontend

Open your second terminal window:

```powershell
cd d:\projects\roomsync\frontend

# Start Next.js development server
npm run dev
```

* Web Application will be live at: `http://localhost:3000`

---

## 🧪 Demo Login Personas (Zero-Cost Local Testing)

In local development (`ENVIRONMENT=development`), the Mock OTP code is fixed to **`123456`** for fast testing:

| Persona | Phone Number | OTP Code | Role | Description |
| :--- | :--- | :---: | :---: | :--- |
| **Host A (Aarav Sharma)** | `+919876543210` | `123456` | Host / Seeker | Host in Saket with an active 2BHK listing and closed Hauz Khas flat. Verified phone, demo ID, and fresh video. |
| **Seeker B (Priya Verma)** | `+919876543211` | `123456` | Seeker / Host | DU student seeking room in South Delhi. Verified phone, demo ID, and student ID. |
| **User C (Rohan Malhotra)** | `+919876543212` | `123456` | Seeker | Unrelated third-party professional in Laxmi Nagar for privacy testing. |
| **Staff (Kavita Rao)** | `+919876543299` | `123456` | Moderator / Admin | Staff account with access to `/admin` review queues and audit trail. |

---

## 🧪 Automated Acceptance Test Suite

To run all 14 critical acceptance tests specified in the Master Brief:

```powershell
cd d:\projects\roomsync\backend
.\venv\Scripts\pytest tests -v
```

All 14 tests run in under 10 seconds and cover self-application blocking, third-party privacy, 7-day/48-hour timeouts, premature chat blocks, double opt-in unlock, address concealment, and staff audit logs.
