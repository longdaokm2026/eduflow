import { eq } from "drizzle-orm";
import { getChatGPTUser } from "../../chatgpt-auth";
import { getDb } from "../../../db";
import { profiles } from "../../../db/schema";

export async function POST(request: Request) {
  const user = await getChatGPTUser();
  if (!user) return Response.json({ error: "Bạn cần đăng nhập trước." }, { status: 401 });

  const body = await request.json() as { fullName?: string; role?: string };
  const fullName = body.fullName?.trim();
  if (!fullName || fullName.length < 2 || fullName.length > 80) return Response.json({ error: "Họ tên phải có từ 2 đến 80 ký tự." }, { status: 400 });
  if (body.role !== "teacher" && body.role !== "student") return Response.json({ error: "Vai trò không hợp lệ." }, { status: 400 });

  const db = await getDb();
  const [existing] = await db.select({ userId: profiles.userId }).from(profiles).where(eq(profiles.userId, user.userId)).limit(1);
  if (existing) return Response.json({ error: "Tài khoản EduFlow đã được đăng ký." }, { status: 409 });

  await db.insert(profiles).values({ userId: user.userId, email: user.email, fullName, role: body.role, createdAt: new Date().toISOString() });
  return Response.json({ ok: true });
}
