# Queue Workflow

## Submission Pipeline

1. User submits code through `submission-service`.
2. The service persists metadata in PostgreSQL with status `PENDING`.
3. A job is published to RabbitMQ queue `submission_jobs`.
4. One or more judge workers consume jobs from the queue.
5. Workers execute code in isolated sandboxes, apply resource limits, and validate output.
6. Verdict and metrics are stored back into PostgreSQL and execution logs are persisted.
7. WebSocket gateway broadcasts verdict updates to participants.

## Queue Patterns

- Durable queues for persistence.
- Acknowledged delivery and retry on worker failure.
- Separate queues for practice submissions, contest submissions, and rejudge jobs.
- Dead-letter exchanges for malformed or poisoned jobs.

## Scaling

- Judge workers scale based on queue depth.
- Monitor `rabbitmq_queue_messages_ready` and `rabbitmq_queue_messages_unacknowledged`.
- Use horizontally scaling consumers to avoid single-worker bottlenecks.
