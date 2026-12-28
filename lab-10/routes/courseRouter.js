const express = require('express');
const mongoose = require('mongoose');
const path = require('node:path');
const Course = require('../models/Course');

const router = express.Router();
const courseFields = {
    title: 'string',
    description: 'string',
    instructorName: 'string',
    price: 'number',
    category: 'string',
    enrolledStudents: 'number'
};

function validateCourseBody(req, res, next) {
    const body = req.body;
    if (!body || typeof body !== 'object' || Array.isArray(body) || !Object.keys(body).length) {
        return res.status(400).json({ error: 'Provide a JSON object with course fields.' });
    }

    for (const [field, value] of Object.entries(body)) {
        if (!Object.hasOwn(courseFields, field)) {
            return res.status(400).json({ error: `Unknown course field: ${field}.` });
        }

        const type = courseFields[field];
        if (typeof value !== type || (type === 'number' && !Number.isFinite(value))) {
            return res.status(400).json({ error: `${field} must be a ${type}.` });
        }
    }

    next();
}

router.param('id', (req, res, next, id) => {
    if (!mongoose.isObjectIdOrHexString(id)) {
        return res.status(400).json({ error: 'Invalid course ID.' });
    }

    next();
});

router.get('/', async (req, res) => {
    const courses = await Course.find();
    res.json(courses);
});

router.post('/', validateCourseBody, async (req, res) => {
    const course = await Course.create(req.body);
    res.location(`${req.baseUrl}/${course.id}`).status(201).json(course);
});

router.get('/new', (req, res) => {
    res.sendFile(path.join(__dirname, '../new-course.html'));
});

router.get('/:id', async (req, res) => {
    const course = await Course.findById(req.params.id);
    if (!course) {
        return res.status(404).json({ error: 'Course not found.' });
    }

    res.json(course);
});

router.patch('/:id', validateCourseBody, async (req, res) => {
    const course = await Course.findByIdAndUpdate(
        req.params.id,
        { $set: req.body },
        { returnDocument: 'after', runValidators: true }
    );
    if (!course) {
        return res.status(404).json({ error: 'Course not found.' });
    }

    res.json(course);
});

router.delete('/:id', async (req, res) => {
    const result = await Course.deleteOne({ _id: req.params.id });
    if (result.deletedCount === 0) {
        return res.status(404).json({ error: 'Course not found.' });
    }

    res.status(204).end();
});

module.exports = router;
