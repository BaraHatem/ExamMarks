# 📝 Exam Marks — Mobile Computing Final Project (Lab 9)

- **Student name:** Baraa Hemaid
- **Student ID:** 22220088
- **Application name:** Exam Marks
- **Permission-based feature:** *Notes Camera*. On the Dashboard the user gives camera
  permission and takes a quick photo of the lecture board or their notes so they can read
  it later. The photo is only shown on the screen. It does **not** create or change any
  SQLite or Firestore record. If the permission is denied, the app shows a message, and if
  it is blocked permanently it shows an "Open Settings" button. The app does not crash.

## Idea
A student app for tracking my own exam marks on the phone (SQLite) and the study groups I
join, which are kept in the cloud (Firestore).

## Tabs
| Tab | File | What it does |
|-----|------|--------------|
| 1 My Marks | `src/app/index.jsx` | Reads the marks from SQLite and shows them with a grade (A–F) |
| 2 Manage | `src/app/manage.jsx` | Insert, update and delete marks in SQLite, with input validation |
| 3 Groups | `src/app/groups.jsx` | Insert, update and delete study groups in Firestore |
| 4 Dashboard | `src/app/dashboard.jsx` | Total exams and average mark, plus the Notes Camera |

Other files:
- `src/utils/marksStorage.jsx`: all SQLite code (create table, load, add, update, delete) and `validateMark()`
- `src/app/_layout.jsx`: the tabs, the SQLite provider and the anonymous Firebase sign-in
- `src/firebaseConfig.js`: Firebase setup (reads its keys from `.env`)
- `src/constants/theme.js`: app colors and the `getGrade()` helper

## Database structure

**SQLite: table `marks`** (database file `marks.db`)

| Column | Type | Example |
|--------|------|---------|
| id | INTEGER PRIMARY KEY AUTOINCREMENT | 1 |
| subject | TEXT | Mobile Computing |
| examType | TEXT (Quiz / Midterm / Final) | Midterm |
| mark | INTEGER (0–100) | 87 |
| hours | INTEGER (1–4 credit hours) | 3 |

**Firestore: collection `studyGroups`** (Firestore generates the document ID)

| Field | Type | Example |
|-------|------|---------|
| groupName | string | Code Masters |
| subject | string | Databases |
| members | number (2–50) | 4 |
| online | boolean | true |

## How to run
1. `npm install`
2. Copy `.env.example` to `.env` and fill in your Firebase web config.
   The `.env` file holds the keys and is **not** uploaded to GitHub.
3. In the Firebase console, enable **Authentication → Anonymous** and create a **Firestore database**.
4. Run `npx expo start` and scan the QR code with Expo Go.
