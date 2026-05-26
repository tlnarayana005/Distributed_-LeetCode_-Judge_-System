# Architecture Overview

## Service Responsibilities

### API Gateway
- Central ingress point for REST traffic
- Request validation and API versioning
- JWT validation and propagation
- Request routing to internal microservices
- Basic rate limiting and DDoS guard rails

### Auth Service
- User authentication and authorization
- JWT issuing and refresh token lifecycle
- Role-based access control (admin, user, judge)
- Password hashing and account management

### Problem Service
- Problem CRUD and metadata storage
- Public and hidden test case management
- Difficulty, tags, editorial content, and discussion stubs

### Submission Service
- Accepts code submissions
- Stores submission metadata and execution requests
- Pushes judge tasks into RabbitMQ
- Serves submission history and status queries

### Judge Service
- Consumes submission jobs
- Spawns isolated Docker sandboxes
- Compiles, executes, and validates code
- Applies CPU, memory, wall-time limits, and network isolation
- Persists verdicts and execution metrics

### Contest Service
- Contest lifecycle and rule enforcement
- Participant registration and scoreboard publishing
- Contest clock synchronization and countdown events

### Leaderboard Service
- Aggregates contest and practice leaderboard data
- Caches ranking responses for low-latency queries
- Supports pagination and filtered views

### WebSocket Gateway
- Publishes live verdict updates and contest events
- Manages socket rooms for contests and problems
- Tracks active participant presence

### Analytics Service
- Event ingestion for usage, execution metrics, and anomaly detection
- Stores telemetry for dashboards and optimization insights

### Notification Service
- Distributes in-app, email, and real-time alerts
- Handles user notification preferences and throttling

## Communication Patterns

- REST calls from API Gateway to internal services
- RabbitMQ for asynchronous judge job dispatch
- Redis for ephemeral cache and distributed locks
- WebSockets for live updates and notifications
- PostgreSQL as source of truth for normalized domain data

## Scaling Strategy

- Stateless services behind the API Gateway can scale horizontally
- Judge workers scale independently based on queue depth
- WebSocket Gateway scales with sticky session support and external pub/sub
- Redis cluster for caching and session coordination
- PostgreSQL read replicas for analytics and leaderboard reads

## Security Architecture

- JWT for authentication with signature and expiration
- HTTPS termination at ingress layer
- API Gateway rate limiting and request validation
- Judge containers run with disabled networking and minimal filesystem access
- Secrets managed through environment injection or Kubernetes secrets
- Input sanitization and no direct eval patterns in service code
