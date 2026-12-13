# ProjectBridge

**ProjectBridge** is a full-stack team-matching and project collaboration platform designed for students, developers, designers, researchers, freelancers, and professionals to turn project ideas into balanced, accountable teams.

## Key Capabilities

- **Authentication & Rich Profiles**: JWT authentication, BCrypt password hashing, profile editing, availability tracking, interest tags, and validated avatar image uploads (`PNG`, `JPEG`, `WEBP`).
- **Skill Management**: Catalog + custom skills with experience levels (`BEGINNER`–`EXPERT`), descriptions, and duplicate prevention per user.
- **Project Creation & Discovery**: Structured project specs (problem statement, proposed solution, required skills, stage, team-size limit, collaboration type), multi-facet search/filtering, sorting by newest or relevance, and saved favourites.
- **Explainable Intelligent Matching**: Transparent weighted compatibility scoring (`50%` Skill, `20%` Interest, `20%` Experience, `10%` Availability by default) with component breakdowns, matching/missing skills, shared interests, and user-customizable weights.
- **Collaboration Requests & Team Governance**: Purposeful applications with owner compatibility review, transactional accept/reject/withdraw workflows, invitation support, team-size limit enforcement, role assignment, and leave/remove controls.
- **Private Project Workspaces**: Restricted to accepted team members; includes milestones, task management (`TODO`, `IN_PROGRESS`, `REVIEW`, `COMPLETED`), deadline tracking, Recharts progress analytics, an interactive React Flow team & milestone map, activity logs, and a persistent project discussion board.
- **In-App Notifications & Real Dashboard**: Live database-backed dashboard and notification center for applications, acceptances, invitations, task assignments, approaching deadlines, and important team updates.

## Tech Stack

- **Frontend**: React 19, TypeScript, Vite, Tailwind CSS, React Router, TanStack Query, React Hook Form, Recharts, React Flow (`@xyflow/react`), Lucide Icons.
- **Backend**: Java 17+, Spring Boot 3.4, Spring Security (JWT), Spring Data JPA, Flyway, OpenAPI/Swagger UI.
- **Database**: MySQL 8 (with H2 `MODE=MySQL` profile for zero-config testing/demo).
- **Testing**: JUnit 5, Mockito, MockMvc, Vitest, React Testing Library, Playwright.

## Documentation

- [System Architecture & Diagram](docs/ARCHITECTURE.md)
- [Database ER Diagram](docs/ER_DIAGRAM.md)
- [REST API Reference](docs/API_REFERENCE.md)
- [Matching Algorithm Explanation](docs/MATCHING_ALGORITHM.md)

## Demonstration Accounts (Sample Data)

All seeded demo accounts use the password **`DemoPass123!`** and are clearly labelled `(Demo)` in the UI and database (`V2__seed_demo_data.sql`):

| Name | Email | Focus |
| --- | --- | --- |
| Alex Chen (Demo) | `alex.chen@demo.projectbridge.dev` | CS Student · Java, React, MySQL |
| Maya Patel (Demo) | `maya.patel@demo.projectbridge.dev` | UI/UX Designer · Figma, Graphic Design |
| Liam Okafor (Demo) | `liam.okafor@demo.projectbridge.dev` | ML Researcher · Python, Machine Learning |
| Priya Sharma (Demo) | `priya.sharma@demo.projectbridge.dev` | Backend Architect · Java, Spring Boot, Cloud |

> Note: Seed data includes sample users, skills, projects, tasks, and discussions, with **zero** fabricated pending collaboration requests.

## Installation & Running Locally

### Prerequisites
- Java 17+ (tested on JDK 23)
- Maven 3.9+
- Node.js 20+ & npm
- MySQL 8.0+

### 1. Configure MySQL 8 Database
Ensure MySQL 8 is running on `localhost:3306` and set environment variables (or edit `backend/src/main/resources/application.yml`):

```powershell
$env:PB_DB_URL="jdbc:mysql://localhost:3306/projectbridge?createDatabaseIfNotExist=true&useSSL=false&allowPublicKeyRetrieval=true&serverTimezone=UTC"
$env:PB_DB_USERNAME="root"
$env:PB_DB_PASSWORD="your_mysql_password"
```

Flyway (`V1__init_schema.sql` and `V2__seed_demo_data.sql`) runs automatically on startup.

*(Optional zero-config demo mode using embedded H2 in MySQL compatibility mode: pass `--spring.profiles.active=demo` when starting the backend.)*

### 2. Start Backend (`http://localhost:8080`)
```powershell
cd backend
mvn spring-boot:run
```
Swagger UI is available at `http://localhost:8080/swagger-ui.html`.

### 3. Start Frontend (`http://localhost:5173`)
```powershell
cd frontend
npm install
npm run dev
```

## Running Automated Tests

### Backend Tests (JUnit 5 + Mockito + Full End-to-End Integration Suite)
```powershell
cd backend
mvn test
```

### Frontend Unit & Component Tests (Vitest)
```powershell
cd frontend
npm test
```

### End-to-End Browser Tests (Playwright)
With backend (`http://localhost:8080`) and frontend (`http://localhost:5173`) running:
```powershell
cd frontend
npx playwright install chromium
npm run test:e2e
```
