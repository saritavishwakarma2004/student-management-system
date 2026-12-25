import { useEffect, useState } from "react";

const API_URL = "http://localhost:5000/api/students";

const emptyForm = {
  name: "",
  rollNo: "",
  email: "",
  course: "",
  year: "1st Year",
  phone: "",
};

export default function App() {
  const [students, setStudents] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState({ type: "", text: "" });
  const [loading, setLoading] = useState(true);

  const showMessage = (type, text) => {
    setStatus({ type, text });
    setTimeout(() => setStatus({ type: "", text: "" }), 3000);
  };

  // Load all students
  const fetchStudents = async () => {
    try {
      const res = await fetch(API_URL);
      const data = await res.json();
      setStudents(data);
    } catch (err) {
      showMessage("error", "Backend server se connect nahi ho paya. Ensure server.js is running.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStudents();
  }, []);

  // Add or Update student
  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const url = editingId ? `${API_URL}/${editingId}` : API_URL;
      const method = editingId ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      if (!res.ok) {
        const errData = await res.json();
        showMessage("error", errData.message || "Operation failed");
        return;
      }

      showMessage("success", editingId ? "Student updated successfully!" : "Student added successfully!");
      setForm(emptyForm);
      setEditingId(null);
      fetchStudents();
    } catch (err) {
      showMessage("error", "Server error. Please try again.");
    }
  };

  // Load student into form for editing
  const handleEdit = (student) => {
    setEditingId(student.id);
    setForm({
      name: student.name,
      rollNo: student.rollNo,
      email: student.email,
      course: student.course,
      year: student.year,
      phone: student.phone,
    });
  };

  // Delete student
  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this student?")) return;
    try {
      const res = await fetch(`${API_URL}/${id}`, { method: "DELETE" });
      if (res.ok) {
        showMessage("success", "Student deleted successfully!");
        fetchStudents();
      }
    } catch (err) {
      showMessage("error", "Failed to delete student.");
    }
  };

  const filteredStudents = students.filter(
    (s) =>
      s.name.toLowerCase().includes(search.toLowerCase()) ||
      s.rollNo.toLowerCase().includes(search.toLowerCase()) ||
      s.course.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="container">
      <header className="header">
        <div>
          <h1>Student Management System</h1>
          <p>Full-Stack CRUD Application (React + Express.js REST API)</p>
        </div>
        <div className="stat-badge">Total Students: {students.length}</div>
      </header>

      {status.text && <div className={`toast ${status.type}`}>{status.text}</div>}

      <div className="grid">
        {/* Form Card */}
        <div className="card">
          <h2>{editingId ? "Edit Student Record" : "Add New Student"}</h2>
          <form className="form" onSubmit={handleSubmit}>
            <div>
              <label>Full Name *</label>
              <input
                type="text"
                placeholder="e.g. Sarita Vishwakarma"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                required
              />
            </div>

            <div>
              <label>Roll Number *</label>
              <input
                type="text"
                placeholder="e.g. CS103"
                value={form.rollNo}
                onChange={(e) => setForm({ ...form, rollNo: e.target.value })}
                required
              />
            </div>

            <div>
              <label>Email Address *</label>
              <input
                type="email"
                placeholder="student@example.com"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                required
              />
            </div>

            <div>
              <label>Course *</label>
              <input
                type="text"
                placeholder="e.g. B.Tech CSE"
                value={form.course}
                onChange={(e) => setForm({ ...form, course: e.target.value })}
                required
              />
            </div>

            <div>
              <label>Year</label>
              <select
                value={form.year}
                onChange={(e) => setForm({ ...form, year: e.target.value })}
              >
                <option value="1st Year">1st Year</option>
                <option value="2nd Year">2nd Year</option>
                <option value="3rd Year">3rd Year</option>
                <option value="4th Year">4th Year</option>
              </select>
            </div>

            <div>
              <label>Phone Number</label>
              <input
                type="text"
                placeholder="e.g. 9876543210"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
              />
            </div>

            <div className="btn-group">
              <button type="submit" className="btn btn-primary">
                {editingId ? "Update Student" : "Add Student"}
              </button>
              {editingId && (
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => {
                    setEditingId(null);
                    setForm(emptyForm);
                  }}
                >
                  Cancel
                </button>
              )}
            </div>
          </form>
        </div>

        {/* Table Card */}
        <div className="card">
          <div className="toolbar">
            <h2>Student Records</h2>
            <input
              type="text"
              className="search-input"
              placeholder="Search name, roll no, course..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          {loading ? (
            <div className="empty-state">Loading students...</div>
          ) : filteredStudents.length === 0 ? (
            <div className="empty-state">No student records found.</div>
          ) : (
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Roll No</th>
                    <th>Name</th>
                    <th>Course</th>
                    <th>Year</th>
                    <th>Email</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredStudents.map((s) => (
                    <tr key={s.id}>
                      <td><span className="roll-tag">{s.rollNo}</span></td>
                      <td>{s.name}</td>
                      <td>{s.course}</td>
                      <td>{s.year}</td>
                      <td>{s.email}</td>
                      <td>
                        <div className="actions">
                          <button
                            className="btn btn-sm btn-edit"
                            onClick={() => handleEdit(s)}
                          >
                            Edit
                          </button>
                          <button
                            className="btn btn-sm btn-delete"
                            onClick={() => handleDelete(s.id)}
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}