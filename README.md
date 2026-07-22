# Team Attendance Tracker

A real-time internal attendance tracking web application that replaces Slack-based manual attendance updates. Built with React + Vite + Tailwind CSS + Firebase Firestore.

---

## Tech Stack

| Layer      | Technology                          |
|------------|-------------------------------------|
| Frontend   | React 18 + Vite 5                   |
| Styling    | Tailwind CSS 3                      |
| Routing    | React Router DOM 6                  |
| Database   | Firebase Firestore (real-time)      |
| Hosting    | Firebase Hosting                    |
| Tables     | TanStack Table v8                   |
| Toasts     | React Hot Toast                     |
| Icons      | Lucide React                        |
| Export     | SheetJS (xlsx) + PapaParse          |
| Dates      | date-fns                            |

---

## Features

- ✅ Mark attendance in seconds — select your name, pick a status, submit
- 📊 Live real-time dashboard — all 50 employees visible with instant updates
- 🔍 Search and filter dashboard by name or status
- 📅 Attendance history per employee with date range filters
- 🔐 Admin panel protected by a configurable PIN
- 👤 Employee management — add, edit, deactivate
- 📝 Immutable audit log for every status change
- 📤 Export reports to Excel (.xlsx) and CSV

### Attendance Statuses
`Present` · `WFH` · `Leave` · `Sick Leave` · `Half Day`

---

## Prerequisites

- **Node.js** 18 or higher
- **Firebase CLI**: `npm install -g firebase-tools`
- A **Firebase project** with Firestore (Native mode) and Hosting enabled

---

## Local Development Setup

```bash
# 1. Clone the repository
git clone https://github.com/your-org/team-attendance-tracker.git
cd team-attendance-tracker

# 2. Install dependencies
npm install

# 3. Copy the environment template
cp .env.example .env

# 4. Fill in your Firebase project values in .env
#    (see Environment Variables section below)

# 5. Start the development server
npm run dev
```

The app will open at **http://localhost:5173**

---

## Firebase Project Setup

