# CSE343 Lab 10 — Course API deployment

The Lab 9 course API runs on Express and MongoDB. Open `/courses/new` for the course form or `/courses` for the JSON list. The API listens on all interfaces and reads `PORT` and `MONGO_URI`. Local defaults are port 5000 and `mongodb://127.0.0.1:27017/cse343_lab10`.

## Test the API

Run these commands from `lab-10` with Node.js 22. Jest and Supertest import `app.js` and check the health response without opening a database connection. To run the API outside Docker, start MongoDB first, then run `npm start`.

```sh
npm ci
npm test
```

## Run the image

Start MongoDB on the Compose network, then run the API image separately. The name `mongo` resolves to the database container.

```sh
docker compose up -d --wait mongo
docker build -t lab-10-api .
docker run --rm --network lab-10_default -p 5000:5000 \
  -e MONGO_URI=mongodb://mongo:27017/cse343_lab10 lab-10-api
```

Stop the API with Ctrl+C before starting the full stack on the same port.

## Run both services

```sh
docker compose up --build
```

In another terminal, check the API and the database.

```sh
curl -i http://localhost:5000/api/health
curl -i http://localhost:5000/courses
```

The first request should return HTTP 200 and `{"status":"ok"}`. The second should return a JSON array. Add a course using the form, run `docker compose down`, and start the stack again. The named volume keeps the course data across restarts.

## Railway and GitHub Actions

1. Connect the GitHub repository on branch `main` to a Railway service. Set its root directory to `/lab-10` so Railway builds the correct Dockerfile.
2. Add a MongoDB service. Set the API service variable `MONGO_URI` to `${{MongoDB.MONGO_URL}}` using the actual database service name. Railway supplies `PORT`.
3. Set the health check path to `/api/health` and generate a public domain. Check the health route and the course list on that domain.
4. Enable **Wait for CI** in the API service settings. The [workflow](../.github/workflows/ci.yml) installs dependencies, tests the API, builds the image and checks both Docker launch methods.
5. For the lab exercise, change the expected status in `app.test.js` from 200 to 201 and push the test change. Check the failed run in Actions and the skipped deployment in Railway. Restore 200, push again, then check the passing run and the public URL.

## Explain it to the TA

The Dockerfile packages the API and its production dependencies. Compose starts MongoDB and waits for a successful ping before starting Express. The server connects to MongoDB before listening for requests. A failing Jest assertion stops the workflow before the build, and Wait for CI keeps the previous deployment online.
