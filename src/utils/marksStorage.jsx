// All SQLite operations for the "marks" table are kept in this file.
// Each function receives "db" from useSQLiteContext() in the screen.

// Allowed exam types and credit hours
export const EXAM_TYPES = ["Quiz", "Midterm", "Final"];
export const HOURS = [1, 2, 3, 4];

// CREATE TABLE: Runs when the app opens (used by SQLiteProvider onInit)
export async function createDatabase(db) {
  await db.execAsync(`
    CREATE TABLE IF NOT EXISTS marks (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      subject TEXT NOT NULL,
      examType TEXT NOT NULL,
      mark INTEGER NOT NULL,
      hours INTEGER NOT NULL
    );
  `);
}

// READ: Load all marks from SQLite (newest first)
export async function loadMarks(db) {
  const marks = await db.getAllAsync(
    "SELECT * FROM marks ORDER BY id DESC"
  );

  return marks;
}

// CREATE: Insert a new mark
export async function addMark(db, mark) {
  await db.runAsync(
    "INSERT INTO marks (subject, examType, mark, hours) VALUES (?, ?, ?, ?)",
    mark.subject,
    mark.examType,
    mark.mark,
    mark.hours
  );
}

// UPDATE: Save changes to one mark using its id
export async function updateMark(db, id, mark) {
  await db.runAsync(
    `UPDATE marks
     SET subject = ?, examType = ?, mark = ?, hours = ?
     WHERE id = ?`,
    mark.subject,
    mark.examType,
    mark.mark,
    mark.hours,
    id
  );
}

// DELETE: Remove one mark using its id
export async function deleteMark(db, id) {
  await db.runAsync(
    "DELETE FROM marks WHERE id = ?",
    id
  );
}

// VALIDATION: Return an error message or null
export function validateMark(values) {
  const subject = values.subject.trim();
  const markText = values.mark.trim();
  const mark = Number(markText);

  // Required subject
  if (subject === "") {
    return "Please enter the subject name.";
  }

  // Check exam type
  if (!EXAM_TYPES.includes(values.examType)) {
    return "Please select a valid exam type.";
  }

  // Check mark
  if (
    markText === "" ||
    !Number.isInteger(mark) ||
    mark < 0 ||
    mark > 100
  ) {
    return "The mark must be a whole number from 0 to 100.";
  }

  // Check credit hours
  if (!HOURS.includes(values.hours)) {
    return "Please select valid credit hours.";
  }

  // No errors
  return null;
}