1. Go to [console.firebase.google.com](https://console.firebase.google.com)
2. Create a new project (or use an existing one)
3. Enable **Firestore Database** → Native mode → choose your region
4. Enable **Firebase Hosting**
5. In Project Settings → General → Your apps → Add web app → copy the config values

---

## Deploy Firestore Rules and Indexes

```bash
# Log in to Firebase
firebase login

# Link this directory to your Firebase project
firebase use --add

# Deploy security rules and composite indexes
firebase deploy --only firestore:rules,firestore:indexes
```

---

## Seed Employee Data (In-App)

No scripts, no service accounts, no credentials needed.

1. Deploy Firestore rules (see above).
2. Open the app → navigate to `/admin/settings`.
3. Enter the admin PIN when prompted.
4. Click the **System Init** tab.
5. Click **Initialize Sample Data** — this seeds 5 teams + 25 employees directly from your browser.
6. The operation is idempotent: running it twice will not create duplicates.

---

## Environment Variables

Create a `.env` file in the project root (copy from `.env.example`):

| Variable                          | Description                              | Example                          |
|-----------------------------------|------------------------------------------|----------------------------------|
| `VITE_FIREBASE_API_KEY`           | Firebase API key                         | `AIzaSy...`                      |
| `VITE_FIREBASE_AUTH_DOMAIN`       | Firebase auth domain                     | `project-id.firebaseapp.com`     |
| `VITE_FIREBASE_PROJECT_ID`        | Firebase project ID                      | `team-attendance-prod`           |
| `VITE_FIREBASE_STORAGE_BUCKET`    | Firebase storage bucket                  | `project-id.appspot.com`         |
| `VITE_FIREBASE_MESSAGING_SENDER_ID` | Firebase messaging sender ID           | `123456789`                      |
| `VITE_FIREBASE_APP_ID`            | Firebase app ID                          | `1:123:web:abc...`               |
| `VITE_ADMIN_PIN`                  | PIN code to access the admin panel       | `1234`                           |

> **Security note:** The admin PIN is a simple access control for Phase 1. Never use this as
> a substitute for real authentication in production. Phase 2 will add Firebase Auth.

---

## Application Routes

| Route          | Page                  | Access  |
|----------------|-----------------------|---------|
| `/`            | Attendance Submission | Public  |
| `/dashboard`   | Live Dashboard        | Public  |
| `/history`     | Attendance History    | Public  |
| `/admin`       | Admin PIN Gate        | Public  |
| `/admin/panel` | Admin Panel           | PIN     |

---

## Admin Access

1. Navigate to `/admin`
2. Enter the PIN set in your `.env` as `VITE_ADMIN_PIN`
3. On success you are redirected to `/admin/panel`
4. Session persists for the browser session (sessionStorage)
5. Click **Logout** in the admin panel to end the session

To change the PIN: update `VITE_ADMIN_PIN` in `.env` and redeploy.

---

## Project Structure

```
team-attendance-tracker/
├── .github/
│   └── workflows/
│       └── deploy.yml          ← CI/CD: build + deploy to Firebase Hosting on push to main
├── public/
│   └── favicon.svg
├── scripts/
│   └── seedEmployees.js        ← Legacy Node seeder (superseded by in-app System Init)
├── src/
│   ├── firebase/
│   │   ├── config.js           ← Firebase init (VITE_ env vars)
│   │   └── index.js            ← Re-exports db
│   ├── services/
│   │   ├── employeeService.js  ← Employee CRUD + real-time subscriptions
│   │   ├── attendanceService.js← Attendance submit / update / query
│   │   ├── auditService.js     ← Immutable audit log writes
│   │   ├── reportService.js    ← Daily / weekly / monthly / summary queries
│   │   ├── teamService.js      ← Team CRUD + real-time subscriptions
│   │   └── initService.js      ← In-browser sample data seeder
│   ├── hooks/
│   │   ├── useEmployees.js     ← Real-time employee list
│   │   ├── useTeams.js         ← Real-time team list
│   │   ├── useAttendance.js    ← Submit / update orchestrator
│   │   ├── useDashboard.js     ← Merges employees + today's attendance (onSnapshot)
│   │   └── useAttendanceHistory.js ← On-demand history query
│   ├── contexts/
│   │   └── AppContext.jsx      ← selectedEmployee global state + sessionStorage
│   ├── pages/
│   │   ├── HomePage.jsx        ← Attendance submission (3-step form)
│   │   ├── DashboardPage.jsx   ← Live real-time dashboard
│   │   ├── HistoryPage.jsx     ← Employee attendance history
│   │   ├── AdminPinPage.jsx    ← PIN gate
│   │   ├── AdminPage.jsx       ← Admin panel (Employees / Audit / Reports tabs)
│   │   └── SettingsPage.jsx    ← Teams + Employees + System Init
│   ├── components/
│   │   ├── attendance/
│   │   │   ├── EmployeeSearch.jsx  ← Custom searchable combobox
│   │   │   └── StatusSelector.jsx  ← 5 visual status cards
│   │   ├── dashboard/
│   │   │   ├── SummaryCards.jsx    ← 7 stat cards
│   │   │   └── AttendanceTable.jsx ← TanStack Table with search/filter/sort
│   │   ├── reports/
│   │   │   └── ReportsPanel.jsx    ← Report config + preview + Excel/CSV export
│   │   ├── settings/
│   │   │   └── TeamFormModal.jsx   ← Add / rename team modal
│   │   └── common/
│   │       ├── StatusBadge.jsx     ← Colored pill badge
│   │       └── LoadingSpinner.jsx  ← Centered spinner
│   ├── utils/
│   │   ├── constants.js        ← STATUS_OPTIONS, SUMMARY_CARDS, session keys
│   │   ├── dateUtils.js        ← Date / time formatting helpers
│   │   └── exportUtils.js      ← Excel + CSV download utilities
│   ├── App.jsx                 ← Router + Navbar + all routes
│   ├── main.jsx
│   └── index.css
├── .env.example
├── .firebaserc
├── firebase.json               ← Hosting + Firestore config
├── firestore.rules             ← Phase 1 open rules
├── firestore.indexes.json      ← 6 composite indexes
├── tailwind.config.js
├── vite.config.js
└── package.json
```

---

## Production Deployment

```bash
# Build the app
npm run build

# Deploy to Firebase Hosting
firebase deploy
```

### GitHub Actions CI/CD

The `.github/workflows/deploy.yml` workflow automatically builds and deploys on every push
to the `main` branch.

Required GitHub repository secrets:
- `FIREBASE_SERVICE_ACCOUNT` — contents of your service account JSON
- All `VITE_FIREBASE_*` variables
- `VITE_ADMIN_PIN`

---

## Firestore Collections

| Collection    | Document ID                        | Purpose                  |
|---------------|------------------------------------|--------------------------|
| `employees`   | Auto-generated                     | Employee master data     |
| `attendance`  | `{employeeDocId}_{YYYY-MM-DD}`     | Daily attendance records |
| `audit_logs`  | Auto-generated                     | Immutable change trail   |

---

## License

Internal use only. Not for public distribution.
