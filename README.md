# SECUREVAULT — Enterprise Cybersecurity, Privacy & Trust Management Platform

Production-style full-stack **Encrypted Password Vault, SSRF-Safe Phishing & URL Threat Scanner, Refresh-Token-Rotating Auth & MFA, Session Monitor, Tamper-Evident Hash-Chained Audit Log, Security Alerting & Analytics Platform** built with **Java 17+ / Spring Boot 3.4**, **Spring Security + JWT**, **MySQL 8 / H2**, and **React 18 + TypeScript + Redux Toolkit + Material UI + Recharts + Framer Motion**.

## Ports & Endpoints
- **Frontend SPA (`5190`):** `http://localhost:5190`
- **Backend REST API (`8102`):** `http://localhost:8102/api/v1`
- **Swagger / OpenAPI:** `http://localhost:8102/swagger-ui.html`
- **Database:** Embedded MySQL-mode H2 by default for local zero-config boot; MySQL `8.0` via `--spring.profiles.active=mysql` or `deployment/docker-compose.yml` (`3312`).

## 4 Role-Based Demo Accounts (Password: `SecureVault@1234`)
| Role | Email | Capabilities |
| :--- | :--- | :--- |
| `SUPER_ADMIN` | `superadmin@securevault.demo` | Global security posture, manage users/roles/policies, sessions, alerts, audit logs |
| `SECURITY_ADMIN` | `secadmin@securevault.demo` | Manage security policies, alerts, incidents, sessions, URL scanner & users |
| `REGULAR_USER` | `user@securevault.demo` | AES-256-GCM password vault (Master Password: `VaultMaster@2026`), URL scanner, personal sessions & MFA |
| `SECURITY_AUDITOR` | `auditor@securevault.demo` | Strictly read-only audit log explorer, chain integrity verification, incident & session reports, CSV export |

## Quick Start
```bash
cd backend && mvn test && mvn spring-boot:run
cd frontend && npm install && npm test && npm run dev
```

## Docker Compose
```bash
docker compose -f deployment/docker-compose.yml up --build
```
