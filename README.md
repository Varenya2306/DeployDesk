# DeployDesk – Cloud Deployment & Incident Management Dashboard

**Streamlining Deployments. Simplifying Incident Management. Empowering Developers.**

DeployDesk is a full-stack MERN application designed to provide a centralized dashboard for managing software projects, tracking deployment records, monitoring incidents, and maintaining development activity logs.

It offers an organized interface for developers to oversee project operations, monitor deployment statuses, manage incidents, and gain insights through a unified dashboard.

## Features
## Application Screenshots

### Dashboard
![DeployDesk Dashboard](screenshots/dashboard.png)

### Project Management
![Projects](screenshots/projects.png)

### Deployment Management
![Deployments](screenshots/deployments.png)

### Incident Management
![Incidents](screenshots/incidents.png)

### Activity Tracking
![Activities](screenshots/activities.png)

### 1. Dashboard
- Centralized overview of project operations.
- Key statistics and performance indicators.
- Quick access to important management modules.

### 2. Project Management
- Create, view, update, and delete projects.
- Maintain project information in one place.
- Associate deployments with their respective projects.

### 3. Deployment Management
- Create and manage deployment records.
- Track application versions and environments.
- Monitor deployment statuses.
- Maintain deployment activity history.

### 4. Incident Management
- Create and manage incidents.
- Track incident information and statuses.
- Maintain organized incident records.

### 5. Activity Tracking
- Maintain a record of important application activities.
- Track project and deployment operations.
- View recent activities through a centralized interface.

### 6. Settings
- Manage available application preferences.
- Customize dashboard appearance.
- Access notification-related settings.

### 7. User Interface
- Modern dashboard interface.
- Dark and light themes.
- Responsive layouts.
- Search functionality.
- Interactive components and notifications.

## Technology Stack

| Component | Technology |
|---|---|
| Frontend | React 19 |
| Build Tool | Vite 8 |
| Backend | Node.js |
| Backend Framework | Express.js 5 |
| Database | MongoDB Atlas |
| ODM | Mongoose |
| API Communication | REST API |
| Icons | Lucide React |
| Styling | CSS |

## Project Structure

```text
DeployDesk/
│
├── backend/
│   ├── config/
│   │   └── db.js
│   │
│   ├── controllers/
│   │   ├── activityController.js
│   │   ├── dashboardController.js
│   │   ├── deploymentController.js
│   │   ├── incidentController.js
│   │   └── projectController.js
│   │
│   ├── models/
│   │   ├── Activity.js
│   │   ├── Deployment.js
│   │   ├── Incident.js
│   │   └── Project.js
│   │
│   ├── routes/
│   │   ├── activityRoutes.js
│   │   ├── dashboardRoutes.js
│   │   ├── deploymentRoutes.js
│   │   ├── incidentRoutes.js
│   │   └── projectRoutes.js
│   │
│   ├── .env
│   ├── package.json
│   └── server.js
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── styles/
│   │   ├── App.jsx
│   │   ├── App.css
│   │   ├── main.jsx
│   │   └── index.css
│   │
│   ├── package.json
│   └── index.html
│
├── .gitignore
└── README.md
```

## Installation and Setup

### Prerequisites

Make sure you have installed:

- Node.js
- npm
- MongoDB Atlas account
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/Varenya2306/DeployDesk.git
```

Navigate to the project directory:

```bash
cd DeployDesk
```

### 2. Backend Setup

Navigate to the backend directory:

```bash
cd backend
```

Install dependencies:

```bash
npm install
```

Create a `.env` file inside the backend directory:

```env
PORT=5000
MONGO_URI=your_mongodb_atlas_connection_string
```

Replace the placeholder with your MongoDB Atlas connection string.

Start the backend:

```bash
npm run dev
```

The backend will run at:

```text
http://localhost:5000
```

You can verify the server using:

```text
http://localhost:5000/
```

Expected response:

```json
{
  "success": true,
  "message": "DeployDesk API is running!"
}
```

### 3. Frontend Setup

Open a second terminal and navigate to the frontend directory:

```bash
cd DeployDesk/frontend
```

Install dependencies:

```bash
npm install
```

Create a `.env` file inside the frontend directory:

```env
VITE_API_URL=http://localhost:5000/api
```

Start the frontend development server:

```bash
npm run dev
```

Vite will display the local development URL in the terminal.

Open that URL in your browser to access DeployDesk.

## API Endpoints

The backend exposes the following REST API modules:

| Module | Base Endpoint | Description |
|---|---|---|
| Projects | `/api/projects` | Project management |
| Deployments | `/api/deployments` | Deployment record management |
| Incidents | `/api/incidents` | Incident management |
| Activities | `/api/activities` | Activity tracking |
| Dashboard | `/api/dashboard` | Dashboard information |

The API supports HTTP operations including GET, POST, PUT, PATCH, and DELETE through the frontend API service.

## Available Scripts

### Backend

| Command | Description |
|---|---|
| `npm start` | Starts the backend server |
| `npm run dev` | Starts the backend in development mode |

### Frontend

| Command | Description |
|---|---|
| `npm run dev` | Starts the Vite development server |
| `npm run build` | Creates a production build |
| `npm run preview` | Previews the production build |
| `npm run lint` | Runs ESLint checks |

## Environment Variables

The application uses environment variables to configure database connectivity and frontend-backend communication.

**Backend (`backend/.env`)**

| Variable | Description |
|---|---|
| `PORT` | Backend server port |
| `MONGO_URI` | MongoDB Atlas connection string |

**Frontend (`frontend/.env`)**

| Variable | Description |
|---|---|
| `VITE_API_URL` | Backend API base URL |

Never commit actual environment files, database credentials, or secrets to GitHub.

## Future Enhancements

- Integration with cloud deployment providers.
- Automated CI/CD pipeline integration.
- User authentication and role-based access control.
- Real-time deployment and incident notifications.
- Advanced analytics and reporting.
- Deployment pipeline monitoring.

## Project Information

**Project Name:** DeployDesk

**Category:** Full-Stack Web Application

**Architecture:** MERN Stack

**Repository:** https://github.com/Varenya2306/DeployDesk

---

**DeployDesk – Streamlining Deployments. Simplifying Incident Management. Empowering Developers.**