# ProjectBridge REST API Reference

Base URL: `/api/v1`

Interactive OpenAPI / Swagger UI is also available when running the backend at `/swagger-ui.html`.

All authenticated endpoints require `Authorization: Bearer <jwt_token>`.

## Authentication

| Method | Path | Auth | Description |
| --- | --- | --- | --- |
| `POST` | `/auth/register` | Public | Register a new account and receive JWT + profile |
| `POST` | `/auth/login` | Public | Authenticate with email/password and receive JWT |
| `GET` | `/auth/me` | Required | Return authenticated user's full profile |

## Profiles & Skills

| Method | Path | Auth | Description |
| --- | --- | --- | --- |
| `GET` | `/users/me` | Required | Fetch own profile |
| `PUT` | `/users/me` | Required | Update bio, background, availability, categories, interests, and matching weights |
| `POST` | `/users/me/avatar` | Required | Upload PNG/JPEG/WEBP profile image (validated magic bytes, max 2 MB) |
| `GET` | `/uploads/avatars/{filename}` | Public | Serve uploaded profile avatar image |
| `GET` | `/users/{id}` | Optional | View user profile (private email omitted for other viewers) |
| `GET` | `/skills?q=` | Public | List/search skill catalog |
| `GET` | `/users/me/skills` | Required | List authenticated user's skills |
| `POST` | `/users/me/skills` | Required | Add a skill with experience level and optional description (`409` if duplicate) |
| `PUT` | `/users/me/skills/{skillId}` | Required | Update skill experience level or description |
| `DELETE` | `/users/me/skills/{skillId}` | Required | Remove a skill from user's profile |

## Projects & Discovery

| Method | Path | Auth | Description |
| --- | --- | --- | --- |
| `POST` | `/projects` | Required | Create a project and register creator as project owner |
| `GET` | `/projects` | Optional | Discover projects with `search`, `category`, `skill`, `stage`, `collaborationType`, `status`, `sort=newest|relevance`, `page`, `size` |
| `GET` | `/projects/{id}` | Optional | View project details, record recent view, and compute match score for signed-in viewer |
| `PUT` | `/projects/{id}` | Owner | Update project details (`403` for non-owners) |
| `DELETE` | `/projects/{id}` | Owner | Delete project (`403` for non-owners) |
| `GET` | `/projects/recommended` | Required | Get ranked open projects with full `MatchExplanationDto` |
| `GET` | `/projects/mine` | Required | List projects created by the user |
| `GET` | `/projects/saved` | Required | List bookmarked projects |
| `POST` | `/projects/{id}/save` | Required | Bookmark a project |
| `DELETE` | `/projects/{id}/save` | Required | Remove bookmark |

## Collaboration Requests & Teams

| Method | Path | Auth | Description |
| --- | --- | --- | --- |
| `POST` | `/projects/{id}/requests` | Required | Submit application (`409` if already member, duplicate pending, or team full) |
| `GET` | `/projects/{id}/requests` | Owner | Review incoming applications with applicant compatibility explanations |
| `GET` | `/users/me/requests` | Required | List outgoing applications, incoming applications for owned projects, and invitations |
| `PATCH` | `/requests/{id}/accept` | Owner/Invitee | Accept request inside transaction, enforce team-size limit, add team member |
| `PATCH` | `/requests/{id}/reject` | Owner/Invitee | Reject pending application or invitation |
| `PATCH` | `/requests/{id}/withdraw` | Applicant/Owner | Withdraw a pending request |
| `GET` | `/projects/{id}/members` | Required | List project team members |
| `PATCH` | `/projects/{id}/members/{userId}` | Owner | Update a team member's role |
| `DELETE` | `/projects/{id}/members/{userId}` | Owner or Self | Remove member (owner) or leave team (self) |
| `POST` | `/projects/{id}/invitations` | Owner | Invite a user to join a project |
| `GET` | `/users/me/teams` | Required | List active teams and progress summaries |

## Workspace, Tasks, Milestones & Discussions

| Method | Path | Auth | Description |
| --- | --- | --- | --- |
| `GET` | `/projects/{id}/workspace` | Member | Fetch private team workspace, tasks, milestones, progress metrics, and activity logs |
| `POST` | `/projects/{id}/tasks` | Member | Create task (validates assignee membership and notifies assignee) |
| `PUT` | `/tasks/{id}` | Member | Update task status (`TODO`, `IN_PROGRESS`, `REVIEW`, `COMPLETED`), priority, assignee, or due date |
| `DELETE` | `/tasks/{id}` | Member | Delete task |
| `POST` | `/projects/{id}/milestones` | Member | Create project milestone |
| `PUT` | `/milestones/{id}` | Member | Update milestone |
| `DELETE` | `/milestones/{id}` | Member | Delete milestone |
| `GET` | `/projects/{id}/discussions` | Member | List project discussions and replies |
| `POST` | `/projects/{id}/discussions` | Member | Post discussion message (optionally mark important to notify team) |
| `PUT` | `/discussions/{id}` | Author | Edit own discussion post |
| `DELETE` | `/discussions/{id}` | Author | Delete own discussion post |
| `POST` | `/discussions/{id}/replies` | Member | Reply to discussion |
| `PUT` | `/replies/{id}` | Author | Edit own reply |
| `DELETE` | `/replies/{id}` | Author | Delete own reply |

## Notifications & Dashboard

| Method | Path | Auth | Description |
| --- | --- | --- | --- |
| `GET` | `/notifications` | Required | List notifications (also checks approaching task deadlines) and unread count |
| `PATCH` | `/notifications/{id}/read` | Recipient | Mark notification as read |
| `PATCH` | `/notifications/read-all` | Required | Mark all notifications as read |
| `GET` | `/dashboard` | Required | Aggregated real-DB dashboard payload |
