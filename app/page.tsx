"use client";

import { FormEvent, useCallback, useEffect, useMemo, useState } from "react";

type Profile = { userId: string; email: string; fullName: string; role: "teacher" | "student" };
type Student = { userId: string; email: string; fullName: string };
type Member = Student & { assignedAt: string };
type Classroom = { id: number; name: string; level: string; schedule: string; description: string; teacherName?: string; members?: Member[] };
type Session = { authenticated: boolean; user?: { email: string; displayName: string }; profile?: Profile | null; classes?: Classroom[]; students?: Student[] };

export default function Home() {
  const [session, setSession] = useState<Session | null>(null);
  const [error, setError] = useState("");

  const refresh = useCallback(async () => {
    setError("");
    try {
      const response = await fetch("/api/session", { cache: "no-store" });
      if (!response.ok) throw new Error("Không thể tải thông tin tài khoản.");
      setSession(await response.json() as Session);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Đã có lỗi xảy ra.");
    }
  }, []);

  useEffect(() => { void refresh(); }, [refresh]);

  if (error) return <StatusPage title="Chưa thể mở EduFlow" message={error} action={<button className="primary-button" onClick={() => void refresh()}>Thử lại</button>} />;
  if (!session) return <StatusPage title="Đang chuẩn bị lớp học…" message="EduFlow đang tải tài khoản và dữ liệu của bạn." />;
  if (!session.authenticated) return <WelcomePage />;
  if (!session.profile) return <RegistrationPage email={session.user?.email ?? ""} onComplete={refresh} />;
  if (session.profile.role === "teacher") return <TeacherDashboard session={session} refresh={refresh} />;
  return <StudentDashboard session={session} />;
}

function WelcomePage() {
  return (
    <main className="auth-page">
      <section className="auth-brand-panel">
        <div className="brand large-brand"><span>e</span> EduFlow</div>
        <div className="auth-copy">
          <p className="eyebrow">NỀN TẢNG QUẢN LÝ GIẢNG DẠY</p>
          <h1>Một lớp học tiếng Anh<br />gọn gàng, hiệu quả.</h1>
          <p>Giáo viên tạo lớp và quản lý học sinh. Học sinh nhận bài học, bài tập và kiểm tra ngay trên web.</p>
        </div>
        <div className="auth-highlights"><span>Quản lý lớp</span><span>Soạn bài tập</span><span>Kiểm tra trực tuyến</span></div>
      </section>
      <section className="auth-form-panel">
        <div className="auth-box">
          <p className="eyebrow">BẮT ĐẦU</p>
          <h2>Đăng nhập EduFlow</h2>
          <p>Bạn sẽ đăng nhập an toàn bằng tài khoản ChatGPT. EduFlow không lưu mật khẩu của bạn.</p>
          <a className="chatgpt-button" href="/signin-with-chatgpt?return_to=%2F">Tiếp tục với ChatGPT</a>
          <div className="auth-note"><strong>Lần đầu sử dụng?</strong> Sau khi đăng nhập, bạn sẽ chọn tài khoản giáo viên hoặc học sinh.</div>
        </div>
      </section>
    </main>
  );
}

