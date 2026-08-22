import { and, eq } from "drizzle-orm";
import { getChatGPTUser } from "../../../chatgpt-auth";
import { getDb } from "../../../../db";
import { classes, enrollments, profiles } from "../../../../db/schema";

async function authorizeTeacher(classId: number, userId: string) {
  const db = await getDb();
  const [profile] = await db.select().from(profiles).where(eq(profiles.userId, userId)).limit(1);
  const [classroom] = await db.select().from(classes).where(and(eq(classes.id, classId), eq(classes.teacherId, userId))).limit(1);
  return { db, allowed: profile?.role === "teacher" && Boolean(classroom) };
}

export async function POST(request: Request) {
  const user = await getChatGPTUser();
  if (!user) return Response.json({ error: "Bạn cần đăng nhập trước." }, { status: 401 });
  const body = await request.json() as { classId?: number; studentId?: string };
  if (!Number.isInteger(body.classId) || !body.studentId) return Response.json({ error: "Thông tin xếp lớp không hợp lệ." }, { status: 400 });

  const { db, allowed } = await authorizeTeacher(body.classId!, user.userId);
  if (!allowed) return Response.json({ error: "Bạn không có quyền quản lý lớp này." }, { status: 403 });
  const [student] = await db.select().from(profiles).where(and(eq(profiles.userId, body.studentId), eq(profiles.role, "student"))).limit(1);
  if (!student) return Response.json({ error: "Không tìm thấy học sinh." }, { status: 404 });

  await db.insert(enrollments).values({ classId: body.classId!, studentId: body.studentId, assignedAt: new Date().toISOString() }).onConflictDoNothing();
  return Response.json({ ok: true });
}

export async function DELETE(request: Request) {
  const user = await getChatGPTUser();
  if (!user) return Response.json({ error: "Bạn cần đăng nhập trước." }, { status: 401 });
  const body = await request.json() as { classId?: number; studentId?: string };
  if (!Number.isInteger(body.classId) || !body.studentId) return Response.json({ error: "Thông tin xóa khỏi lớp không hợp lệ." }, { status: 400 });
  const { db, allowed } = await authorizeTeacher(body.classId!, user.userId);
  if (!allowed) return Response.json({ error: "Bạn không có quyền quản lý lớp này." }, { status: 403 });
  await db.delete(enrollments).where(and(eq(enrollments.classId, body.classId!), eq(enrollments.studentId, body.studentId)));
  return Response.json({ ok: true });
}
