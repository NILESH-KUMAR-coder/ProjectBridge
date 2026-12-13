-- Seed skills catalog and clearly labelled demonstration accounts & sample projects.
-- Demo account password for all demo users: DemoPass123!

INSERT INTO skills (name, category) VALUES
('Java', 'Backend'),
('Python', 'AI & Data'),
('React', 'Frontend'),
('TypeScript', 'Frontend'),
('Spring Boot', 'Backend'),
('UI/UX', 'Design'),
('Machine Learning', 'AI & Data'),
('Data Analysis', 'AI & Data'),
('Graphic Design', 'Design'),
('Research', 'Research'),
('Marketing', 'Business'),
('MySQL', 'Backend'),
('Node.js', 'Backend'),
('Flutter', 'Mobile'),
('Product Management', 'Business'),
('Figma', 'Design'),
('Natural Language Processing', 'AI & Data'),
('Cloud Architecture', 'Backend'),
('Cybersecurity', 'Backend'),
('Technical Writing', 'Research');

INSERT INTO users (
    email, password_hash, full_name, headline, bio, background_type,
    education_or_background, location, availability_status, experience_level,
    weekly_availability_hours, preferred_collaboration_role, preferred_categories,
    github_url, linkedin_url
) VALUES
('alex.chen@demo.projectbridge.dev', '$2a$10$TfqCjlrLnHRyd8stMNwh/O2Y5zMzyDx45BIk.NVf4Uikpr6RGXoJW',
 'Alex Chen (Demo)', 'CS Undergraduate & Full-Stack Builder',
 'Final-year Computer Science student passionate about building practical FinTech and AI tools with clean engineering.',
 'STUDENT', 'B.S. Computer Science (Class of 2027)', 'San Francisco, CA',
 'AVAILABLE', 'INTERMEDIATE', 15, 'Full-Stack Developer',
 'ARTIFICIAL_INTELLIGENCE,WEB_DEVELOPMENT',
 'https://github.com/demo-alexchen', 'https://linkedin.com/in/demo-alexchen'),

('maya.patel@demo.projectbridge.dev', '$2a$10$TfqCjlrLnHRyd8stMNwh/O2Y5zMzyDx45BIk.NVf4Uikpr6RGXoJW',
 'Maya Patel (Demo)', 'Product Designer & Accessibility Advocate',
 'Human-centered UI/UX designer focused on intuitive consumer apps, design systems, and social impact initiatives.',
 'DESIGNER', 'M.Des Interaction Design', 'Seattle, WA',
 'AVAILABLE', 'ADVANCED', 12, 'UI/UX Lead',
 'DESIGN,WEB_DEVELOPMENT,SOCIAL_IMPACT,MOBILE_APPLICATIONS',
 'https://github.com/demo-mayapatel', 'https://linkedin.com/in/demo-mayapatel'),

('liam.okafor@demo.projectbridge.dev', '$2a$10$TfqCjlrLnHRyd8stMNwh/O2Y5zMzyDx45BIk.NVf4Uikpr6RGXoJW',
 'Liam Okafor (Demo)', 'Applied ML Researcher & Data Scientist',
 'Graduate researcher exploring interpretable machine learning models, NLP pipelines, and quantitative analysis.',
 'RESEARCHER', 'M.S. Machine Learning & Data Science', 'Boston, MA',
 'OPEN_TO_OPPORTUNITIES', 'ADVANCED', 10, 'ML Engineer',
 'ARTIFICIAL_INTELLIGENCE,RESEARCH',
 'https://github.com/demo-liamokafor', 'https://linkedin.com/in/demo-liamokafor'),

