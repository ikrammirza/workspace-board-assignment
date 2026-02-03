# Workspace Board – MERN Assignment

A simple workspace board application built as a MERN stack assignment.

## Features
- Member management (add & list members)
- Task creation with title, description, and optional assignment
- Kanban board with Todo, In Progress, and Done columns
- Task detail panel with full activity log
- Server-side activity tracking for:
  - Task creation
  - Status updates
  - Assignment and reassignment
- Filtering tasks by status and assigned member

## Tech Stack
- Frontend: React (Vite), React Query, Axios, CSS
- Backend: Node.js, Express.js
- Database: MongoDB with Mongoose

## Architecture Highlights
- Clean separation of routes, controllers, and models
- Activity logging enforced on the backend
- React Query used for server-state management and seamless UI updates

## Note
This project was built as a structured assignment focusing on correctness, clean architecture, and backend-driven business rules.

## Setup
```bash
# backend
cd backend
npm install
npm run dev

# frontend
cd frontend
npm install
npm run dev
