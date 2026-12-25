const express = require("express");
const cors = require("cors");
const fs = require("fs");
const path = require("path");

const app = express();
const PORT = 5000;
const DATA_FILE = path.join(__dirname, "students.json");

// Middleware
app.use(cors());
app.use(express.json());

// Helper: Read students from JSON file
const readStudents = () => {
  try {
    if (!fs.existsSync(DATA_FILE)) {
      fs.writeFileSync(DATA_FILE, JSON.stringify([], null, 2));
    }
    const data = fs.readFileSync(DATA_FILE, "utf8");
    return JSON.parse(data || "[]");
  } catch (err) {
    console.error("Error reading file:", err);
    return [];
  }
};

// Helper: Save students to JSON file
const saveStudents = (students) => {
  fs.writeFileSync(DATA_FILE, JSON.stringify(students, null, 2));
};

app.get("/", (req, res) => {
  res.send("Student Management System API is running!");
});

// 1. GET - View all students
app.get("/api/students", (req, res) => {
  const students = readStudents();
  res.json(students);
});

// 2. GET - View single student by ID
app.get("/api/students/:id", (req, res) => {
  const students = readStudents();
  const student = students.find((s) => s.id === Number(req.params.id));
  if (!student) {
    return res.status(404).json({ message: "Student not found" });
  }
  res.json(student);
});

// 3. POST - Add new student
app.post("/api/students", (req, res) => {
  const { name, rollNo, email, course, year, phone } = req.body;

  if (!name || !rollNo || !email || !course) {
    return res.status(400).json({ message: "Name, Roll No, Email, and Course are required" });
  }

  const students = readStudents();
  const newStudent = {
    id: students.length > 0 ? Math.max(...students.map((s) => s.id)) + 1 : 1,
    name: name.trim(),
    rollNo: rollNo.trim(),
    email: email.trim(),
    course: course.trim(),
    year: year ? year.trim() : "1st Year",
    phone: phone ? phone.trim() : "",
  };

  students.push(newStudent);
  saveStudents(students);
  res.status(201).json(newStudent);
});

// 4. PUT - Update existing student
app.put("/api/students/:id", (req, res) => {
  const id = Number(req.params.id);
  const { name, rollNo, email, course, year, phone } = req.body;

  const students = readStudents();
  const index = students.findIndex((s) => s.id === id);

  if (index === -1) {
    return res.status(404).json({ message: "Student not found" });
  }

  students[index] = {
    ...students[index],
    name: name ?? students[index].name,
    rollNo: rollNo ?? students[index].rollNo,
    email: email ?? students[index].email,
    course: course ?? students[index].course,
    year: year ?? students[index].year,
    phone: phone ?? students[index].phone,
  };

  saveStudents(students);
  res.json(students[index]);
});

// 5. DELETE - Remove student
app.delete("/api/students/:id", (req, res) => {
  const id = Number(req.params.id);
  const students = readStudents();
  const filtered = students.filter((s) => s.id !== id);

  if (filtered.length === students.length) {
    return res.status(404).json({ message: "Student not found" });
  }

  saveStudents(filtered);
  res.json({ message: "Student deleted successfully" });
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});