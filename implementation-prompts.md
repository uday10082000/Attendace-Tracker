# Team Attendance Tracker — 8 Module Implementation Prompts

Each prompt is self-contained and production-ready. An AI agent implementing any single prompt must
read `attendance-tracker-plan.md` first for full architectural context, then follow the prompt below.

---

## PROMPT 1 — Firebase + Vite + Tailwind Setup

### Objective
Scaffold the complete project foundation: Vite + React app, Tailwind CSS, Firebase connection,
Firestore security rules, composite indexes, Firebase Hosting config, environment variables,
and seed employee master data into Firestore.

### Prerequisites
- Node.js 18+ installed
- Firebase CLI installed globally: `npm install -g firebase-tools`
- A Firebase project created at console.firebase.google.com with Firestore and Hosting enabled
- Firestore region set to nearest (e.g. `asia-south1`)

### Files to Create

| File | Location | Purpose |
|---|---|---|
| `vite.config.js` | root | Vite config with React plugin |
| `tailwind.config.js` | root | Tailwind content paths |
| `postcss.config.js` | root | PostCSS with Tailwind + autoprefixer |
| `src/index.css` | src/ | Tailwind directives |
| `src/firebase/config.js` | src/firebase/ | Firebase app initialization |
| `src/firebase/index.js` | src/firebase/ | Exports `db` instance |
| `firestore.rules` | root | Firestore security rules |
| `firestore.indexes.json` | root | Composite index definitions |
| `firebase.json` | root | Hosting + Firestore config |
| `.firebaserc` | root | Firebase project alias |
| `.env.example` | root | Environment variable template |
| `.gitignore` | root | Ignore .env and node_modules |
| `scripts/seedEmployees.js` | scripts/ | Node script to seed employees |
| `package.json` | root | All dependencies |

### Step-by-Step Instructions

#### 1. Scaffold the Vite React App
```bash
npm create vite@latest team-attendance-tracker -- --template react
cd team-attendance-tracker
```

#### 2. Install All Dependencies
```bash
npm install firebase react-router-dom @tanstack/react-table react-hot-toast lucide-react xlsx papaparse date-fns
npm install -D tailwindcss postcss autoprefixer
npx tailwindcss init -p
```

#### 3. `tailwind.config.js`
```js
/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#eff6ff',
          100: '#dbeafe',
          500: '#3b82f6',
          600: '#2563eb',
          700: '#1d4ed8',
        }
      },
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui'],
      }
    },
  },
  plugins: [],
}
```

#### 4. `src/index.css`
```css
@tailwind base;
@tailwind components;
@tailwind utilities;

@import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');

* {
  box-sizing: border-box;
}

body {
  background-color: #f8fafc;
  color: #1e293b;
  font-family: 'Inter', sans-serif;
}
```

#### 5. `src/firebase/config.js`
```js
import { initializeApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
export default app;
```

#### 6. `src/firebase/index.js`
```js
export { db } from './config';
```

#### 7. `firestore.rules`
```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {

    // Employees: read by all, write blocked from client (admin uses console or seed script)
    match /employees/{docId} {
      allow read: if true;
      allow create, update: if request.resource.data.keys().hasAll(['name', 'email', 'teamName', 'isActive', 'isAdmin']);
      allow delete: if false;
    }

    // Attendance: read by all, write requires valid shape
    match /attendance/{docId} {
      allow read: if true;
      allow create, update: if request.resource.data.keys().hasAll([
        'employeeName', 'teamName', 'status', 'attendanceDate', 'lastUpdatedAt'
      ])
      && request.resource.data.status in ['Present', 'WFH', 'Leave', 'Sick Leave', 'Half Day'];
      allow delete: if false;
    }

    // Audit logs: read by all, create only — no updates or deletes (immutable trail)
    match /audit_logs/{docId} {
      allow read: if true;
      allow create: if request.resource.data.keys().hasAll([
        'employeeName', 'attendanceDate', 'newStatus', 'action', 'timestamp'
      ]);
      allow update, delete: if false;
    }
  }
}
```

#### 8. `firestore.indexes.json`
```json
{
  "indexes": [
    {
      "collectionGroup": "attendance",
      "queryScope": "COLLECTION",
      "fields": [
        { "fieldPath": "attendanceDate", "order": "ASCENDING" },
        { "fieldPath": "employeeName", "order": "ASCENDING" }
      ]
    },
    {
      "collectionGroup": "attendance",
      "queryScope": "COLLECTION",
      "fields": [
        { "fieldPath": "employeeName", "order": "ASCENDING" },
        { "fieldPath": "attendanceDate", "order": "DESCENDING" }
      ]
    },
    {
      "collectionGroup": "audit_logs",
      "queryScope": "COLLECTION",
      "fields": [
        { "fieldPath": "employeeName", "order": "ASCENDING" },
        { "fieldPath": "timestamp", "order": "DESCENDING" }
      ]
    }
  ],
  "fieldOverrides": []
}
```

#### 9. `firebase.json`
```json
{
  "firestore": {
    "rules": "firestore.rules",
    "indexes": "firestore.indexes.json"
  },
  "hosting": {
    "public": "dist",
    "ignore": ["firebase.json", "**/.*", "**/node_modules/**"],
    "rewrites": [
      {
        "source": "**",
        "destination": "/index.html"
      }
    ]
  }
}
```

#### 10. `.firebaserc`
```json
{
  "projects": {
    "default": "YOUR_FIREBASE_PROJECT_ID"
  }
}
```

#### 11. `.env.example`
```
VITE_FIREBASE_API_KEY=
VITE_FIREBASE_AUTH_DOMAIN=
VITE_FIREBASE_PROJECT_ID=
VITE_FIREBASE_STORAGE_BUCKET=
VITE_FIREBASE_MESSAGING_SENDER_ID=
VITE_FIREBASE_APP_ID=
VITE_ADMIN_PIN=1234
```

#### 12. `.gitignore`
```
node_modules/
dist/
.env
.env.local
*.local
.firebase/
firebase-debug.log
firestore-debug.log
service-account.json
```

#### 13. `scripts/seedEmployees.js`
```js
// Run with: node scripts/seedEmployees.js
// Requires: GOOGLE_APPLICATION_CREDENTIALS env var pointing to service-account.json
// OR set projectId and use firebase-admin with applicationDefault()

const admin = require('firebase-admin');

admin.initializeApp({
  credential: admin.credential.applicationDefault(),
  projectId: process.env.VITE_FIREBASE_PROJECT_ID || 'YOUR_PROJECT_ID',
});

const db = admin.firestore();

const employees = [
  { name: 'Uday Prathap Singh', email: 'uday@company.com', teamName: 'Engineering', isActive: true, isAdmin: true },
  { name: 'Rahul Kumar', email: 'rahul@company.com', teamName: 'Engineering', isActive: true, isAdmin: false },
  { name: 'Priya Sharma', email: 'priya@company.com', teamName: 'Engineering', isActive: true, isAdmin: false },
  { name: 'Jane Doe', email: 'jane@company.com', teamName: 'Design', isActive: true, isAdmin: false },
  { name: 'John Smith', email: 'john@company.com', teamName: 'Design', isActive: true, isAdmin: false },
  { name: 'Sara Khan', email: 'sara@company.com', teamName: 'QA', isActive: true, isAdmin: false },
  { name: 'Arjun Nair', email: 'arjun@company.com', teamName: 'QA', isActive: true, isAdmin: false },
  { name: 'Meera Iyer', email: 'meera@company.com', teamName: 'Product', isActive: true, isAdmin: false },
  { name: 'Vikram Patel', email: 'vikram@company.com', teamName: 'Product', isActive: true, isAdmin: false },
  { name: 'Anjali Singh', email: 'anjali@company.com', teamName: 'DevOps', isActive: true, isAdmin: false },
  { name: 'Kiran Reddy', email: 'kiran@company.com', teamName: 'DevOps', isActive: true, isAdmin: false },
  { name: 'Sonal Mehta', email: 'sonal@company.com', teamName: 'Engineering', isActive: true, isAdmin: false },
];

async function seed() {
  const batch = db.batch();
  employees.forEach((emp) => {
    const ref = db.collection('employees').doc();
    batch.set(ref, {
      ...emp,
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
      updatedAt: admin.firestore.FieldValue.serverTimestamp(),
    });
  });
  await batch.commit();
  console.log(`✅ Seeded ${employees.length} employees successfully.`);
  process.exit(0);
}

seed().catch((err) => {
  console.error('❌ Seed failed:', err);
  process.exit(1);
});
```