('priya.sharma@demo.projectbridge.dev', '$2a$10$TfqCjlrLnHRyd8stMNwh/O2Y5zMzyDx45BIk.NVf4Uikpr6RGXoJW',
 'Priya Sharma (Demo)', 'Senior Java & Distributed Systems Engineer',
 'Backend engineer mentoring student teams and architecting scalable Spring Boot & MySQL platforms.',
 'DEVELOPER', 'B.Tech Software Engineering, 5 yrs industry', 'Austin, TX',
 'AVAILABLE', 'EXPERT', 18, 'Backend Architect',
 'WEB_DEVELOPMENT,ENTREPRENEURSHIP',
 'https://github.com/demo-priyasharma', 'https://linkedin.com/in/demo-priyasharma');

INSERT INTO user_skills (user_id, skill_id, experience_level, description) VALUES
((SELECT id FROM users WHERE email = 'alex.chen@demo.projectbridge.dev'), (SELECT id FROM skills WHERE name = 'Java'), 'INTERMEDIATE', 'Built REST services in Java 17 and Spring Boot coursework.'),
((SELECT id FROM users WHERE email = 'alex.chen@demo.projectbridge.dev'), (SELECT id FROM skills WHERE name = 'React'), 'INTERMEDIATE', 'Created responsive dashboards using React and TypeScript.'),
((SELECT id FROM users WHERE email = 'alex.chen@demo.projectbridge.dev'), (SELECT id FROM skills WHERE name = 'MySQL'), 'BEGINNER', 'Schema design and SQL queries for academic projects.'),
((SELECT id FROM users WHERE email = 'maya.patel@demo.projectbridge.dev'), (SELECT id FROM skills WHERE name = 'UI/UX'), 'EXPERT', 'End-to-end UX research, wireframing, and usability testing.'),
((SELECT id FROM users WHERE email = 'maya.patel@demo.projectbridge.dev'), (SELECT id FROM skills WHERE name = 'Figma'), 'ADVANCED', 'Component libraries and interactive Figma prototypes.'),
((SELECT id FROM users WHERE email = 'maya.patel@demo.projectbridge.dev'), (SELECT id FROM skills WHERE name = 'Graphic Design'), 'ADVANCED', 'Visual identity, brand systems, and accessible layouts.'),
((SELECT id FROM users WHERE email = 'maya.patel@demo.projectbridge.dev'), (SELECT id FROM skills WHERE name = 'React'), 'BEGINNER', 'Basic React component styling with Tailwind CSS.'),
((SELECT id FROM users WHERE email = 'liam.okafor@demo.projectbridge.dev'), (SELECT id FROM skills WHERE name = 'Machine Learning'), 'ADVANCED', 'Predictive modeling, evaluation, and feature engineering.'),
((SELECT id FROM users WHERE email = 'liam.okafor@demo.projectbridge.dev'), (SELECT id FROM skills WHERE name = 'Python'), 'EXPERT', 'Python data pipelines with scikit-learn and PyTorch.'),
((SELECT id FROM users WHERE email = 'liam.okafor@demo.projectbridge.dev'), (SELECT id FROM skills WHERE name = 'Data Analysis'), 'ADVANCED', 'Statistical analysis, visualization, and A/B testing.'),
((SELECT id FROM users WHERE email = 'liam.okafor@demo.projectbridge.dev'), (SELECT id FROM skills WHERE name = 'Research'), 'INTERMEDIATE', 'Literature synthesis and experimental validation.'),
((SELECT id FROM users WHERE email = 'priya.sharma@demo.projectbridge.dev'), (SELECT id FROM skills WHERE name = 'Java'), 'EXPERT', 'Production Java microservices and concurrency.'),
((SELECT id FROM users WHERE email = 'priya.sharma@demo.projectbridge.dev'), (SELECT id FROM skills WHERE name = 'Spring Boot'), 'EXPERT', 'Spring Boot 3, Spring Security, and JPA optimization.'),
((SELECT id FROM users WHERE email = 'priya.sharma@demo.projectbridge.dev'), (SELECT id FROM skills WHERE name = 'MySQL'), 'ADVANCED', 'MySQL indexing, migrations, and query tuning.'),
((SELECT id FROM users WHERE email = 'priya.sharma@demo.projectbridge.dev'), (SELECT id FROM skills WHERE name = 'Cloud Architecture'), 'ADVANCED', 'Cloud deployments and container orchestration.');

