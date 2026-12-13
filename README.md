# TaskFlow – Smart Task Manager

TaskFlow is a full-stack MERN task management application featuring a responsive React dashboard, REST API, and MongoDB Atlas persistence.

Users can create, edit, complete, search, filter, and delete tasks. Each task includes a title, description, priority, status, and optional due date.

---

## 1. Features

- Create, read, update, and delete tasks (CRUD).
- Mark tasks as Pending, In Progress, or Completed.
- Assign High, Medium, or Low priority.
- Set optional due dates.
- Automatically identify overdue tasks.
- Search tasks by title and description.
- Filter tasks by priority and status.
- View All, Pending, In Progress, Completed, and Overdue tasks.
- Live dashboard statistics and completion progress.
- Responsive desktop and mobile interface.
- Confirmation dialog for task deletion.
- Centralized API validation and error responses.
- Database degraded mode with HTTP 503 responses.

---

## 2. Technology Stack

### Frontend
- React 18
- Vite
- Axios
- CSS

### Backend
- Node.js
- Express.js
- Mongoose
- MongoDB Atlas
- CORS
- dotenv

### Testing
- Jest
- Supertest

---

## 3. Application Architecture

TaskFlow follows a three-layer MERN architecture.

```text
       React Frontend
             |
             | HTTP / JSON
             |
             v
       Express REST API
             |
             | Mongoose ODM
             |
             v
         MongoDB Atlas
```

### Backend Structure

```text
backend/
├── config/
│   └── MongoDB connection
├── controllers/
│   └── Request and CRUD logic
├── middleware/
│   └── Validation and error handling
├── models/
│   └── Mongoose schemas
├── routes/
│   └── REST API route definitions
├── tests/
│   └── API and database configuration tests
├── app.js
├── server.js
└── package.json
```

### Frontend Structure

The frontend is organized into reusable React components, an API service module, and date utilities.

---

## 4. Prerequisites

- Node.js 18 or newer
- npm
- MongoDB Atlas account or local MongoDB instance
- Git

---

## 5. Installation and Setup

### Clone the Repository

```bash
git clone <your-repository-url>
cd project.1
```

### Install Backend Dependencies

```bash
cd backend
npm install
```

### Install Frontend Dependencies

Open a separate terminal:

```bash
cd frontend
npm install
```

---

## 6. MongoDB Atlas Configuration

1. Create a MongoDB Atlas account.
2. Create a MongoDB cluster.
3. Create a database user under Database Access.
4. Allow your application IP address under Network Access.
5. Obtain a Node.js connection string.
6. Add `/taskflow` before the query string to select the TaskFlow database.

Example connection string:

```text
mongodb+srv://<username>:<password>@<cluster-host>/taskflow?retryWrites=true&w=majority
```

URL-encode special characters in usernames and passwords.

---

## 7. Environment Variables

### Backend Configuration

Create a `.env` file inside the backend directory.

```env
PORT=5000
NODE_ENV=development
MONGO_URI=mongodb+srv://<username>:<password>@<cluster-host>/taskflow?retryWrites=true&w=majority
```

`MONGODB_URI` is also accepted as an alias for `MONGO_URI`.

Never commit `backend/.env` to GitHub. Use `backend/.env.example` as the safe configuration template.

### Frontend Configuration

Create `frontend/.env` when a custom API URL is required.

```env
VITE_API_URL=http://localhost:5000/api
```

The frontend uses `http://localhost:5000/api` by default.

Never expose MongoDB credentials or private secrets through frontend environment variables.

---

## 8. Running the Application

### Start the Backend

```bash
cd backend
npm run dev
```

Backend URL:

```text
http://localhost:5000
```

### Start the Frontend

Open a separate terminal:

```bash
cd frontend
npm run dev
```

Open the URL printed by Vite, normally:

```text
http://localhost:5173
```

### API Health Check

```text
http://localhost:5000/api/health
```

---

## 9. REST API Documentation

Base URL:

```text
http://localhost:5000/api
```

### API Endpoints

| HTTP Method | Endpoint | Description |
|---|---|---|
| GET | `/health` | Check API and database status |
| GET | `/tasks` | Retrieve tasks and dashboard statistics |
| GET | `/tasks/:id` | Retrieve a specific task |
| POST | `/tasks` | Create a new task |
| PUT | `/tasks/:id` | Update an existing task |
| DELETE | `/tasks/:id` | Delete a task |

