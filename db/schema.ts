import { index, integer, primaryKey, sqliteTable, text, uniqueIndex } from "drizzle-orm/sqlite-core";

export const profiles = sqliteTable(
  "profiles",
  {
    userId: text("user_id").primaryKey(),
    email: text("email").notNull(),
    fullName: text("full_name").notNull(),
    role: text("role", { enum: ["teacher", "student"] }).notNull(),
    createdAt: text("created_at").notNull(),
  },
  (table) => [
    uniqueIndex("idx_profiles_email").on(table.email),
    index("idx_profiles_role").on(table.role),
  ],
);

export const classes = sqliteTable(
  "classes",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    teacherId: text("teacher_id").notNull().references(() => profiles.userId, { onDelete: "cascade" }),
    name: text("name").notNull(),
    level: text("level").notNull(),
    schedule: text("schedule").notNull(),
    description: text("description").notNull().default(""),
    createdAt: text("created_at").notNull(),
  },
  (table) => [index("idx_classes_teacher_id").on(table.teacherId)],
);

export const enrollments = sqliteTable(
  "enrollments",
  {
    classId: integer("class_id").notNull().references(() => classes.id, { onDelete: "cascade" }),
    studentId: text("student_id").notNull().references(() => profiles.userId, { onDelete: "cascade" }),
    assignedAt: text("assigned_at").notNull(),
  },
  (table) => [
    primaryKey({ columns: [table.classId, table.studentId] }),
    index("idx_enrollments_student_id").on(table.studentId),
  ],
);
