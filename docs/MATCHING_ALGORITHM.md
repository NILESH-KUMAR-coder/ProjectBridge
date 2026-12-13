# ProjectBridge Intelligent Team Matching Algorithm

ProjectBridge uses a deterministic, transparent, and user-configurable weighted scoring model (`MatchingService.java`) to recommend compatible projects and explain why each match was surfaced.

## Weighted Formula

By default, ProjectBridge uses the following initial design weights (which are starting heuristics, not scientifically validated constants, and can be customized by each user in **Recommended** or **Settings**):

- **Skill Compatibility ($W_{\text{skill}}$)**: `50%` (`0.50`)
- **Interest Compatibility ($W_{\text{interest}}$)**: `20%` (`0.20`)
- **Experience Compatibility ($W_{\text{experience}}$)**: `20%` (`0.20`)
- **Availability Compatibility ($W_{\text{availability}}$)**: `10%` (`0.10`)

Whenever a user updates their weights, the backend normalizes them so $W_{\text{skill}} + W_{\text{interest}} + W_{\text{experience}} + W_{\text{availability}} = 1.0$.

$$\text{Match Score} = (\text{Skill Score} \times W_{\text{skill}}) + (\text{Interest Score} \times W_{\text{interest}}) + (\text{Experience Score} \times W_{\text{experience}}) + (\text{Availability Score} \times W_{\text{availability}})$$

> **Important Transparency Note**: The resulting score (`0–100`) is a weighted compatibility index based on profile and project metadata. It is **not** a statistical probability of project success.

## Component Normalization (0–100 Scale)

### A. Skill Compatibility (`0–100`)
- Each required skill carries a weight (`1.0` for `REQUIRED`, `0.5` for `NICE_TO_HAVE`).
- If a user holds the required skill:
  - User skill level $\ge$ project minimum: `1.00` credit (`metRequirement = true`)
  - One tier below minimum: `0.80` credit
  - Two or more tiers below minimum: `0.65` credit
- Missing skills receive `0.00` credit and are explicitly surfaced in `missingSkills`.
- If a project specifies no required skills, the skill score defaults to `80.0`.

### B. Interest Compatibility (`0–100`)
- Compares the user's `user_interests` and `preferred_categories` against the project's `project_interests` and `category`.
- When project interest tags are defined: up to `80` points come from tag overlap ratio, plus `20` points if the project's category is among the user's preferred categories.
- Shared interest tags are returned verbatim in `sharedInterests`.

### C. Experience Compatibility (`0–100`)
- Maps experience tiers (`BEGINNER = 1`, `INTERMEDIATE = 2`, `ADVANCED = 3`, `EXPERT = 4`):
  - Project prefers `ANY` or exact tier match: `100`
  - Exceeds by 1 tier: `90`; by 2+ tiers: `80`
  - 1 tier below: `65`; 2 tiers below: `35`; 3 tiers below: `15`

### D. Availability Compatibility (`0–100`)
- Compares `weekly_availability_hours` against the project's `weekly_hours_expected`:
  - Base ratio: $\min(1.0, \frac{\text{User Hours}}{\text{Expected Hours}}) \times 100$
  - Adjusted by `availability_status`:
    - `AVAILABLE`: `100%` of base ratio
    - `OPEN_TO_OPPORTUNITIES`: `95%` of base ratio
    - `BUSY`: capped at `40`
    - `NOT_AVAILABLE`: `0`

## Explainability Output

Every scored match returns a `MatchExplanationDto` containing:
- `overallScore` and individual normalized component scores (`skillScore`, `interestScore`, `experienceScore`, `availabilityScore`)
- Active `weights`
- `matchingSkills` and `missingSkills`
- `sharedInterests`
- `experienceSummary`, `availabilitySummary`, and `summaryText`
- `isProbability = false`