### Task Filtering and Search

Search tasks:

```text
GET /api/tasks?search=meeting
```

Filter by priority:

```text
GET /api/tasks?priority=High
```

Filter by status:

```text
GET /api/tasks?status=Completed
```

Retrieve overdue tasks:

```text
GET /api/tasks?overdue=true
```

Multiple filters can be combined.

### Create Task Example

```bash
curl -X POST http://localhost:5000/api/tasks \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Prepare project README",
    "description": "Document setup and API usage",
    "priority": "High",
    "status": "Pending",
    "dueDate": "2026-12-20"
  }'
```

Valid priorities:
- High
- Medium
- Low

Valid statuses:
- Pending
- In Progress
- Completed

---

## 10. Database Model

| Field | Data Type | Description |
|---|---|---|
| `_id` | ObjectId | MongoDB-generated identifier |
| `title` | String | Required, 1–150 characters |
| `description` | String | Optional, maximum 1000 characters |
| `priority` | String | High, Medium, or Low |
| `status` | String | Pending, In Progress, or Completed |
| `dueDate` | Date | Optional task deadline |
| `createdAt` | Date | Automatically generated |
| `updatedAt` | Date | Automatically updated |

---

## 11. Testing and Verification

TaskFlow uses Jest and Supertest for backend API testing.

### Run Backend Tests

```bash
cd backend
npm test
```

The test suite covers:

- Task CRUD operations.
- Search and filtering.
- Dashboard statistics.
- Status updates.
- Invalid payloads and ObjectIds.
- Database unavailable responses.
- Unknown routes.
- MongoDB environment configuration.

### Frontend Production Build

```bash
cd frontend
npm run build
```

### Verified Results

| Verification | Result |
|---|---|
| Backend Jest test suites | 2 suites passed |
| Backend test cases | 14 tests passed |
| Frontend Vite production build | Successful |
| Live MongoDB Atlas connectivity | Not yet verified |
| Browser end-to-end verification | Pending |

### Manual Verification

1. Start the backend and frontend servers.
2. Create a new task.
3. Refresh the application and confirm the task appears.
4. Edit the task and update its status.
5. Search for tasks by title or description.
6. Apply priority and status filters.
7. Verify overdue and completed task behavior.
8. Delete a task and verify the confirmation dialog.
9. Check browser developer tools for unexpected network or console errors.

---

## 12. Application Screenshots

Add screenshots of the actual running application in this section.

Suggested screenshots:

- TaskFlow Dashboard
- Create Task Interface
- Edit Task Interface
- Task Filtering and Search
- Dashboard Statistics

Example:

```markdown
![TaskFlow Dashboard](screenshots/taskflow-dashboard.webp)
<img width="2850" height="1636" alt="image" src="https://github.com/user-attachments/assets/d27cfdca-5895-4eae-b920-3314c42e0a10" />

![Create Task](assets/screenshots/create-task.png)
<img width="2864" height="1702" alt="image" src="https://github.com/user-attachments/assets/77459f73-fb49-43f7-a63c-d093353e1375" />

![Task Filtering](assets/screenshots/task-filtering.png)
```

---

## 13. Known Limitations

- User authentication and multi-user isolation are not currently implemented.
- Backend tests mock the Mongoose task model; live Atlas connectivity needs separate verification.
- Pagination and server-side sorting are not currently implemented.
- Automated frontend end-to-end testing is not included.
- Deployment configuration is required for hosted environments.

---

## 14. Future Improvements

- Implement user authentication and authorization.
- Introduce per-user task ownership.
- Add tags and task categories.
- Implement pagination and server-side sorting.
- Add due-date reminders and notifications.
- Introduce a drag-and-drop Kanban board.
- Add React component and browser end-to-end tests.
- Integrate CI/CD pipelines.
- Deploy the application to a cloud platform.
- Add OpenAPI/Swagger API documentation.

---

# 15. AI Development Experience – CodeZero

## Overview

During the development and preparation of TaskFlow – Smart Task Manager, I used the CodeZero VS Code Extension as an AI-assisted development tool.

CodeZero helped me understand the application architecture, analyze frontend and backend components, review API implementation, examine testing procedures, identify potential issues, and prepare project documentation.

