# Team Attendance Tracker — Complete Architecture & Implementation Plan (v3)

## Top-Level Overview

Build the **Team Attendance Tracker** — an internal web application for ~50 team members to replace
Slack-based attendance updates with a centralized, real-time system.

**Stack:** React + Vite + Tailwind CSS + Firebase Firestore + Firebase Hosting  
**Routing:** React Router DOM  
**Tables:** TanStack Table  
**Notifications:** React Hot Toast  
**Icons:** Lucide React  
**Export:** SheetJS (xlsx) + PapaParse  
**Phase 1 Auth:** None — open access; admin protected by .env PIN + sessionStorage  
**Phase 2 Ready:** AppContext designed so real auth can be added without structural changes

---

## Updated Architecture Decisions

| Decision | Choice | Rationale |
|---|---|---|
| Scaffold | Vite + React | Faster DX, native ESM, fast HMR, smaller bundle |
| Styling | Tailwind CSS | Utility-first, consistent enterprise design, no CSS files |
| Attendance doc ID | `{employeeDocId}_{YYYY-MM-DD}` | Deterministic; enforces 1 record/employee/day; upsert is idempotent |
| No Employee IDs in UI | Names only throughout | Requirement — never show internal IDs to users |
| Real-time | Firestore `onSnapshot` | Push-based; zero polling; all clients update instantly |
| Denormalize name+team | Written into attendance + audit_logs | Firestore has no joins; fast reads |
| Employee selector | Custom searchable combobox | Not a plain dropdown — user types to search names |
| Admin security | .env PIN + sessionStorage | Simple, no auth layer, PIN stored as `VITE_ADMIN_PIN` |
| Export | Client-side SheetJS + PapaParse | No Firebase Function needed |
| Tables | TanStack Table v8 | Sorting, filtering, pagination built-in |
| Notifications | React Hot Toast | Minimal, accessible, modern toasts |
| Dashboard extra status | "Not Submitted" for employees with no record | All 50 employees always visible on dashboard |
| Audit logs | Immutable — create only | Firestore rules deny update/delete on audit_logs |

---

## Architecture Change — Team Management (v3 addition)

### New Collection: `teams`

Document ID: Auto-generated Firestore ID

| Field | Type | Notes |
|---|---|---|
| `name` | string | Team display name (unique) |
| `isActive` | boolean | Inactive teams hidden from dropdowns |
| `createdAt` | timestamp | Record creation time |
| `updatedAt` | timestamp | Last modification time |

Sample:
```json
{
  "name": "AR Team",
  "isActive": true,
  "createdAt": "2024-01-15T09:00:00Z",
  "updatedAt": "2024-01-15T09:00:00Z"
}
```

### Key Architecture Decisions — Teams

| Decision | Choice | Rationale |
|---|---|---|
| `TEAM_OPTIONS` static constant | Removed | Teams are now Firestore-driven; never hardcode team names |
| `teamService.js` | New service | Full CRUD for teams collection |
| `useTeams` hook | New hook | Real-time `onSnapshot` subscriber; used everywhere teams are needed |
| `/admin/settings` route | New page | Team management UI lives here, PIN-protected |
| Dashboard grouping | By `teamName` field | Already denormalized into attendance docs; grouping is client-side |
| `employees.teamName` field | Still a string | Denormalized; written once on assignment; no foreign key |
| Seed script | Updated | Seeds both `employees` and `teams` collections |

### New Route

```
/admin/settings  → SettingsPage  (Team management — PIN protected)
```

### New Firestore Indexes for Teams

| Collection | Fields | Used For |
|---|---|---|
| `teams` | `isActive ASC, name ASC` | Active teams dropdown |

---

## Updated Database Design

### Collection: `employees`

Document ID: Auto-generated Firestore ID

| Field | Type | Notes |
|---|---|---|
| `name` | string | Full display name |
| `email` | string | Work email |
| `teamName` | string | Team the employee belongs to |
| `isActive` | boolean | Controls visibility in dropdowns |
| `isAdmin` | boolean | Reserved for Phase 2 role-based access |
| `createdAt` | timestamp | Record creation time |
| `updatedAt` | timestamp | Last modification time |

