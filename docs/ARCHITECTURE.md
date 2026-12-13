# ProjectBridge System Architecture

ProjectBridge is a layered full-stack web application separating a React + TypeScript SPA frontend from a stateless Spring Boot 3 REST backend backed by MySQL 8 and Flyway migrations.

## High-Level Architecture Diagram

```mermaid
flowchart LR
    subgraph Client["Frontend SPA (React 19 + TypeScript + Vite)"]
        UI["Pages & Tailwind UI"]
        RQ["TanStack Query Cache"]
        AuthCtx["AuthContext (JWT)"]
        Charts["Recharts & React Flow"]
        UI --> RQ
        UI --> AuthCtx
        UI --> Charts
    end

    subgraph Security["Spring Security Layer"]
        JWT["JwtAuthenticationFilter"]
        SecCfg["SecurityConfig & Ownership Checks"]
        JWT --> SecCfg
    end

    subgraph Backend["Spring Boot 3 REST API (/api/v1)"]
        Controllers["REST Controllers"]
        Matching["MatchingService (Weighted Scoring)"]
        Collab["Collaboration & Team Services"]
        Workspace["Workspace, Tasks & Discussions"]
        Notif["NotificationService"]
        Upload["Avatar Upload & Magic-Byte Validator"]

        Controllers --> Matching
        Controllers --> Collab
        Controllers --> Workspace
        Controllers --> Notif
        Controllers --> Upload
    end

    subgraph Data["Persistence Layer"]
        JPA["Spring Data JPA / Hibernate"]
        Flyway["Flyway Migrations (V1, V2)"]
        MySQL[("MySQL 8 Database")]
        Disk[("Local Avatar Storage")]

        JPA --> MySQL
        Flyway --> MySQL
        Upload --> Disk
    end

    RQ -->|"HTTPS / REST + Bearer JWT"| JWT
    SecCfg --> Controllers
    Matching --> JPA
    Collab --> JPA
    Workspace --> JPA
    Notif --> JPA
```

## Key Architectural Decisions

1. **Stateless JWT Authentication**: `JwtService` issues HS256 tokens validated per request by `JwtAuthenticationFilter`. Passwords are hashed using BCrypt.
2. **Backend-Enforced Authorization**: Every sensitive endpoint enforces ownership or membership in the service layer (e.g., `WorkspaceService.requireProjectAndMembership`, owner checks in `ProjectService`, `CollaborationService`, and `TeamService`, author checks in `DiscussionService`).
3. **Transactional Team Formation**: Accepting collaboration requests executes inside `@Transactional` boundaries in `CollaborationService.acceptRequest`, verifying `PENDING` status, duplicate membership, and `team_size_limit` before inserting into `project_members`.
4. **Explainable Matching Engine**: `MatchingService` computes deterministic 0–100 component scores and returns exact matched skills, missing skills, shared interests, and human-readable summaries rather than opaque rankings.
5. **Database-Backed Collaboration**: Workspaces, milestones, tasks, discussions, replies, activity logs, project views, and notifications persist directly in MySQL 8 without simulated or faked real-time state.
