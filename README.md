# Three-Tier App (Nginx + Node/Express + Postgres) with Docker Compose

A minimal production-ish 3-tier example:

- **Frontend**: Nginx serving a built React SPA
- **API**: Node/Express with Prisma
- **DB**: Postgres
- **Migrate (one-shot)**: applies DB migrations + optional seed
- **Healthchecks** and **least-privileged networks** (frontend↔api, api↔db)

## Why this repo?

- Shows clean multi-service Docker Compose
- Health-gated startup (DB → API → Frontend)
- Separate **frontnet** and **dbnet** so the frontend can’t reach DB
- Optional **rolling/no-downtime style** updates with multiple API replicas
- A clear path to **AWS ECS Fargate + RDS + ALB** (see Notes)

---

## Project layout
three-tier-app/
├─ docker-compose.yml
├─ env/
│ ├─ frontend.env # NOT committed; local config
│ ├─ api.env # NOT committed
│ └─ db.env # NOT committed
├─ frontend/
│ ├─ Dockerfile
│ ├─ nginx.conf
│ └─ app/ # React app
│ ├─ package.json
│ ├─ src/main.jsx
│ └─ index.html
└─ api/
├─ Dockerfile
├─ package.json
└─ prisma/
├─ schema.prisma
├─ migrations/
│ └─ 0001_init/migration.sql
└─ seed.js


## Prereqs

- Docker Desktop (or Docker Engine)
- (First-time only) Node 18/20 to generate Prisma files locally if you change schema

## Quick start (local)

1. **Create env files** (these are examples; don’t commit them):

`env/db.env`


POSTGRES_DB=appdb
POSTGRES_USER=appuser
POSTGRES_PASSWORD=supersecret


`env/api.env`


PORT=3000
NODE_ENV=production
DATABASE_URL=postgresql://appuser:supersecret@db:5432/appdb?schema=public


`env/frontend.env`

not strictly required with current nginx.conf

2. **Build & run**
```bash
docker compose build
docker compose up -d db
docker compose --profile ops up migrate && docker compose rm -f migrate
docker compose up -d api frontend
docker compose ps
# open http://localhost:8081  (or 8080 if mapped so)


Verify

docker compose ps → all services healthy

curl http://localhost:8081/api/books → JSON list

Frontend page shows two sample book titles

Useful commands
# Scale API to two replicas (basic load-spread)
docker compose up -d --scale api=2

# Rebuild API and restart without dropping other services
docker compose build api
docker compose up -d --no-deps --no-build api

# Inspect networks
docker network ls
docker network inspect three-tier-app_frontnet

# Tear down
docker compose down        # keep volumes
docker compose down -v     # remove volumes (DB data lost)

Zero-downtime notes

With Compose, use 2+ API replicas and restart one at a time; healthchecks keep Nginx sending traffic only to healthy tasks.

For true rolling updates and autoscaling, move to Docker Swarm (use deploy.update_config) or Kubernetes/ECS.

AWS path (short version)

Push images to ECR

Run ECS Fargate services for frontend and api

ALB path routing: / → frontend, /api/* → api

Use RDS Postgres; store secrets in SSM/Secrets Manager

ECS service deploys do rolling updates (min healthy 100%, max 200%)

Troubleshooting

Frontend 404 /api → in nginx.conf the proxy must be:

location /api/ { proxy_pass http://api:3000; }  # no trailing slash


DB unhealthy → delete the Docker volume and restart:

docker compose down
docker volume rm three-tier-app_pgdata
docker compose up -d db


Windows line endings → normalize:

sed -i 's/\r$//' docker-compose.yml frontend/nginx.conf env/*.env
