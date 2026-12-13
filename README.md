# YerooTech — Smart Multi-Tenant Attendance Platform

![YerooTech Smart Attendance](frontend/public/images/hero-attendance.jpg)

**YerooTech** is a full-stack, multi-tenant attendance management SaaS platform built for **universities, schools, corporate teams, and conferences** across **Web** (Next.js) and **Mobile** (React Native / Expo), powered by a **Django REST Framework** backend and **Neon PostgreSQL**.

---

## Key Features

- **4+ Check-In Methods (Mix & Match per Session)**
  - **Dynamic QR Codes**: Expiring session tokens scanned directly from participant cameras with instant auto-submit.
  - **GPS Geofencing**: Location-verified check-in within configurable facility perimeter radiuses.
  - **Temporary 6-Digit PINs**: Zero-friction session codes for rapid entry on any device.
  - **Manual & Bulk Roster**: One-click Present/Late/Absent ticks, bulk marking, and audit-logged status overrides.
- **Role-Based Portals**
  - **Platform Admin**: Approve pending attendance taker organizations, manage users, and oversee system notifications.
  - **Attendance Taker**: Manage groups with 8-character invite codes, run live multi-method sessions, onboard students (self-registration or teacher-created accounts with temporary passwords), and export session-filtered **CSV, Excel (`.xlsx`), and PDF** reports.
  - **Participant / Student**: Join via group code, check in via QR/PIN/GPS, view attendance history, and receive real-time session alerts.
- **Real-Time Notifications & Dark/Light Mode**
  - Live notification badges and alerts across web and mobile.
  - Glare-free **Cool Mist Gray & Royal Teal** light mode + **Dark Mode** toggle.

---

## Visual Overview

| Campus & Lecture Halls | Teams & Meetings |
| :---: | :---: |
| ![Campus Lecture Hall](frontend/public/images/campus-hall.jpg) | ![Team Meeting Attendance](frontend/public/images/team-meeting.jpg) |

---

## Monorepo Architecture

```text
yerooTech/
├── backend/        # Django 5 + Django REST Framework + PostgreSQL (Neon)
├── frontend/       # Next.js 14 (App Router) + TypeScript + Tailwind CSS
├── mobile/         # React Native (Expo) mobile app for Participants & Takers
└── vercel.json     # Multi-service Vercel deployment configuration
```

---

## Getting Started

### 1. Backend (Django REST API)
```bash
cd backend
python3 -m venv ../venv
source ../venv/bin/activate
pip install -r requirements.txt
python manage.py migrate
python manage.py runserver 0.0.0.0:8000
```

### 2. Frontend (Next.js Web App)
```bash
cd frontend
npm install
npm run dev
```

### 3. Mobile (React Native / Expo)
```bash
cd mobile
npm install
npx expo start
```

---

## Author & Links

**Bereket Ketema** — Full-Stack & Mobile App Developer  
- Portfolio: [bekishet.vercel.app](https://bekishet.vercel.app)  
- GitHub: [github.com/bereket-ketema](https://github.com/bereket-ketema)  
- LinkedIn: [Bereket Ketema](https://www.linkedin.com/in/bereket-ketema-017810395/)  
- YouTube: [@bekisheTech](https://youtube.com/@bekisheTech)  
- Telegram: [@pytutors](https://t.me/pytutors) | [@bekishetTech](https://t.me/bekishetTech)
