# Smart Library Management System

A full-stack MERN (MongoDB, Express.js, React, Node.js) web application built for college and institutional librarians to manage book inventory, student records, book issuing, returns, and overdue tracking through a secure, role-protected dashboard.

---

## Features and Functionality

* **Librarian Authentication:** Secure JWT-based login with `bcryptjs` password hashing and protected API routes.
* **Dashboard Overview:** Real-time metrics for total book titles, total copies, available copies, active students, currently issued books, overdue books, and recent borrowing activity.
* **Books Inventory Management:** Add, edit, delete, and search books by title, author, or ISBN, with real-time tracking of `totalCopies` and `availableCopies`.
* **Student Records Management:** Register, update, delete, and search students by name, roll number, or department with `Active` / `Inactive` status support.
* **Book Issue Workflow:** Issue books to active students with date validation (`dueDate >= issueDate`), zero-stock protection (`availableCopies > 0`), and automatic stock decrement.
* **Book Return & Borrowing History:** Filter borrowing records by status (`All`, `Issued`, `Overdue`, `Returned`), prevent duplicate returns, record `returnDate`, and automatically increment available copies.
* **Overdue Tracking:** Automatically flags unreturned books past their due date as `Overdue` and calculates days overdue.

---

## Technologies Used

* **Frontend:** React (Vite), React Router DOM, Axios, Custom CSS
* **Backend:** Node.js, Express.js
* **Database:** MongoDB Atlas, Mongoose ODM
* **Security & Auth:** JSON Web Tokens (JWT), `bcryptjs`, `dotenv`, `cors`
* **AI Development Assistant:** CodeZero (VS Code Extension)

---

## Application Architecture

```text
smart-library-management/
├── backend/
│   ├── config/          # MongoDB Atlas connection setup (db.js)
│   ├── controllers/     # Business logic for auth, books, students, and borrow records
│   ├── middleware/      # JWT authentication guard (authMiddleware.js)
│   ├── models/          # Mongoose schemas (Librarian, Book, Student, BorrowRecord)
│   ├── routes/          # Express REST API endpoints
│   ├── .env.example     # Environment variable template
│   └── server.js        # Express application entry point
├── frontend/
│   ├── src/
│   │   ├── api/         # Axios instance with JWT interceptor
│   │   ├── components/  # Reusable sidebar layout
│   │   └── pages/       # Login, Dashboard, Books, Students, IssueBook, BorrowHistory, Overdue
│   ├── .env.example     # Frontend environment variable template
│   └── vite.config.js
├── screenshots/         # Application UI screenshots
├── .gitignore
└── README.md
```

**Request Flow:** The React frontend communicates with the Express REST API via Axios. Protected routes validate the `Authorization: Bearer <token>` header via `authMiddleware.js` before executing controller operations on MongoDB Atlas.

---

## Setup and Installation Instructions

### Prerequisites
* Node.js (v18+ recommended) and npm
* MongoDB Atlas cluster (or local MongoDB instance)

### 1. Clone the Repository
```bash
git clone https://github.com<your-username>/smart-library-management.git
cd smart-library-management
```

### 2. Backend Setup
```bash
cd backend
npm install
cp .env.example .env
```
Update `backend/.env` with your MongoDB Atlas URI and JWT secret:
```env
PORT=5000
MONGO_URI=mongodb+srv://<username>:<password>@cluster0.xxxxx.mongodb.net/smart_library?retryWrites=true&w=majority
JWT_SECRET=your_jwt_secret_key
```

### 3. Frontend Setup
```bash
cd ../frontend
npm install
cp .env.example .env
```
Ensure `frontend/.env` contains:
```env
VITE_API_URL=http://localhost:5000/api
```

---

## Instructions to Run the Application

1. **Start the Backend Server** (from `backend/`):
   ```bash
   npm run dev
   ```
   The API runs on `http://localhost:5000`.

2. **Start the Frontend Development Server** (from `frontend/`):
   ```bash
   npm run dev
   ```
   Open `http://localhost:5173` in your browser.

3. **Demo Librarian Login Credentials:**
   * **Email:** `admin@library.com`
   * **Password:** `Password@123`
   *(Click **Initialize Demo Librarian Account** on the login page if logging in for the first time.)*

---

## Screenshots

### Dashboard Overview
![Dashboard](screenshots/Dashboard.png)

### Books Inventory
![Books Inventory](screenshots/Books.png)

### Students Management
![Students Management](screenshots/Students.png)

### Issue Book
![Issue Book](screenshots/IssueBook.png)

### Return & Borrowing History
![Return and History](screenshots/ReturnHistory.png)

### Overdue Books Alert
![Overdue Books](screenshots/Overdue.png)

---
AI Development Experience (CodeZero)

During the development of the Smart Library Management System, CodeZero (Code0) was integrated directly into VS Code to assist with middleware verification, core business logic drafting, API client setup, frontend validation review, and repository documentation. Rather than blindly accepting generated snippets, every suggestion was reviewed, aligned with the project's Mongoose schemas, and tested end-to-end against MongoDB Atlas.

Specific Tasks Where CodeZero Was Used

1. JWT Authentication & Middleware Review (authMiddleware.js & authController.js)
	• How it helped: Reviewed the Bearer token extraction flow and password verification logic to ensure protected routes reject missing or expired tokens cleanly.
	• What I independently verified: Tested protected endpoints (/api/books, /api/students, /api/borrow) with and without the Authorization: Bearer <token> header and confirmed passwordHash is excluded from responses.
	• Final outcome: Secured all library management routes with HTTP 401 handling and verified demo librarian login (admin@library.com).
2. Book Issue & Return Business Logic (borrowController.js)
	• How it helped: Drafted the core transaction handlers for issuing books, returning books, calculating dashboard stats, and detecting overdue records.
	• What I independently verified: Aligned the generated status enums ("Issued", "Returned", "Overdue") with the Mongoose schema, tested zero-copy blocking (availableCopies === 0), checked dueDate >= issueDate validation, and prevented duplicate returns.
	• Final outcome: Accurate real-time inventory tracking where issuing decrements availableCopies and returning increments it safely.
3. Axios JWT Interceptor Setup (frontend/src/api/axios.js)
	• How it helped: Structured a centralized Axios instance using import.meta.env.VITE_API_URL with request and response interceptors.
	• What I independently verified: Inspected network requests in browser DevTools to confirm the JWT token is attached automatically and that 401 responses clear localStorage and redirect to /login.
	• Final outcome: Clean, reusable API client across all React pages without repetitive header boilerplate.
4. Frontend Form Validation & User Feedback Review (frontend/src/pages/)
	• How it helped: Reviewed Books.jsx, Students.jsx, and IssueBook.jsx to improve input validation and clear success/error alert banners.
	• What I independently verified: Tested duplicate ISBN and duplicate roll number submissions in the UI to ensure backend validation errors render clearly to the user.
	• Final outcome: Responsive, user-friendly forms with immediate feedback and disabled selection for out-of-stock books.
5. Repository Structure, .gitignore, and Documentation (README.md)
	• How it helped: Outlined the root .gitignore rules and structured the README.md sections for setup, architecture, and screenshots.
	• What I independently verified: Ran git status before pushing to confirm backend/.env, frontend/.env, and node_modules/ were completely excluded from version control while .env.example templates remained intact.
	• Final outcome: A clean, secure, self-documented public GitHub repository ready for evaluation.