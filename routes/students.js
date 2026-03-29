// routes/students.js
const express = require('express');
const Student = require('../models/Student');
const router = express.Router();

// POST /students - create student
router.post('/', async (req, res) => {
    try {
        // Create a new student instance with the data from the request body
        const student = new Student(req.body);
        // Save the student to the database
        const saved = await student.save();
        // Return the saved item with status code 201 (Created)
        res.status(201).json(saved);
    } catch (err) {
        console.error('Error creating student:', err.message);
        // Return a 400 (Bad Request) response if validation fails
        res.status(400).json({ error: err.message });
    }
});

// GET /students/:id - get student by ID
router.get('/:id', async (req, res) => {
    try {
        // Find the student by the ID passed in the URL parameters
        const student = await Student.findById(req.params.id);
        
        // If no student is found, return a 404 (Not Found) error
        if (!student) {
            return res.status(404).json({ error: 'Student not found' });
        }
        
        // Return the found student as JSON
        res.json(student);
    } catch (err) {
        console.error('Error fetching student:', err.message);
        // Return a 400 response for an invalid MongoDB ID format
        res.status(400).json({ error: 'Invalid student ID' });
    }
});

module.exports = router;