INSERT INTO user_interests (user_id, interest_name) VALUES
((SELECT id FROM users WHERE email = 'alex.chen@demo.projectbridge.dev'), 'FinTech'),
((SELECT id FROM users WHERE email = 'alex.chen@demo.projectbridge.dev'), 'Personal Finance'),
((SELECT id FROM users WHERE email = 'alex.chen@demo.projectbridge.dev'), 'Artificial Intelligence'),
((SELECT id FROM users WHERE email = 'alex.chen@demo.projectbridge.dev'), 'Web Applications'),
((SELECT id FROM users WHERE email = 'maya.patel@demo.projectbridge.dev'), 'FinTech'),
((SELECT id FROM users WHERE email = 'maya.patel@demo.projectbridge.dev'), 'Accessibility'),
((SELECT id FROM users WHERE email = 'maya.patel@demo.projectbridge.dev'), 'Design Systems'),
((SELECT id FROM users WHERE email = 'maya.patel@demo.projectbridge.dev'), 'Climate Tech'),
((SELECT id FROM users WHERE email = 'maya.patel@demo.projectbridge.dev'), 'Social Impact'),
((SELECT id FROM users WHERE email = 'liam.okafor@demo.projectbridge.dev'), 'Personal Finance'),
((SELECT id FROM users WHERE email = 'liam.okafor@demo.projectbridge.dev'), 'Artificial Intelligence'),
((SELECT id FROM users WHERE email = 'liam.okafor@demo.projectbridge.dev'), 'Healthcare'),
((SELECT id FROM users WHERE email = 'liam.okafor@demo.projectbridge.dev'), 'Research'),
((SELECT id FROM users WHERE email = 'priya.sharma@demo.projectbridge.dev'), 'EdTech'),
((SELECT id FROM users WHERE email = 'priya.sharma@demo.projectbridge.dev'), 'Entrepreneurship'),
((SELECT id FROM users WHERE email = 'priya.sharma@demo.projectbridge.dev'), 'Developer Tools'),
((SELECT id FROM users WHERE email = 'priya.sharma@demo.projectbridge.dev'), 'FinTech');

INSERT INTO projects (
    owner_id, title, description, problem_statement, proposed_solution,
    category, preferred_experience_level, team_size_limit, expected_duration,
    stage, collaboration_type, weekly_hours_expected, status
) VALUES
((SELECT id FROM users WHERE email = 'alex.chen@demo.projectbridge.dev'),
 'AI-Powered Personal Finance Application',
 'An intelligent budgeting and cash-flow coach for students and early-career professionals that categorizes spending, detects subscription creep, and forecasts monthly savings goals.',
 'Students and young professionals struggle with fragmented banking tools and generic spreadsheets that fail to explain spending habits or warn before cash-flow shortfalls.',
 'Build a Java/Spring Boot backend with a clean React + Tailwind dashboard, paired with an explainable machine learning categorization and cash-flow forecasting service and thoughtful UI/UX.',
 'ARTIFICIAL_INTELLIGENCE', 'INTERMEDIATE', 4, '12 weeks',
 'PROTOTYPE', 'REMOTE', 10, 'TEAM_FORMING'),

((SELECT id FROM users WHERE email = 'maya.patel@demo.projectbridge.dev'),
 'Campus Sustainability & Carbon Tracker',
 'A collaborative campus web platform helping students track commuting, dining, and energy choices while organizing department sustainability challenges.',
 'Universities publish annual sustainability reports, yet students have no actionable, team-oriented way to measure and reduce their weekly campus footprint.',
 'Deliver a TypeScript + React web platform with interactive data visualizations, gamified team milestones, and transparent carbon calculation methodology.',
 'SOCIAL_IMPACT', 'INTERMEDIATE', 4, '10 weeks',
 'IDEA', 'HYBRID', 8, 'OPEN'),