#### 14. Deploy Firestore Rules and Indexes
```bash
firebase login
firebase use --add   # select your project
firebase deploy --only firestore:rules,firestore:indexes
```

### Acceptance Criteria
- [ ] `npm run dev` starts the app without errors at `http://localhost:5173`
- [ ] Tailwind classes render correctly (test with a `className="text-blue-600"` in `App.jsx`)
- [ ] `src/firebase/config.js` connects to Firestore without console errors
- [ ] `firestore.rules` and `firestore.indexes.json` deploy successfully
- [ ] Firebase Hosting shows `dist/` as the public directory
- [ ] `.env` is not committed to git
- [ ] Seed script populates at least 10 employees in Firestore with correct fields

---

## PROMPT 2 — Employee Module

### Objective
Build the employee service layer, React hook, and the custom searchable employee selector
component (`EmployeeSearch`). This module is the shared foundation for the Home Page,
History Page, and Admin Panel.

### Read First
Read `attendance-tracker-plan.md` Sub-Task 2 for full context.

### Files to Create

| File | Location | Purpose |
|---|---|---|
| `employeeService.js` | `src/services/` | All Firestore employee CRUD operations |
| `useEmployees.js` | `src/hooks/` | React hook for active employee list |
| `EmployeeSearch.jsx` | `src/components/attendance/` | Searchable combobox component |
| `constants.js` | `src/utils/` | Status options, color maps, enums |
| `dateUtils.js` | `src/utils/` | Date formatting utilities |

### Component Specifications

#### `src/services/employeeService.js`

Implement the following exported async functions:

```
getActiveEmployees()
  - Query: collection('employees') where isActive == true orderBy 'name' asc
  - Returns: array of { id, name, email, teamName, isActive, isAdmin }
  - id = Firestore document ID

getAllEmployees()
  - Query: entire employees collection orderBy 'name' asc
  - Returns: array including inactive employees (for admin use)

addEmployee(data)
  - data shape: { name, email, teamName, isActive, isAdmin }
  - Uses addDoc — Firestore auto-generates the ID
  - Adds createdAt: serverTimestamp(), updatedAt: serverTimestamp()
  - Returns: the new document reference

updateEmployee(docId, data)
  - data shape: partial employee fields to update
  - Always adds updatedAt: serverTimestamp()
  - Uses updateDoc

deactivateEmployee(docId)
  - Sets isActive: false, updatedAt: serverTimestamp()
  - Uses updateDoc
```

#### `src/hooks/useEmployees.js`

```
State managed: employees (array), loading (boolean), error (string|null)

On mount: calls getActiveEmployees() and sets state

refetch(): re-calls getActiveEmployees() — used after admin adds/edits an employee

Returns: { employees, loading, error, refetch }
```

#### `src/components/attendance/EmployeeSearch.jsx`

This is a custom combobox — NOT a native `<select>`. Build it from scratch using a text
input and a filtered dropdown list.

```
Props:
  employees     — array of employee objects from useEmployees
  selectedEmployee  — currently selected employee object or null
  onSelect(employee) — called when user selects an employee; passes full employee object
  placeholder   — optional string, default "Search your name..."

Behaviour:
  - Text input shows selectedEmployee.name when selected
  - As user types, filters employees by name (case-insensitive substring match)
  - Dropdown list shows below input with matching employees
  - Each option: employee name (font-medium) on first line + teamName (text-gray-400 text-sm) below
  - Clicking an option: sets input value to employee name, calls onSelect(employee), closes dropdown
  - X button appears when an employee is selected — clicking it clears selection and calls onSelect(null)
  - Closes dropdown on outside click (attach mousedown listener to document, check with useRef)
  - Keyboard: ArrowDown/ArrowUp to move highlight, Enter to select highlighted, Escape to close
  - Shows "No employees found" empty state when filter returns nothing
  - Does NOT show dropdown when input is empty and nothing is typed (only shows on user input)

Styling (Tailwind):
  - Input: full width, border border-gray-300, rounded-lg, px-4 py-3, focus:ring-2 focus:ring-primary-500
  - Dropdown: absolute, z-50, bg-white, border, rounded-lg, shadow-lg, max-h-60, overflow-y-auto, mt-1
  - Option: px-4 py-3 hover:bg-blue-50 cursor-pointer
  - Highlighted option (keyboard): bg-blue-50
  - X button: absolute right-3 top-3 text-gray-400 hover:text-gray-600
```

#### `src/utils/constants.js`

```js
export const STATUS_OPTIONS = [
  {
    value: 'Present',
    label: 'Present',
    icon: 'CheckCircle',          // Lucide icon name
    color: 'text-green-600',
    bgColor: 'bg-green-50',
    borderColor: 'border-green-500',
    badgeBg: 'bg-green-100',
    badgeText: 'text-green-800',
  },
  {
    value: 'WFH',
    label: 'Work From Home',
    icon: 'Home',
    color: 'text-blue-600',
    bgColor: 'bg-blue-50',
    borderColor: 'border-blue-500',
    badgeBg: 'bg-blue-100',
    badgeText: 'text-blue-800',
  },
  {
    value: 'Leave',
    label: 'Leave',
    icon: 'Umbrella',
    color: 'text-amber-600',
    bgColor: 'bg-amber-50',
    borderColor: 'border-amber-500',
    badgeBg: 'bg-amber-100',
    badgeText: 'text-amber-800',
  },
  {
    value: 'Sick Leave',
    label: 'Sick Leave',
    icon: 'Thermometer',
    color: 'text-red-600',
    bgColor: 'bg-red-50',
    borderColor: 'border-red-500',
    badgeBg: 'bg-red-100',
    badgeText: 'text-red-800',
  },
  {
    value: 'Half Day',
    label: 'Half Day',
    icon: 'Clock',
    color: 'text-purple-600',
    bgColor: 'bg-purple-50',
    borderColor: 'border-purple-500',
    badgeBg: 'bg-purple-100',
    badgeText: 'text-purple-800',
  },
];

export const NOT_SUBMITTED_STATUS = {
  value: 'Not Submitted',
  label: 'Not Submitted',
  badgeBg: 'bg-gray-100',
  badgeText: 'text-gray-500',
};

export const STATUS_MAP = Object.fromEntries(
  STATUS_OPTIONS.map((s) => [s.value, s])
);

export const ALL_STATUS_VALUES = STATUS_OPTIONS.map((s) => s.value);
```

#### `src/utils/dateUtils.js`

```js
Implement and export:

getTodayDateString()
  - Returns current local date as 'YYYY-MM-DD' string
  - Uses: new Date() formatted with padded month/day

formatDisplayDate(dateStr)
  - Input: 'YYYY-MM-DD' string
  - Returns: 'Monday, 15 July 2024'
  - Uses date-fns format(parseISO(dateStr), 'EEEE, d MMMM yyyy')

formatTime(firestoreTimestamp)
  - Input: Firestore Timestamp object or null
  - Returns: '08:30 AM' or '—' if null
  - Uses firestoreTimestamp.toDate() then date-fns format(..., 'hh:mm a')

formatDateTime(firestoreTimestamp)
  - Returns: '15 Jul 2024, 08:30 AM' or '—' if null

getFirstDayOfCurrentMonth()
  - Returns: 'YYYY-MM-DD' string for the 1st of the current month

formatDateForDisplay(dateStr)
  - Input: 'YYYY-MM-DD'
  - Returns: '15 Jul 2024'
  - Uses date-fns format(parseISO(dateStr), 'd MMM yyyy')
```

### Validation Logic
- `getActiveEmployees` must only return employees where `isActive === true`
- `addEmployee` must validate that `name`, `email`, and `teamName` are non-empty strings before calling Firestore
- `EmployeeSearch` must not allow submission of a free-text name — only names from the dropdown list are valid selections

### Acceptance Criteria
- [ ] `getActiveEmployees()` returns only active employees sorted by name
- [ ] `getAllEmployees()` returns all employees including inactive
- [ ] `useEmployees` hook initializes with `loading: true`, resolves to employee array
- [ ] `EmployeeSearch` renders a text input, not a `<select>` element
- [ ] Typing in `EmployeeSearch` filters the list in real-time
- [ ] Clicking outside `EmployeeSearch` closes the dropdown
- [ ] Arrow key navigation works within the dropdown
- [ ] Selecting an employee calls `onSelect` with the full employee object including `id`
- [ ] Clearing selection calls `onSelect(null)`
- [ ] `STATUS_OPTIONS` has exactly 5 items with correct Tailwind class strings
- [ ] `getTodayDateString()` returns current date in `YYYY-MM-DD` format

