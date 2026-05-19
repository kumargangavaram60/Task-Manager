# Task Master - Full Stack Task Manager

A complete, modern, and beginner-friendly full-stack Task Manager application. It features a premium, responsive glassmorphism UI built with React and Vite, supported by a clean, robust Node.js and Express backend using in-memory data storage.

## Features

- **Modern UI**: Stunning dark-mode aesthetic with smooth gradients, micro-animations, and glassmorphism components.
- **Responsive Design**: Flawlessly adapts to desktops, tablets, and mobile devices.
- **CRUD Functionality**: Create, Read, Update, and Delete tasks in real-time.
- **Inline Editing**: Seamlessly edit task titles directly within the UI.
- **Robust API**: RESTful Express backend with proper error handling and edge-case validation.
- **Clean Code**: Beginner-friendly codebase with extensive inline documentation and complete separation of concerns.

## Tech Stack

**Frontend**
- React
- Vite
- Plain CSS (Custom Design System)
- Lucide React (Icons)

**Backend**
- Node.js
- Express
- CORS
- In-memory array storage (No database setup required)

## Folder Structure

```text
task-manager-app/
|
|-- frontend/
|   |
|   |-- public/
|   |
|   |-- src/
|   |   |
|   |   |-- components/
|   |   |   |-- TaskForm.jsx
|   |   |   |-- TaskItem.jsx
|   |   |   L-- TaskList.jsx
|   |   |
|   |   |-- services/
|   |   |   L-- api.js
|   |   |
|   |   |-- App.jsx
|   |   |-- main.jsx
|   |   L-- index.css
|   |
|   |-- package.json
|   L-- vite.config.js
|
|-- backend/
|   |
|   |-- routes/
|   |   L-- taskRoutes.js
|   |
|   |-- controllers/
|   |   L-- taskController.js
|   |
|   |-- data/
|   |   L-- tasks.js
|   |
|   |-- package.json
|   L-- server.js
|
|-- README.md
|-- .gitignore
L-- package-lock.json
```

## How to Run the Application

This is a full-stack project with separate frontend and backend directories. To run the complete application, you will need to start **both** the Backend API server and the Frontend Vite development server.

### Prerequisites

Before starting, ensure you have the following installed on your machine:
*   [Node.js](https://nodejs.org/) (v16.0.0 or higher recommended)
*   [npm](https://www.npmjs.com/) (installed automatically with Node.js)

---

### Step-by-Step Execution Guide

Follow these steps to get the application up and running locally.

#### 1. Setup and Run the Backend

The backend is built with Express and runs on port `5000`.

1.  **Open a terminal window** and navigate to the `backend` directory:
    ```bash
    cd backend
    ```
2.  **Install the backend dependencies** (Express, CORS):
    ```bash
    npm install
    ```
3.  **Start the backend server**:
    ```bash
    npm start
    ```
    *(Alternatively, you can run `node server.js`)*
    
    You should see a message in your terminal indicating that the server is running:
    ```text
    Server is running on port 5000
    ```

---

#### 2. Setup and Run the Frontend

The frontend is built with React + Vite and runs on port `5173` by default.

1.  **Open a NEW terminal window** (keep the backend terminal running) and navigate to the `frontend` directory:
    ```bash
    cd frontend
    ```
2.  **Install the frontend dependencies**:
    ```bash
    npm install
    ```
3.  **Start the frontend development server**:
    ```bash
    npm run dev
    ```
    
    Once started, the terminal will display the local URL:
    ```text
      Local:   http://localhost:5173/
    ```

---

### 3. Accessing the Application

1.  Open your preferred web browser.
2.  Navigate to **[http://localhost:5173](http://localhost:5173)**.
3.  You can now start managing your tasks! The frontend automatically communicates with the backend API running at `http://localhost:5000`.

### Troubleshooting & Tips

*   **Port Conflicts:** Ensure port `5000` (backend) and port `5173` (frontend) are not being used by other processes.
*   **Dependency Issues:** If you encounter installation errors, try deleting `node_modules` and running `npm install` again.
*   **Process Control:** To stop either the frontend or backend server, press `Ctrl + C` in the respective terminal window.
