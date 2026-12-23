# SECUREVAULT Architecture

```mermaid
flowchart LR
  SPA[React 18 TypeScript SPA :5190] -->|JWT Bearer HTTPS/REST| API[Spring Boot Security Filter Chain :8102]
  API --> AUTH[Auth + Refresh Token Rotation + MFA]
  API --> VAULT[Vault Service: PBKDF2-HMAC-SHA256 + AES-256-GCM]
  API --> SCAN[URL Threat Scanner + SSRF Guard]
  API --> GOV[Sessions, Alerts, Policies & Hash-Chained Audit]
  AUTH --> DB[(MySQL 8 / H2 Flyway 25-Table Schema)]
  VAULT --> DB
  SCAN --> DB
  GOV --> DB
```

- **Zero-Plaintext Vault Design:** Master password derives an ephemeral 256-bit AES key via `PBKDF2WithHmacSHA256` (`310,000` rounds, unique 16-byte salt). Credentials and notes are encrypted individually using `AES/GCM/NoPadding` with a fresh 12-byte random IV per write. Unlock keys reside strictly in in-memory cache with idle timeout and are never persisted.
- **Refresh Token Family Rotation & Reuse Detection:** Refresh tokens are stored only as SHA-256 digests (`refresh_tokens`). Presenting any previously rotated or revoked token revokes the entire `family_id`, terminates the session, raises a `CRITICAL` security alert, and appends a `CRITICAL` audit record.
- **SSRF-Safe URL Scanner:** Submitted URLs are parsed locally and verified against loopback, RFC1918, cloud IMDS (`169.254.169.254`), and private DNS resolutions. The backend never initiates outbound HTTP connections to user-supplied targets.