Sample:
```json
{
  "name": "Uday Prathap Singh",
  "email": "uday@company.com",
  "teamName": "Engineering",
  "isActive": true,
  "isAdmin": false,
  "createdAt": "2024-01-15T09:00:00Z",
  "updatedAt": "2024-01-15T09:00:00Z"
}
```

### Collection: `attendance`

Document ID: `{employeeDocId}_{YYYY-MM-DD}`

| Field | Type | Notes |
|---|---|---|
| `employeeName` | string | Denormalized from employees |
| `teamName` | string | Denormalized from employees |
| `status` | string | Present / WFH / Leave / Sick Leave / Half Day |
| `attendanceDate` | string | ISO date YYYY-MM-DD |
| `submittedAt` | timestamp | First submission time |
| `lastUpdatedAt` | timestamp | Most recent update time |
| `updatedCount` | number | Number of status changes |

Sample:
```json
{
  "employeeName": "Uday Prathap Singh",
  "teamName": "Engineering",
  "status": "WFH",
  "attendanceDate": "2024-07-15",
  "submittedAt": "2024-07-15T08:30:00Z",
  "lastUpdatedAt": "2024-07-15T10:15:00Z",
  "updatedCount": 2
}
```

### Collection: `audit_logs`

Document ID: Auto-generated

| Field | Type | Notes |
|---|---|---|
| `employeeName` | string | Who made the change |
| `attendanceDate` | string | The date being changed |
| `previousStatus` | string or null | null for first submission |
| `newStatus` | string | Status after change |
| `action` | string | SUBMIT or UPDATE |
| `timestamp` | timestamp | When the change occurred |

---

## Status Enum Values
```
Present | WFH | Leave | Sick Leave | Half Day | Not Submitted (display only — never written)
```

---

## Route Map
```
/                → HomePage        (Attendance Submission)
/dashboard       → DashboardPage   (Live Real-Time Dashboard)
/history         → HistoryPage     (Personal Attendance History)
/admin           → AdminPinPage    (PIN Gate — redirects to AdminPage on success)
/admin/panel     → AdminPage       (Protected Admin Panel)
/admin/settings  → SettingsPage    (Team Management — PIN Protected)
```

---

## Firestore Composite Indexes Required

| Collection | Fields | Order | Used For |
|---|---|---|---|
| `attendance` | `attendanceDate` ASC, `employeeName` ASC | ASC, ASC | Dashboard query |
| `attendance` | `employeeName` ASC, `attendanceDate` DESC | ASC, DESC | History query |
| `attendance` | `attendanceDate` ASC | ASC | Report queries |
| `audit_logs` | `employeeName` ASC, `timestamp` DESC | ASC, DESC | Admin audit filter |

---

## Environment Variables
```
VITE_FIREBASE_API_KEY=
VITE_FIREBASE_AUTH_DOMAIN=
VITE_FIREBASE_PROJECT_ID=
VITE_FIREBASE_STORAGE_BUCKET=
VITE_FIREBASE_MESSAGING_SENDER_ID=
VITE_FIREBASE_APP_ID=
VITE_ADMIN_PIN=1234
```

---

