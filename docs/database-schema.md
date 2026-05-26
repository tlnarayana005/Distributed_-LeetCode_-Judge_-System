# Database Schema

## Core tables

### users
- `id` UUID PK
- `email` VARCHAR UNIQUE
- `password_hash` VARCHAR
- `display_name` VARCHAR
- `role` VARCHAR (`user`, `admin`, `judge`)
- `created_at` TIMESTAMPTZ
- `updated_at` TIMESTAMPTZ

Indexes
- `idx_users_email` on `email`
- `idx_users_role` on `role`

### problems
- `id` UUID PK
- `slug` VARCHAR UNIQUE
- `title` VARCHAR
- `description` TEXT
- `difficulty` VARCHAR
- `tags` TEXT[]
- `time_limit_ms` INT
- `memory_limit_mb` INT
- `created_at`, `updated_at`

Indexes
- `idx_problems_slug` on `slug`
- `idx_problems_difficulty` on `difficulty`
- `gin_idx_problems_tags` GIN on `tags`

### test_cases
- `id` UUID PK
- `problem_id` UUID FK -> problems.id
- `input` TEXT
- `expected_output` TEXT
- `is_hidden` BOOLEAN
- `order_index` INT

Indexes
- `idx_test_cases_problem_id` on `problem_id`

### submissions
- `id` UUID PK
- `user_id` UUID FK -> users.id
- `problem_id` UUID FK -> problems.id
- `contest_id` UUID FK NULLABLE
- `language` VARCHAR
- `source_code` TEXT
- `status` VARCHAR
- `score` INT NULLABLE
- `execution_time_ms` INT NULLABLE
- `memory_used_kb` INT NULLABLE
- `created_at`, `updated_at`

Indexes
- `idx_submissions_user_problem` on `(user_id, problem_id)`
- `idx_submissions_status` on `status`
- `idx_submissions_contest` on `contest_id`

### contests
- `id` UUID PK
- `title` VARCHAR
- `slug` VARCHAR UNIQUE
- `start_time` TIMESTAMPTZ
- `end_time` TIMESTAMPTZ
- `config` JSONB
- `created_at`, `updated_at`

Indexes
- `idx_contests_slug` on `slug`
- `idx_contests_time` on `(start_time, end_time)`

### leaderboard_entries
- `id` UUID PK
- `contest_id` UUID FK -> contests.id
- `user_id` UUID FK -> users.id
- `problems_solved` INT
- `penalty_time` INT
- `score` INT
- `rank` INT
- `updated_at`

Indexes
- `idx_leaderboard_contest_rank` on `(contest_id, rank)`

### execution_logs
- `id` UUID PK
- `submission_id` UUID FK -> submissions.id
- `test_case_id` UUID FK NULLABLE
- `verdict` VARCHAR
- `stdout` TEXT
- `stderr` TEXT
- `duration_ms` INT
- `memory_kb` INT
- `created_at`

Indexes
- `idx_execution_logs_submission` on `submission_id`
- `idx_execution_logs_verdict` on `verdict`