---

## PROMPT 3 — Attendance Submission Module

### Objective
Build the complete attendance submission flow: services, audit logging, React hook,
status selector component, app-wide context, and the fully functional Home Page.

### Read First
Read `attendance-tracker-plan.md` Sub-Task 3 for full context.

### Files to Create

| File | Location | Purpose |
|---|---|---|
| `AppContext.jsx` | `src/contexts/` | Global selected employee state |
| `attendanceService.js` | `src/services/` | Attendance Firestore operations |
| `auditService.js` | `src/services/` | Audit log write operations |
| `useAttendance.js` | `src/hooks/` | Orchestrates submit/update flow |
| `StatusSelector.jsx` | `src/components/attendance/` | Visual 5-button status picker |
| `HomePage.jsx` | `src/pages/` | Main attendance submission page |

### Component Specifications

#### `src/contexts/AppContext.jsx`

```
Creates React Context with:
  selectedEmployee  — full employee object { id, name, teamName, ... } or null
  setSelectedEmployee — setter that also persists to sessionStorage as JSON

On initialization:
  - Read sessionStorage.getItem('selectedEmployee')
  - Parse JSON and set as initial state if exists, otherwise null

Export:
  AppContext (the context object)
  AppProvider (the provider component wrapping children)
  useAppContext (custom hook: returns useContext(AppContext), throws if used outside provider)
```

#### `src/services/attendanceService.js`

```
Import db from src/firebase/index.js
Import doc, getDoc, setDoc, updateDoc, collection, query, where, orderBy, getDocs,
       serverTimestamp, increment from firebase/firestore
Import getTodayDateString from src/utils/dateUtils.js

buildDocId(employeeDocId)
  - Returns: `${employeeDocId}_${getTodayDateString()}`

getTodayRecord(employeeDocId)
  - Gets doc at attendance/{employeeDocId}_{today}
  - Returns: document data object if exists, null if not

submitAttendance({ employeeDocId, employeeName, teamName, status })
  - docId = buildDocId(employeeDocId)
  - Uses setDoc(ref, data, { merge: true }) with:
    {
      employeeName,
      teamName,
      status,
      attendanceDate: getTodayDateString(),
      submittedAt: serverTimestamp(),
      lastUpdatedAt: serverTimestamp(),
      updatedCount: 1,
    }

updateAttendance(employeeDocId, newStatus)
  - docId = buildDocId(employeeDocId)
  - Uses updateDoc with:
    {
      status: newStatus,
      lastUpdatedAt: serverTimestamp(),
      updatedCount: increment(1),
    }

getEmployeeHistory(employeeName, startDate, endDate)
  - Query attendance collection:
    where('employeeName', '==', employeeName)
    where('attendanceDate', '>=', startDate)
    where('attendanceDate', '<=', endDate)
    orderBy('attendanceDate', 'desc')
  - Returns: array of attendance record objects with id field added
```

#### `src/services/auditService.js`

```
Import db, addDoc, collection, serverTimestamp

writeAuditLog({ employeeName, attendanceDate, previousStatus, newStatus, action })
  - action must be 'SUBMIT' or 'UPDATE'
  - Calls addDoc(collection(db, 'audit_logs'), { employeeName, attendanceDate, previousStatus, newStatus, action, timestamp: serverTimestamp() })
  - Returns: new document reference
  - Does NOT throw — wraps in try/catch and logs error silently so it never blocks attendance submission
```

#### `src/hooks/useAttendance.js`

```
State: loading (boolean), error (string|null)

submitOrUpdate(employeeDoc, selectedStatus)
  - employeeDoc: full employee object with .id (Firestore doc ID), .name, .teamName
  - Step 1: call getTodayRecord(employeeDoc.id)
  - Step 2a: if no existing record → call submitAttendance({ employeeDocId: employeeDoc.id, employeeName: employeeDoc.name, teamName: employeeDoc.teamName, status: selectedStatus })
             then call writeAuditLog({ ..., previousStatus: null, action: 'SUBMIT' })
  - Step 2b: if existing record → call updateAttendance(employeeDoc.id, selectedStatus)
             then call writeAuditLog({ ..., previousStatus: existingRecord.status, action: 'UPDATE' })
  - On success: toast.success message (pass message as param or use default)
  - On error: toast.error(error.message), set error state
  - Sets loading true at start, false at end (finally block)

Returns: { submitOrUpdate, loading, error }
```

#### `src/components/attendance/StatusSelector.jsx`

```
Props:
  selected  — string status value or null
  onSelect  — function(statusValue: string)

Renders 5 status cards in a responsive grid:
  - Mobile: 2 columns (grid-cols-2), last item centered if odd
  - Tablet+: 5 columns (sm:grid-cols-5)

Each card:
  - Rendered as a <button> element
  - Contains: Lucide icon (from STATUS_OPTIONS[n].icon) at top, label below
  - Default state: white bg, gray border (border-gray-200)
  - Selected state: apply bgColor, borderColor from STATUS_OPTIONS (e.g., bg-green-50, border-green-500, border-2)
  - Hover state: hover:bg-gray-50 (unless selected)
  - Icon size: w-7 h-7
  - Rounded-xl, p-4, flex flex-col items-center gap-2
  - Transition: transition-all duration-150

Dynamically resolve Lucide icon by name:
  import * as LucideIcons from 'lucide-react'
  then: const IconComponent = LucideIcons[iconName]
```

#### `src/pages/HomePage.jsx`

```
Imports: useAppContext, useEmployees, useAttendance, EmployeeSearch, StatusSelector,
         getTodayDateString, formatDisplayDate, getTodayRecord from attendanceService

Local state:
  selectedStatus (string|null) — tracks which status card is selected
  existingRecord (object|null) — today's existing attendance if any
  loadingRecord (boolean)

On mount AND when selectedEmployee changes:
  - If selectedEmployee is set: call getTodayRecord(selectedEmployee.id)
  - If record found: setSelectedStatus(record.status), setExistingRecord(record)
  - If not found: setSelectedStatus(null), setExistingRecord(null)

Layout (full page, centered card on desktop):
  <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center px-4 py-12">
    <div className="w-full max-w-lg">

      Header:
        - App name + CalendarCheck icon
        - "Mark Your Attendance"
        - Today's date via formatDisplayDate(getTodayDateString())

      EmployeeSearch component:
        - employees from useEmployees
        - selectedEmployee from AppContext
        - onSelect calls setSelectedEmployee from AppContext

      If selectedEmployee is set and loadingRecord: show LoadingSpinner

      If existingRecord: show info banner
        - "You marked {existingRecord.status} today at {formatTime(existingRecord.lastUpdatedAt)}"
        - Style: bg-blue-50 border border-blue-200 rounded-lg p-3 text-sm text-blue-700

      StatusSelector:
        - selected={selectedStatus}
        - onSelect={setSelectedStatus}

      Submit button:
        - Text: existingRecord ? "Update Attendance" : "Submit Attendance"
        - Disabled if: !selectedEmployee || !selectedStatus || loading
        - Loading state: show Loader2 spinner icon + "Submitting..."
        - Disabled style: opacity-50 cursor-not-allowed
        - Active style: bg-primary-600 hover:bg-primary-700 text-white
        - Full width, py-3, rounded-lg, font-semibold
        - On click: await submitOrUpdate(selectedEmployee, selectedStatus) then navigate('/dashboard')
```

### Validation Logic
- Submit button must be disabled unless BOTH employee is selected AND status is selected
- `getTodayRecord` must be called on every employee selection change to pre-fill status
- `writeAuditLog` must never block attendance submission — use fire-and-forget (no await is fine, or wrap in non-throwing async)
- `previousStatus` in audit log must be `null` for first submission, existing status string for updates
- Attendance doc ID format: `{employeeDocId}_{YYYY-MM-DD}` using the Firestore auto-ID of the employee document

### Acceptance Criteria
- [ ] Selecting an employee immediately checks for today's existing record
- [ ] If record exists, current status is pre-selected in StatusSelector
- [ ] Info banner shows current status + last update time when record exists
- [ ] Submit button shows "Update Attendance" when record exists
- [ ] Submit button is disabled when no employee or no status is selected
- [ ] Clicking submit calls `submitOrUpdate` and shows React Hot Toast on success
- [ ] On success, user navigates to `/dashboard`
- [ ] Audit log is written for every submit and update
- [ ] `previousStatus` is null for first submission
- [ ] `sessionStorage` retains selected employee on page refresh