function RegistrationPage({ email, onComplete }: { email: string; onComplete: () => Promise<void> }) {
  const [role, setRole] = useState<"teacher" | "student">("teacher");
  const [fullName, setFullName] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function register(event: FormEvent) {
    event.preventDefault(); setBusy(true); setError("");
    const response = await fetch("/api/register", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ fullName, role }) });
    const result = await response.json() as { error?: string };
    setBusy(false);
    if (!response.ok) return setError(result.error ?? "Không thể đăng ký tài khoản.");
    await onComplete();
  }

  return (
    <main className="onboarding-page">
      <section className="onboarding-card">
        <div className="brand dark-brand"><span>e</span> EduFlow</div>
        <p className="eyebrow">THIẾT LẬP TÀI KHOẢN</p><h1>Chào mừng bạn đến EduFlow</h1>
        <p className="onboarding-lead">Chọn vai trò phù hợp. Vai trò sẽ được cố định để bảo vệ dữ liệu lớp học.</p>
        <form onSubmit={register}>
          <label className="field-label">Họ và tên<input required minLength={2} maxLength={80} value={fullName} onChange={(event) => setFullName(event.target.value)} placeholder="Ví dụ: Nguyễn Minh Anh" /></label>
          <label className="field-label">Email<input disabled value={email} /></label>
          <fieldset className="role-picker"><legend>Bạn sử dụng EduFlow với vai trò</legend>
            <button type="button" className={role === "teacher" ? "selected" : ""} onClick={() => setRole("teacher")}><span>GV</span><strong>Giáo viên</strong><small>Tạo lớp và phân học sinh</small></button>
            <button type="button" className={role === "student" ? "selected" : ""} onClick={() => setRole("student")}><span>HS</span><strong>Học sinh</strong><small>Tham gia lớp được phân công</small></button>
          </fieldset>
          {error && <p className="form-error">{error}</p>}
          <button className="primary-button full-button" disabled={busy} type="submit">{busy ? "Đang tạo tài khoản…" : "Hoàn tất đăng ký"}</button>
        </form>
        <a className="signout-link" href="/signout-with-chatgpt?return_to=%2F">Đăng xuất</a>
      </section>
    </main>
  );
}