## Repository Structure (Vite + React + Tailwind)
```
team-attendance-tracker/
├── .github/
│   └── workflows/
│       └── deploy.yml
├── public/
│   └── favicon.ico
├── scripts/
│   └── seedEmployees.js          ← Node script to seed Firestore (teams + employees)
├── src/
│   ├── firebase/
│   │   ├── config.js             ← Firebase init from VITE_ env vars
│   │   └── index.js              ← Exports db
│   ├── services/
│   │   ├── teamService.js        ← NEW: Team CRUD
│   │   ├── employeeService.js    ← Employee CRUD
│   │   ├── attendanceService.js  ← Attendance submit/update/query
│   │   ├── auditService.js       ← Audit log writes
│   │   └── reportService.js      ← Report queries
│   ├── hooks/
│   │   ├── useTeams.js           ← NEW: Real-time teams list
│   │   ├── useEmployees.js       ← Active employees list
│   │   ├── useAttendance.js      ← Submit/update logic
│   │   ├── useDashboard.js       ← onSnapshot real-time hook
│   │   ├── useAttendanceHistory.js
│   │   └── useAuditLogs.js
│   ├── contexts/
│   │   └── AppContext.jsx        ← Global state provider
│   ├── pages/
│   │   ├── HomePage.jsx
│   │   ├── DashboardPage.jsx
│   │   ├── HistoryPage.jsx
│   │   ├── AdminPinPage.jsx      ← PIN entry gate
│   │   ├── AdminPage.jsx
│   │   └── SettingsPage.jsx      ← NEW: Team management
│   ├── components/
│   │   ├── layout/
│   │   │   ├── Navbar.jsx
│   │   │   └── Layout.jsx
│   │   ├── attendance/
│   │   │   ├── EmployeeSearch.jsx   ← Searchable combobox
│   │   │   └── StatusSelector.jsx   ← Visual status card buttons
│   │   ├── dashboard/
│   │   │   ├── SummaryCard.jsx
│   │   │   ├── SummaryCards.jsx
│   │   │   └── AttendanceTable.jsx  ← TanStack Table
│   │   ├── admin/
│   │   │   ├── EmployeeTable.jsx
│   │   │   ├── EmployeeFormModal.jsx
│   │   │   ├── AuditLogTable.jsx
│   │   │   └── ReportPanel.jsx
│   │   ├── settings/
│   │   │   └── TeamFormModal.jsx ← NEW: Add/edit team modal
│   │   └── common/
│   │       ├── StatusBadge.jsx
│   │       ├── LoadingSpinner.jsx
│   │       └── ConfirmModal.jsx
│   ├── utils/
│   │   ├── constants.js          ← Status enums, colors (TEAM_OPTIONS removed)
│   │   ├── dateUtils.js          ← Date formatting helpers
│   │   └── exportUtils.js        ← Excel + CSV export
│   ├── App.jsx
│   ├── main.jsx
│   └── index.css                 ← Tailwind directives
├── .env                          ← Gitignored
├── .env.example
├── .gitignore
├── firebase.json
├── firestore.rules
├── firestore.indexes.json
├── .firebaserc
├── vite.config.js
├── tailwind.config.js
├── postcss.config.js
├── package.json
└── README.md
```

---

## Sub-Tasks

---

### Sub-Task 1 — Firebase + Vite + Tailwind Setup

**Status:** [ ] pending

**Intent:**
Scaffold the Vite React project, install all dependencies, configure Tailwind, set up Firebase connection, write Firestore security rules and indexes, configure hosting, and seed employee master data.

**Expected Outcomes:**
- Vite + React project running locally
- Tailwind CSS configured and working
- Firebase connected via VITE_ env vars
- Firestore security rules deployed
- Composite indexes deployed
- Firebase Hosting configured with SPA rewrite
- 10+ employees seeded in Firestore
- .env.example committed; .env gitignored

**Todo List:**
1. Scaffold: `npm create vite@latest team-attendance-tracker -- --template react`
2. Install deps: `firebase react-router-dom @tanstack/react-table react-hot-toast lucide-react xlsx papaparse date-fns`
3. Install dev deps: `tailwindcss postcss autoprefixer`
4. Run `npx tailwindcss init -p` → configure `tailwind.config.js` content paths
5. Add Tailwind directives to `src/index.css`
6. Create `src/firebase/config.js` reading from `import.meta.env.VITE_FIREBASE_*`
7. Create `src/firebase/index.js` exporting `db`
8. Write `firestore.rules`
9. Write `firestore.indexes.json` with all 4 composite indexes
10. Write `firebase.json` with hosting public=dist, rewrites SPA, points to rules+indexes
11. Write `.firebaserc` with project alias
12. Write `scripts/seedEmployees.js` (Node + firebase-admin SDK) seeding 10 employees
13. Write `.env.example` with all VITE_ vars
14. Add `.env` to `.gitignore`
15. Deploy: `firebase deploy --only firestore:rules,firestore:indexes`

**Relevant Context:**
- Vite uses `import.meta.env.VITE_*` not `process.env.REACT_APP_*`
- Build output: `dist/` — set in `firebase.json` as `"public": "dist"`
- `firestore.rules`: employees read-only from client; attendance writable with field validation; audit_logs create-only (no update/delete)
- Seed script uses `firebase-admin` with service account JSON (not committed)

---

### Sub-Task 2 — Employee Module

**Status:** [ ] pending

**Intent:**
Build the employee service, hook, and the custom searchable employee selector component used across HomePage and HistoryPage.

