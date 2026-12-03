# Todo List – Full Stack Web Application

A full-stack Todo List app built with HTML/CSS/JavaScript, Node.js/Express, and MongoDB.

## Features
- Add, view, edit, delete tasks
- Mark tasks as completed
- Filter tasks (All / Active / Completed)
- Data persisted in MongoDB

## Tech Stack
- **Frontend:** HTML, CSS, JavaScript (Fetch API)
- **Backend:** Node.js, Express.js, Mongoose
- **Database:** MongoDB (local or MongoDB Atlas)
- **Deployment:** AWS EC2 (API), AWS S3 or Amplify (frontend), MongoDB Atlas

## API Routes

| Method | Route            | Description        |
|--------|------------------|--------------------|
| GET    | /api/todos       | Get all tasks      |
| POST   | /api/todos       | Create a task      |
| PUT    | /api/todos/:id   | Update a task      |
| DELETE | /api/todos/:id   | Delete a task      |

Example task:
```json
{ "title": "Complete homework", "completed": false }
```

## Getting Started

### 1. Backend
```bash
cd backend
npm install
# The local backend/.env uses an in-memory database; to persist data,
# set USE_MEMORY_DB=false and make sure MongoDB is running at MONGO_URI.
npm run dev      # or: npm start
```
The API runs at `http://localhost:5000`.

The in-memory database is for local development only. Todos are cleared when
the backend stops. For persistent data, disable `USE_MEMORY_DB` and configure
`MONGO_URI` with a running local MongoDB instance or MongoDB Atlas.

### 2. Frontend
Open `frontend/index.html` in your browser (or use the VS Code Live Server extension).

## Testing CRUD manually
```bash
# Create
curl -X POST http://localhost:5000/api/todos -H "Content-Type: application/json" -d '{"title":"Test task"}'

# Read
curl http://localhost:5000/api/todos

# Update
curl -X PUT http://localhost:5000/api/todos/<id> -H "Content-Type: application/json" -d '{"completed":true}'

# Delete
curl -X DELETE http://localhost:5000/api/todos/<id>
```

## Deployment (AWS)
1. **MongoDB Atlas:** create a cluster and copy the connection string into `MONGO_URI` on EC2.
2. **EC2:** launch an Ubuntu instance, open port 5000 in the security group, install Node.js, clone the repo, set `.env`, and run the server with `pm2 start server.js`.
3. **S3:** create a bucket, enable static website hosting, upload the `frontend/` files, and set `API_URL` in `script.js` to your EC2 public address.
4. **Test:** open the S3 website URL and run all CRUD operations.

**Deployment note:** before uploading the frontend to S3, change `API_URL` in `script.js` to `http://<your-EC2-public-IP>:5000/api/todos`. For production, put the API behind HTTPS (for example with an Application Load Balancer or Nginx + Let's Encrypt), since browsers block mixed content when an HTTPS site calls an HTTP API.
