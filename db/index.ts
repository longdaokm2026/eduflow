import { env } from "cloudflare:workers";
import { drizzle } from "drizzle-orm/d1";
import * as schema from "./schema";

let schemaReady: Promise<void> | null = null;

export async function getDb() {
  if (!env.DB) throw new Error("Cloudflare D1 binding `DB` is unavailable.");
  schemaReady ??= ensureSchema(env.DB);
  await schemaReady;
  return drizzle(env.DB, { schema });
}

async function ensureSchema(db: D1Database) {
  await db.batch([
    db.prepare(`CREATE TABLE IF NOT EXISTS profiles (
      user_id TEXT PRIMARY KEY NOT NULL,
      email TEXT NOT NULL,
      full_name TEXT NOT NULL,
      role TEXT NOT NULL CHECK (role IN ('teacher', 'student')),
      created_at TEXT NOT NULL
    )`),
    db.prepare("CREATE UNIQUE INDEX IF NOT EXISTS idx_profiles_email ON profiles(email)"),
    db.prepare("CREATE INDEX IF NOT EXISTS idx_profiles_role ON profiles(role)"),
    db.prepare(`CREATE TABLE IF NOT EXISTS classes (
      id INTEGER PRIMARY KEY AUTOINCREMENT NOT NULL,
      teacher_id TEXT NOT NULL REFERENCES profiles(user_id) ON DELETE CASCADE,
      name TEXT NOT NULL,
      level TEXT NOT NULL,
      schedule TEXT NOT NULL,
      description TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL
    )`),
    db.prepare("CREATE INDEX IF NOT EXISTS idx_classes_teacher_id ON classes(teacher_id)"),
    db.prepare(`CREATE TABLE IF NOT EXISTS enrollments (
      class_id INTEGER NOT NULL REFERENCES classes(id) ON DELETE CASCADE,
      student_id TEXT NOT NULL REFERENCES profiles(user_id) ON DELETE CASCADE,
      assigned_at TEXT NOT NULL,
      PRIMARY KEY (class_id, student_id)
    )`),
    db.prepare("CREATE INDEX IF NOT EXISTS idx_enrollments_student_id ON enrollments(student_id)"),
  ]);
  await db.prepare("PRAGMA optimize").run();
}