**Expected Outcomes:**
- `employeeService.js` with full CRUD
- `useEmployees` hook returning active employees with loading/error
- `EmployeeSearch` component: type-to-filter combobox, shows name + team badge, no plain dropdown
- Reusable across HomePage, HistoryPage, AdminPage

**Todo List:**
1. Create `src/services/employeeService.js`
   - `getActiveEmployees()` — query `employees` where `isActive==true` orderBy `name asc`
   - `getAllEmployees()` — query all employees (for admin)
   - `addEmployee(data)` — addDoc; auto-ID; set `createdAt`, `updatedAt`
   - `updateEmployee(docId, data)` — updateDoc + set `updatedAt: serverTimestamp()`
   - `deactivateEmployee(docId)` — updateDoc `{ isActive: false, updatedAt: serverTimestamp() }`
2. Create `src/hooks/useEmployees.js`
   - State: `employees`, `loading`, `error`
   - On mount: call `getActiveEmployees()`
   - Returns `{ employees, loading, error, refetch }`
3. Create `src/components/attendance/EmployeeSearch.jsx`
   - Controlled text input with dropdown list below
   - As user types, filter `employees` array by name (case-insensitive)
   - Show matching employees in dropdown: name (bold) + teamName (gray)
   - On click: select employee, close dropdown, show name in input
   - Clear button (X) to deselect
   - Keyboard navigation: arrow keys + Enter to select
   - Closes on outside click (useRef + event listener)
4. Create `src/utils/constants.js` — initial skeleton with STATUS_OPTIONS
5. Create `src/utils/dateUtils.js` — `getTodayDateString()` returns `YYYY-MM-DD`

**Relevant Context:**
- Employee document shape: `{ name, email, teamName, isActive, isAdmin, createdAt, updatedAt }`
- `EmployeeSearch` receives `employees[]`, `selectedEmployee`, `onSelect(employeeDoc)` props
- `onSelect` receives the full Firestore doc object `{ id, name, email, teamName, ... }`
- No Employee IDs shown in UI anywhere

---

### Sub-Task 3 — Attendance Submission Module

**Status:** [ ] pending

**Intent:**
Build the complete attendance submission flow — services, hooks, status selector, and Home Page. Handles first-time submission and same-day status updates.

**Expected Outcomes:**
- `attendanceService.js` with submit/update/read
- `auditService.js` with audit log write
- `useAttendance.js` hook orchestrating the flow
- `StatusSelector` as 5 visual card buttons (not a dropdown)
- `AppContext` managing selected employee across pages
- `HomePage` fully wired: employee search → status select → submit
- Pre-fills current status if employee already submitted today
- Button shows "Submit Attendance" or "Update Attendance" based on state
- React Hot Toast on success and error

**Todo List:**
1. Create `src/contexts/AppContext.jsx`
   - State: `selectedEmployee` (full employee doc or null)
   - `setSelectedEmployee` persists to `sessionStorage`
   - On init: restore from `sessionStorage`
2. Update `src/utils/constants.js`
   - `STATUS_OPTIONS`: array of `{ value, label, color, bgColor, borderColor, icon }`
   - Values: `Present`, `WFH`, `Leave`, `Sick Leave`, `Half Day`
   - Color map for Tailwind classes per status
3. Create `src/services/attendanceService.js`
   - `getTodayRecord(employeeDocId)` — getDoc on `{employeeDocId}_{today}`, returns data or null
   - `submitAttendance({ employeeDocId, employeeName, teamName, status })` — setDoc with merge, doc ID = `{employeeDocId}_{today}`; sets `submittedAt: serverTimestamp()`, `lastUpdatedAt: serverTimestamp()`, `updatedCount: 1`, `attendanceDate: today`
   - `updateAttendance(docId, newStatus)` — updateDoc: `status`, `lastUpdatedAt: serverTimestamp()`, `updatedCount: increment(1)`
4. Create `src/services/auditService.js`
   - `writeAuditLog({ employeeName, attendanceDate, previousStatus, newStatus, action })` — addDoc to `audit_logs` with `timestamp: serverTimestamp()`
5. Create `src/hooks/useAttendance.js`
   - `submitOrUpdate(employeeDoc, status)` — checks existing record; calls submit or update; always writes audit log; returns `{ submitOrUpdate, loading, error }`