---

## PROMPT 4 — Live Dashboard Module

### Objective
Build the real-time attendance dashboard using Firestore `onSnapshot` listeners, merged with
the full employee list to show all 50 employees at all times. Includes 7 summary cards,
TanStack Table with sort/search/filter, and a pulsing live indicator.

### Read First
Read `attendance-tracker-plan.md` Sub-Task 4 for full context.

### Files to Create

| File | Location | Purpose |
|---|---|---|
| `useDashboard.js` | `src/hooks/` | Firestore onSnapshot + merge hook |
| `SummaryCard.jsx` | `src/components/dashboard/` | Single stat card |
| `SummaryCards.jsx` | `src/components/dashboard/` | Grid of 7 stat cards |
| `StatusBadge.jsx` | `src/components/common/` | Colored pill badge |
| `AttendanceTable.jsx` | `src/components/dashboard/` | TanStack Table |
| `DashboardPage.jsx` | `src/pages/` | Full dashboard page |

### Component Specifications

#### `src/hooks/useDashboard.js`

```
This hook maintains two data streams:
  1. A one-time fetch of all active employees (getActiveEmployees)
  2. A live Firestore onSnapshot listener on attendance where attendanceDate == today

Merge logic:
  - Start with allEmployees array
  - Create a Map of attendance records keyed by employeeName (or by employeeDocId extracted from doc ID)
  - For each employee: look up their attendance record
  - Build merged row: { employeeDocId: emp.id, employeeName: emp.name, teamName: emp.teamName,
                        status: record?.status ?? 'Not Submitted',
                        lastUpdatedAt: record?.lastUpdatedAt ?? null,
                        attendanceDate: record?.attendanceDate ?? null }

Summary computation (recompute on every snapshot):
  {
    total: allEmployees.length,
    present: count of rows where status === 'Present',
    wfh: count of rows where status === 'WFH',
    leave: count of rows where status === 'Leave',
    sickLeave: count of rows where status === 'Sick Leave',
    halfDay: count of rows where status === 'Half Day',
    notSubmitted: count of rows where status === 'Not Submitted',
  }

Listener setup:
  const q = query(collection(db, 'attendance'), where('attendanceDate', '==', getTodayDateString()))
  const unsubscribe = onSnapshot(q, (snapshot) => { ... merge and set state ... })

Cleanup: return unsubscribe from useEffect

Returns: { rows, summary, loading }
  rows = merged array, ready for table rendering
  loading = true until both employees fetched and first snapshot received
```

#### `src/components/common/StatusBadge.jsx`

```
Props: status (string)

Import STATUS_MAP and NOT_SUBMITTED_STATUS from constants.js

Logic:
  const config = STATUS_MAP[status] ?? NOT_SUBMITTED_STATUS
  Render: <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${config.badgeBg} ${config.badgeText}`}>
            {status}
          </span>
```

#### `src/components/dashboard/SummaryCard.jsx`

```
Props: label (string), count (number), colorClass (string), iconName (string)

Renders:
  <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5 flex flex-col gap-2">
    <div className="flex items-center justify-between">
      <span className={`text-sm font-medium text-gray-500`}>{label}</span>
      <LucideIcon className={colorClass} size={20} />
    </div>
    <span className="text-3xl font-bold text-gray-900">{count}</span>
  </div>
```

#### `src/components/dashboard/SummaryCards.jsx`

```
Props: summary (object with total, present, wfh, leave, sickLeave, halfDay, notSubmitted)

Renders 7 SummaryCard components in a responsive grid:
  grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-4

Cards configuration:
  { label: 'Total',        count: summary.total,        colorClass: 'text-gray-600',   iconName: 'Users' }
  { label: 'Present',      count: summary.present,      colorClass: 'text-green-600',  iconName: 'CheckCircle' }
  { label: 'WFH',          count: summary.wfh,          colorClass: 'text-blue-600',   iconName: 'Home' }
  { label: 'Leave',        count: summary.leave,        colorClass: 'text-amber-600',  iconName: 'Umbrella' }
  { label: 'Sick Leave',   count: summary.sickLeave,    colorClass: 'text-red-600',    iconName: 'Thermometer' }
  { label: 'Half Day',     count: summary.halfDay,      colorClass: 'text-purple-600', iconName: 'Clock' }
  { label: 'Not Submitted',count: summary.notSubmitted, colorClass: 'text-gray-400',   iconName: 'HelpCircle' }
```

#### `src/components/dashboard/AttendanceTable.jsx`

```
Props: data (array of merged row objects)

Uses @tanstack/react-table v8 with:
  useReactTable({
    data,
    columns,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    initialState: { pagination: { pageSize: 20 } },
  })

Column definitions:
  1. Employee Name — accessorKey: 'employeeName', sortable, header: 'Employee Name'
  2. Team           — accessorKey: 'teamName', header: 'Team'
  3. Status         — accessorKey: 'status', cell: ({ getValue }) => <StatusBadge status={getValue()} />
  4. Last Updated   — accessorKey: 'lastUpdatedAt',
                      cell: ({ getValue }) => formatTime(getValue()),
                      sortingFn: 'datetime'

Sortable column headers:
  - Show ▲▼ icon (Lucide ArrowUpDown) when unsorted
  - Show ▲ (ArrowUp) or ▼ (ArrowDown) when sorted
  - Clicking header toggles asc → desc → unsorted

Table styling:
  - Table: w-full text-sm text-left border-collapse
  - Header row: bg-gray-50 border-b border-gray-200 text-gray-600 font-semibold uppercase text-xs tracking-wide
  - Header cell: px-4 py-3 cursor-pointer select-none hover:bg-gray-100
  - Body row: border-b border-gray-100 hover:bg-gray-50 transition-colors
  - Body cell: px-4 py-3 text-gray-700
  - Empty state: centered "No employees found" text in a full-width cell

Pagination controls below table:
  - "Showing X to Y of Z employees"
  - Previous / Next buttons
  - Disable Previous on first page, Next on last page
```

#### `src/pages/DashboardPage.jsx`

```
State: searchTerm (string), statusFilter (string — 'All' or status value)

Data pipeline:
  1. rows from useDashboard hook
  2. Apply searchTerm filter: row.employeeName.toLowerCase().includes(searchTerm.toLowerCase())
  3. Apply statusFilter: if not 'All', filter rows where row.status === statusFilter
  4. Pass result to AttendanceTable

Search: debounce the searchTerm update by 300ms (use useRef + setTimeout pattern)

Layout:
  Page header:
    Left: "Attendance Dashboard" h1 + today's date subtitle
    Right: pulsing live indicator — <span class="flex items-center gap-1.5 text-green-600 text-sm font-medium">
             <span class="w-2 h-2 bg-green-500 rounded-full animate-pulse"></span>
             Live
           </span>

  SummaryCards (pass summary from useDashboard)

  Controls row:
    Left: search input (Lucide Search icon prefix, placeholder "Search employees...")
    Right: status filter <select> with options: All, Present, WFH, Leave, Sick Leave, Half Day, Not Submitted

  AttendanceTable (pass filteredData)

  If loading: show LoadingSpinner centered on page
```

### Real-Time Behaviour Requirements
- `onSnapshot` must fire immediately on load (not wait for user action)
- When any employee submits attendance in another tab/browser, the dashboard updates without page refresh
- The listener must be cleaned up on component unmount to prevent memory leaks
- The "Live" pulsing indicator must only show when the listener is active (not during loading)

### Acceptance Criteria
- [ ] Dashboard shows ALL active employees, not just those who submitted
- [ ] Employees without attendance show "Not Submitted" status badge in gray
- [ ] All 7 summary cards show correct counts that sum to total employees
- [ ] Summary cards update in real-time when another user submits attendance
- [ ] Search filters table rows by name without page reload
- [ ] Status filter dropdown correctly filters to selected status
- [ ] Clicking a column header sorts the table by that column
- [ ] Table paginates at 20 rows per page with working Previous/Next
- [ ] No Employee IDs appear anywhere in the UI
- [ ] Pulsing green "Live" badge is visible in the page header
- [ ] `onSnapshot` listener is unsubscribed when component unmounts

---

## PROMPT 5 — Attendance History Module

### Objective
Build the Attendance History page allowing any user to view any employee's attendance
records filtered by date range and status, rendered in a TanStack Table.

### Read First
Read `attendance-tracker-plan.md` Sub-Task 5 for full context.

### Files to Create

| File | Location | Purpose |
|---|---|---|
| `useAttendanceHistory.js` | `src/hooks/` | History fetch hook |
| `HistoryPage.jsx` | `src/pages/` | Full history page |

### Files to Modify

| File | Change |
|---|---|
| `src/services/attendanceService.js` | Add `getEmployeeHistory` function |

### Component Specifications

#### `src/services/attendanceService.js` — Add Function

```
getEmployeeHistory(employeeName, startDate, endDate)
  - employeeName: string (exact name as stored in attendance documents)
  - startDate: 'YYYY-MM-DD' string
  - endDate: 'YYYY-MM-DD' string
  - Query:
      collection: attendance
      where('employeeName', '==', employeeName)
      where('attendanceDate', '>=', startDate)
      where('attendanceDate', '<=', endDate)
      orderBy('attendanceDate', 'desc')
  - Returns: array of { id, employeeName, teamName, status, attendanceDate,
                        submittedAt, lastUpdatedAt, updatedCount }
  - Note: This query requires the composite index on (employeeName ASC, attendanceDate DESC)
          which was created in Prompt 1.
