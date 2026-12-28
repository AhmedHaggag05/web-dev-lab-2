const express = require('express');
const mongoose = require('mongoose');
const courseRouter = require('./routes/courseRouter');

const app = express();
app.use(express.json());
app.get('/api/health', (req, res) => {
    res.json({ status: 'ok' });
});

app.use('/courses', courseRouter);

app.use((req, res) => {
    res.status(404).json({ error: 'Route not found.' });
});

app.use((err, req, res, next) => {
    if (err.type === 'entity.parse.failed') {
        return res.status(400).json({ error: 'Invalid JSON body.' });
    }

    if (err instanceof mongoose.Error.ValidationError) {
        const error = Object.values(err.errors).map(fieldError => fieldError.message).join(' ');
        return res.status(400).json({ error });
    }

    const status = err.status ?? 500;
    res.status(status).json({ error: status < 500 ? err.message : 'Internal server error.' });
});

module.exports = app;