((SELECT id FROM users WHERE email = 'liam.okafor@demo.projectbridge.dev'),
 'Open-Source Clinical Research Literature Synthesizer',
 'A research assistant that clusters preprints, extracts study cohorts and outcomes, and generates structured comparison tables for biomedical researchers.',
 'Researchers spend dozens of hours manually reading overlapping clinical abstracts to compare sample sizes, endpoints, and statistical significance.',
 'Create a Python NLP pipeline with citation traceability and structured evidence tables so researchers can verify every extracted metric back to the original paper.',
 'RESEARCH', 'ADVANCED', 3, '16 weeks',
 'MVP', 'REMOTE', 10, 'OPEN'),

((SELECT id FROM users WHERE email = 'priya.sharma@demo.projectbridge.dev'),
 'PeerMentor: University Study Group & Skill Exchange',
 'A structured study-partner and peer-mentoring web app matching learners across courses for weekly problem-solving sessions and project accountability.',
 'Students often drop challenging technical electives because they lack peers at a complementary skill level to study and build projects with.',
 'Develop a Spring Boot + MySQL + React platform with transparent skill-matching, shared session agendas, and milestone tracking.',
 'WEB_DEVELOPMENT', 'INTERMEDIATE', 4, '8 weeks',
 'ACTIVE_DEVELOPMENT', 'REMOTE', 12, 'IN_PROGRESS'),

((SELECT id FROM users WHERE email = 'maya.patel@demo.projectbridge.dev'),
 'AccessMap: Crowdsourced Campus Accessibility Navigator',
 'A mobile-first navigation tool mapping step-free routes, elevator outages, and sensory-friendly spaces across large university campuses.',
 'Standard campus maps omit real-time accessibility barriers such as broken elevators, steep construction detours, and heavy doors.',
 'Build a Flutter mobile app backed by verified community reports, intuitive visual route indicators, and high-contrast accessible UI.',
 'MOBILE_APPLICATIONS', 'BEGINNER', 4, '12 weeks',
 'PROTOTYPE', 'HYBRID', 8, 'OPEN'),

((SELECT id FROM users WHERE email = 'priya.sharma@demo.projectbridge.dev'),
 'FounderPulse: Pre-Seed Startup Validation Toolkit',
 'A lean validation workspace guiding student founders through customer discovery interviews, problem-solution scoring, and early traction metrics.',
 'First-time student founders frequently jump straight into coding without validating whether real users experience the problem urgently enough.',
 'Provide structured discovery templates, interview synthesis boards, and cohort analytics to test startup hypotheses before committing full engineering cycles.',
 'ENTREPRENEURSHIP', 'ANY', 3, '6 weeks',
 'IDEA', 'FLEXIBLE', 6, 'OPEN');

INSERT INTO project_required_skills (project_id, skill_id, minimum_experience, priority) VALUES
((SELECT id FROM projects WHERE title = 'AI-Powered Personal Finance Application'), (SELECT id FROM skills WHERE name = 'Java'), 'INTERMEDIATE', 'REQUIRED'),
((SELECT id FROM projects WHERE title = 'AI-Powered Personal Finance Application'), (SELECT id FROM skills WHERE name = 'React'), 'INTERMEDIATE', 'REQUIRED'),
((SELECT id FROM projects WHERE title = 'AI-Powered Personal Finance Application'), (SELECT id FROM skills WHERE name = 'UI/UX'), 'INTERMEDIATE', 'REQUIRED'),
((SELECT id FROM projects WHERE title = 'AI-Powered Personal Finance Application'), (SELECT id FROM skills WHERE name = 'Machine Learning'), 'INTERMEDIATE', 'REQUIRED'),