6. Create `src/components/attendance/StatusSelector.jsx`
   - Renders 5 card buttons in a responsive grid (2 cols mobile, 3-5 cols desktop)
   - Each card: icon (Lucide) + label + colored border on selected state
   - Uses Tailwind classes from `STATUS_OPTIONS` constants
   - Props: `selected`, `onSelect`
7. Create `src/pages/HomePage.jsx`
   - Header: "Mark Your Attendance" + today's date (formatted)
   - Uses `EmployeeSearch` → `StatusSelector` → Submit button
   - On employee select: load `getTodayRecord` and pre-fill status
   - Submit button: disabled unless employee + status selected
   - On submit success: toast "✅ Attendance submitted!" + navigate `/dashboard`
   - On update success: toast "✅ Attendance updated!"

**Relevant Context:**
- Attendance doc ID: `{employeeDocId}_{YYYY-MM-DD}` — employeeDocId = Firestore auto-generated doc ID (NOT shown in UI)
- `setDoc(ref, data, { merge: true })` is the upsert pattern
- `auditService.writeAuditLog` must be called after every successful write
- `previousStatus` = null for SUBMIT, existing status value for UPDATE
- Toaster: place `<Toaster />` in `App.jsx` once, use `toast.success()` / `toast.error()` in hooks

---

### Sub-Task 4 — Live Dashboard Module

**Status:** [ ] pending

**Intent:**
Build the real-time attendance dashboard showing all employees' status for today, with Firestore `onSnapshot`, 7 summary cards, search, filter by status, sort, and TanStack Table.

**Expected Outcomes:**
- `useDashboard` hook merges Firestore listener data with full employee list
- ALL 50 employees shown — those without records show "Not Submitted"
- 7 summary cards: Total, Present, WFH, Leave, Sick Leave, Half Day, Not Submitted
- TanStack Table: sort by Name, sort by Last Updated
- Search by name (debounced 300ms)
- Filter by status dropdown (all 6 values including Not Submitted)
- Pulsing green "Live" badge while listener is active
- No Employee IDs in table — Name, Team, Status badge, Last Updated only

**Todo List:**
1. Create `src/hooks/useDashboard.js`
   - Subscribes to `attendance` where `attendanceDate == today` via `onSnapshot`
   - Also fetches all active employees (one-time)
   - Merges: for each employee, find attendance record or set status "Not Submitted"
   - Returns `{ rows, summary, loading }`
   - `summary`: `{ total, present, wfh, leave, sickLeave, halfDay, notSubmitted }`
   - Cleanup: unsubscribe on unmount
2. Create `src/components/dashboard/SummaryCard.jsx`
   - Props: `label`, `count`, `color` (Tailwind color token), `icon`
   - Renders styled card with large count number
3. Create `src/components/dashboard/SummaryCards.jsx`
   - Renders 7 `SummaryCard` components from summary object
   - Responsive grid: 2 cols mobile → 4 cols tablet → 7 cols desktop
4. Create `src/components/common/StatusBadge.jsx`
   - Props: `status` string
   - Renders colored pill badge using status color map from constants
   - Handles "Not Submitted" as gray badge
5. Create `src/components/dashboard/AttendanceTable.jsx`
   - Uses `@tanstack/react-table` v8
   - Columns: Employee Name, Team Name, Status (StatusBadge), Last Updated (formatted time or "—")
   - Receives `data` prop (already filtered/searched array)
   - Supports column-level sorting (click header to sort asc/desc)
   - Pagination: 20 rows per page
6. Create `src/pages/DashboardPage.jsx`
   - Uses `useDashboard` hook
   - Local state: `search` (string), `statusFilter` (string), `sortField`, `sortDir`
   - Applies search + filter to `rows` before passing to `AttendanceTable`
   - Search input: debounced 300ms with Lucide Search icon
   - Status filter: select dropdown with all status options + "All"
   - Shows date header + pulsing "• Live" indicator
   - Renders `SummaryCards` + `AttendanceTable`
7. Update `src/utils/dateUtils.js`
   - `getTodayDateString()` → `YYYY-MM-DD`
   - `formatDisplayDate(dateStr)` → `Monday, 15 July 2024`
   - `formatTime(timestamp)` → `08:30 AM`

