import React, { useState, useEffect } from "react";

const STORAGE_KEY = "gpc_ganderbal_attendance_v1";

const INITIAL_STUDENTS = [
  { id: "240323", name: "Shafkat Rashid (Group Head)", role: "Student", present: 42, total: 48, marks: { os: 26, dbms: 27, cn: 25 } },
  { id: "240331", name: "Sabeel Hassan", role: "Student", present: 40, total: 48, marks: { os: 24, dbms: 25, cn: 23 } },
  { id: "240321", name: "Salman Bhat", role: "Student", present: 38, total: 48, marks: { os: 22, dbms: 24, cn: 24 } },
  { id: "240332", name: "Mubashir Khursheed", role: "Student", present: 44, total: 48, marks: { os: 28, dbms: 26, cn: 27 } },
  { id: "240333", name: "Mehraan Showkeen", role: "Student", present: 36, total: 48, marks: { os: 21, dbms: 23, cn: 22 } },
  { id: "240334", name: "Mohsin Ali", role: "Student", present: 41, total: 48, marks: { os: 25, dbms: 24, cn: 26 } },
  { id: "240301", name: "Mehak Farooq", role: "Student", present: 45, total: 48, marks: { os: 29, dbms: 28, cn: 27 } },
];

const INITIAL_LEAVES = [
  { id: 1, roll: "240321", name: "Salman Bhat", reason: "Family medical appointment", status: "Pending" },
  { id: 2, roll: "240333", name: "Mehraan Showkeen", reason: "District sports trials", status: "Approved" },
];

const INITIAL_FEEDBACK = [
  { id: 1, text: "Lab sessions on Linux and DBMS are very clear; extra practical hours before finals would help." },
];

function getGrade(avg) {
  if (avg >= 26) return "A+";
  if (avg >= 23) return "A";
  if (avg >= 20) return "B";
  return "C";
}