((SELECT id FROM projects WHERE title = 'Campus Sustainability & Carbon Tracker'), (SELECT id FROM skills WHERE name = 'React'), 'INTERMEDIATE', 'REQUIRED'),
((SELECT id FROM projects WHERE title = 'Campus Sustainability & Carbon Tracker'), (SELECT id FROM skills WHERE name = 'TypeScript'), 'INTERMEDIATE', 'REQUIRED'),
((SELECT id FROM projects WHERE title = 'Campus Sustainability & Carbon Tracker'), (SELECT id FROM skills WHERE name = 'UI/UX'), 'BEGINNER', 'REQUIRED'),
((SELECT id FROM projects WHERE title = 'Campus Sustainability & Carbon Tracker'), (SELECT id FROM skills WHERE name = 'Data Analysis'), 'BEGINNER', 'NICE_TO_HAVE'),

((SELECT id FROM projects WHERE title = 'Open-Source Clinical Research Literature Synthesizer'), (SELECT id FROM skills WHERE name = 'Python'), 'ADVANCED', 'REQUIRED'),
((SELECT id FROM projects WHERE title = 'Open-Source Clinical Research Literature Synthesizer'), (SELECT id FROM skills WHERE name = 'Machine Learning'), 'INTERMEDIATE', 'REQUIRED'),
((SELECT id FROM projects WHERE title = 'Open-Source Clinical Research Literature Synthesizer'), (SELECT id FROM skills WHERE name = 'Natural Language Processing'), 'INTERMEDIATE', 'REQUIRED'),
((SELECT id FROM projects WHERE title = 'Open-Source Clinical Research Literature Synthesizer'), (SELECT id FROM skills WHERE name = 'Research'), 'INTERMEDIATE', 'REQUIRED'),

((SELECT id FROM projects WHERE title = 'PeerMentor: University Study Group & Skill Exchange'), (SELECT id FROM skills WHERE name = 'Java'), 'INTERMEDIATE', 'REQUIRED'),
((SELECT id FROM projects WHERE title = 'PeerMentor: University Study Group & Skill Exchange'), (SELECT id FROM skills WHERE name = 'Spring Boot'), 'INTERMEDIATE', 'REQUIRED'),
((SELECT id FROM projects WHERE title = 'PeerMentor: University Study Group & Skill Exchange'), (SELECT id FROM skills WHERE name = 'React'), 'INTERMEDIATE', 'REQUIRED'),
((SELECT id FROM projects WHERE title = 'PeerMentor: University Study Group & Skill Exchange'), (SELECT id FROM skills WHERE name = 'MySQL'), 'BEGINNER', 'REQUIRED'),

((SELECT id FROM projects WHERE title = 'AccessMap: Crowdsourced Campus Accessibility Navigator'), (SELECT id FROM skills WHERE name = 'Flutter'), 'INTERMEDIATE', 'REQUIRED'),
((SELECT id FROM projects WHERE title = 'AccessMap: Crowdsourced Campus Accessibility Navigator'), (SELECT id FROM skills WHERE name = 'UI/UX'), 'INTERMEDIATE', 'REQUIRED'),
((SELECT id FROM projects WHERE title = 'AccessMap: Crowdsourced Campus Accessibility Navigator'), (SELECT id FROM skills WHERE name = 'Graphic Design'), 'BEGINNER', 'NICE_TO_HAVE'),
((SELECT id FROM projects WHERE title = 'AccessMap: Crowdsourced Campus Accessibility Navigator'), (SELECT id FROM skills WHERE name = 'Research'), 'BEGINNER', 'NICE_TO_HAVE'),