**Relevant Context:**
- Merge strategy: allEmployees.map → find matching attendance by `employeeDocId` stored in attendance doc key, or match by `employeeName` as fallback
- Non-submitted rows have `status = "Not Submitted"`, `lastUpdatedAt = null`
- TanStack Table: `useReactTable({ data, columns, getCoreRowModel, getSortedRowModel, getPaginationRowModel })`
- "Live" indicator: CSS animation `animate-pulse` on a green dot

---

### Sub-Task 5 — Attendance History Module

**Status:** [ ] pending

**Intent:**
Allow any user to view attendance history for any employee, filtered by date range and status, displayed in a TanStack Table.

**Expected Outcomes:**
- `HistoryPage` with employee selector, date range inputs, status filter
- Default date range: first day of current month to today
- Results in TanStack Table: Date, Status badge, Submitted At, Last Updated
- Most recent first

**Todo List:**
1. Add to `src/services/attendanceService.js`:
   - `getEmployeeHistory(employeeName, startDate, endDate)` — query `attendance` where `employeeName == X` AND `attendanceDate >= startDate` AND `attendanceDate <= endDate` orderBy `attendanceDate desc`
   - Note: query by `employeeName` since no employee IDs in attendance docs
2. Create `src/hooks/useAttendanceHistory.js`
   - Params: `employeeName`, `startDate`, `endDate`
   - Returns `{ records, loading, error, fetch }`
   - Does NOT auto-fetch on mount — fetches when user triggers search
3. Create `src/pages/HistoryPage.jsx`
   - `EmployeeSearch` component at top
   - From/To date inputs (type="date"), default first-of-month to today
   - Status filter dropdown
   - "View History" button to trigger fetch
   - Results rendered in TanStack Table
   - Columns: Date (formatted), Status (StatusBadge), Submitted At, Last Updated
   - Empty state: "Select an employee and click View History"
4. Add route `/history` in `App.jsx`

**Relevant Context:**
- Query uses `employeeName` field not a document reference — composite index on `(employeeName ASC, attendanceDate DESC)` required (defined in Sub-Task 1)
- Status filter applied client-side after fetch (simple array filter)
- Reuse `EmployeeSearch`, `StatusBadge`, TanStack Table pattern from Sub-Task 4

---

### Sub-Task 6 — Admin PIN + Admin Panel Module

**Status:** [ ] pending

**Intent:**
Build the PIN-protected admin area. `AdminPinPage` at `/admin` shows a PIN entry form. On correct PIN, store validation in `sessionStorage` and redirect to `/admin/panel`. `AdminPage` at `/admin/panel` has 3 tabs: Employee Management, Audit Logs, and Reports (placeholder for Sub-Task 7).

**Expected Outcomes:**
- `/admin` renders PIN entry page — no access without correct PIN
- PIN validated against `import.meta.env.VITE_ADMIN_PIN`
- On success: `sessionStorage.setItem('admin_authenticated', 'true')` + navigate `/admin/panel`
- On invalid: red error message "Invalid PIN. Please try again."
- `/admin/panel` checks sessionStorage on mount — redirects to `/admin` if not authenticated
- Admin Panel: 3 tabs — Employee Management, Audit Logs, Reports
- Employee Management: list all employees (active + inactive), add, edit, deactivate
- Audit Logs tab: filterable, paginated table

**Todo List:**
1. Create `src/pages/AdminPinPage.jsx`
   - Centered card with PIN input (type="password", max 6 digits)
   - Submit button: "Access Admin Panel"
   - On submit: compare value against `import.meta.env.VITE_ADMIN_PIN`
   - On match: `sessionStorage.setItem('admin_authenticated', 'true')` → `navigate('/admin/panel')`
   - On mismatch: show inline error "Invalid PIN. Please try again."
   - If already authenticated (sessionStorage check on mount): auto-redirect to `/admin/panel`
2. Create `src/components/admin/AdminGuard.jsx`
   - Wrapper component that checks `sessionStorage.getItem('admin_authenticated') === 'true'`
   - If not authenticated: `<Navigate to="/admin" replace />`
   - If authenticated: renders `children`