```

#### `src/hooks/useAttendanceHistory.js`

```
State: records (array), loading (boolean), error (string|null)

fetchHistory(employeeName, startDate, endDate)
  - Sets loading true
  - Calls getEmployeeHistory(employeeName, startDate, endDate)
  - Sets records on success
  - Sets error on failure
  - Sets loading false in finally

Does NOT auto-fetch on mount.

Returns: { records, loading, error, fetchHistory }
```

#### `src/pages/HistoryPage.jsx`

```
Imports: useEmployees, useAttendanceHistory, EmployeeSearch, StatusBadge,
         formatDisplayDate, formatTime, formatDateForDisplay from dateUtils,
         getFirstDayOfCurrentMonth, getTodayDateString from dateUtils,
         useReactTable and related from @tanstack/react-table

Local state:
  selectedEmployee (object|null)
  startDate (string) — initialized to getFirstDayOfCurrentMonth()
  endDate (string) — initialized to getTodayDateString()
  statusFilter (string) — 'All' or a status value
  hasSearched (boolean) — tracks whether user has clicked "View History"

Data flow:
  - filteredRecords = statusFilter === 'All'
      ? records
      : records.filter(r => r.status === statusFilter)

TanStack Table columns:
  1. Date          — accessorKey: 'attendanceDate', cell: ({ getValue }) => formatDateForDisplay(getValue()), sortable
  2. Status        — accessorKey: 'status', cell: ({ getValue }) => <StatusBadge status={getValue()} />
  3. Submitted At  — accessorKey: 'submittedAt', cell: ({ getValue }) => formatTime(getValue())
  4. Last Updated  — accessorKey: 'lastUpdatedAt', cell: ({ getValue }) => formatTime(getValue())
  5. Updates Count — accessorKey: 'updatedCount', header: 'Times Updated'

Table config: getCoreRowModel + getSortedRowModel + getPaginationRowModel, pageSize 20

Page layout:
  Header: "Attendance History" h1

  Filters card (bg-white rounded-xl shadow-sm border p-6):
    Row 1: EmployeeSearch (full width)
    Row 2: From date input | To date input | Status filter select
    Row 3: "View History" button (right-aligned)
      - Disabled if no employee selected
      - On click: calls fetchHistory(selectedEmployee.name, startDate, endDate), sets hasSearched true

  Results section (shown only after hasSearched):
    If loading: LoadingSpinner
    If error: red error message
    If records.length === 0: empty state card
      "No attendance records found for {selectedEmployee.name} in the selected date range."
    Else:
      Summary line: "{filteredRecords.length} record(s) found for {selectedEmployee.name}"
      TanStack Table

  Initial state (before first search):
    Centered empty state: CalendarSearch icon + "Select an employee and click View History to see attendance records."
```

### Validation Logic
- "View History" button must be disabled if no employee is selected
- Date range: `startDate` must not be after `endDate` — show inline validation error if violated
- Status filter is applied client-side after fetch (no second Firestore query)
- Empty state must clearly guide the user to select an employee first

### Acceptance Criteria
- [ ] Page loads with EmployeeSearch, date range inputs (defaulting to current month), and status filter
- [ ] "View History" button is disabled until employee is selected
- [ ] Clicking "View History" fetches and displays records in TanStack Table
- [ ] Status filter narrows the displayed records without re-fetching from Firestore
- [ ] Each row shows: formatted date, colored status badge, submitted time, last updated time
- [ ] Table is sortable by Date column
- [ ] Empty state is shown when no records exist for the selected filters
- [ ] Loading spinner is shown during fetch
- [ ] No Employee IDs appear anywhere in the UI

---

## PROMPT 6 — Admin PIN + Admin Panel Module

### Objective
Build the PIN-protected admin entry page (`AdminPinPage`) and the full admin panel
(`AdminPage`) with Employee Management, Audit Logs, and Reports tabs. Protect the
admin panel with an `AdminGuard` component using sessionStorage.

### Read First
Read `attendance-tracker-plan.md` Sub-Task 6 for full context.

### Files to Create

| File | Location | Purpose |
|---|---|---|
| `AdminPinPage.jsx` | `src/pages/` | PIN entry gate |
| `AdminPage.jsx` | `src/pages/` | Protected admin panel |
| `AdminGuard.jsx` | `src/components/admin/` | sessionStorage auth guard |
| `EmployeeTable.jsx` | `src/components/admin/` | TanStack Table for employees |
| `EmployeeFormModal.jsx` | `src/components/admin/` | Add/edit employee modal |
| `AuditLogTable.jsx` | `src/components/admin/` | TanStack Table for audit logs |
| `ConfirmModal.jsx` | `src/components/common/` | Reusable confirm dialog |
| `useAuditLogs.js` | `src/hooks/` | Audit log fetch hook |

### Component Specifications

#### `src/pages/AdminPinPage.jsx`

```
Local state: pin (string), error (string|null), isLoading (boolean)

On mount:
  - Check sessionStorage.getItem('admin_authenticated') === 'true'
  - If true: navigate('/admin/panel', { replace: true })

Layout: full-screen centered, bg-gray-50
  Card: bg-white rounded-2xl shadow-lg border p-8 max-w-sm w-full mx-auto

  Header:
    Shield icon (Lucide Shield, text-primary-600, size 40)
    "Admin Access" h2
    "Enter your PIN to continue" subtitle in gray

  PIN input:
    type="password"
    inputMode="numeric"
    maxLength={6}
    placeholder="Enter PIN"
    value={pin} onChange={e => setPin(e.target.value.replace(/\D/g, ''))}
    Large centered text: text-center text-2xl tracking-[0.5em] letter-spacing
    On Enter key: trigger handleSubmit

  Error message (shown when error !== null):
    <p className="text-red-500 text-sm text-center mt-2">{error}</p>

  Submit button: "Access Admin Panel"
    Full width, primary color, disabled when pin.length === 0 or isLoading
    On click: handleSubmit()

handleSubmit():
  - setIsLoading(true)
  - if pin === import.meta.env.VITE_ADMIN_PIN:
      sessionStorage.setItem('admin_authenticated', 'true')
      navigate('/admin/panel', { replace: true })
  - else:
      setError('Invalid PIN. Please try again.')
      setPin('')
  - setIsLoading(false)
```

#### `src/components/admin/AdminGuard.jsx`

```
Functional component receiving { children }

On render:
  const isAuth = sessionStorage.getItem('admin_authenticated') === 'true'
  if (!isAuth) return <Navigate to="/admin" replace />
  return children

No state needed — pure render-time check
```

#### `src/hooks/useAuditLogs.js`

```
State: logs (array), loading (boolean), error (string|null)

fetchLogs({ employeeName, startDate, endDate })
  All params optional.
  Build query dynamically:
    - Base: collection(db, 'audit_logs') orderBy('timestamp', 'desc') limit(200)
    - If employeeName provided: add where('employeeName', '==', employeeName)
    - If startDate provided: add where('attendanceDate', '>=', startDate)
    - If endDate provided: add where('attendanceDate', '<=', endDate)
  Returns: array of { id, employeeName, attendanceDate, previousStatus, newStatus, action, timestamp }

Returns: { logs, loading, error, fetchLogs }
Note: does NOT auto-fetch on mount. Admin triggers the query.
```

#### `src/components/admin/EmployeeTable.jsx`

```
Props: employees (array), onEdit(employee), onToggleActive(employee)

Uses @tanstack/react-table v8

