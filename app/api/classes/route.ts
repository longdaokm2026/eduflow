import { eq } from "drizzle-orm";
import { getChatGPTUser } from "../../chatgpt-auth";
import { getDb } from "../../../db";
import { classes, profiles } from "../../../db/schema";

export async function POST(request: Request) {
  const user = await getChatGPTUser();
  if (!user) return Response.json({ error: "Bạn cần đăng nhập trước." }, { status: 401 });
  const db = await getDb();
  const [profile] = await db.select().from(profiles).where(eq(profiles.userId, user.userId)).limit(1);
  if (profile?.role !== "teacher") return Response.json({ error: "Chỉ giáo viên được tạo lớp." }, { status: 403 });

  const body = await request.json() as { name?: string; level?: string; schedule?: string; description?: string };
  const name = body.name?.trim();
  const level = body.level?.trim();
  const schedule = body.schedule?.trim();
  if (!name || name.length > 80 || !level || level.length > 40 || !schedule || schedule.length > 100) return Response.json({ error: "Vui lòng nhập đầy đủ tên lớp, trình độ và lịch học." }, { status: 400 });

  await db.insert(classes).values({ teacherId: user.userId, name, level, schedule, description: body.description?.trim().slice(0, 240) ?? "", createdAt: new Date().toISOString() });
  return Response.json({ ok: true });
}
