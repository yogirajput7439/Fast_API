# JobSeeker – Job Discovery & Application Platform

A full-stack job discovery and application platform built with **React, FastAPI, and PostgreSQL**. JobSeeker allows candidates to explore job opportunities, search and filter listings, apply for jobs, and track their applications through a dedicated dashboard. Administrators can manage job listings, monitor applications, and review applicants through an admin dashboard.

The project focuses on building a practical full-stack application with REST APIs, JWT-based authentication, role-based authorization, database integration, and a responsive frontend.

## Live Demo

- **Frontend:** [JobSeeker – Live Application](https://fast-api-eta-eight.vercel.app/)
- **Backend API:** Configure with your deployed backend URL.
- **API Documentation:** `/docs` on the running FastAPI backend.
- **GitHub Repository:** [yogirajput7439/fast_api](https://github.com/yogirajput7439/fast_api)

## Key Features

### For Job Seekers
- User registration and secure login.
- Browse available job opportunities.
- Search jobs by title and location.
- Filter jobs by job type and salary range.
- View detailed job descriptions.
- Apply for available jobs.
- Prevent duplicate job applications.
- Track submitted applications.
- View application status through a personal dashboard.

### For Administrators
- Secure administrator authentication.
- Dedicated admin dashboard.
- Create, update, and delete job listings.
- Manage job information and availability.
- View applicants for individual jobs.
- Review candidate application details.
- Update application statuses.
- Monitor total jobs, candidates, and applications.

## Technology Stack

| Category | Technologies |
|---|---|
| Frontend | React 19, JavaScript |
| Frontend Routing | React Router |
| HTTP Client | Axios |
| Build Tool | Vite |
| Backend | Python, FastAPI |
| ORM | SQLAlchemy |
| Database | PostgreSQL |
| Authentication | JWT |
| Password Security | Secure Password Hashing |
| API Validation | Pydantic |
| API Documentation | Swagger UI, OpenAPI |
| Version Control | Git, GitHub |
| Frontend Deployment | Vercel |

## System Architecture

JobSeeker follows a client-server architecture. The React frontend communicates with the FastAPI backend through HTTP requests. The backend handles business logic, authentication, validation, and database operations.

![JobSeeker System Architecture](https://gitdiagram.com/yogirajput7439/fast_api/diagram.png)

[View Interactive Architecture Diagram](https://gitdiagram.com/yogirajput7439/fast_api)

### Architecture Overview

**1. Presentation Layer – React**

Responsible for the user interface and navigation.

- `App.jsx` – Application routing.
- `Home.jsx` – Job discovery.
- `Jobs.jsx` – Job search and listings.
- `JobDetails.jsx` – Individual job information.
- `Login.jsx` – User authentication.
- `Register.jsx` – User registration.
- `Dashboard.jsx` – Applicant dashboard.
- `AdminDashboard.jsx` – Administrator dashboard.
- `api.js` – Centralized HTTP communication.

**2. API Layer – FastAPI**

Handles incoming HTTP requests and application workflows.

- User registration and login.
- Job listing and management.
- Job application processing.
- Application status management.
- Dashboard data and applicant information.

**3. Authentication and Validation Layer**

Responsible for application security and data validation.

- `security.py` – Password hashing and JWT generation.
- `dependencies.py` – Authentication and authorization dependencies.
- `schemas.py` – Request and response validation using Pydantic.

**4. Data Access Layer**

Responsible for database connectivity and persistence.

- `database.py` – Database engine and session management.
- `models.py` – SQLAlchemy database models.
- PostgreSQL – Persistent application data storage.

## Application Workflow

### Job Seeker Workflow

1. A user registers or logs into the platform.
2. The backend validates credentials and generates a JWT access token.
3. The frontend uses the token for protected API requests.
4. The user explores and searches available jobs.
5. The user views job details and submits an application.
6. The backend validates the application and stores it in PostgreSQL.
7. The user tracks submitted applications through the dashboard.

### Administrator Workflow

1. An administrator logs into the platform.
2. The backend verifies the JWT and administrator role.
3. The administrator accesses the protected dashboard.
4. Job listings can be created, updated, or deleted.
5. The administrator views applicants for each job.
6. Application statuses can be updated and managed.

## Project Structure

```text
fast_api/
│
├── backend/
│   └── app/
│       ├── main.py
│       ├── database.py
│       ├── models.py
│       ├── schemas.py
│       ├── security.py
│       └── dependencies.py
│
├── frontend/
│   ├── src/
│   │   ├── pages/
│   │   │   ├── Home.jsx
│   │   │   ├── Jobs.jsx
│   │   │   ├── JobDetails.jsx
│   │   │   ├── Login.jsx
│   │   │   ├── Register.jsx
│   │   │   ├── Dashboard.jsx
│   │   │   └── AdminDashboard.jsx
│   │   │
│   │   ├── services/
│   │   │   └── api.js
│   │   │
│   │   └── App.jsx
│   │
│   └── package.json
│
├── tests/
│
├── main.py
├── database.py
├── dependencies.py
├── models.py
├── schemas.py
├── security.py
├── conftest.py
├── jwt_test.py
├── testing.py
│
├── .gitignore
└── README.md
```

The root-level Python files are also present in the repository. The primary application implementation is organized under `backend/app/`.

## Getting Started

Follow these instructions to run the project locally.

### Prerequisites

Make sure you have installed:

- Python 3.10+
- Node.js and npm
- PostgreSQL
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/yogirajput7439/fast_api.git

cd fast_api
```

### 2. Configure the Backend

Navigate to the backend application:

```bash
cd backend/app
```

Create a virtual environment:

```bash
python -m venv venv
```

Activate the environment.

**macOS / Linux**

```bash
source venv/bin/activate
```

**Windows**

```bash
venv\Scripts\activate
```

Install the required backend dependencies according to the project imports and your environment:

```bash
pip install fastapi uvicorn sqlalchemy psycopg[binary] python-dotenv pwdlib python-jose[cryptography] pydantic
```

### 3. Configure Environment Variables

Create a `.env` file inside `backend/app/`.

```env
DATABASE_URL=postgresql+psycopg://username:password@localhost:5432/job_management

SECRET_KEY=your_secret_key

ALGORITHM=HS256

ACCESS_TOKEN_EXPIRE_MINUTES=30
```

Replace the database credentials with your local PostgreSQL configuration.

**Important:** Never commit your `.env` file or expose your secret key in a public repository.

### 4. Start the Backend Server

From the `backend/app/` directory:

```bash
uvicorn main:app --reload
```

Backend server:

```text
http://127.0.0.1:8000
```

Interactive API documentation:

```text
http://127.0.0.1:8000/docs
```

### 5. Configure the Frontend

Open a new terminal and navigate to the frontend directory:

```bash
cd fast_api/frontend
```

Install frontend dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

Frontend application:

```text
http://localhost:5173
```

## API Overview

The following table describes the main API endpoints implemented in the backend.

| Method | Endpoint | Description | Access |
|---|---|---|---|
| POST | `/register` | Register a new user | Public |
| POST | `/login` | Authenticate user | Public |
| GET | `/user/me` | Get current user profile | Authenticated |
| GET | `/jobs` | Get and filter jobs | Public |
| GET | `/jobs/{job_id}` | Get job details | Public |
| POST | `/jobs` | Create a job | Admin |
| PUT | `/jobs/{job_id}` | Update a job | Admin |
| DELETE | `/jobs/{job_id}` | Delete a job | Admin |
| POST | `/jobs/{job_id}/apply` | Apply for a job | Job Seeker |
| GET | `/applications/my` | View my applications | Authenticated |
| GET | `/admin/dashboard` | Get admin dashboard data | Admin |
| GET | `/admin/jobs/{job_id}/applicants` | View job applicants | Admin |
| PATCH | `/applications/{application_id}/status` | Update application status | Admin |

For complete request and response schemas, explore the interactive Swagger documentation at `/docs`.

## Database Design

The application uses PostgreSQL with SQLAlchemy ORM for relational data management.

Core entities include:

- **User:** Stores user information, credentials, and roles.
- **Job:** Stores job listings, company information, salary, location, and job type.
- **JobApplication:** Connects job seekers with jobs and tracks application statuses.

The relationship between these entities supports multiple job listings, multiple applications, and applicant tracking.

## Security Implementation

Security is an important part of the application.

- Passwords are stored using secure password hashing rather than plain text.
- JWT access tokens are used for authentication.
- Protected API endpoints verify authenticated users.
- Role-based authorization separates administrator and job seeker permissions.
- Pydantic schemas validate incoming request data.
- Duplicate job applications are prevented.
- Database integrity errors are handled with appropriate HTTP responses.

## Future Improvements

Potential improvements planned for future development:

- Resume upload and document management.
- Email notifications for application updates.
- Advanced job recommendation system.
- Company-specific accounts and job posting permissions.
- Improved application analytics.
- Automated backend testing and CI/CD integration.
- Enhanced search and filtering capabilities.

## Learning Outcomes

Building JobSeeker provides practical experience with:

- Designing and developing RESTful APIs using FastAPI.
- Building frontend applications using React.
- Connecting React applications with backend APIs.
- Implementing JWT authentication and role-based authorization.
- Working with PostgreSQL and SQLAlchemy ORM.
- Designing relational database models.
- Handling API errors and validating user input.
- Deploying full-stack applications.

## Contributing

Contributions, suggestions, and feedback are welcome.

1. Fork the repository.
2. Create a feature branch.
3. Implement your changes.
4. Commit your changes.
5. Open a pull request.

## Author

**Yogesh Mandawat**

- GitHub: [@yogirajput7439](https://github.com/yogirajput7439)
- LinkedIn: [Yogesh Mandawat](https://www.linkedin.com/in/yogesh-mandawat-041418373/)

---

If you find this project useful, consider giving the repository a ⭐ on GitHub.

**Built with Python, FastAPI, React, and PostgreSQL.**