Columns:
  1. Name         — accessorKey: 'name', sortable
  2. Team         — accessorKey: 'teamName', sortable
  3. Email        — accessorKey: 'email'
  4. Status       — accessorKey: 'isActive'
                    cell: show <span> badge — green "Active" or gray "Inactive"
  5. Admin        — accessorKey: 'isAdmin'
                    cell: show blue "Admin" badge if true, else "—"
  6. Actions      — not a data column
                    cell: two buttons side-by-side:
                      Edit (Lucide Pencil icon, text-blue-600 hover:text-blue-800)
                      Deactivate/Activate (Lucide UserX/UserCheck icon, text-red-500/text-green-500)

getCoreRowModel + getSortedRowModel + getPaginationRowModel, pageSize: 10
```

#### `src/components/admin/EmployeeFormModal.jsx`

```
Props:
  isOpen (boolean)
  mode ('add' | 'edit')
  employee (object|null — pre-fills form in edit mode)
  onClose ()
  onSaved () — called after successful save for refetch

Local state: form fields (name, email, teamName, isActive, isAdmin), errors object, saving boolean

Validation before save:
  - name: required, min 2 chars
  - email: required, valid email pattern
  - teamName: required

On save:
  - mode === 'add': call addEmployee(formData) then toast.success + onSaved() + onClose()
  - mode === 'edit': call updateEmployee(employee.id, formData) then toast.success + onSaved() + onClose()

Layout: fixed inset-0 bg-black/50 flex items-center justify-center z-50
  Card: bg-white rounded-2xl shadow-xl p-6 max-w-md w-full mx-4

  Header: "{mode === 'add' ? 'Add Employee' : 'Edit Employee'}" + X close button (Lucide X)

  Form fields (vertical stack, gap-4):
    Name: text input, required
    Email: email input, required
    Team Name: text input, required (or select with predefined teams)
    Active: toggle switch (checkbox styled as toggle)
    Admin: toggle switch

  Footer: Cancel button + Save button (primary)
```

#### `src/components/common/ConfirmModal.jsx`

```
Props: isOpen, title, message, confirmLabel ('Deactivate'/'Activate'), onConfirm, onCancel, variant ('danger'|'warning')

Layout: same overlay pattern as EmployeeFormModal
  Shows title, message text
  Two buttons: Cancel (gray) + Confirm (red if danger, amber if warning)
```

#### `src/components/admin/AuditLogTable.jsx`

```
Props: logs (array), loading (boolean)

TanStack Table columns:
  1. Timestamp   — accessorKey: 'timestamp', cell: formatDateTime(getValue()), sortable desc by default
  2. Employee    — accessorKey: 'employeeName', sortable
  3. Date        — accessorKey: 'attendanceDate', cell: formatDateForDisplay(getValue())
  4. Previous    — accessorKey: 'previousStatus',
                   cell: getValue() ? <StatusBadge status={getValue()} /> : <span class="text-gray-400">—</span>
  5. New Status  — accessorKey: 'newStatus', cell: <StatusBadge status={getValue()} />
  6. Action      — accessorKey: 'action',
                   cell: SUBMIT → green chip, UPDATE → blue chip

Pagination: 20 per page
Empty state: "No audit logs found. Adjust filters and search."
Loading: show LoadingSpinner
```

#### `src/pages/AdminPage.jsx`

```
Local state:
  activeTab ('employees' | 'auditlogs' | 'reports')
  employeeSearch (string)
  showAddModal (boolean)
  editingEmployee (object|null)
  confirmDeactivate (object|null)
  auditFilters: { employeeName, startDate, endDate }

Data:
  const { employees: allEmployees, loading: empLoading, refetch } = useEmployees + getAllEmployees approach
  Note: AdminPage needs ALL employees including inactive → use a separate fetch of getAllEmployees
        or add a param to useEmployees hook (e.g. useEmployees({ includeInactive: true }))

Layout:
  AdminGuard wraps entire page content

  Page header (bg-white border-b):
    Left: "Admin Panel" + shield icon
    Right: "Logout" button — on click: sessionStorage.removeItem('admin_authenticated'), navigate('/admin')

  Tab navigation (sticky below header):
    3 tabs: "Employee Management" | "Audit Logs" | "Reports"
    Active tab: border-b-2 border-primary-600 text-primary-600
    Inactive: text-gray-500 hover:text-gray-700

  ─── EMPLOYEE MANAGEMENT TAB ───
    Controls row: search input + "Add Employee" button (Lucide UserPlus icon)
    Filter employees client-side by employeeSearch (name/team/email)
    EmployeeTable passing filtered employees + onEdit + onToggleActive

    onEdit(emp): set editingEmployee, open EmployeeFormModal in edit mode
    onToggleActive(emp): set confirmDeactivate, open ConfirmModal
    onConfirmToggle: call deactivateEmployee or updateEmployee({isActive: true}), refetch, close modal

  ─── AUDIT LOGS TAB ───
    Filters row: employee name text input + From date + To date + "Search Logs" button
    On "Search Logs": call fetchLogs(auditFilters)
    AuditLogTable passing logs + loading

  ─── REPORTS TAB ───
    Placeholder <div> with text "Reports module — see Prompt 7"
    (replaced in Sub-Task 7 with ReportPanel)

  Modals rendered at bottom of component:
    EmployeeFormModal (add mode) — shown when showAddModal
    EmployeeFormModal (edit mode) — shown when editingEmployee !== null
    ConfirmModal — shown when confirmDeactivate !== null
```

### Security Behaviour
- `AdminPinPage` must auto-redirect to `/admin/panel` if sessionStorage already contains valid auth
- `AdminGuard` must redirect to `/admin` if sessionStorage is missing or incorrect
- PIN comparison: strict equality `===` between entered string and `import.meta.env.VITE_ADMIN_PIN`
- Logout must clear sessionStorage key `admin_authenticated` and navigate to `/admin`
- PIN input must be `type="password"` so it is masked

### Acceptance Criteria
- [ ] Navigating to `/admin` shows the PIN entry page
- [ ] Entering wrong PIN shows "Invalid PIN. Please try again." error
- [ ] Entering correct PIN stores auth in sessionStorage and redirects to `/admin/panel`
- [ ] Refreshing `/admin/panel` keeps the user authenticated (sessionStorage persists within session)
- [ ] Navigating to `/admin/panel` directly without PIN redirects to `/admin`
- [ ] Logout button clears sessionStorage and redirects to `/admin`
- [ ] Employee Management tab shows all employees including inactive
- [ ] "Add Employee" opens modal; saving adds employee and refreshes table
- [ ] "Edit" opens modal pre-filled with employee data; saving updates and refreshes
- [ ] Deactivate/Activate toggle works with confirm dialog
- [ ] Audit Logs tab fetches logs on "Search Logs" button click
- [ ] Audit log table shows previous and new status as colored badges
- [ ] No Employee IDs appear anywhere in the UI

---

## PROMPT 7 — Reports & Export Module

### Objective
Build the Reports tab inside the Admin Panel with 4 report types (Daily, Weekly, Monthly,
Employee Summary), a TanStack Table report preview, and Excel/CSV export using SheetJS and PapaParse.

### Read First
Read `attendance-tracker-plan.md` Sub-Task 7 for full context.

### Files to Create

| File | Location | Purpose |
|---|---|---|
| `reportService.js` | `src/services/` | Firestore report queries |
| `exportUtils.js` | `src/utils/` | Excel + CSV export helpers |
| `ReportPanel.jsx` | `src/components/admin/` | Full reports UI |

### Files to Modify

| File | Change |
|---|---|
| `src/pages/AdminPage.jsx` | Replace Reports tab placeholder with `<ReportPanel />` |

### Component Specifications

#### `src/services/reportService.js`

```
Import db, collection, query, where, orderBy, getDocs from firebase/firestore

getDailyReport(date)
  - date: 'YYYY-MM-DD' string
  - Query: attendance where attendanceDate == date orderBy employeeName asc
  - Returns: array of attendance records

getWeeklyReport(startDate, endDate)
  - startDate, endDate: 'YYYY-MM-DD' strings
  - Query: attendance where attendanceDate >= startDate AND attendanceDate <= endDate
           orderBy attendanceDate asc
  - Returns: array of attendance records (can span multiple employees and days)

getMonthlyReport(year, month)
  - year: number (e.g. 2024), month: number (1-12)
  - Compute: firstDay = `${year}-${String(month).padStart(2,'0')}-01`
             lastDay = last day of that month formatted as YYYY-MM-DD
  - Query: same as getWeeklyReport with firstDay/lastDay
  - Returns: array of attendance records

