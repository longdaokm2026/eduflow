import { desc, eq } from "drizzle-orm";
import { getChatGPTUser } from "../../chatgpt-auth";
import { getDb } from "../../../db";
import { classes, enrollments, profiles } from "../../../db/schema";

export async function GET() {
  const user = await getChatGPTUser();
  if (!user) return Response.json({ authenticated: false });

  const db = await getDb();
  const [profile] = await db.select().from(profiles).where(eq(profiles.userId, user.userId)).limit(1);
  if (!profile) return Response.json({ authenticated: true, user, profile: null });

  if (profile.role === "teacher") {
    const teacherClasses = await db.select().from(classes).where(eq(classes.teacherId, user.userId)).orderBy(desc(classes.id));
    const students = await db.select().from(profiles).where(eq(profiles.role, "student")).orderBy(profiles.fullName);
    const classroomData = await Promise.all(teacherClasses.map(async (classroom) => {
      const members = await db
        .select({ userId: profiles.userId, fullName: profiles.fullName, email: profiles.email, assignedAt: enrollments.assignedAt })
        .from(enrollments)
        .innerJoin(profiles, eq(enrollments.studentId, profiles.userId))
        .where(eq(enrollments.classId, classroom.id))
        .orderBy(profiles.fullName);
      return { ...classroom, members };
    }));
    return Response.json({ authenticated: true, user, profile, classes: classroomData, students });
  }

  const studentClasses = await db
    .select({ id: classes.id, name: classes.name, level: classes.level, schedule: classes.schedule, description: classes.description, teacherName: profiles.fullName })
    .from(enrollments)
    .innerJoin(classes, eq(enrollments.classId, classes.id))
    .innerJoin(profiles, eq(classes.teacherId, profiles.userId))
    .where(eq(enrollments.studentId, user.userId))
    .orderBy(classes.name);
  return Response.json({ authenticated: true, user, profile, classes: studentClasses });
}