((SELECT id FROM projects WHERE title = 'FounderPulse: Pre-Seed Startup Validation Toolkit'), (SELECT id FROM skills WHERE name = 'React'), 'BEGINNER', 'REQUIRED'),
((SELECT id FROM projects WHERE title = 'FounderPulse: Pre-Seed Startup Validation Toolkit'), (SELECT id FROM skills WHERE name = 'Marketing'), 'INTERMEDIATE', 'REQUIRED'),
((SELECT id FROM projects WHERE title = 'FounderPulse: Pre-Seed Startup Validation Toolkit'), (SELECT id FROM skills WHERE name = 'Data Analysis'), 'BEGINNER', 'NICE_TO_HAVE'),
((SELECT id FROM projects WHERE title = 'FounderPulse: Pre-Seed Startup Validation Toolkit'), (SELECT id FROM skills WHERE name = 'Product Management'), 'BEGINNER', 'REQUIRED');

INSERT INTO project_interests (project_id, interest_name) VALUES
((SELECT id FROM projects WHERE title = 'AI-Powered Personal Finance Application'), 'FinTech'),
((SELECT id FROM projects WHERE title = 'AI-Powered Personal Finance Application'), 'Personal Finance'),
((SELECT id FROM projects WHERE title = 'AI-Powered Personal Finance Application'), 'Artificial Intelligence'),
((SELECT id FROM projects WHERE title = 'Campus Sustainability & Carbon Tracker'), 'Climate Tech'),
((SELECT id FROM projects WHERE title = 'Campus Sustainability & Carbon Tracker'), 'Sustainability'),
((SELECT id FROM projects WHERE title = 'Campus Sustainability & Carbon Tracker'), 'Social Impact'),
((SELECT id FROM projects WHERE title = 'Open-Source Clinical Research Literature Synthesizer'), 'Healthcare'),
((SELECT id FROM projects WHERE title = 'Open-Source Clinical Research Literature Synthesizer'), 'Research'),
((SELECT id FROM projects WHERE title = 'Open-Source Clinical Research Literature Synthesizer'), 'Artificial Intelligence'),
((SELECT id FROM projects WHERE title = 'PeerMentor: University Study Group & Skill Exchange'), 'EdTech'),
((SELECT id FROM projects WHERE title = 'PeerMentor: University Study Group & Skill Exchange'), 'Web Applications'),
((SELECT id FROM projects WHERE title = 'AccessMap: Crowdsourced Campus Accessibility Navigator'), 'Accessibility'),
((SELECT id FROM projects WHERE title = 'AccessMap: Crowdsourced Campus Accessibility Navigator'), 'Social Impact'),
((SELECT id FROM projects WHERE title = 'FounderPulse: Pre-Seed Startup Validation Toolkit'), 'Entrepreneurship'),
((SELECT id FROM projects WHERE title = 'FounderPulse: Pre-Seed Startup Validation Toolkit'), 'Developer Tools');

INSERT INTO project_members (project_id, user_id, project_role, is_owner) VALUES
((SELECT id FROM projects WHERE title = 'AI-Powered Personal Finance Application'), (SELECT id FROM users WHERE email = 'alex.chen@demo.projectbridge.dev'), 'Project Owner & Backend Lead', TRUE),
((SELECT id FROM projects WHERE title = 'AI-Powered Personal Finance Application'), (SELECT id FROM users WHERE email = 'maya.patel@demo.projectbridge.dev'), 'UI/UX Designer', FALSE),
((SELECT id FROM projects WHERE title = 'Campus Sustainability & Carbon Tracker'), (SELECT id FROM users WHERE email = 'maya.patel@demo.projectbridge.dev'), 'Project Owner', TRUE),
((SELECT id FROM projects WHERE title = 'Open-Source Clinical Research Literature Synthesizer'), (SELECT id FROM users WHERE email = 'liam.okafor@demo.projectbridge.dev'), 'Project Owner & Lead Researcher', TRUE),
((SELECT id FROM projects WHERE title = 'PeerMentor: University Study Group & Skill Exchange'), (SELECT id FROM users WHERE email = 'priya.sharma@demo.projectbridge.dev'), 'Project Owner & Architect', TRUE),
((SELECT id FROM projects WHERE title = 'PeerMentor: University Study Group & Skill Exchange'), (SELECT id FROM users WHERE email = 'alex.chen@demo.projectbridge.dev'), 'Frontend Developer', FALSE),
((SELECT id FROM projects WHERE title = 'AccessMap: Crowdsourced Campus Accessibility Navigator'), (SELECT id FROM users WHERE email = 'maya.patel@demo.projectbridge.dev'), 'Project Owner', TRUE),
((SELECT id FROM projects WHERE title = 'FounderPulse: Pre-Seed Startup Validation Toolkit'), (SELECT id FROM users WHERE email = 'priya.sharma@demo.projectbridge.dev'), 'Project Owner', TRUE);