getEmployeeSummaryReport(employeeName, startDate, endDate)
  - Query: attendance where employeeName == employeeName
           AND attendanceDate >= startDate AND attendanceDate <= endDate
           orderBy attendanceDate desc
  - Returns: array of attendance records for a single employee
```

#### `src/utils/exportUtils.js`

```
import * as XLSX from 'xlsx'
import Papa from 'papaparse'

flattenForExport(records)
  - Takes raw attendance record array
  - Maps each to: {
      'Employee Name': r.employeeName,
      'Team': r.teamName,
      'Date': r.attendanceDate,
      'Status': r.status,
      'Submitted At': formatDateTime(r.submittedAt),
      'Last Updated': formatDateTime(r.lastUpdatedAt),
      'Update Count': r.updatedCount ?? 1,
    }
  - Returns flattened array

exportToExcel(records, filename)
  - data = flattenForExport(records)
  - const ws = XLSX.utils.json_to_sheet(data)
  - const wb = XLSX.utils.book_new()
  - XLSX.utils.book_append_sheet(wb, ws, 'Attendance')
  - XLSX.writeFile(wb, `${filename}.xlsx`)

exportToCSV(records, filename)
  - data = flattenForExport(records)
  - const csv = Papa.unparse(data)
  - const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
  - const url = URL.createObjectURL(blob)
  - Create invisible <a> element, set href=url, download=`${filename}.csv`
  - Append to body, click, remove, URL.revokeObjectURL(url)
```

#### `src/components/admin/ReportPanel.jsx`

```
Local state:
  reportType ('daily' | 'weekly' | 'monthly' | 'summary') — default 'daily'
  dailyDate (string) — today's date
  weeklyStart (string) — current Monday
  monthlyYear (number) — current year
  monthlyMonth (number) — current month (1-12)
  summaryEmployee (object|null)
  summaryStart (string)
  summaryEnd (string)
  reportData (array) — results from service
  loading (boolean)
  error (string|null)
  hasGenerated (boolean)

Imports: reportService functions, exportToExcel, exportToCSV, useEmployees,
         EmployeeSearch, StatusBadge, formatDateForDisplay, formatDateTime,
         useReactTable and related from @tanstack/react-table

─── REPORT TYPE SELECTOR ───
4 toggle buttons in a button group:
  Daily | Weekly | Monthly | Employee Summary
  Active: bg-primary-600 text-white
  Inactive: bg-white text-gray-600 border hover:bg-gray-50
  Changing type resets reportData and hasGenerated

─── PARAMETERS SECTION (bg-white rounded-xl border p-4) ───
Shown conditionally by reportType:

  DAILY:
    <label>Select Date</label>
    <input type="date" value={dailyDate} onChange... />

  WEEKLY:
    <label>Week Start Date</label>
    <input type="date" value={weeklyStart} onChange... />
    Display calculated end date: weeklyEnd = add 6 days to weeklyStart
    Show: "Week: {formatDateForDisplay(weeklyStart)} to {formatDateForDisplay(weeklyEnd)}"

  MONTHLY:
    <label>Month</label>
    <select> with months January–December, value=monthlyMonth
    <select> with years (current year - 2 to current year + 1), value=monthlyYear

  EMPLOYEE SUMMARY:
    EmployeeSearch (employees from useEmployees, active only)
    From date + To date inputs

"Generate Report" button:
  - Disabled if params incomplete (no date, no employee for summary, etc.)
  - On click: call appropriate reportService function based on reportType
  - Sets reportData, hasGenerated, loading

─── REPORT RESULTS ───
Shown only after hasGenerated === true

If loading: LoadingSpinner

If reportData.length === 0:
  Empty state: "No attendance records found for the selected parameters."

Else:
  Results header:
    "{reportData.length} record(s) found"
    Export buttons (right-aligned):
      "Export Excel" button (Lucide FileSpreadsheet icon, green)
        — calls exportToExcel(reportData, filenameForType)
      "Export CSV" button (Lucide FileText icon, blue)
        — calls exportToCSV(reportData, filenameForType)

  Status summary mini-cards (1 row, showing counts):
    Show count of each status in the reportData
    Small colored chips: "Present: 12 | WFH: 5 | Leave: 2 | ..."

  TanStack Table:
    Columns: Employee Name, Team, Date, Status (StatusBadge), Last Updated
    getCoreRowModel + getSortedRowModel + getPaginationRowModel, pageSize: 20
    Sortable by: Employee Name, Date, Status

─── FILENAME CONVENTION ───
daily:   `attendance_daily_${dailyDate}`
weekly:  `attendance_weekly_${weeklyStart}_to_${weeklyEnd}`
monthly: `attendance_monthly_${monthlyYear}-${String(monthlyMonth).padStart(2,'0')}`
summary: `attendance_summary_${summaryEmployee?.name.replace(/\s+/g,'_')}_${summaryStart}_${summaryEnd}`
```

### Validation Logic
- "Generate Report" button is disabled when required parameters are missing
- For Employee Summary, employee must be selected before generating
- `weeklyEnd` is always auto-calculated as `weeklyStart + 6 days` using date-fns `addDays`
- Export buttons are disabled (greyed out) when `reportData.length === 0`
- Both Export Excel and Export CSV must use the flattened format with clean column headers

### Acceptance Criteria
- [ ] All 4 report types generate data from Firestore correctly
- [ ] Daily report shows all attendance records for the selected date
- [ ] Weekly report spans the correct 7-day range
- [ ] Monthly report shows all records for the selected month and year
- [ ] Employee Summary shows records for selected employee in date range
- [ ] "Export Excel" downloads a valid `.xlsx` file with correct headers
- [ ] "Export CSV" downloads a valid `.csv` file with correct headers
- [ ] Export buttons are disabled when no report data is present
- [ ] Status summary mini-cards correctly count statuses in the report data
- [ ] TanStack Table is sortable by Employee Name and Date columns

---

## PROMPT 8 — Layout, Navigation, App Wiring & Deployment

### Objective
Build the application shell: `Navbar`, `Layout`, `LoadingSpinner`, wire `App.jsx` with
all routes and providers, configure GitHub Actions CI/CD, and deploy to Firebase Hosting.

### Read First
Read `attendance-tracker-plan.md` Sub-Task 8 for full context.

### Files to Create

| File | Location | Purpose |
|---|---|---|
| `Navbar.jsx` | `src/components/layout/` | Responsive navigation bar |
| `Layout.jsx` | `src/components/layout/` | Page wrapper with Navbar |
| `LoadingSpinner.jsx` | `src/components/common/` | Reusable loading indicator |
| `App.jsx` | `src/` | Root router + providers |
| `main.jsx` | `src/` | Vite React entry point |
| `deploy.yml` | `.github/workflows/` | GitHub Actions CI/CD |
| `README.md` | root | Project documentation |

### Component Specifications

#### `src/components/common/LoadingSpinner.jsx`

```
Props: size ('sm'|'md'|'lg') — default 'md', message (string|null) — optional

Renders:
  <div className="flex flex-col items-center justify-center gap-2">
    <Loader2 className="animate-spin text-primary-600" size={sizeMap[size]} />
    {message && <p className="text-sm text-gray-500">{message}</p>}
  </div>

sizeMap: { sm: 16, md: 24, lg: 40 }
```

#### `src/components/layout/Navbar.jsx`

```
State: isMenuOpen (boolean) for mobile hamburger

Uses: useLocation from react-router-dom for active link detection
Uses: useNavigate for programmatic navigation