I used CodeZero to improve development efficiency while independently reviewing the source code and verifying the results.

## Development Activities

### Activity 1: Application Understanding and Architecture Analysis

**Objective:** Understand the complete MERN-stack application architecture.

**How CodeZero Helped:**
- Analyzed the frontend and backend project structure.
- Identified React and Vite frontend components.
- Examined Node.js and Express.js backend architecture.
- Reviewed REST API communication and MongoDB integration.
- Analyzed routes, controllers, middleware, and database models.

**Independent Verification:**
- Manually inspected frontend and backend source files.
- Reviewed API routes and database models.
- Compared the analysis with the actual implementation.

**Final Outcome:**

Gained a clear understanding of the complete application architecture, data flow, and existing functionality.

### Activity 2: Backend API Analysis and Testing

**Objective:** Review backend API functionality and testing procedures.

**How CodeZero Helped:**
- Analyzed Express.js routes and controllers.
- Reviewed API endpoint implementation.
- Examined Jest and Supertest testing configurations.
- Identified potential testing gaps and backend issues.

**Independent Verification:**
- Inspected API endpoints and request handling.
- Executed the backend test suite.
- Verified that 14 backend tests passed.

**Final Outcome:**

Successfully verified the backend test suite and gained a better understanding of API functionality and error handling.

### Activity 3: Frontend Build Verification

**Objective:** Verify frontend application build readiness.

**How CodeZero Helped:**
- Reviewed React component structure.
- Examined Vite build configuration.
- Identified potential frontend issues.
- Assisted in understanding the production build process.

**Independent Verification:**
- Reviewed frontend source files.
- Executed the Vite production build.
- Confirmed successful compilation.

**Final Outcome:**

Successfully generated the frontend production build and verified its build readiness.

### Activity 4: Database Configuration and Repository Review

**Objective:** Review database integration and project configuration.

**How CodeZero Helped:**
- Analyzed MongoDB Atlas connection configuration.
- Reviewed Mongoose database models.
- Examined environment variable configuration.
- Reviewed `.gitignore` settings.
- Identified files that should not be committed to GitHub.

**Independent Verification:**
- Inspected database configuration and model files.
- Checked environment file exclusion rules.
- Reviewed `.env.example` for placeholder configuration.

**Final Outcome:**

Improved understanding of database integration, environment configuration, and repository security practices.

### Activity 5: Project Documentation and GitHub Preparation

**Objective:** Prepare project documentation and publish the application on GitHub.

**How CodeZero Helped:**
- Assisted in analyzing project readiness.
- Helped organize README documentation.
- Reviewed installation and configuration instructions.
- Explained local Git repository and GitHub remote configuration.
- Helped troubleshoot repository recognition in CodeZero.

**Independent Verification:**
- Reviewed README instructions against project configuration.
- Checked the local Git repository and remote URL.
- Executed Git push through the VS Code terminal.
- Confirmed successful upload through terminal output.

**Final Outcome:**

Prepared structured project documentation and successfully pushed the application to GitHub.

## Summary of CodeZero Activities

| Development Activity | Result |
|---|---|
| Application architecture analysis | Completed |
| Backend API analysis and testing | 14 tests passed |
| Frontend build verification | Successful |
| Database and repository review | Completed |
| Documentation and GitHub preparation | Completed |

## Benefits of Using CodeZero

- Improved understanding of MERN-stack architecture.
- Accelerated project analysis and debugging.
- Improved understanding of backend testing practices.
- Identified configuration and repository management issues.
- Improved technical documentation quality.
- Supported a more structured development workflow.

## Conclusion

CodeZero served as an AI-assisted development tool throughout the TaskFlow project development and submission preparation process.

It helped me analyze the application, understand the implementation, review testing procedures, identify potential improvements, and prepare the project for GitHub submission.

I independently reviewed the source code, executed backend tests, verified the frontend production build, and checked the final repository configuration.

This experience helped me understand how AI development tools can improve software development productivity while maintaining independent technical verification and code ownership.

---

## 16. GitHub Repository

**Project:** TaskFlow – Smart Task Manager

**Repository:** [GitHub Repository](https://github.com/ashokkunagiri96/project.1)

**Visibility:** Public

**Technology:** MERN Stack