export default function App() {
  const [role, setRole] = useState("Student");
  const [activeTab, setActiveTab] = useState("dashboard");
  const [selectedStudentId, setSelectedStudentId] = useState("240323");

  const [students, setStudents] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) return JSON.parse(saved).students || INITIAL_STUDENTS;
    } catch (_) {}
    return INITIAL_STUDENTS;
  });

  const [leaves, setLeaves] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) return JSON.parse(saved).leaves || INITIAL_LEAVES;
    } catch (_) {}
    return INITIAL_LEAVES;
  });

  const [feedback, setFeedback] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) return JSON.parse(saved).feedback || INITIAL_FEEDBACK;
    } catch (_) {}
    return INITIAL_FEEDBACK;
  });

  const [draftMarks, setDraftMarks] = useState({});
  const [leaveReason, setLeaveReason] = useState("");
  const [feedbackText, setFeedbackText] = useState("");
  const [toast, setToast] = useState("");

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ students, leaves, feedback })
      );
    } catch (_) {}
  }, [students, leaves, feedback]);

  const notify = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(""), 2600);
  };

  const markAttendance = (id, isPresent) => {
    setStudents((prev) =>
      prev.map((s) =>
        s.id === id
          ? {
              ...s,
              present: isPresent ? s.present + 1 : s.present,
              total: s.total + 1,
            }
          : s
      )
    );
    notify(isPresent ? `Marked present (${id})` : `Marked absent (${id})`);
  };

  const saveMarks = (id) => {
    const patch = draftMarks[id];
    if (!patch) return;
    setStudents((prev) =>
      prev.map((s) =>
        s.id === id
          ? {
              ...s,
              marks: {
                os: Number(patch.os ?? s.marks.os),
                dbms: Number(patch.dbms ?? s.marks.dbms),
                cn: Number(patch.cn ?? s.marks.cn),
              },
            }
          : s
      )
    );
    notify(`Updated internal marks for ${id}`);
  };

  const submitLeave = (e) => {
    e.preventDefault();
    if (!leaveReason.trim()) return;
    const current = students.find((s) => s.id === selectedStudentId) || students[0];
    setLeaves((prev) => [
      {
        id: Date.now(),
        roll: current.id,
        name: current.name,
        reason: leaveReason.trim(),
        status: "Pending",
      },
      ...prev,
    ]);
    setLeaveReason("");
    notify("Leave request submitted");
  };

  const updateLeaveStatus = (id, status) => {
    setLeaves((prev) =>
      prev.map((l) => (l.id === id ? { ...l, status } : l))
    );
    notify(`Leave ${status.toLowerCase()}`);
  };

  const submitFeedback = (e) => {
    e.preventDefault();
    if (!feedbackText.trim()) return;
    setFeedback((prev) => [{ id: Date.now(), text: feedbackText.trim() }, ...prev]);
    setFeedbackText("");
    notify("Anonymous feedback saved");
  };

  const resetDemoData = () => {
    setStudents(INITIAL_STUDENTS);
    setLeaves(INITIAL_LEAVES);
    setFeedback(INITIAL_FEEDBACK);
    localStorage.removeItem(STORAGE_KEY);
    notify("Reset to initial Group 3 dataset");
  };

  const avgAttendance = (
    students.reduce((acc, s) => acc + (s.present / Math.max(s.total, 1)) * 100, 0) /
    students.length
  ).toFixed(1);

  const activeStudent = students.find((s) => s.id === selectedStudentId) || students[0];

  return (
    <div style={styles.page}>
      <header style={styles.header}>
        <div>
          <div style={styles.badge}>GPC GANDERBAL • COMPUTER ENG • SEM 5</div>
          <h1 style={styles.title}>Online Attendance Management System</h1>
          <p style={styles.subtitle}>
            Group 3 (Head: Shafkat Rashid) • Supervisor: Tabasum Mam
          </p>
        </div>
        <div style={styles.roleGroup}>
          {["Student", "Teacher", "Admin"].map((r) => (
            <button
              key={r}
              onClick={() => setRole(r)}
              style={{
                ...styles.roleBtn,
                ...(role === r ? styles.roleBtnActive : {}),
              }}
            >
              {r}
            </button>
          ))}
        </div>
      </header>

      {toast && <div style={styles.toast}>{toast}</div>}

      <nav style={styles.nav}>
        {[
          ["dashboard", "Dashboard"],
          ["attendance", "Attendance"],
          ["marks", "Marks & Grading"],
          ["leaves", "Leave Requests"],
          ["feedback", "Anonymous Feedback"],
        ].map(([key, label]) => (
          <button
            key={key}
            onClick={() => setActiveTab(key)}
            style={{
              ...styles.navBtn,
              ...(activeTab === key ? styles.navBtnActive : {}),
            }}
          >
            {label}
          </button>
        ))}
      </nav>

      <main style={styles.container}>
        {activeTab === "dashboard" && (
          <>
            <section style={styles.statsGrid}>
              <div style={styles.card}>
                <div style={styles.cardLabel}>Group Strength</div>
                <div style={styles.cardValue}>{students.length} Students</div>
              </div>
              <div style={styles.card}>
                <div style={styles.cardLabel}>Average Attendance</div>
                <div style={{ ...styles.cardValue, color: "#10b981" }}>{avgAttendance}%</div>
              </div>
              <div style={styles.card}>
                <div style={styles.cardLabel}>Pending Leaves</div>
                <div style={{ ...styles.cardValue, color: "#f59e0b" }}>
                  {leaves.filter((l) => l.status === "Pending").length}
                </div>
              </div>
            </section>

            <section style={styles.card}>
              <h2 style={styles.sectionTitle}>Student Overview</h2>
              <div style={styles.tableWrap}>
                <table style={styles.table}>
                  <thead>
                    <tr>
                      <th style={styles.th}>Roll No</th>
                      <th style={styles.th}>Name</th>
                      <th style={styles.th}>Attendance</th>
                      <th style={styles.th}>Internal Avg (/30)</th>
                      <th style={styles.th}>Grade</th>
                    </tr>
                  </thead>
                  <tbody>
                    {students.map((s) => {
                      const pct = ((s.present / Math.max(s.total, 1)) * 100).toFixed(1);
                      const avg = (s.marks.os + s.marks.dbms + s.marks.cn) / 3;
                      return (
                        <tr key={s.id}>
                          <td style={styles.td}>{s.id}</td>
                          <td style={styles.td}>{s.name}</td>
                          <td style={styles.td}>
                            <span style={{ color: pct >= 75 ? "#10b981" : "#f59e0b", fontWeight: 600 }}>
                              {pct}% ({s.present}/{s.total})
                            </span>
                          </td>
                          <td style={styles.td}>{avg.toFixed(1)}</td>
                          <td style={styles.td}>{getGrade(avg)}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </section>
          </>
        )}

        {activeTab === "attendance" && (
          <section style={styles.card}>
            <h2 style={styles.sectionTitle}>Daily Attendance Marking</h2>
            {role === "Student" && (
              <p style={styles.hint}>Switch to Teacher or Admin above to mark new attendance.</p>
            )}
            {students.map((s) => {
              const pct = ((s.present / Math.max(s.total, 1)) * 100).toFixed(1);
              return (
                <div key={s.id} style={styles.rowItem}>
                  <div>
                    <strong>{s.name}</strong> <span style={styles.muted}>({s.id})</span>
                    <div style={styles.muted}>Current: {pct}%</div>
                  </div>
                  {role !== "Student" && (
                    <div style={styles.actions}>
                      <button style={styles.btnEmerald} onClick={() => markAttendance(s.id, true)}>
                        Present
                      </button>
                      <button style={styles.btnAmber} onClick={() => markAttendance(s.id, false)}>
                        Absent
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </section>
        )}

        {activeTab === "marks" && (
          <section style={styles.card}>
            <h2 style={styles.sectionTitle}>Internal Marks & Grading (Out of 30)</h2>
            {students.map((s) => {
              const draft = draftMarks[s.id] || s.marks;
              const avg = (Number(draft.os) + Number(draft.dbms) + Number(draft.cn)) / 3;
              return (
                <div key={s.id} style={styles.rowItem}>
                  <div>
                    <strong>{s.name}</strong> <span style={styles.muted}>({s.id})</span>
                    <div style={styles.muted}>
                      Avg: {avg.toFixed(1)} • Grade:{" "}
                      <strong style={{ color: "#10b981" }}>{getGrade(avg)}</strong>
                    </div>
                  </div>
                  <div style={styles.marksInputs}>
                    {["os", "dbms", "cn"].map((subj) => (
                      <label key={subj} style={styles.miniLabel}>
                        {subj.toUpperCase()}
                        <input
                          type="number"
                          min="0"
                          max="30"
                          disabled={role === "Student"}
                          value={draft[subj]}
                          onChange={(e) =>
                            setDraftMarks((prev) => ({
                              ...prev,
                              [s.id]: { ...draft, [subj]: e.target.value },
                            }))
                          }
                          style={styles.numInput}
                        />
                      </label>
                    ))}
                    {role !== "Student" && (
                      <button style={styles.btnEmerald} onClick={() => saveMarks(s.id)}>
                        Save
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </section>
        )}

        {activeTab === "leaves" && (
          <section style={styles.card}>
            <h2 style={styles.sectionTitle}>Leave Request Workflow</h2>
            <form onSubmit={submitLeave} style={styles.formRow}>
              <select
                value={selectedStudentId}
                onChange={(e) => setSelectedStudentId(e.target.value)}
                style={styles.select}
              >
                {students.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.id} — {s.name}
                  </option>
                ))}
              </select>
              <input
                type="text"
                placeholder="Reason for leave..."
                value={leaveReason}
                onChange={(e) => setLeaveReason(e.target.value)}
                style={styles.input}
              />
              <button type="submit" style={styles.btnEmerald}>
                Submit
              </button>
            </form>

            {leaves.map((l) => (
              <div key={l.id} style={styles.rowItem}>
                <div>
                  <strong>{l.name}</strong> ({l.roll}) — {l.reason}
                </div>
                <div style={styles.actions}>
                  <span style={{ color: l.status === "Approved" ? "#10b981" : "#f59e0b", fontWeight: 600 }}>
                    {l.status}
                  </span>
                  {role !== "Student" && l.status === "Pending" && (
                    <>
                      <button style={styles.btnEmerald} onClick={() => updateLeaveStatus(l.id, "Approved")}>
                        Approve
                      </button>
                      <button style={styles.btnAmber} onClick={() => updateLeaveStatus(l.id, "Rejected")}>
                        Reject
                      </button>
                    </>
                  )}
                </div>
              </div>
            ))}
          </section>
        )}

        {activeTab === "feedback" && (
          <section style={styles.card}>
            <h2 style={styles.sectionTitle}>Anonymous Student Feedback</h2>
            <form onSubmit={submitFeedback} style={styles.formRow}>
              <input
                type="text"
                placeholder="Share anonymous academic feedback..."
                value={feedbackText}
                onChange={(e) => setFeedbackText(e.target.value)}
                style={styles.input}
              />
              <button type="submit" style={styles.btnEmerald}>
                Post
              </button>
            </form>
            {feedback.map((f) => (
              <div key={f.id} style={styles.rowItem}>
                <span>{f.text}</span>
              </div>
            ))}
          </section>
        )}

        {role === "Admin" && (
          <div style={styles.adminBar}>
            <span style={styles.muted}>Active profile: {activeStudent.name}</span>
            <button style={styles.btnAmber} onClick={resetDemoData}>
              Reset Storage Data
            </button>
          </div>
        )}
      </main>
    </div>
  );
}

const styles = {
  page: {
    minHeight: "100vh",
    background: "#111315",
    color: "#f3f4f6",
    fontFamily: "system-ui, -apple-system, sans-serif",
    paddingBottom: 40,
  },
  header: {
    display: "flex",
    flexWrap: "wrap",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 16,
    padding: "20px 24px",
    borderBottom: "1px solid #262b30",
    background: "#16191d",
  },
  badge: {
    display: "inline-block",
    fontSize: 11,
    letterSpacing: 1,
    color: "#10b981",
    border: "1px solid #10b98155",
    padding: "3px 8px",
    borderRadius: 6,
    marginBottom: 6,
  },
  title: { margin: 0, fontSize: 22 },
  subtitle: { margin: "4px 0 0", color: "#9ca3af", fontSize: 13 },
  roleGroup: { display: "flex", gap: 8 },
  roleBtn: {
    padding: "8px 14px",
    borderRadius: 8,
    border: "1px solid #32383e",
    background: "#1c2025",
    color: "#d1d5db",
    cursor: "pointer",
  },
  roleBtnActive: {
    background: "#10b981",
    color: "#0b1410",
    borderColor: "#10b981",
    fontWeight: 700,
  },
  nav: {
    display: "flex",
    flexWrap: "wrap",
    gap: 8,
    padding: "12px 24px",
    background: "#14171a",
    borderBottom: "1px solid #22272c",
  },
  navBtn: {
    padding: "8px 12px",
    borderRadius: 8,
    border: "none",
    background: "transparent",
    color: "#9ca3af",
    cursor: "pointer",
  },
  navBtnActive: {
    background: "#22282e",
    color: "#f59e0b",
    fontWeight: 600,
  },
  container: { maxWidth: 1020, margin: "24px auto", padding: "0 16px" },
  statsGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
    gap: 14,
    marginBottom: 18,
  },
  card: {
    background: "#181c20",
    border: "1px solid #2a3036",
    borderRadius: 12,
    padding: 18,
    marginBottom: 16,
  },
  cardLabel: { fontSize: 12, color: "#9ca3af", textTransform: "uppercase" },
  cardValue: { fontSize: 26, fontWeight: 700, marginTop: 6 },
  sectionTitle: { margin: "0 0 14px", fontSize: 17 },
  tableWrap: { overflowX: "auto" },
  table: { width: "100%", borderCollapse: "collapse" },
  th: { textAlign: "left", padding: 10, borderBottom: "1px solid #2b3138", color: "#9ca3af", fontSize: 13 },
  td: { padding: 10, borderBottom: "1px solid #22272d", fontSize: 14 },
  rowItem: {
    display: "flex",
    flexWrap: "wrap",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 12,
    padding: "12px 0",
    borderBottom: "1px solid #252b31",
  },
  actions: { display: "flex", alignItems: "center", gap: 8 },
  marksInputs: { display: "flex", flexWrap: "wrap", alignItems: "center", gap: 8 },
  miniLabel: { display: "flex", flexDirection: "column", fontSize: 11, color: "#9ca3af", gap: 3 },
  numInput: {
    width: 58,
    padding: "6px 8px",
    borderRadius: 6,
    border: "1px solid #373f47",
    background: "#111315",
    color: "#f3f4f6",
  },
  formRow: { display: "flex", flexWrap: "wrap", gap: 10, marginBottom: 14 },
  select: {
    padding: "9px 10px",
    borderRadius: 8,
    border: "1px solid #373f47",
    background: "#111315",
    color: "#f3f4f6",
  },
  input: {
    flex: 1,
    minWidth: 200,
    padding: "9px 12px",
    borderRadius: 8,
    border: "1px solid #373f47",
    background: "#111315",
    color: "#f3f4f6",
  },
  btnEmerald: {
    padding: "8px 12px",
    borderRadius: 8,
    border: "none",
    background: "#10b981",
    color: "#09130f",
    fontWeight: 700,
    cursor: "pointer",
  },
  btnAmber: {
    padding: "8px 12px",
    borderRadius: 8,
    border: "none",
    background: "#f59e0b",
    color: "#171105",
    fontWeight: 700,
    cursor: "pointer",
  },
  muted: { color: "#9ca3af", fontSize: 13 },
  hint: { color: "#f59e0b", fontSize: 13, marginTop: 0 },
  toast: {
    position: "fixed",
    bottom: 18,
    right: 18,
    background: "#10b981",
    color: "#08120e",
    fontWeight: 700,
    padding: "10px 14px",
    borderRadius: 8,
    zIndex: 50,
  },
  adminBar: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    padding: "12px 16px",
    borderRadius: 10,
    background: "#181c20",
    border: "1px solid #f59e0b55",
  },
};
