# Lab 9 Course Management API

This CSE343 lab uses Express, Express Router, and Mongoose to store and manage courses in MongoDB.

## Run the server

Use Node.js 20.19 or newer and a running local MongoDB instance. From the `lab-9` folder, run the following commands.

```bash
npm ci
npm start
```

The API listens at `http://127.0.0.1:3000` and uses `mongodb://127.0.0.1:27017/cse343_lab9` by default. Set `PORT` to change the API port or `MONGODB_URI` to use another MongoDB database, including Atlas.

## Endpoints

| Method and path | Purpose | Success |
| --- | --- | --- |
| `GET /courses` | List courses | `200` with an array |
| `POST /courses` | Create a course | `201` with the course and a `Location` header |
| `GET /courses/:id` | Read one course by MongoDB ID | `200` with the course |
| `PATCH /courses/:id` | Update any supplied course fields | `200` with the updated course |
| `DELETE /courses/:id` | Delete a course | `204` with an empty body |

A new course requires nonblank `title`, `description`, `instructorName`, and `category`, plus a nonnegative numeric `price`. The optional `enrolledStudents` field takes a nonnegative whole number and defaults to `0`. Invalid input or a malformed ID returns `400`. A valid ID that identifies no course returns `404`. Errors have a JSON `error` field.

## Demo

Run these commands in a second terminal. Copy the `_id` from the create response when prompted. The update should return a course priced at 39.99, and the last request should return `404`.

```bash
api=http://127.0.0.1:3000
curl -i -X POST "$api/courses" -H 'Content-Type: application/json' \
  -d '{"title":"Express Essentials","description":"Build a REST API with Express.","instructorName":"Nour Hassan","price":49.99,"category":"Web Development"}'
read -rp 'Paste the course _id: ' id
curl -i "$api/courses"
curl -i "$api/courses/$id"
curl -i -X PATCH "$api/courses/$id" -H 'Content-Type: application/json' \
  -d '{"price":39.99}'
curl -i "$api/courses/$id"
curl -i -X DELETE "$api/courses/$id"
curl -i "$api/courses/$id"
```

To demonstrate persistence, restart the API after the PATCH and fetch the same ID before deleting it. MongoDB still holds the updated price.

## Explain it to the TA

- `server.js` connects to MongoDB and mounts the course router at `/courses`. The `express.json()` middleware runs first so the router can read request bodies.
- `routes/courseRouter.js` defines the HTTP methods and calls the Course model. The PATCH handler updates the supplied fields in a single database operation and returns the updated course.
- `models/Course.js` defines the fields, default enrollment, and validation rules. Its Mongoose model reads and writes the `courses` collection, so records survive an Express restart.
