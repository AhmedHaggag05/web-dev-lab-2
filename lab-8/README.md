# Lab 8 Mini-Twitter REST API

This Node.js and Express server implements the Mini-Twitter API from Lab 7 using JavaScript arrays and objects. Each server restart clears the data.

## Run the server

From the `lab-8` folder, run:

```bash
npm ci
npm start
```

The server listens at `http://127.0.0.1:3000`. Set `PORT` to use a different local port.

## Endpoints

| Method and path | Purpose | JSON request body | Success |
| --- | --- | --- | --- |
| `GET /posts` | List posts | — | `200` with an array |
| `POST /posts` | Create a post | `{"name":"Title","content":"Text"}` | `201` with the post |
| `GET /posts/:postId` | Read one post | — | `200` with the post |
| `PUT /posts/:postId` | Replace a post's title and content | `{"name":"Title","content":"Text"}` | `200` with the updated post |
| `DELETE /posts/:postId` | Delete a post and its comments | — | `204` with an empty body |
| `GET /posts/:postId/comments` | List comments for a post | — | `200` with an array |
| `POST /posts/:postId/comments` | Add a comment | `{"comment":"Text"}` | `201` with the comment |

Posts return `id`, `name`, and `content`. Comments return `id` and `comment`. Invalid input returns `400` and missing posts return `404`. Errors use a JSON object with an `error` field.

## Demo

Run these commands in a second terminal after starting a fresh server. If you use an existing server, substitute the ID returned by the create request.

```bash
api=http://127.0.0.1:3000
curl -i -X POST "$api/posts" -H 'Content-Type: application/json' \
  -d '{"name":"First post","content":"Hello from Lab 8!"}'
curl -i "$api/posts"
curl -i "$api/posts/1"
curl -i -X POST "$api/posts/1/comments" -H 'Content-Type: application/json' \
  -d '{"comment":"First reply"}'
curl -i "$api/posts/1/comments"
curl -i -X PUT "$api/posts/1" -H 'Content-Type: application/json' \
  -d '{"name":"Edited post","content":"Updated text."}'
curl -i -X DELETE "$api/posts/1"
curl -i "$api/posts/1"
```

## Explain it to the TA

`express.json()` parses the request body. The `postId` parameter handler looks up the matching post before the route runs. Each post object owns a comments array, so editing the title or content keeps the comments and deleting the post removes them. Separate counters assign post and comment IDs. The request handlers update the arrays in memory and return a JSON response or an empty `204` for deletion.

The [course starter's API module](https://github.com/mina58/lab-8-web/blob/main/mini-twitter/src/api/api.js) provides the field names and read/create paths used by the frontend.
