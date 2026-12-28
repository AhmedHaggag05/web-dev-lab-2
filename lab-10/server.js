const mongoose = require('mongoose');
const app = require('./app');

const port = Number(process.env.PORT ?? 5000);
const mongoUri = process.env.MONGO_URI ?? 'mongodb://127.0.0.1:27017/cse343_lab10';

async function start() {
    try {
        await mongoose.connect(mongoUri, { serverSelectionTimeoutMS: 5000 });
    } catch {
        console.error('Could not connect to MongoDB. Check MONGO_URI and database availability.');
        process.exitCode = 1;
        return;
    }

    const server = app.listen(port, '0.0.0.0');
    server.on('listening', () => {
        console.log(`Course API running at 0.0.0.0:${server.address().port}`);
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
