"use client";

import { useState } from "react";

const classes = [
  { name: "English 8A", students: 28, progress: 72, color: "coral" },
  { name: "IELTS Foundation", students: 18, progress: 58, color: "blue" },
  { name: "Speaking Club", students: 24, progress: 84, color: "green" },
];

const tasks = [
  { type: "Bài tập", title: "Past simple vs. present perfect", className: "English 8A", due: "Hôm nay, 20:00" },
  { type: "Kiểm tra", title: "Reading: Life in the future", className: "IELTS Foundation", due: "Ngày mai, 19:30" },
  { type: "Bài nói", title: "Describe your hometown", className: "Speaking Club", due: "25 tháng 8" },
];

export default function Home() {
  const [answer, setAnswer] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [showCreate, setShowCreate] = useState(false);

  function submitAnswer() {
    if (answer) setSubmitted(true);
  }

  return (
    <main className="app-shell">
      <aside className="sidebar">
        <div className="brand"><span>e</span> EduFlow</div>
        <nav aria-label="Điều hướng chính">
          <a className="nav-link active" href="#tong-quan">Tổng quan</a>
          <a className="nav-link" href="#lop-hoc">Lớp học</a>
          <a className="nav-link" href="#bai-hoc">Bài học</a>
          <a className="nav-link" href="#bai-tap">Bài tập</a>
          <a className="nav-link" href="#kiem-tra">Kiểm tra</a>
          <a className="nav-link" href="#hoc-vien">Học viên</a>
        </nav>
        <div className="sidebar-foot">
          <div className="avatar">LA</div>
          <div><strong>Cô Lan Anh</strong><small>Giáo viên</small></div>
        </div>
      </aside>

      <section className="workspace" id="tong-quan">
        <header className="topbar">
          <div>
            <p className="eyebrow">Thứ bảy, 22 tháng 8</p>
            <h1>Chào buổi sáng, cô Lan Anh!</h1>
          </div>
          <button className="primary-button" type="button" onClick={() => setShowCreate(true)}>+ Tạo nội dung mới</button>
        </header>

        <section className="hero-card">
          <div>
            <span className="pill">LỊCH DẠY TIẾP THEO</span>
            <h2>English 8A · Unit 4</h2>
            <p>Communication: My neighbourhood</p>
            <div className="hero-meta"><span>09:30 – 10:15</span><span>28 học viên</span></div>
          </div>
          <a className="secondary-button" href="#kiem-tra">Làm thử bài học</a>
        </section>

        <section id="lop-hoc">
          <div className="section-heading"><h2>Lớp học của tôi</h2><a href="#lop-hoc">Xem tất cả</a></div>
          <div className="class-grid">
            {classes.map((item) => (
              <article className={`class-card ${item.color}`} key={item.name}>
                <div className="class-icon">{item.name.slice(0, 2)}</div>
                <h3>{item.name}</h3>
                <p>{item.students} học viên</p>
                <div className="progress-label"><span>Tiến độ</span><strong>{item.progress}%</strong></div>
                <div className="progress"><i style={{ width: `${item.progress}%` }} /></div>
              </article>
            ))}
          </div>
        </section>

        <section className="bottom-grid" id="bai-tap">
          <div className="panel">
            <div className="section-heading"><h2>Sắp đến hạn</h2><a href="#bai-tap">Quản lý</a></div>
            <div className="task-list">
              {tasks.map((task) => (
                <article className="task-row" key={task.title}>
                  <div className="task-mark">{task.type.charAt(0)}</div>
                  <div className="task-copy"><span>{task.type} · {task.className}</span><strong>{task.title}</strong></div>
                  <time>{task.due}</time>
                </article>
              ))}
            </div>
          </div>

          <aside className="panel activity-panel">
            <div className="section-heading"><h2>Cần chấm</h2><span className="count-badge">12</span></div>
            <div className="score-ring"><strong>12</strong><span>bài nộp mới</span></div>
            <button className="outline-button" type="button">Bắt đầu chấm bài</button>
          </aside>
        </section>

        <section className="lesson-section" id="bai-hoc">
          <div className="section-heading"><div><p className="eyebrow">THƯ VIỆN NỘI DUNG</p><h2>Bài học mới nhất</h2></div><a href="#bai-hoc">+ Soạn bài học</a></div>
          <div className="lesson-grid">
            <article className="lesson-card"><span className="lesson-number">01</span><small>GRAMMAR · 35 PHÚT</small><h3>Present perfect: Experiences</h3><p>Giải thích ngắn, ví dụ thực tế và 8 câu luyện tập.</p><div><span>English 8A</span><strong>Đã xuất bản</strong></div></article>
            <article className="lesson-card blue-lesson"><span className="lesson-number">02</span><small>READING · 45 PHÚT</small><h3>A greener future</h3><p>Bài đọc B1 kèm từ vựng và câu hỏi đọc hiểu.</p><div><span>IELTS Foundation</span><strong>Bản nháp</strong></div></article>
            <article className="lesson-card coral-lesson"><span className="lesson-number">03</span><small>SPEAKING · 30 PHÚT</small><h3>My favourite place</h3><p>Gợi ý ý tưởng, từ vựng và bài ghi âm ngắn.</p><div><span>Speaking Club</span><strong>Đã xuất bản</strong></div></article>
          </div>
        </section>

        <section className="quiz-section" id="kiem-tra">
          <div className="quiz-intro">
            <p className="eyebrow">HỌC VIÊN LÀM TRỰC TIẾP</p>
            <h2>Kiểm tra nhanh: Present perfect</h2>
            <p>Đây là ví dụ trải nghiệm làm bài trên web. Hệ thống có thể chấm tự động và giải thích đáp án ngay sau khi nộp.</p>
            <div className="quiz-stats"><span><strong>5</strong> câu hỏi</span><span><strong>10</strong> phút</span><span><strong>1</strong> lượt làm</span></div>
          </div>
          <div className="quiz-card">
            <div className="question-meta"><span>Câu 1 / 5</span><span>2 điểm</span></div>
            <h3>Choose the correct answer.</h3>
            <p className="question">I ______ to Singapore three times.</p>
            <div className="answers" role="radiogroup" aria-label="Các đáp án">
              {["went", "have been", "am going", "was"].map((option, index) => {
                const letter = String.fromCharCode(65 + index);
                const isChosen = answer === option;
                const resultClass = submitted ? (option === "have been" ? "correct" : isChosen ? "wrong" : "") : "";
                return <button key={option} className={`${isChosen ? "chosen" : ""} ${resultClass}`} onClick={() => { if (!submitted) setAnswer(option); }} type="button"><span>{letter}</span>{option}</button>;
              })}
            </div>
            {submitted && <div className={`feedback ${answer === "have been" ? "success" : "error"}`}><strong>{answer === "have been" ? "Chính xác!" : "Chưa chính xác."}</strong> Present perfect được dùng cho trải nghiệm đã xảy ra, không nêu thời điểm cụ thể.</div>}
            <div className="quiz-actions">
              {submitted ? <button className="outline-button" type="button" onClick={() => { setAnswer(null); setSubmitted(false); }}>Làm lại</button> : <span>Chọn một đáp án để tiếp tục</span>}
              <button className="primary-button" type="button" disabled={!answer || submitted} onClick={submitAnswer}>Nộp đáp án</button>
            </div>
          </div>
        </section>
      </section>

      {showCreate && <div className="modal-backdrop" role="presentation" onMouseDown={() => setShowCreate(false)}><section className="create-modal" role="dialog" aria-modal="true" aria-labelledby="create-title" onMouseDown={(event) => event.stopPropagation()}><button className="modal-close" type="button" aria-label="Đóng" onClick={() => setShowCreate(false)}>×</button><p className="eyebrow">TẠO NỘI DUNG</p><h2 id="create-title">Bạn muốn soạn gì?</h2><p>Chọn loại nội dung để bắt đầu. Biểu mẫu soạn chi tiết sẽ được phát triển ở bước tiếp theo.</p><div className="create-options"><button type="button"><span>B</span><strong>Bài học</strong><small>Nội dung, video và tài liệu</small></button><button type="button"><span>T</span><strong>Bài tập</strong><small>Giao bài và đặt hạn nộp</small></button><button type="button"><span>K</span><strong>Kiểm tra</strong><small>Trắc nghiệm và tự chấm</small></button></div></section></div>}
    </main>
  );
}