INSERT INTO project_milestones (project_id, title, description, due_date, status, sort_order) VALUES
((SELECT id FROM projects WHERE title = 'AI-Powered Personal Finance Application'), 'Architecture & Core Transaction Schema', 'Finalize Spring Boot domain model, MySQL migrations, and CSV import pipeline.', '2026-12-27', 'COMPLETED', 1),
((SELECT id FROM projects WHERE title = 'AI-Powered Personal Finance Application'), 'Spending Categorization & UI Prototype', 'Design interactive cash-flow dashboard and train baseline expense classifier.', '2027-01-12', 'IN_PROGRESS', 2),
((SELECT id FROM projects WHERE title = 'PeerMentor: University Study Group & Skill Exchange'), 'Core Matching & Study Session MVP', 'Ship peer matching API and weekly study room scheduling.', '2027-01-03', 'IN_PROGRESS', 1);

INSERT INTO project_tasks (project_id, milestone_id, title, description, status, priority, assignee_id, created_by_id, due_date, completed_at) VALUES
((SELECT id FROM projects WHERE title = 'AI-Powered Personal Finance Application'),
 (SELECT id FROM project_milestones WHERE title = 'Architecture & Core Transaction Schema'),
 'Design transaction ingestion REST endpoints', 'Create validated endpoints for importing and categorizing monthly expenses.',
 'COMPLETED', 'HIGH',
 (SELECT id FROM users WHERE email = 'alex.chen@demo.projectbridge.dev'),
 (SELECT id FROM users WHERE email = 'alex.chen@demo.projectbridge.dev'),
 '2026-12-11', CURRENT_TIMESTAMP),

((SELECT id FROM projects WHERE title = 'AI-Powered Personal Finance Application'),
 (SELECT id FROM project_milestones WHERE title = 'Spending Categorization & UI Prototype'),
 'Create Figma wireframes for budget overview', 'Design clear visual hierarchy for monthly burn rate, categories, and alerts.',
 'IN_PROGRESS', 'HIGH',
 (SELECT id FROM users WHERE email = 'maya.patel@demo.projectbridge.dev'),
 (SELECT id FROM users WHERE email = 'alex.chen@demo.projectbridge.dev'),
 '2026-12-18', NULL),

((SELECT id FROM projects WHERE title = 'AI-Powered Personal Finance Application'),
 (SELECT id FROM project_milestones WHERE title = 'Spending Categorization & UI Prototype'),
 'Evaluate ML expense classification model', 'Compare TF-IDF + Logistic Regression baseline vs gradient boosted classifier.',
 'TODO', 'MEDIUM', NULL,
 (SELECT id FROM users WHERE email = 'alex.chen@demo.projectbridge.dev'),
 '2026-12-23', NULL),

((SELECT id FROM projects WHERE title = 'PeerMentor: University Study Group & Skill Exchange'),
 (SELECT id FROM project_milestones WHERE title = 'Core Matching & Study Session MVP'),
 'Build PeerMentor matching endpoint', 'Implement backend endpoint matching study partners by shared courses and availability.',
 'COMPLETED', 'HIGH',
 (SELECT id FROM users WHERE email = 'priya.sharma@demo.projectbridge.dev'),
 (SELECT id FROM users WHERE email = 'priya.sharma@demo.projectbridge.dev'),
 '2026-12-12', CURRENT_TIMESTAMP),

