const express = require('express');
const router = express.Router();

// In-memory store for simplified state (ideally a database)
let studentsStore = {};

// GET /api/students?sessionId=xyz
router.get('/', (req, res) => {
  const { sessionId } = req.query;
  const students = studentsStore[sessionId] || [];
  res.json({ students });
});

// PUT /api/students
// Expects: { sessionId: 'xyz', students: [...] }
router.put('/', (req, res) => {
  const { sessionId, students } = req.body;
  if (!sessionId || !students) {
    return res.status(400).json({ error: 'Session ID and students array are required.' });
  }

  studentsStore[sessionId] = students;
  res.json({ message: 'Students updated successfully.' });
});

module.exports = router;
