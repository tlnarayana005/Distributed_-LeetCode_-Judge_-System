# High-Level Architecture Diagram

```mermaid
flowchart LR
  subgraph U[Users]
    browser[Browser]
  end

  subgraph I[Ingress]
    nginx[NGINX API Gateway]
  end

  subgraph B[Backend]
    apigw[API Gateway]
    auth[Auth Service]
    problem[Problem Service]
    submission[Submission Service]
    contest[Contest Service]
    leaderboard[Leaderboard Service]
    ws[WebSocket Gateway]
    judge[Judge Service]
    notification[Notification Service]
    analytics[Analytics Service]
  end

  subgraph D[Data Layer]
    pg[PostgreSQL]
    redis[Redis Cache]
    rabbit[RabbitMQ]
  end

  browser --> nginx --> apigw
  apigw --> auth
  apigw --> problem
  apigw --> submission
  apigw --> contest
  apigw --> leaderboard
  browser --> ws
  submission --> rabbit
  judge --> rabbit
  judge --> pg
  submission --> pg
  auth --> pg
  problem --> pg
  contest --> pg
  leaderboard --> pg
  analytics --> redis
  ws --> redis
  notification --> redis
```