((SELECT id FROM projects WHERE title = 'PeerMentor: University Study Group & Skill Exchange'),
 (SELECT id FROM project_milestones WHERE title = 'Core Matching & Study Session MVP'),
 'Implement study session card UI', 'Add clean React cards showing matched peers and available time slots.',
 'REVIEW', 'MEDIUM',
 (SELECT id FROM users WHERE email = 'alex.chen@demo.projectbridge.dev'),
 (SELECT id FROM users WHERE email = 'priya.sharma@demo.projectbridge.dev'),
 '2026-12-15', NULL);

INSERT INTO project_discussions (project_id, author_id, title, content, is_pinned, is_important) VALUES
((SELECT id FROM projects WHERE title = 'AI-Powered Personal Finance Application'),
 (SELECT id FROM users WHERE email = 'alex.chen@demo.projectbridge.dev'),
 'Kickoff: Core Architecture & Open ML Role',
 'Welcome to the AI-Powered Personal Finance workspace! Maya and I are finalizing the API contract and dashboard wireframes this week. We are actively looking for an ML Engineer to own spending categorization and forecasting.',
 TRUE, TRUE),

((SELECT id FROM projects WHERE title = 'PeerMentor: University Study Group & Skill Exchange'),
 (SELECT id FROM users WHERE email = 'priya.sharma@demo.projectbridge.dev'),
 'Sprint 2 Sync: Matching Engine Review',
 'Great progress on the matching endpoint! Let us review the study session card UI and prepare integration tests before Friday.',
 TRUE, FALSE);

INSERT INTO discussion_replies (discussion_id, author_id, content) VALUES
((SELECT id FROM project_discussions WHERE title = 'Kickoff: Core Architecture & Open ML Role'),
 (SELECT id FROM users WHERE email = 'maya.patel@demo.projectbridge.dev'),
 'I have shared the initial color palette and cash-flow card layout. Looking forward to collaborating with an ML contributor on the forecast confidence bands!');

INSERT INTO project_activity_logs (project_id, actor_id, action_type, description) VALUES
((SELECT id FROM projects WHERE title = 'AI-Powered Personal Finance Application'), (SELECT id FROM users WHERE email = 'alex.chen@demo.projectbridge.dev'), 'PROJECT_CREATED', 'Alex Chen (Demo) created project "AI-Powered Personal Finance Application"'),
((SELECT id FROM projects WHERE title = 'AI-Powered Personal Finance Application'), (SELECT id FROM users WHERE email = 'maya.patel@demo.projectbridge.dev'), 'MEMBER_JOINED', 'Maya Patel (Demo) joined the team as UI/UX Designer'),
((SELECT id FROM projects WHERE title = 'AI-Powered Personal Finance Application'), (SELECT id FROM users WHERE email = 'alex.chen@demo.projectbridge.dev'), 'TASK_CREATED', 'Alex Chen (Demo) created task "Create Figma wireframes for budget overview"'),
((SELECT id FROM projects WHERE title = 'PeerMentor: University Study Group & Skill Exchange'), (SELECT id FROM users WHERE email = 'priya.sharma@demo.projectbridge.dev'), 'PROJECT_CREATED', 'Priya Sharma (Demo) created project "PeerMentor: University Study Group & Skill Exchange"'),
((SELECT id FROM projects WHERE title = 'PeerMentor: University Study Group & Skill Exchange'), (SELECT id FROM users WHERE email = 'alex.chen@demo.projectbridge.dev'), 'MEMBER_JOINED', 'Alex Chen (Demo) joined the team as Frontend Developer');
