# ProjectBridge Entity-Relationship (ER) Diagram

All 17 normalized tables are managed via Flyway (`backend/src/main/resources/db/migration/V1__init_schema.sql`) with foreign keys, unique constraints, indexes, and timestamps.

```mermaid
erDiagram
    users ||--o{ user_skills : has
    skills ||--o{ user_skills : referenced_by
    users ||--o{ user_interests : has
    users ||--o{ projects : owns
    projects ||--o{ project_required_skills : requires
    skills ||--o{ project_required_skills : required_in
    projects ||--o{ project_interests : tagged_with
    projects ||--o{ project_members : includes
    users ||--o{ project_members : joins
    projects ||--o{ collaboration_requests : receives
    users ||--o{ collaboration_requests : submits
    users ||--o{ saved_projects : bookmarks
    projects ||--o{ saved_projects : bookmarked_in
    users ||--o{ project_views : views
    projects ||--o{ project_views : viewed_in
    projects ||--o{ project_milestones : tracks
    projects ||--o{ project_tasks : contains
    project_milestones ||--o{ project_tasks : groups
    users ||--o{ project_tasks : assigned_to
    projects ||--o{ project_discussions : hosts
    users ||--o{ project_discussions : authors
    project_discussions ||--o{ discussion_replies : has
    users ||--o{ discussion_replies : writes
    users ||--o{ notifications : receives
    projects ||--o{ notifications : relates_to
    projects ||--o{ project_activity_logs : records
    users ||--o{ project_activity_logs : triggers

    users {
        bigint id PK
        varchar email UK
        varchar password_hash
        varchar full_name
        varchar availability_status
        varchar experience_level
        int weekly_availability_hours
        double match_weight_skill
        double match_weight_interest
        double match_weight_experience
        double match_weight_availability
    }

    projects {
        bigint id PK
        bigint owner_id FK
        varchar title
        varchar category
        varchar preferred_experience_level
        int team_size_limit
        varchar stage
        varchar collaboration_type
        int weekly_hours_expected
        varchar status
    }

    project_members {
        bigint id PK
        bigint project_id FK
        bigint user_id FK
        varchar project_role
        boolean is_owner
    }

    collaboration_requests {
        bigint id PK
        bigint project_id FK
        bigint applicant_id FK
        varchar request_type
        varchar status
        double match_score_snapshot
    }

    project_tasks {
        bigint id PK
        bigint project_id FK
        bigint milestone_id FK
        bigint assignee_id FK
        varchar status
        varchar priority
        date due_date
    }
```

## Integrity & Constraint Highlights

- `uq_user_skills_user_skill`: prevents duplicate skills on the same user profile.
- `uq_project_members_unique`: ensures a user cannot join the same project twice.
- `uq_saved_projects_unique` & `uq_project_views_unique`: prevent duplicate bookmarks or view records.
- Foreign keys use `ON DELETE CASCADE` for project/user-owned child records and `ON DELETE SET NULL` for optional references (e.g., task assignee or milestone link).
