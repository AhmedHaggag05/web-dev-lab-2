const express = require('express');

const app = express();
const port = Number(process.env.PORT ?? 3000);
const posts = [];
let nextPostId = 1;
let nextCommentId = 1;

app.use(express.json());

function readText(value) {
    return typeof value === 'string' ? value.trim() : '';
}

function postData({ id, name, content }) {
    return { id, name, content };
}

// Load the post once for every route that includes :postId.
app.param('postId', (req, res, next, postId) => {
    const post = posts.find(post => String(post.id) === postId);
    if (!post) {
        return res.status(404).json({ error: 'Post not found.' });
    }
    req.post = post;
    next();
});

app.get('/posts', (req, res) => {
    res.json(posts.map(postData));
});

app.post('/posts', (req, res) => {
    const name = readText(req.body?.name);
    const content = readText(req.body?.content);
    if (!name || !content) {
        return res.status(400).json({ error: 'Provide a title and content.' });
    }

    const post = { id: nextPostId++, name, content, comments: [] };
    posts.push(post);
    res.location(`/posts/${post.id}`).status(201).json(postData(post));
});

app.get('/posts/:postId', (req, res) => {
    res.json(postData(req.post));
});

app.put('/posts/:postId', (req, res) => {
    const name = readText(req.body?.name);
    const content = readText(req.body?.content);
    if (!name || !content) {
        return res.status(400).json({ error: 'Provide a title and content.' });
    }

    req.post.name = name;
    req.post.content = content;
    res.json(postData(req.post));
});

app.delete('/posts/:postId', (req, res) => {
    posts.splice(posts.indexOf(req.post), 1);
    res.status(204).end();
});

app.get('/posts/:postId/comments', (req, res) => {
    res.json(req.post.comments);
});

app.post('/posts/:postId/comments', (req, res) => {
    const comment = readText(req.body?.comment);
    if (!comment) {
        return res.status(400).json({ error: 'Provide a comment.' });
    }

    const newComment = { id: nextCommentId++, comment };
    req.post.comments.push(newComment);
    res.status(201).json(newComment);
});

app.use((req, res) => {
    res.status(404).json({ error: 'Route not found.' });
});

app.use((err, req, res, next) => {
    if (err.type === 'entity.parse.failed') {
        return res.status(400).json({ error: 'Invalid JSON body.' });
    }

    const status = err.status ?? 500;
    res.status(status).json({ error: status < 500 ? err.message : 'Internal server error.' });
});

const server = app.listen(port, '127.0.0.1');
server.on('listening', () => {
    console.log(`Mini-Twitter API running at http://127.0.0.1:${server.address().port}`);
});
server.on('error', error => {
    console.error(`Could not start Mini-Twitter API: ${error.message}`);
    process.exitCode = 1;
});