function TeacherDashboard({ session, refresh }: { session: Session; refresh: () => Promise<void> }) {
  const profile = session.profile!;
  const classrooms = session.classes ?? [];
  const students = session.students ?? [];
  const [showCreate, setShowCreate] = useState(false);
  const [activeClass, setActiveClass] = useState<Classroom | null>(null);
  const assignedIds = useMemo(() => new Set(activeClass?.members?.map((member) => member.userId) ?? []), [activeClass]);

  async function assign(studentId: string, remove = false) {
    if (!activeClass) return;
    const response = await fetch("/api/classes/assign", { method: remove ? "DELETE" : "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ classId: activeClass.id, studentId }) });
    if (response.ok) { await refresh(); setActiveClass(null); }
  }

  return (
    <DashboardShell profile={profile} active="classes">
      <header className="topbar teacher-topbar"><div><p className="eyebrow">KHÔNG GIAN GIÁO VIÊN</p><h1>Chào {profile.fullName}</h1><p className="page-subtitle">Tạo lớp, theo dõi sĩ số và xếp học sinh vào đúng lớp.</p></div><button className="primary-button" onClick={() => setShowCreate(true)}>+ Tạo lớp mới</button></header>
      <section className="summary-grid"><SummaryCard value={classrooms.length} label="Lớp đang quản lý" tone="green" /><SummaryCard value={students.length} label="Học sinh đã đăng ký" tone="blue" /><SummaryCard value={classrooms.reduce((sum, item) => sum + (item.members?.length ?? 0), 0)} label="Lượt xếp lớp" tone="coral" /></section>
      <section className="management-section" id="lop-hoc"><div className="section-heading"><div><p className="eyebrow">QUẢN LÝ LỚP</p><h2>Lớp học của tôi</h2></div><span className="subtle-copy">{classrooms.length} lớp</span></div>
        {classrooms.length === 0 ? <EmptyState title="Chưa có lớp học" message="Tạo lớp đầu tiên để bắt đầu xếp học sinh." action={<button className="primary-button" onClick={() => setShowCreate(true)}>Tạo lớp đầu tiên</button>} /> : <div className="teacher-class-grid">{classrooms.map((classroom, index) => <article className={`teacher-class-card tone-${index % 3}`} key={classroom.id}><div className="class-card-top"><span>{classroom.level}</span><strong>{classroom.members?.length ?? 0} học sinh</strong></div><h3>{classroom.name}</h3><p>{classroom.description || "Lớp học tiếng Anh"}</p><div className="class-schedule">{classroom.schedule}</div><div className="member-stack">{classroom.members?.slice(0, 4).map((member) => <span title={member.fullName} key={member.userId}>{initials(member.fullName)}</span>)}{(classroom.members?.length ?? 0) > 4 && <span>+{(classroom.members?.length ?? 0) - 4}</span>}</div><button className="outline-button manage-button" onClick={() => setActiveClass(classroom)}>Quản lý học sinh</button></article>)}</div>}
      </section>
      <section className="student-directory" id="hoc-vien"><div className="section-heading"><div><p className="eyebrow">DANH SÁCH CHỜ</p><h2>Học sinh đã đăng ký</h2></div><span className="subtle-copy">Sẵn sàng để xếp lớp</span></div>{students.length === 0 ? <EmptyState title="Chưa có học sinh" message="Học sinh sẽ xuất hiện tại đây sau khi đăng ký tài khoản EduFlow." /> : <div className="student-table">{students.map((student) => <div className="student-table-row" key={student.userId}><div className="avatar student-avatar">{initials(student.fullName)}</div><div><strong>{student.fullName}</strong><small>{student.email}</small></div><span>{classrooms.filter((item) => item.members?.some((member) => member.userId === student.userId)).length} lớp</span></div>)}</div>}</section>
      {showCreate && <CreateClassModal close={() => setShowCreate(false)} complete={async () => { setShowCreate(false); await refresh(); }} />}
      {activeClass && <ManageStudentsModal classroom={activeClass} students={students} assignedIds={assignedIds} close={() => setActiveClass(null)} assign={assign} />}
    </DashboardShell>
  );
}

function StudentDashboard({ session }: { session: Session }) {
  const profile = session.profile!; const classrooms = session.classes ?? [];
  return <DashboardShell profile={profile} active="classes"><header className="topbar"><div><p className="eyebrow">KHÔNG GIAN HỌC SINH</p><h1>Xin chào, {profile.fullName}</h1><p className="page-subtitle">Các lớp giáo viên đã xếp cho bạn sẽ xuất hiện tại đây.</p></div></header><section className="student-hero"><div><span className="pill">LỚP HỌC CỦA BẠN</span><h2>{classrooms.length > 0 ? `Bạn đang tham gia ${classrooms.length} lớp` : "Đang chờ giáo viên xếp lớp"}</h2><p>{classrooms.length > 0 ? "Mở lớp để theo dõi lịch học và nội dung mới." : "Tài khoản của bạn đã sẵn sàng. Giáo viên sẽ thêm bạn vào lớp phù hợp."}</p></div><div className="student-hero-mark">{classrooms.length}</div></section><section className="management-section"><div className="section-heading"><h2>Lớp học của tôi</h2></div>{classrooms.length === 0 ? <EmptyState title="Chưa được xếp lớp" message="Bạn không cần nhập mã lớp. Giáo viên sẽ trực tiếp thêm tài khoản của bạn." /> : <div className="student-class-list">{classrooms.map((classroom) => <article key={classroom.id}><div className="class-icon">{classroom.name.slice(0, 2)}</div><div><span>{classroom.level}</span><h3>{classroom.name}</h3><p>Giáo viên: {classroom.teacherName}</p></div><strong>{classroom.schedule}</strong></article>)}</div>}</section></DashboardShell>;
}

function DashboardShell({ profile, active, children }: { profile: Profile; active: string; children: React.ReactNode }) {
  return <main className="app-shell"><aside className="sidebar"><div className="brand"><span>e</span> EduFlow</div><nav aria-label="Điều hướng chính"><a className="nav-link" href="#tong-quan">Tổng quan</a><a className={`nav-link ${active === "classes" ? "active" : ""}`} href="#lop-hoc">Lớp học</a><a className="nav-link" href="#bai-hoc">Bài học</a><a className="nav-link" href="#bai-tap">Bài tập</a><a className="nav-link" href="#kiem-tra">Kiểm tra</a>{profile.role === "teacher" && <a className="nav-link" href="#hoc-vien">Học viên</a>}</nav><div className="sidebar-foot"><div className="avatar">{initials(profile.fullName)}</div><div><strong>{profile.fullName}</strong><small>{profile.role === "teacher" ? "Giáo viên" : "Học sinh"}</small></div></div><a className="sidebar-signout" href="/signout-with-chatgpt?return_to=%2F">Đăng xuất</a></aside><section className="workspace" id="tong-quan">{children}</section></main>;
}

function CreateClassModal({ close, complete }: { close: () => void; complete: () => Promise<void> }) {
  const [busy, setBusy] = useState(false); const [error, setError] = useState("");
  async function submit(event: FormEvent<HTMLFormElement>) { event.preventDefault(); setBusy(true); setError(""); const data = new FormData(event.currentTarget); const response = await fetch("/api/classes", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(Object.fromEntries(data)) }); const result = await response.json() as { error?: string }; setBusy(false); if (!response.ok) return setError(result.error ?? "Không thể tạo lớp."); await complete(); }
  return <Modal close={close}><p className="eyebrow">LỚP HỌC MỚI</p><h2>Tạo lớp học</h2><p>Nhập thông tin cơ bản. Bạn có thể xếp học sinh ngay sau khi tạo.</p><form className="modal-form" onSubmit={submit}><label className="field-label">Tên lớp<input name="name" required maxLength={80} placeholder="Ví dụ: English 8A" /></label><div className="form-columns"><label className="field-label">Trình độ<input name="level" required maxLength={40} placeholder="A2, B1, IELTS…" /></label><label className="field-label">Lịch học<input name="schedule" required maxLength={100} placeholder="Thứ 3 · 19:30" /></label></div><label className="field-label">Mô tả<textarea name="description" maxLength={240} placeholder="Mục tiêu hoặc nội dung chính của lớp" /></label>{error && <p className="form-error">{error}</p>}<button className="primary-button full-button" disabled={busy}>{busy ? "Đang tạo…" : "Tạo lớp học"}</button></form></Modal>;
}

function ManageStudentsModal({ classroom, students, assignedIds, close, assign }: { classroom: Classroom; students: Student[]; assignedIds: Set<string>; close: () => void; assign: (id: string, remove?: boolean) => Promise<void> }) {
  const [search, setSearch] = useState(""); const filtered = students.filter((student) => `${student.fullName} ${student.email}`.toLowerCase().includes(search.toLowerCase()));
  return <Modal close={close} wide><p className="eyebrow">XẾP HỌC SINH</p><h2>{classroom.name}</h2><p>Thêm hoặc xóa học sinh khỏi lớp. Thay đổi được lưu ngay lập tức.</p><input className="student-search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Tìm theo tên hoặc email…" /><div className="assign-list">{filtered.length === 0 ? <p className="empty-list-copy">Không tìm thấy học sinh phù hợp.</p> : filtered.map((student) => { const assigned = assignedIds.has(student.userId); return <div key={student.userId}><div className="avatar student-avatar">{initials(student.fullName)}</div><div><strong>{student.fullName}</strong><small>{student.email}</small></div><button className={assigned ? "remove-student" : "add-student"} onClick={() => void assign(student.userId, assigned)}>{assigned ? "Xóa khỏi lớp" : "+ Thêm vào lớp"}</button></div>; })}</div></Modal>;
}

function Modal({ close, wide, children }: { close: () => void; wide?: boolean; children: React.ReactNode }) { return <div className="modal-backdrop" onMouseDown={close}><section className={`create-modal ${wide ? "wide-modal" : ""}`} role="dialog" aria-modal="true" onMouseDown={(event) => event.stopPropagation()}><button className="modal-close" aria-label="Đóng" onClick={close}>×</button>{children}</section></div>; }
function SummaryCard({ value, label, tone }: { value: number; label: string; tone: string }) { return <article className={`summary-card ${tone}`}><strong>{value}</strong><span>{label}</span></article>; }
function EmptyState({ title, message, action }: { title: string; message: string; action?: React.ReactNode }) { return <div className="empty-state"><div className="empty-mark">e</div><h3>{title}</h3><p>{message}</p>{action}</div>; }
function StatusPage({ title, message, action }: { title: string; message: string; action?: React.ReactNode }) { return <main className="status-page"><div className="brand dark-brand"><span>e</span> EduFlow</div><h1>{title}</h1><p>{message}</p>{action}</main>; }
function initials(name: string) { return name.split(/\s+/).filter(Boolean).slice(-2).map((part) => part[0]).join("").toUpperCase(); }