3. Create `src/hooks/useAuditLogs.js`
   - `getAuditLogs({ employeeName?, startDate?, endDate? })` — query `audit_logs` orderBy `timestamp desc` limit 200; optional filters
   - Returns `{ logs, loading, error, fetch }`
4. Create `src/components/admin/EmployeeTable.jsx`
   - TanStack Table
   - Columns: Name, Team, Email, Status (Active/Inactive badge), Admin flag, Actions
   - Actions: Edit button, Deactivate/Activate toggle button
5. Create `src/components/admin/EmployeeFormModal.jsx`
   - Modal overlay
   - Fields: Name (required), Email (required), Team Name (required), isActive toggle, isAdmin toggle
   - Mode prop: `"add"` or `"edit"`
   - On save: calls `addEmployee` or `updateEmployee` from employeeService; closes modal; shows toast
6. Create `src/components/common/ConfirmModal.jsx`
   - Generic confirm/cancel dialog
   - Props: `message`, `onConfirm`, `onCancel`
7. Create `src/components/admin/AuditLogTable.jsx`
   - TanStack Table
   - Columns: Timestamp (formatted), Employee Name, Date, Previous Status (badge), New Status (badge), Action (SUBMIT/UPDATE chip)
   - Filters: employee search input + date range pickers
8. Create `src/pages/AdminPage.jsx`
   - Wrapped in `AdminGuard`
   - Tab navigation: "Employee Management" | "Audit Logs" | "Reports"
   - Employee Management tab: search input + "Add Employee" button + `EmployeeTable`
   - Audit Logs tab: filters + `AuditLogTable`
   - Reports tab: renders `ReportPanel` (Sub-Task 7 — placeholder div until then)
9. Add routes in `App.jsx`:
   - `/admin` → `AdminPinPage`
   - `/admin/panel` → `AdminGuard` wrapping `AdminPage`

**Relevant Context:**
- PIN comparison: `enteredPin === import.meta.env.VITE_ADMIN_PIN` (both strings)
- sessionStorage key: `admin_authenticated` value `'true'`
- Logout: clear sessionStorage on "Logout" button click in admin navbar
- `EmployeeFormModal` uses `useEmployees`'s `refetch` to refresh list after save

---

### Sub-Task 7 — Reports & Export Module

**Status:** [ ] pending

**Intent:**
Build the reporting UI and client-side export (Excel + CSV) inside the Admin Panel Reports tab. 4 report types: Daily, Weekly, Monthly, Employee Summary.

**Expected Outcomes:**
- `reportService.js` with 4 report query functions
- `exportUtils.js` with `exportToExcel` and `exportToCSV`
- `ReportPanel.jsx` with report type selector, dynamic date inputs, preview table, export buttons
- Exports reflect currently rendered data (what admin sees = what gets exported)

**Todo List:**
1. Create `src/services/reportService.js`
   - `getDailyReport(date)` — query `attendance` where `attendanceDate == date` orderBy `employeeName asc`
   - `getWeeklyReport(startDate, endDate)` — query `attendance` where `attendanceDate >= start AND <= end`
   - `getMonthlyReport(year, month)` — compute first/last day of month; query same as weekly
   - `getEmployeeSummaryReport(employeeName, startDate, endDate)` — query by `employeeName` + date range
2. Create `src/utils/exportUtils.js`
   - `exportToExcel(data, filename)` — `XLSX.utils.json_to_sheet(data)` → `XLSX.utils.book_append_sheet` → `XLSX.writeFile`
   - `exportToCSV(data, filename)` — `Papa.unparse(data)` → Blob → `URL.createObjectURL` → anchor click → revoke
3. Create `src/components/admin/ReportPanel.jsx`
   - Report type tabs/buttons: Daily | Weekly | Monthly | Employee Summary
   - **Daily:** single date picker
   - **Weekly:** week start date picker (auto-calculates end = start + 6 days)
   - **Monthly:** month + year selectors
   - **Employee Summary:** `EmployeeSearch` + date range pickers
   - "Generate Report" button → calls appropriate `reportService` function
   - Results rendered in TanStack Table with columns: Employee Name, Team, Status badge, Date, Last Updated
   - Summary row at bottom: total count per status
   - "Export Excel" button → `exportToExcel(reportData, filename)`
   - "Export CSV" button → `exportToCSV(reportData, filename)`
   - Export disabled when no data
