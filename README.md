# Task Management System (MERN)

A beginner-friendly task manager built with React, Node.js, Express and MongoDB.

## Features
- Register and log in with JWT authentication
- Create, view, edit and delete your own tasks
- Track task status: Pending, In Progress, Completed
- Filter tasks by status
- Responsive interface

## Requirements
- Node.js 18+
- MongoDB Community Server running locally, or a MongoDB Atlas connection string

## 1. Configure the backend

Open a terminal in `backend`:

```bash
cd backend
npm install
```

Copy `.env.example` to `.env` and update it:

```env
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/task_manager
JWT_SECRET=replace_this_with_a_long_random_secret
CLIENT_URL=http://localhost:5173
```

Start the backend:

```bash
npm run dev
```

API health check: http://localhost:5000/api/health

## 2. Configure the frontend

Open a second terminal in `frontend`:

```bash
cd frontend
npm install
```

Copy `.env.example` to `.env`:

```env
VITE_API_URL=http://localhost:5000/api
```

Start React:

```bash
npm run dev
```

Open the URL printed by Vite (normally http://localhost:5173).

## Notes
- Keep both terminal windows running.
- Register a new account before creating tasks.
- Each user can only access their own tasks.
- Use a strong, private JWT secret outside local development.
- This starter project is for learning. Before production deployment, add HTTPS, secure deployment secrets, logging, monitoring, and stronger validation/rate-limiting policies.