Structure:
  <nav className="bg-white border-b border-gray-200 sticky top-0 z-40 shadow-sm">
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="flex items-center justify-between h-16">

        LEFT: Logo + App Name
          <Link to="/" className="flex items-center gap-2">
            <CalendarCheck size={24} className="text-primary-600" />
            <span className="font-bold text-gray-900 text-lg">Team Attendance</span>
          </Link>

        RIGHT (Desktop — hidden on mobile):
          <div className="hidden md:flex items-center gap-1">
            {navLinks.map(link => (
              <NavLink key={link.to} to={link.to} label={link.label} icon={link.icon} />
            ))}
          </div>

        RIGHT (Mobile):
          <button onClick={() => setIsMenuOpen(!isMenuOpen)}>
            {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>

      Mobile menu (shown when isMenuOpen):
        <div className="md:hidden border-t border-gray-100 py-2">
          {navLinks.map(...NavLink in vertical stack)}
        </div>
    </div>
  </nav>

navLinks:
  { to: '/',          label: 'Mark Attendance', icon: 'ClipboardCheck' }
  { to: '/dashboard', label: 'Dashboard',       icon: 'LayoutDashboard' }
  { to: '/history',   label: 'History',         icon: 'History' }
  { to: '/admin',     label: 'Admin',           icon: 'Shield' }

NavLink styling:
  Active (location.pathname === to or startsWith for /admin):
    text-primary-600 bg-primary-50 font-medium
  Inactive:
    text-gray-600 hover:text-gray-900 hover:bg-gray-50
  Base: flex items-center gap-2 px-3 py-2 rounded-md text-sm transition-colors
```

#### `src/components/layout/Layout.jsx`

```
Props: children

Renders:
  <div className="min-h-screen bg-gray-50">
    <Navbar />
    <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
      {children}
    </main>
  </div>
```

#### `src/App.jsx`

```
Imports:
  BrowserRouter, Routes, Route from react-router-dom
  Toaster from react-hot-toast
  AppProvider from src/contexts/AppContext
  Layout from src/components/layout/Layout
  All 5 page components
  AdminGuard from src/components/admin/AdminGuard

Structure:
  <AppProvider>
    <BrowserRouter>
      <Layout>
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 3000,
            style: { fontFamily: 'Inter, sans-serif' },
            success: { style: { background: '#f0fdf4', border: '1px solid #bbf7d0', color: '#166534' } },
            error: { style: { background: '#fef2f2', border: '1px solid #fecaca', color: '#991b1b' } },
          }}
        />
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/history" element={<HistoryPage />} />
          <Route path="/admin" element={<AdminPinPage />} />
          <Route path="/admin/panel" element={
            <AdminGuard>
              <AdminPage />
            </AdminGuard>
          } />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Layout>
    </BrowserRouter>
  </AppProvider>
```

#### `src/main.jsx`

```jsx
import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import './index.css'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)
```

#### `.github/workflows/deploy.yml`

```yaml
name: Deploy to Firebase Hosting

on:
  push:
    branches:
      - main

jobs:
  build-and-deploy:
    name: Build and Deploy
    runs-on: ubuntu-latest

    steps:
      - name: Checkout repository
        uses: actions/checkout@v4

      - name: Setup Node.js
        uses: actions/setup-node@v4
        with:
          node-version: '20'
          cache: 'npm'

      - name: Install dependencies
        run: npm ci

      - name: Build application
        run: npm run build
        env:
          VITE_FIREBASE_API_KEY: ${{ secrets.VITE_FIREBASE_API_KEY }}
          VITE_FIREBASE_AUTH_DOMAIN: ${{ secrets.VITE_FIREBASE_AUTH_DOMAIN }}
          VITE_FIREBASE_PROJECT_ID: ${{ secrets.VITE_FIREBASE_PROJECT_ID }}
          VITE_FIREBASE_STORAGE_BUCKET: ${{ secrets.VITE_FIREBASE_STORAGE_BUCKET }}
          VITE_FIREBASE_MESSAGING_SENDER_ID: ${{ secrets.VITE_FIREBASE_MESSAGING_SENDER_ID }}
          VITE_FIREBASE_APP_ID: ${{ secrets.VITE_FIREBASE_APP_ID }}
          VITE_ADMIN_PIN: ${{ secrets.VITE_ADMIN_PIN }}

      - name: Deploy to Firebase Hosting
        uses: FirebaseExtended/action-hosting-deploy@v0
        with:
          repoToken: ${{ secrets.GITHUB_TOKEN }}
          firebaseServiceAccount: ${{ secrets.FIREBASE_SERVICE_ACCOUNT }}
          channelId: live
          projectId: ${{ secrets.VITE_FIREBASE_PROJECT_ID }}
```

#### GitHub Repository Secrets Required

Add the following secrets in: GitHub repo → Settings → Secrets and variables → Actions

```
VITE_FIREBASE_API_KEY
VITE_FIREBASE_AUTH_DOMAIN
VITE_FIREBASE_PROJECT_ID
VITE_FIREBASE_STORAGE_BUCKET
VITE_FIREBASE_MESSAGING_SENDER_ID
VITE_FIREBASE_APP_ID
VITE_ADMIN_PIN
FIREBASE_SERVICE_ACCOUNT    ← JSON service account key from Firebase Console
```

To get `FIREBASE_SERVICE_ACCOUNT`:
1. Go to Firebase Console → Project Settings → Service Accounts
2. Click "Generate new private key"
3. Copy the entire JSON content and paste as the secret value

#### `README.md`

Structure:
```
# Team Attendance Tracker

## Overview
Brief description of the application.

## Tech Stack
Table: Frontend, Backend, Database, Hosting, Styling, etc.

## Prerequisites
- Node.js 18+
- Firebase CLI: npm install -g firebase-tools
- A Firebase project with Firestore and Hosting enabled

## Local Development Setup
1. Clone the repository
2. npm install
3. cp .env.example .env
4. Fill in .env with your Firebase config values
5. npm run dev

## Firebase Project Setup
Step-by-step: create project, enable Firestore, enable Hosting, set region

## Deploy Firestore Rules and Indexes
firebase login
firebase use --add
firebase deploy --only firestore:rules,firestore:indexes

## Seed Employee Data
1. Download service account JSON from Firebase Console
2. Set GOOGLE_APPLICATION_CREDENTIALS=./service-account.json
3. node scripts/seedEmployees.js

## GitHub Actions Deployment
Steps to add all required secrets to GitHub repository

## Environment Variables
Table with all VITE_ variables, description, and example values

## Application Routes
Table: Route | Page | Description

## Admin Access
How to use the PIN, where it is set, how to change it

## Project Structure
Abbreviated directory tree with comments
```

### Final Manual Deployment (First Time)
```bash
npm run build
firebase login
firebase deploy
```

### Acceptance Criteria
- [ ] `Navbar` renders on all pages with correct active link highlighting
- [ ] Mobile hamburger menu works and shows/hides nav links
- [ ] All 5 routes load correct page components
- [ ] `AppContext.Provider` wraps all routes so context is available everywhere
- [ ] `<Toaster />` renders and shows toast notifications from any page
- [ ] `AdminGuard` at `/admin/panel` redirects to `/admin` if not authenticated
- [ ] `404` routes redirect to `/` via catch-all `path="*"` route
- [ ] `npm run build` completes with no errors
- [ ] `firebase deploy` deploys successfully and app loads on Firebase Hosting URL
- [ ] GitHub Actions workflow triggers on push to `main` and deploys successfully
- [ ] All `VITE_` env vars are correctly passed to the build via GitHub Actions secrets
- [ ] `README.md` provides complete setup and deployment instructions

---

## Implementation Order Summary

| Prompt | Depends On | Can Start When |
|---|---|---|
| Prompt 1 | Nothing | Immediately |
| Prompt 2 | Prompt 1 | Prompt 1 complete |
| Prompt 3 | Prompt 2 | Prompt 2 complete |
| Prompt 4 | Prompt 3 | Prompt 3 complete |
| Prompt 5 | Prompt 3 | Prompt 3 complete (parallel with 4) |
| Prompt 6 | Prompt 2 | Prompt 2 complete (parallel with 4/5) |
| Prompt 7 | Prompt 6 | Prompt 6 complete |
| Prompt 8 | All above | All modules complete |

## Cross-Cutting Conventions (All Prompts Must Follow)

1. **No Employee IDs in UI** — never render a Firestore document ID, `employeeId` field, or any internal ID to the user
2. **Tailwind only** — no separate `.css` files or inline `style={}` objects except for dynamic values that Tailwind cannot handle
3. **Error handling** — every async function that calls Firestore must be wrapped in try/catch; errors shown via `toast.error()`
4. **Loading states** — every async operation must set `loading: true` before start and `loading: false` in `finally`
5. **Firestore imports** — always import from `'firebase/firestore'`; never import the full Firebase SDK
6. **Date handling** — always use `getTodayDateString()` from `dateUtils.js`; never call `new Date().toISOString()` directly for date strings
7. **Status values** — always use string literals exactly as defined in `STATUS_OPTIONS` in `constants.js`; never hardcode status strings elsewhere
8. **Lucide icons** — import individually e.g. `import { CheckCircle, Home } from 'lucide-react'`; for dynamic icon loading use the namespace import pattern
9. **React Hot Toast** — place `<Toaster />` only once in `App.jsx`; use `toast.success()` and `toast.error()` everywhere else
10. **sessionStorage keys** — use exactly `'admin_authenticated'` (value `'true'`) and `'selectedEmployee'` (JSON string); no other keys