4. Wire `ReportPanel` into `AdminPage` Reports tab

**Relevant Context:**
- SheetJS: `import * as XLSX from 'xlsx'`
- PapaParse: `import Papa from 'papaparse'`
- Filename convention: `attendance_daily_2024-07-15.xlsx`, `attendance_monthly_2024-07.csv`
- Export data: flatten objects to `{ 'Employee Name', 'Team', 'Status', 'Date', 'Submitted At', 'Last Updated' }` for clean headers
- All Firestore indexes for report queries already created in Sub-Task 1

---

### Sub-Task 8 — Layout, Navigation, Testing & Deployment

**Status:** [ ] pending

**Intent:**
Wire full app navigation, finalize shared layout components, set up GitHub Actions CI/CD pipeline, deploy to Firebase Hosting, and write README documentation.

**Expected Outcomes:**
- `Navbar` responsive with mobile hamburger menu
- `Layout` used by all pages
- `App.jsx` with complete route definitions
- GitHub Actions workflow: push to `main` → build → firebase deploy
- App live on Firebase Hosting URL
- README with setup, env config, deploy instructions

**Todo List:**
1. Create `src/components/layout/Navbar.jsx`
   - Left: logo icon (Lucide `CalendarCheck`) + "Team Attendance Tracker" text
   - Right (desktop): nav links — Mark Attendance (`/`), Dashboard (`/dashboard`), History (`/history`), Admin (`/admin`)
   - Mobile: hamburger menu (Lucide `Menu`) → slide-down nav links
   - Active link highlighted with primary color
   - Sticky top, white background, shadow-sm
2. Create `src/components/layout/Layout.jsx`
   - Renders `<Navbar />` + `<main>` content wrapper
   - Main: `max-w-7xl mx-auto px-4 py-6`
3. Create `src/components/common/LoadingSpinner.jsx`
   - Centered Lucide `Loader2` icon with `animate-spin`
4. Update `src/App.jsx`
   - `BrowserRouter` + `Routes`
   - All routes wrapped in `AppContext.Provider`
   - All routes wrapped in `Layout`
   - Place `<Toaster position="top-right" />` from react-hot-toast
   - Routes: `/`, `/dashboard`, `/history`, `/admin`, `/admin/panel`
5. Update `src/main.jsx` — standard Vite React entry
6. Create `.github/workflows/deploy.yml`
   - Trigger: `push` to `main` branch
   - Steps: `actions/checkout`, `actions/setup-node@v4` (node 20), `npm ci`, `npm run build`, `firebase deploy --only hosting`
   - Secrets used: `FIREBASE_TOKEN` + all `VITE_FIREBASE_*` + `VITE_ADMIN_PIN`
   - Set secrets as `env:` vars so Vite bakes them into build
7. Update `firebase.json`
   - `"public": "dist"` (Vite output)
   - SPA rewrite: `{ "source": "**", "destination": "/index.html" }`
8. Write `README.md`
   - Project overview
   - Prerequisites (Node 18+, Firebase CLI)
   - Local setup: clone → npm install → copy .env.example → fill values → npm run dev
   - Firebase setup steps
   - Seed data instructions
   - Deploy instructions
   - Environment variable reference table

**Relevant Context:**
- GitHub Actions secret names must match exactly what deploy.yml expects
- Firebase deploy token: `firebase login:ci` in terminal → copy token → add as `FIREBASE_TOKEN` secret
- `npm run build` for Vite outputs to `dist/`
- Admin link in Navbar goes to `/admin` (PIN page) — not `/admin/panel` directly
- Mobile hamburger: use `useState(isMenuOpen)` + conditional Tailwind classes

---

## Key npm Dependencies (Full List)

```json
{
  "dependencies": {
    "firebase": "^10.x",
    "react-router-dom": "^6.x",
    "@tanstack/react-table": "^8.x",
    "react-hot-toast": "^2.x",
    "lucide-react": "^0.x",
    "xlsx": "^0.18.x",
    "papaparse": "^5.x",
    "date-fns": "^3.x"
  },
  "devDependencies": {
    "tailwindcss": "^3.x",
    "postcss": "^8.x",
    "autoprefixer": "^10.x",
    "vite": "^5.x",
    "@vitejs/plugin-react": "^4.x"
  }
}
```
