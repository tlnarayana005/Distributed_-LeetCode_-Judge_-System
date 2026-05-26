# Deployment Guide

## Local Docker Compose

1. Set environment variables.
2. Run `docker compose -f infra/docker-compose.yml up --build`.
3. Access services:
   - API Gateway: `http://localhost:4000`
   - Frontend: `http://localhost:3000`
   - WebSocket Gateway: `http://localhost:5000`
   - RabbitMQ management: `http://localhost:15672`

## Kubernetes Strategy

- Deploy each service as a separate Deployment and Service.
- Use an ingress controller plus NGINX ingress and TLS for public traffic.
- Use ConfigMaps and Secrets for environment configuration.
- Create HorizontalPodAutoscaler for stateless services and judge workers.
- Use a StatefulSet for PostgreSQL and Redis or managed cloud services.
- Use RabbitMQ cluster with persistence and mirroring.

## Observability

- Instrument services with structured logs using Pino.
- Export metrics via Prometheus exporters.
- Use Grafana dashboards for request latency, queue depth, worker throughput, and sandbox failures.
- Monitor queue backlog, judge latency, and container failures.

## CI/CD

- Build service images in parallel.
- Run unit and integration tests for backend and frontend.
- Push images to registry.
- Deploy to staging first, then production.
- Use a canary or blue/green deployment pattern for zero-downtime rollout.
