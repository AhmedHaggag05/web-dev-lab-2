const express = require('express');
const mongoose = require('mongoose');
const courseRouter = require('./routes/courseRouter');

const app = express();
const port = Number(process.env.PORT ?? 3000);
const mongoUri = process.env.MONGODB_URI ?? 'mongodb://127.0.0.1:27017/cse343_lab9';

app.use(express.json());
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

async function start() {
    try {
        await mongoose.connect(mongoUri, { serverSelectionTimeoutMS: 5000 });
    } catch {
        console.error('Could not connect to MongoDB. Check MONGODB_URI and database availability.');
        process.exitCode = 1;
        return;
    }

    const server = app.listen(port, '127.0.0.1');
    server.on('listening', () => {
        console.log(`Course API running at http://127.0.0.1:${server.address().port}`);
    });
    server.on('error', async error => {
        console.error(`Could not start Course API: ${error.message}`);
        process.exitCode = 1;
        await mongoose.disconnect();
    });
}

start().catch(() => {
    console.error('Could not start Course API. Check the PORT setting.');
    process.exitCode = 1;
    return mongoose.disconnect();
});
